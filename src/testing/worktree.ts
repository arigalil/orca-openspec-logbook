import { mkdir, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'

/** Runs `use` on a new temporary worktree folder holding `files` (path → text), and removes it after. */
export async function withWorktree(
  files: Record<string, string>,
  use: (path: string) => Promise<void>
): Promise<void> {
  const root = await mkdtemp(`${tmpdir()}/openspec-worker-`)
  try {
    for (const [path, text] of Object.entries(files)) {
      const full = `${root}/${path}`
      await mkdir(full.slice(0, full.lastIndexOf('/')), { recursive: true })
      await writeFile(full, text)
    }
    await use(root)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

/** Writes a file as if it had been saved at `at`, in milliseconds. */
export async function save(
  path: string,
  text: string,
  at: number
): Promise<void> {
  await mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  await writeFile(path, text)
  await utimes(path, new Date(at), new Date(at))
}

/**
 * Long enough for what comes next to have a later time, by the disk's clock too, and for the next look to take what came
 * before.
 */
export const moment = (): Promise<void> =>
  new Promise((done) => setTimeout(done, 30))

/** A `tasks.md` of four tasks, of which those with the numbers in `ticked` are done. */
export function tasksText(...ticked: string[]): string {
  const lines = ['1.1', '1.2', '1.3', '1.4'].map(
    (id) => `- [${ticked.includes(id) ? 'x' : ' '}] ${id} Do a part`
  )
  return ['# Tasks', '', '## 1. All of it', '', ...lines, ''].join('\n')
}
