import { Marked } from 'marked'
import hljs from 'highlight.js/lib/core'
import yaml from 'highlight.js/lib/languages/yaml'
import json from 'highlight.js/lib/languages/json'
import go from 'highlight.js/lib/languages/go'
import bash from 'highlight.js/lib/languages/bash'
import makefile from 'highlight.js/lib/languages/makefile'

hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('json', json)
hljs.registerLanguage('go', go)
hljs.registerLanguage('sh', bash)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('makefile', makefile)

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** Markdown with colored code blocks (YAML, JSON, Go, shell, make). */
const marked = new Marked({
  renderer: {
    code({ text, lang }) {
      const l = (lang ?? '').trim().split(/\s/)[0]
      const body = l && hljs.getLanguage(l) ? hljs.highlight(text, { language: l }).value : esc(text)
      const tag = l ? `<span class="lang">${esc(l)}</span>` : ''
      return `<pre class="hl-code">${tag}<code class="hljs language-${esc(l)}">${body}</code></pre>`
    },
  },
})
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
