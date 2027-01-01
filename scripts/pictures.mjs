// Makes the pictures of the README's manual, `images/manual/<name>-<theme>.png`, each in light and dark, and those of
// the plugin's page in Orca's directory, `images/listing/<name>.png` (see `listing` below).
//
// Orca draws the panel in a state of `src/panel.check.ts` named "readme, <name>" (`orca plugin shot --scenario`,
// which touches nothing in the person's own panel). Headless Chrome then crops that shot, puts the images over
// their placeholders, as such a shot has none, and draws the numbers, which the README's lists explain. A picture
// has no other text of ours in it. The README's first picture, `cover`, shows two panels instead (see `cover` below).
//
// Orca takes such a shot only while its window is hidden or minimized, so this waits for that. It makes the shot as
// large as its window is zoomed in, and cuts it off at the window's height. So first set Settings → Appearance → UI
// zoom to about 158%: less makes the text soft on most screens, and more leaves no room for the tallest pictures,
// unless the window is taller than the 1,072 pixels it had when these were made. The sample changes are dated from
// today, so a picture differs from day to day: make those that a change to the panel touches, by name, look at them,
// and commit no others.
// Usage: pnpm run pictures [<name>...]: all of them without a name; those of the directory are `listing/<name>`, or
// `listing` for all of them. It needs Google Chrome: `CHROME` names another program than the one in macOS's
// Applications folder.
import { execFile } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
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
  scenarios: {
    top: 343,
    height: 313,
    marks: [
      [31, 369, 309, 66],
      [45, 443, 238, 19],
      [45, 466, 295, 163],
    ],
    images: [
      [...bullet, 67.5, 499],
      [...bullet, 67.5, 539],
      [...bullet, 67.5, 579],
    ],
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
    height: 556,
    marks: [
      [314, 11, 25, 25],
      [25, 203, 315, 59],
      [25, 269, 315, 34],
      [22, 437, 318, 69],
      [25, 510, 76, 34],
    ],
    images: [[...icon, 36, 68]],
  },
}

/**
 * The pictures of the plugin's page in Orca's directory, https://orca.dev/plugins/arigalil/orca-openspec-logbook, by
 * name: `cover` and `screenshots` of `orca-plugin.json` name them, in the order they show in, with the text that the
 * page shows under each. Each has a title and a sentence beside one or two whole panels, on a canvas of 16:10, as
 * Orca recommends. The page shows a screenshot about 430px wide until it is pressed, a bit over a third of the canvas,
 * so `drawListed()` sets both texts large enough to read there. `panels` are the states "listing, <name>" of
 * `src/panel.check.ts`, and `images` as above. One that goes on below the window's edge fades out there (`fade`), so
 * no line of text is cut in half.
 *
 * The cover has the plugin's icon large, in front of one panel (`drawListedCover()`), as Orca's list of plugins shows
 * it only about 280px wide, where little of a panel can be read. It puts an "Installed" badge over the top left corner,
 * about 430 by 140 of the canvas's pixels. The panel is the first of the README's `cover` in dark, so this picture
 * needs no shot, but has to be made again after that one.
 *
 * All are in one theme, as the directory is dark and shows every screenshot whatever its `theme` in the manifest, but
 * for the last, which shows that the panel has a light one.
 */
