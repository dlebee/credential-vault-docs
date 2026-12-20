import { marked } from 'marked'
import { appRepo, sdkRepo } from '../config.ts'
import type { Lesson } from '../lessons/types.ts'

/** Links in the markdown pages were written for the old site; map them to lessons. */
const linkMap: [RegExp, string][] = [
  [/\]\(\/write-plugin\/?(#[^)]*)?\)/g, '](#/build/tutorial)'],
  [/\]\(\/write-plugin\/([a-z-]+)(#[^)]*)?\)/g, '](#/build/$1)'],
  [/\]\(\/security(#[^)]*)?\)/g, '](#/security/protects)'],
  [/\]\(\/concepts(#[^)]*)?\)/g, '](#/security/how-it-works)'],
  [/\]\(\/plugins(#[^)]*)?\)/g, '](#/use/add-plugin)'],
  [/\]\(\/getting-started(#[^)]*)?\)/g, '](#/use/install)'],
]

function prepare(src: string): string {
  let s = src.replace(/<RepoLink kind="(sdk|app)"(?: path="([^"]*)")?>(.*?)<\/RepoLink>/g, (_m, kind, path, label) => {
    const base = kind === 'sdk' ? sdkRepo : appRepo
    const href = path ? `${base}/tree/main/${path.replace(/^\//, '')}` : base
    return `<a href="${href}" target="_blank" rel="noopener">${label}</a>`
  })
  for (const [re, to] of linkMap) s = s.replace(re, to)
  return s
}

/** A reference lesson drawn from one markdown page. */
export function mdLesson(id: string, title: string, eyebrow: string, src: string): Lesson {
  return {
    id,
    title,
    render(root) {
      const html = marked.parse(prepare(src), { async: false }) as string
      root.innerHTML = `<span class="eyebrow">${eyebrow}</span><div class="md">${html}</div>`
    },
  }
}
