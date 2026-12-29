// Makes the pictures of the README's manual, `images/manual/<name>-<theme>.png`, each in light and dark.
//
// Orca draws the panel in a state of `src/panel.check.ts` named "readme, <name>" (`orca plugin shot --scenario`,
// which touches nothing in the person's own panel). Headless Chrome then crops that shot, puts the images over
// their placeholders, as such a shot has none, and draws the numbers, which the README's lists explain. A picture
// has no other text of ours in it.
//
// Orca takes such a shot only while its window is hidden or minimized, so this waits for that. It makes the shot as
// large as its window is zoomed in, and cuts it off at the window's height. So first set Settings → Appearance → UI
// zoom to about 158%: less makes the text soft on most screens, and more leaves no room for the tallest pictures,
// unless the window is taller than the 1,072 pixels it had when these were made. The sample changes are dated from
// today, so a picture differs from day to day: make those that a change to the panel touches, by name, look at them,
// and commit no others.
// Usage: pnpm run pictures [<name>...]: all of them without a name. It needs Google Chrome: `CHROME` names another
// program than the one in macOS's Applications folder.
import { execFile } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = fileURLToPath(new URL('..', import.meta.url))
const chrome =
  process.env.CHROME
  ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

/** How wide the panel is drawn, in its own pixels, which all the numbers below are in. */
const width = 350
/** The fewest pixels for each of the panel's that a picture should have: what a UI zoom of 158% gives, or just less. */
const sharp = 1.5
/** The most a picture may weigh, in bytes: what GitHub's guide for its own docs allows a screenshot. */
const heaviest = 250 * 1024

/** The colors of the numbers and their boxes, by theme. */
const themes = {
  dark: { mark: '#58a6ff', digit: '#0d1117' },
  light: { mark: '#0969da', digit: '#ffffff' },
}

/** The images that the panel draws, `<theme>` standing for the theme, and how wide each is. */
const dot = ['src/shared/ui/yellow-dot-<theme>.png', 9]
const bullet = ['src/shared/ui/gray-dot-<theme>.png', 7]
const icon = ['images/icon.png', 48]

/**
 * The pictures, by name. `top` and `height` say which part of the panel shows. `marks` are the boxes with a number,
 * in the order of the README's list: `[left, top, width, height]` from the panel's top left corner, and 'left' for a
 * number at the box's left corner, not its right one. `images` are those that stand over a placeholder, by the
 * middle of each: `[...<image>, x, y]`.
 */
const pictures = {
  overview: {
    top: 0,
    height: 620,
    marks: [],
    images: [
      [...dot, 143.5, 285.2],
      [...dot, 310.3, 407.6],
      [...dot, 54.9, 488],
    ],
  },
  active: {
    top: 0,
    height: 388,
    marks: [
      [194, 183, 146, 27],
      [32, 185, 62, 21],
      [146, 228, 23, 18],
      [15, 299, 325, 54],
      [317, 361, 18, 18],
    ],
    images: [[...dot, 143.5, 285.2]],
  },
  archive: {
    top: 68,
    height: 308,
    marks: [
      [245, 183, 95, 27],
      [11, 219, 329, 18],
      [15, 290, 325, 54],
    ],
    images: [],
  },
  change: {
    top: 0,
    height: 546,
    marks: [
      [33, 37, 307, 74],
      [9, 184, 331, 47],
      [11, 245, 329, 27],
      [15, 393, 325, 119],
      [317, 464, 22, 23],
    ],
    images: [],
  },
  spent: {
    top: 238,
    height: 440,
    marks: [
      [120, 245, 95, 27],
      [11, 277, 162, 27],
      [248, 309, 92, 27],
      [15, 424, 325, 168],
      [15, 601, 325, 72],
    ],
    images: [],
  },
  events: {
    top: 238,
    height: 360,
    marks: [
      [173, 277, 167, 27],
      [282, 308, 58, 284],
      [46, 480, 155, 44],
    ],
    images: [],
  },
  documents: {
    top: 238,
    height: 386,
    marks: [
      [215, 245, 125, 27],
      [15, 281, 18, 18],
      [39, 277, 262, 27],
      [317, 280, 19, 19],
      [31, 446, 309, 64, 'left'],
    ],
    images: [
      [...bullet, 38.4, 459.2],
      [...bullet, 38.4, 523.2],
      [...bullet, 54, 547.4],
      [...bullet, 54, 587.2],
    ],
  },
  sessions: {
    top: 387,
    height: 285,
    marks: [
      [284, 397, 57, 20],
      [246, 422, 70, 18, 'left'],
      [318, 480, 17, 17],
      [43, 502, 297, 46],
      [15, 588, 325, 82],
    ],
    images: [
      [...dot, 310.3, 407.6],
      [...dot, 54.9, 488],
    ],
  },
  about: {
    top: 0,
    height: 612,
    marks: [
      [314, 11, 25, 25],
      [25, 203, 315, 59],
      [25, 269, 315, 34],
      [10, 325, 330, 282],
    ],
    images: [[...icon, 36, 68]],
  },
}

/** Whether the person was asked to hide Orca's window. */
let asked = false
/** The pictures that weigh too much, told once all are made. */
const heavy = []

const names = process.argv.slice(2)
const unknown = names.filter((name) => !Object.hasOwn(pictures, name))
if (unknown.length > 0)
  fail(
    `no picture named ${unknown.join(', ')}. There are: ${Object.keys(pictures).join(', ')}`
  )