const listing = {
  cover: {
    pixels: 1600,
    title: 'OpenSpec Logbook',
    text: 'What each change is for, how far along it is, and what it took, in Orca’s right sidebar.',
    panels: [],
  },
  'compare-changes': {
    title: 'Compare your changes',
    text: 'By progress, by the agent’s working time, or by what they cost.',
    panels: [
      {
        state: 'progress',
        images: [
          [...dot, 143.5, 285.2],
          [...dot, 310.3, 407.6],
        ],
      },
      {
        state: 'costs',
        images: [
          [...dot, 143.5, 285.2],
          [...dot, 310.3, 407.6],
        ],
      },
    ],
  },
  'time-and-cost': {
    title: 'See where time and money went',
    text: 'What each phase and task cost, and what happened when, the latest first.',
    panels: [
      { state: 'spent', images: [] },
      { state: 'events', images: [], fade: true },
    ],
  },
  'proposal-and-design': {
    title: 'Review the plan in place',
    text: 'Read a change’s proposal and design without leaving the sidebar.',
    panels: [
      {
        state: 'proposal',
        images: [
          [...dot, 18.1, 222.1],
          [...bullet, 38.4, 459.2],
          [...bullet, 38.4, 523.2],
          [...bullet, 54, 547.4],
          [...bullet, 54, 587.2],
          [...bullet, 38.4, 660.4],
        ],
        fade: true,
      },
      {
        state: 'design',
        images: [
          [...dot, 18.1, 222.1],
          [...bullet, 38.4, 418.5],
          [...bullet, 38.4, 458.4],
          [...bullet, 38.4, 555.4],
          [...bullet, 38.4, 619.5],
        ],
        fade: true,
      },
    ],
  },
  'task-scenarios': {
    title: 'Check tasks against your specs',
    text: 'Open a task to read the scenarios it names, down to their steps.',
    panels: [
      { state: 'requirements', images: [[...dot, 18.1, 222.1]], fade: true },
      {
        state: 'scenarios',
        images: [
          [...dot, 18.1, 222.1],
          [...bullet, 67.5, 499],
          [...bullet, 67.5, 539],
          [...bullet, 67.5, 579],
        ],
        fade: true,
      },
    ],
  },
  sessions: {
    title: 'Know which agent needs you',
    text: 'Every open session, how it is doing, and the changes it works on.',
    panels: [
      {
        state: 'sessions',
        images: [
          [...dot, 143.5, 285.2],
          [...dot, 310.3, 407.6],
          [...dot, 54.9, 488],
        ],
      },
      {
        state: 'session',
        images: [
          [...dot, 18.1, 222.1],
          [...dot, 310.3, 521.2],
        ],
      },
    ],
  },
  'light-theme': {
    theme: 'light',
    title: 'Light or dark',
    text: 'The panel follows the theme you chose for Orca.',
    panels: [
      {
        state: 'costs',
        images: [
          [...dot, 143.5, 285.2],
          [...dot, 310.3, 407.6],
        ],
      },
      { state: 'change', images: [[...dot, 310.3, 569.4]] },
    ],
  },
}
/** The canvas of those pictures in its own pixels, and how many pixels wide one is, unless it says otherwise. */
const canvas = { width: 1200, height: 750, pixels: 1920 }
/**
 * The icon on the cover, on that canvas: at this size, each pixel of its file is one of the picture's, and it starts at
 * a whole one, so it stays sharp.
 */
const coverIcon = { size: 384, left: 777, top: 318 }
/** The four colors of the book in `images/icon.svg`, and where each stands on the covers' canvas, in percent. */
const book = [
  ['#6ee7b7', 32],
  ['#7dd3fc', 54],
  ['#c4b5fd', 78],
  ['#f5b8f0', 100],
]
/**
 * The canvas of the two covers, the directory's, which is dark, and the README's, by theme: the indigo of the icon's
 * square in the top left `corner`, then the colors of its book. Each has its share of the color, in percent, and the
 * rest is the `base`, which mutes it: that indigo, or in light nearly white. `light` lies behind the icon and sets its
 * dark square off from the canvas, `edge` is the line around a panel, and `text` the directory's sentence.
 */
const coverBack = {
  dark: {
    corner: '#1e1b4b',
    base: '#1e1b4b',
    shares: [28, 36, 42, 46],
    light: '#c4b5fd4d',
    edge: '#c4b5fd80',
    text: '#e6e6f2',
  },
  light: {
    corner: 'color-mix(in oklab,#1e1b4b 14%,#f3f2fb)',
    base: '#f3f2fb',
    shares: [34, 34, 42, 42],
    light: '#ffffff80',
    edge: '#1e1b4b26',
  },
}
/** Where the panel behind the cover's icon stands, how much it is enlarged, and its height in its own pixels. */
const coverPanel = { left: 620, top: 72, zoom: 1.4, height: 430 }
/** How large a panel is on that canvas, 1 being its own size: a bit smaller, to leave the texts more room. */
const panelZoom = 0.9
/**
 * The most of a panel's height that shows there, in the panel's own pixels: what Orca's window leaves at a UI zoom of
 * 158%. A higher window shows more rows, but `images` has none of theirs, so their placeholders would show.
 */
const panelHeight = 678
/** The most that Orca lets a plugin's cover weigh, in bytes, and that a screenshot, which may be larger, keeps to. */
const heaviestListed = 1024 * 1024
/**
 * The colors around the panels, by theme: the canvas, its glow, the title, the text, a panel's own and its border. The
 * canvas and its glow follow the plugin's icon, which the directory's cover shows.
 */
