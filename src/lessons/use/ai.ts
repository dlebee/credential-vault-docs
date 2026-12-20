import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 200" role="img" aria-label="A paired AI app can see vault names and ask to unlock one. Touch ID shows the app's name and its reason. The app never receives credentials; it uses your normal tools while the vault is open.">
  <g class="box on" id="ai"><rect x="14" y="60" width="160" height="80" rx="12"/></g>
  <text x="94" y="94" text-anchor="middle" class="label">Claude Code</text>
  <text x="94" y="116" text-anchor="middle" class="tiny">paired</text>
  <path class="wire" id="w1" d="M174 100 L260 100"/>
  <g class="box ghost" id="touch"><rect x="260" y="40" width="250" height="120" rx="12"/></g>
  <text x="385" y="72" text-anchor="middle" class="label">Touch ID</text>
  <text x="385" y="98" text-anchor="middle" class="tiny">unlock vault "work" for 15 minutes</text>
  <text x="385" y="116" text-anchor="middle" class="tiny">because Claude Code asked:</text>
  <text x="385" y="134" text-anchor="middle" class="tiny">"run kubectl get pods"</text>
  <path class="wire" id="w2" d="M510 100 L570 100"/>
  <g class="box ghost" id="vault"><rect x="570" y="50" width="136" height="100" rx="14"/></g>
  <text x="638" y="94" text-anchor="middle" class="label">vault work</text>
  <text x="638" y="120" text-anchor="middle" class="phase" id="phase">locked</text>
</svg>`

const beats: Beat[] = [
  { say: 'The paired app asks to unlock a vault, with a short reason.', draw: (s) => { on(s, '#w1'); cls(s, '#touch', 'warn', 'ghost') }, hold: 2400 },
  { say: 'Touch ID shows its name and reason. You decide.', draw: (s) => cls(s, '#touch', 'on', 'warn'), hold: 2000 },
  { say: 'The vault opens. The app uses your usual tools; it never sees a token.', draw: (s) => { on(s, '#w2'); cls(s, '#vault', 'on', 'ghost'); text(s, '#phase', 'open') }, hold: 2600 },
]

export const ai: Lesson = {
  id: 'use/ai',
  title: 'AI tools (MCP)',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Everyday</span>
      <h1>AI tools, without the <span class="grad">keys</span></h1>
      <p class="lead">Credential Vault has an MCP server. A paired AI app such as Claude Code can see which vaults exist
      and ask you to unlock one. It never gets credentials, tokens or command output from the vault.</p>

      <h2 id="on"><span class="step">1</span>Turn MCP on</h2>
      <p>Settings → <b>MCP</b> → <b>General</b>: switch MCP on (Touch ID). <i>Let paired apps see vault names</i>
      decides whether they see names or only open and locked.</p>

      <h2 id="pair"><span class="step">2</span>Pair an app</h2>
      ${shot('mcp.png', 'Settings, MCP, Paired apps: a Claude Desktop row with Install Claude Desktop extension, Pair a new app, and paired apps with Install Claude Code extension, Reveal code and Unpair.', 'Paired apps. The name you give appears in every unlock prompt it causes.')}
      <div class="table"><table>
        <tr><th>App</th><th>Do this</th></tr>
        <tr><td>Claude Code</td><td><b>Pair an app…</b> named Claude Code, then <b>Install Claude Code extension</b> on its row. New Claude Code sessions use it; in an open one, run <code>/mcp</code></td></tr>
        <tr><td>Claude Desktop</td><td><b>Install Claude Desktop extension</b>. It pairs itself (Touch ID the first time), then Claude asks you to confirm</td></tr>
        <tr><td>Other apps</td><td><b>Pair an app…</b>, then <b>Reveal code…</b> (Touch ID) and paste the code into the app</td></tr>
      </table></div>

      <h2 id="ask"><span class="step">3</span>When it asks</h2>
      ${labHTML('lab-ai', 'An unlock an AI app asked for', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>The app could only ask. Your touch opened the vault, the prompt said who asked and why, and the audit log
      recorded it. The extensions read their code from a file on your Mac; it never enters the model’s conversation.</p></div>

      <div class="callout warn"><strong class="t">Unpair what you don’t use</strong>
      <p><b>Unpair…</b> stops an app’s code at once. Turning MCP off refuses every app and keeps them listed.</p></div>`
    return runLab(root, 'lab-ai', beats)
  },
}