const folder = mkdtempSync(join(tmpdir(), 'openspec-logbook-pictures-'))
try {
  mkdirSync(join(root, 'images/manual'), { recursive: true })
  for (const name of names.length > 0 ? names : Object.keys(pictures))
    for (const theme of Object.keys(themes)) await make(name, theme)
  if (heavy.length > 0)
    throw new Error(
      `over ${heaviest / 1024} KB, so crop them tighter: ${heavy.join(', ')}`
    )
} catch (error) {
  fail(error.message)
} finally {
  rmSync(folder, { recursive: true, force: true })
}

/** Writes one picture, and says how large it is. */
async function make(name, theme) {
  const shot = await shoot(name, theme)
  const scale = shot.width / width
  const { height } = pictures[name]
  if ((pictures[name].top + height) * scale > shot.height + 1)
    throw new Error(
      `Orca's window is too low for all of "${name}": set its UI zoom to 158%, or less`
    )
  const page = join(folder, `${name}-${theme}.html`)
  const file = `images/manual/${name}-${theme}.png`
  writeFileSync(page, draw(name, theme, shot))
  await run(chrome, [
    '--headless=new',
    `--user-data-dir=${join(folder, 'chrome')}`,
    '--hide-scrollbars',
    `--force-device-scale-factor=${scale}`,
    '--default-background-color=00000000',
    `--window-size=${width},${height}`,
    `--screenshot=${join(root, file)}`,
    pathToFileURL(page).href,
  ])
  const { size } = statSync(join(root, file))
  const soft =
    scale < sharp
      ? ", too soft: set Orca's UI zoom to 158% and make it again"
      : ''
  process.stdout.write(
    `${file}: ${Math.round(size / 1024)} KB, ${scale.toFixed(2)} pixels for each of the panel's${soft}\n`
  )
  if (size > heaviest) heavy.push(file)
}

/** Waits until no other shot is being taken, such as another session's: Orca can swap two taken at the same moment. */
async function alone() {
  for (let tenths = 0; tenths < 600; tenths++) {
    const others = await run('pgrep', ['-f', 'plugin shot']).catch(() => null)
    if (!others) return
    await sleep(100)
  }
  throw new Error('another `orca plugin shot` has run for a minute')
}

/**
 * Takes the shot of one picture's state, once no other shot is being taken. One that comes in the other theme is
 * another's, swapped all the same, and is taken again.
 */
async function shoot(name, theme) {
  const path = join(folder, `${name}-${theme}-shot.png`)
  const args = ['plugin', 'shot', '.', '--scenario', `readme, ${name}`]
  args.push('--width', String(width), '--theme', theme, '--out', path, '--json')
  for (let tries = 0; tries < 3; tries++) {
    await alone()
    const shot = await whileHidden(args)
    if (shot.errors?.length > 0 || shot.settled === false)
      throw new Error(`the panel didn't draw "readme, ${name}" without errors`)
    if (shot.theme === theme) return { ...shot, path }
  }
  throw new Error(`Orca gave no ${theme} shot of "readme, ${name}"`)
}

/** Runs Orca's CLI once its window is hidden: asks for that once, and tries for five minutes. */
async function whileHidden(args) {
  for (let seconds = 0; seconds < 300; seconds++) {
    const { stdout } = await run('orca', args, { cwd: root }).catch(
      (error) => error
    )
    const answer = stdout ? JSON.parse(stdout) : undefined
    if (answer?.ok) return answer.result
    const message = answer?.error?.message ?? 'orca gave no answer'
    if (!message.includes('hidden or minimized')) throw new Error(message)
    if (!asked)
      process.stdout.write(
        "Hide Orca's window (Cmd+H): it takes these shots only while it doesn't show.\n"
      )
    asked = true
    await sleep(1000)
  }
  throw new Error("Orca's window still shows")
}

/**
 * The page that Chrome takes a picture of: the shot, the images over it, and the boxes with their numbers. An image
 * lies on a piece of the panel's empty left margin, enlarged until it is one color, which covers its placeholder.
 * The crop starts at a whole pixel of the shot, or all of it would be blurred.
 */
function draw(name, theme, shot) {
  const { height, marks, images } = pictures[name]
  const { mark, digit } = themes[theme]
  const scale = shot.width / width
  const top = Math.round(pictures[name].top * scale) / scale
  const place = (left, y, w, h) =>
    `left:${left}px;top:${y - top}px;width:${w}px;height:${h}px`
  const image = ([file, size, x, y]) => {
    const at = place(x - size / 2, y - size / 2, size, size)
    const cover = `-300px ${-y * 100}px/${width * 100}px auto var(--shot)`
    const url = data(join(root, file.replace('<theme>', theme)))
    return `<i style="${at};background:${cover}"></i><img src="${url}" style="${at}">`
  }
  const box = ([left, y, w, h, corner = 'right'], n) =>
    `<div class="mark" style="${place(left, y, w, h)}"><b style="${corner}:-8px">${n + 1}</b></div>`
  return `<!doctype html><meta charset="utf-8"><style>
:root{--shot:url(${data(shot.path)})}
body{margin:0}
main{position:relative;width:${width}px;height:${height}px;overflow:hidden;border-radius:8px;background:0 ${-top}px/${width}px auto no-repeat var(--shot)}
main>*{position:absolute;box-sizing:border-box}
.mark{border:1.5px solid ${mark};border-radius:2px}
.mark b{position:absolute;top:-8px;width:16px;height:16px;border-radius:8px;background:${mark};color:${digit};font:bold 10px/16px Arial;text-align:center}
</style><main>${images.map(image).join('')}${marks.map(box).join('')}</main>`
}

/** A PNG file as a URL that holds it, so the page needs no other file. */
function data(path) {
  return `data:image/png;base64,${readFileSync(path, 'base64')}`
}

function fail(message) {
  process.stderr.write(`pnpm run pictures: ${message}\n`)
  process.exit(1)
}