const canvases = {
  dark: {
    back: '#0b0b16',
    glow: '#4c1d95',
    title: '#ffffff',
    text: '#adaec4',
    panel: '#020409',
    line: '#ffffff24',
    shadow: '#000000b0',
  },
  light: {
    back: '#ecebf6',
    glow: '#d6ccfb',
    title: '#15122e',
    text: '#514e6b',
    panel: '#f6f8fa',
    line: '#00000018',
    shadow: '#15122e30',
  },
}
/**
 * The picture that the README opens with, `images/manual/cover-<theme>.png`: the panels of the directory's picture
 * "light-theme", in either theme, on the canvas of the directory's cover, with the icon in front of the second panel's
 * lower right corner. It has no title and no sentence, as the README has its own right above it, and is as wide as the
 * README's other pictures, about as wide as GitHub shows a README, so the panels' text keeps its size there. The second
 * panel goes on below the picture's edge, which falls between two of its rows. `left`, `top` and `gap` say where the
 * panels stand. The first one stays whole, as the directory's cover is cut from it.
 */
const cover = {
  width: 840,
  height: 500,
  left: 40,
  top: 34,
  gap: 22,
  icon: { size: 204, left: 612, top: 268 },
  panels: listing['light-theme'].panels,
}
/** The most that picture may weigh, in bytes: more than the others, for two panels on a canvas of many colors. */
const heaviestCover = 2.5 * heaviest
/** Orca's own font, which the titles are set in. Its file's name has a hash that differs by release. */
const fonts =
  process.env.ORCA_FONTS
  ?? '/Applications/Orca.app/Contents/Resources/app.asar.unpacked/out/renderer/assets'

/** Whether the person was asked to hide Orca's window. */
let asked = false
/** The pictures that weigh too much, told once all are made. */
const heavy = []

// Both kinds have a picture named "sessions", so the directory's go by "listing/<name>".
const listed = Object.keys(listing).map((name) => `listing/${name}`)
const known = ['cover', ...Object.keys(pictures), ...listed]
const asks = process.argv.slice(2)
const names = asks.flatMap((name) => (name === 'listing' ? listed : [name]))
const unknown = names.filter((name) => !known.includes(name))
if (unknown.length > 0)
  fail(
    `no picture named ${unknown.join(', ')}. There are: ${known.join(', ')}, and listing for all of the directory's`
  )

const folder = mkdtempSync(join(tmpdir(), 'openspec-logbook-pictures-'))
try {
  mkdirSync(join(root, 'images/manual'), { recursive: true })
  mkdirSync(join(root, 'images/listing'), { recursive: true })
  for (const name of names.length > 0 ? names : known)
    if (listed.includes(name)) await makeListed(name.slice('listing/'.length))
    else
      for (const theme of Object.keys(themes))
        await (name === 'cover' ? makeCover(theme) : make(name, theme))
  if (heavy.length > 0)
    throw new Error(`too heavy, so crop them tighter: ${heavy.join(', ')}`)
} catch (error) {
  fail(error.message)
} finally {
  rmSync(folder, { recursive: true, force: true })
}

/** Writes one picture of the README's, and says how large it is. */
async function make(name, theme) {
  const shot = await shoot(`readme, ${name}`, theme)
  const scale = shot.width / width
  const { height } = pictures[name]
  if ((pictures[name].top + height) * scale > shot.height + 1)
    throw new Error(
      `Orca's window is too low for all of "${name}": set its UI zoom to 158%, or less`
    )
  await save({
    file: `images/manual/${name}-${theme}.png`,
    html: draw(name, theme, shot),
    size: [width, height],
    scale,
    sharpness: scale,
    most: heaviest,
  })
}

/** Writes the picture that the README opens with, and says how large it is. */
async function makeCover(theme) {
  const shots = await shootPanels(cover.panels, theme)
  const scale = shots[0].width / width
  await save({
    file: `images/manual/cover-${theme}.png`,
    html: drawCover(theme, shots, scale),
    size: [cover.width, cover.height],
    scale,
    sharpness: scale,
    most: heaviestCover,
  })
}

/** Writes one picture of the directory's page, and says how large it is. */
async function makeListed(name) {
  const { panels, theme = 'dark', pixels = canvas.pixels } = listing[name]
  const shots = await shootPanels(panels, theme)
  await save({
    file: `images/listing/${name}.png`,
    html:
      name === 'cover'
        ? drawListedCover(theme)
        : drawListed(name, theme, shots),
    size: [canvas.width, canvas.height],
    scale: pixels / canvas.width,
    sharpness:
      shots.length > 0
        ? Math.min(...shots.map((shot) => shot.width / width))
        : undefined,
    most: heaviestListed,
  })
}

/**
 * Has Chrome take a picture of the page `html`, `scale` pixels for each of its own, and says how large the `file` is.
 * `sharpness` is how many pixels Orca's shot had for each of the panel's, none for a picture without a panel, and
 * `most` the bytes the file may have.
 */
async function save({ file, html, size, scale, sharpness, most }) {
  const page = join(folder, `${file.replaceAll('/', '-')}.html`)
  writeFileSync(page, html)
  await run(chrome, [
    '--headless=new',
    `--user-data-dir=${join(folder, 'chrome')}`,
    '--hide-scrollbars',
    `--force-device-scale-factor=${scale}`,
    '--default-background-color=00000000',
    `--window-size=${size.join(',')}`,
    `--screenshot=${join(root, file)}`,
    pathToFileURL(page).href,
  ])
  const bytes = statSync(join(root, file)).size
  const soft =
    sharpness < sharp
      ? ", too soft: set Orca's UI zoom to 158% and make it again"
      : ''
  const panel = sharpness
    ? `, ${sharpness.toFixed(2)} pixels for each of the panel's${soft}`
    : ''
  process.stdout.write(`${file}: ${Math.round(bytes / 1024)} KB${panel}\n`)
  if (bytes > most) heavy.push(`${file} (over ${most / 1024} KB)`)
}

/**
 * Waits until no other shot is being taken, such as another session's: Orca can swap two taken at the same moment. The
 * brackets keep the pattern from matching the `pgrep` of another run of this script, or both would wait in vain.
 */
async function alone() {
  for (let tenths = 0; tenths < 600; tenths++) {
    const others = await run('pgrep', ['-f', 'plugin sho[t]']).catch(() => null)
    if (!others) return
    await sleep(100)
  }
  throw new Error('another `orca plugin shot` has run for a minute')
}

/**
 * Takes the shot of the panel's state named `state`, once no other shot is being taken. One that comes in the other theme is
 * another's, swapped all the same, and is taken again.
 */
async function shoot(state, theme) {
  const path = join(folder, `${state}-${theme}-shot.png`)
  const args = ['plugin', 'shot', '.', '--scenario', state]
  args.push('--width', String(width), '--theme', theme, '--out', path, '--json')
  for (let tries = 0; tries < 3; tries++) {
    await alone()
    const shot = await whileHidden(args)
    if (shot.errors?.length > 0 || shot.settled === false)
      throw new Error(`the panel didn't draw "${state}" without errors`)
    if (shot.theme === theme) return { ...shot, path }
  }
  throw new Error(`Orca gave no ${theme} shot of "${state}"`)
}

/** Takes the shots of the whole panels that a picture shows side by side, one after the other. */
async function shootPanels(panels, theme) {
  const shots = []
  for (const { state } of panels)
    shots.push(await shoot(`listing, ${state}`, theme))
  return shots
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

/** Where a box of the panel's stands in a crop that starts at `top`, as CSS. */
function place([left, y, w, h], top) {
  return `left:${left}px;top:${y - top}px;width:${w}px;height:${h}px`
}

/**
 * The images over their placeholders, in an element whose `--shot` is the shot. Each lies on a piece of the panel's
 * empty left margin, enlarged until it is one color, which covers its placeholder.
 */
function overlay(images, theme, top) {
  const image = ([file, size, x, y]) => {
    const at = place([x - size / 2, y - size / 2, size, size], top)
    const cover = `-300px ${-y * 100}px/${width * 100}px auto var(--shot)`
    const url = data(join(root, file.replace('<theme>', theme)))
    return `<i style="${at};background:${cover}"></i><img src="${url}" style="${at}">`
  }
  return images.map(image).join('')
}

/**
 * The page that Chrome takes a picture of for the README: the shot, the images over it, and the boxes with their
 * numbers. The crop starts at a whole pixel of the shot, or all of it would be blurred.
 */
function draw(name, theme, shot) {
  const { height, marks, images } = pictures[name]
  const { mark, digit } = themes[theme]
  const scale = shot.width / width
  const top = Math.round(pictures[name].top * scale) / scale
  const box = ([left, y, w, h, corner = 'right'], n) =>
    `<div class="mark" style="${place([left, y, w, h], top)}"><b style="${corner}:-8px">${n + 1}</b></div>`
  return `<!doctype html><meta charset="utf-8"><style>
:root{--shot:url(${data(shot.path)})}
body{margin:0}
main{position:relative;width:${width}px;height:${height}px;overflow:hidden;border-radius:8px;background:0 ${-top}px/${width}px auto no-repeat var(--shot)}
main>*{position:absolute;box-sizing:border-box}
.mark{border:1.5px solid ${mark};border-radius:2px}
.mark b{position:absolute;top:-8px;width:16px;height:16px;border-radius:8px;background:${mark};color:${digit};font:bold 10px/16px Arial;text-align:center}
</style><main>${overlay(images, theme, top)}${marks.map(box).join('')}</main>`
}

/**
 * A whole panel, from its shot, as an element that `panelStyle()` styles: at most `most` high, and with more CSS of its
 * own in `at`. The last row of a shot's pixels can show a sliver of Orca's window behind the panel, so two are left out.
 */
function drawPanel({ panel, shot, theme, most = Infinity, at = '' }) {
  const { images, fade } = panel
  const height = Math.min(((shot.height - 2) * width) / shot.width, most)
  return `<section${fade ? ' class="fade"' : ''} style="--shot:url(${data(shot.path)});height:${height}px;${at}">${overlay(images, theme, 0)}</section>`
}

/** The CSS of the whole panels, on a canvas of these colors. */
function panelStyle(color) {
  return `section{position:relative;flex:none;width:${width}px;overflow:hidden;border-radius:12px;background:0 0/${width}px auto no-repeat var(--shot);box-shadow:0 0 0 1px ${color.line},0 24px 60px ${color.shadow}}
section:first-of-type{z-index:1}
section>*{position:absolute}`
}

/** The canvas of a cover, as CSS: its colors, and the light behind the icon, whose `middle` is given, `reach` wide. */
function coverCanvas(theme, middle, reach) {
  const { corner, base, shares, light } = coverBack[theme]
  const muted = book.map(
    ([hue, at], n) => `color-mix(in oklab,${hue} ${shares[n]}%,${base}) ${at}%`
  )
  return `radial-gradient(circle ${reach}px at ${middle},${light} 30%,transparent),linear-gradient(120deg,${corner} 4%,${muted.join(',')})`
}

/**
 * The page that Chrome takes a picture of for the README's cover: the whole panels, each from a whole pixel of the
 * picture on, or all of it would be blurred, and the icon. The second panel's color lies over its words around the
 * icon, so that it cuts none of them. The corners are round, as those of the README's other pictures are.
 */
function drawCover(theme, shots, scale) {
  const { left, top, gap, panels, icon: at } = cover
  const color = canvases[theme]
  const whole = (n) => Math.round(n * scale) / scale
  const x = (n) => whole(left + n * (width + gap))
  const draw = (panel, n) =>
    drawPanel({
      panel,
      shot: shots[n],
      theme,
      at: `position:absolute;left:${x(n)}px;top:${whole(top)}px`,
    })
  const middle = at.left + at.size / 2
  const center = at.top + at.size / 2
  return `<!doctype html><meta charset="utf-8"><style>
body{margin:0}
main{position:relative;width:${cover.width}px;height:${cover.height}px;overflow:hidden;border-radius:12px;background:${coverCanvas(theme, `${middle}px ${center}px`, 420)}}
${panelStyle(color)}
section{box-shadow:0 0 0 1px ${coverBack[theme].edge},0 20px 50px ${color.shadow}}
i{position:absolute;left:${x(1)}px;top:${whole(top)}px;width:${width}px;height:${cover.height}px;border-radius:12px;background:radial-gradient(circle at ${middle - x(1)}px ${center - whole(top)}px,${color.panel} 108px,transparent 160px)}
main>img{position:absolute;left:${at.left}px;top:${at.top}px;width:${at.size}px;height:${at.size}px;border-radius:22.66%;box-shadow:0 20px 50px ${color.shadow}}
</style><main>${panels.map(draw).join('')}<i></i><img src="${data(join(root, icon[0]))}"></main>`
}

/**
 * The page that Chrome takes a picture of for the directory: the title and its sentence, in a column of 432px, and the
 * whole panels.
 */
function drawListed(name, theme, shots) {
  const { title, text, panels } = listing[name]
  const color = canvases[theme]
  const draw = (panel, n) =>
    drawPanel({ panel, shot: shots[n], theme, most: panelHeight })
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Geist;font-weight:100 900;src:url(${font()})}
body{margin:0;font-family:Geist,sans-serif}
main{display:flex;align-items:center;gap:18px;box-sizing:border-box;width:${canvas.width}px;height:${canvas.height}px;padding:0 36px 0 52px;overflow:hidden;background:radial-gradient(900px 620px at 0 100%,${color.glow}66,transparent),${color.back}}
header{flex:1;padding-right:14px}
h1{margin:0;color:${color.title};font-size:70px;font-weight:650;line-height:1.04;letter-spacing:-.03em;text-wrap:balance}
p{margin:22px 0 0;color:${color.text};font-size:34px;line-height:1.28;text-wrap:pretty}
${panelStyle(color)}
section{zoom:${panelZoom}}
.fade::after{content:'';position:absolute;inset:auto 0 0;height:56px;background:linear-gradient(transparent,${color.panel})}
</style><main><header><h1>${title}</h1><p>${text}</p></header>${panels.map(draw).join('')}</main>`
}

/**
 * The page that Chrome takes a picture of for the directory's cover: the plugin's name and its sentence, larger than the
 * other pictures' and below the "Installed" badge, and the icon in front of the panel's lower right corner. The panel
 * fades out toward the texts, and its words alone, not its surface, toward the icon, so that it cuts none of them.
 */
function drawListedCover(theme) {
  const { title, text } = listing.cover
  const { size, left, top } = coverIcon
  const color = canvases[theme]
  const middle = `${left + size / 2}px ${top + size / 2}px`
  const { edge, text: textColor } = coverBack[theme]
  const shot = data(join(root, `images/manual/cover-${theme}.png`))
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Geist;font-weight:100 900;src:url(${font()})}
body{margin:0;font-family:Geist,sans-serif}
main{position:relative;display:flex;align-items:center;box-sizing:border-box;width:${canvas.width}px;height:${canvas.height}px;padding:40px 0 0 64px;overflow:hidden;background:${coverCanvas(theme, middle, 560)}}
header{position:absolute;width:500px}
h1{margin:0;color:${color.title};font-size:92px;font-weight:650;line-height:1.02;letter-spacing:-.035em}
p{margin:26px 0 0;color:${textColor};font-size:36px;line-height:1.28;text-wrap:pretty}
img{position:absolute;left:${left}px;top:${top}px;width:${size}px;height:${size}px;border-radius:22.66%;box-shadow:0 30px 70px ${color.shadow}}
.panel,.words{position:absolute;inset:0}
.panel{mask:linear-gradient(90deg,transparent 47%,#000 60%)}
.words{mask:radial-gradient(circle at ${middle},transparent 205px,#000 290px)}
b{position:absolute;left:${coverPanel.left}px;top:${coverPanel.top}px;width:${width}px;height:${coverPanel.height}px;transform-origin:0 0;transform:scale(${coverPanel.zoom});border-radius:12px}
.panel>b{background:${color.panel};box-shadow:0 0 0 1px ${edge},0 20px 50px ${color.shadow}}
.words>b{background:${-cover.left}px ${-cover.top}px/${cover.width}px ${cover.height}px no-repeat url(${shot})}
</style><main><div class="panel"><b></b><div class="words"><b></b></div></div><header><h1>${title}</h1><p>${text}</p></header><img src="${data(join(root, icon[0]))}"></main>`
}

/** Orca's font as a URL that holds it. */
function font() {
  const file = readdirSync(fonts).find((name) =>
    /^Geist-Variable-.*\.woff2$/.test(name)
  )
  if (!file) throw new Error(`no Geist font in ${fonts}: set ORCA_FONTS`)
  return `data:font/woff2;base64,${readFileSync(join(fonts, file), 'base64')}`
}

/** A PNG file as a URL that holds it, so the page needs no other file. */
function data(path) {
  return `data:image/png;base64,${readFileSync(path, 'base64')}`
}

function fail(message) {
  process.stderr.write(`pnpm run pictures: ${message}\n`)
  process.exit(1)
}
