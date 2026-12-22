import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 220" role="img" aria-label="Adding a plugin: the app downloads its tools on the Mac and checks them against their checksums, then asks for your approval, then copies them into the vault and starts the plugin.">
  <g class="box on" id="gh"><rect x="14" y="70" width="140" height="80" rx="12"/></g>
  <text x="84" y="104" text-anchor="middle" class="label">GitHub release</text>
  <text x="84" y="124" text-anchor="middle" class="tiny">plugin + SHA256SUMS</text>
  <path class="wire" id="w1" d="M154 110 L230 110"/>
  <g class="box" id="mac"><rect x="230" y="60" width="180" height="100" rx="12"/></g>
  <text x="320" y="92" text-anchor="middle" class="label">your Mac</text>
  <text x="320" y="114" text-anchor="middle" class="sub" id="dl">downloading…</text>
  <g class="box ghost" id="bar"><rect x="250" y="128" width="140" height="10" rx="5"/></g>
  <path class="wire" id="w2" d="M410 110 L470 110"/>
  <g class="box ghost" id="touch"><rect x="470" y="78" width="64" height="64" rx="32"/></g>
  <text x="502" y="116" text-anchor="middle" class="label">◉</text>
  <path class="wire" id="w3" d="M534 110 L570 110"/>
  <g class="box ghost" id="vault"><rect x="570" y="40" width="136" height="140" rx="14"/></g>
  <text x="638" y="74" text-anchor="middle" class="label">vault work</text>
  <text x="638" y="110" text-anchor="middle" class="sub hide" id="v1">gh installed</text>
  <text x="638" y="130" text-anchor="middle" class="sub hide" id="v2">daemon running</text>
</svg>`

const beats: Beat[] = [
  { say: 'Pick a vault and press Add with Touch ID. Downloads start first, on the Mac.', draw: (s) => {
      on(s, '#w1'); cls(s, '#bar', 'warn', 'ghost'); text(s, '#dl', 'Downloading gh · 12 MB of 14 MB')
    }, hold: 2200 },
  { say: 'Each file is checked against the release’s SHA256SUMS. Then, and only then, you are asked.', draw: (s) => {
      cls(s, '#bar', 'on', 'warn'); text(s, '#dl', 'Downloads done and checked'); on(s, '#w2'); cls(s, '#touch', 'warn', 'ghost')
    }, hold: 2400 },
  { say: 'After your touch, the tools go into the vault and the plugin starts.', draw: (s) => {
      cls(s, '#touch', 'on', 'warn'); on(s, '#w3'); cls(s, '#vault', 'on', 'ghost'); cls(s, '#v1, #v2', '', 'hide')
    }, hold: 2600 },
]

export const addPlugin: Lesson = {
  id: 'use/add-plugin',
  title: 'Add a plugin',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Plugins</span>
      <h1>Add a <span class="grad">plugin</span></h1>
      <p class="lead">A <strong>plugin</strong> brings one tool into a vault: its program, its sign-in screen, and the
      stand-in files your Mac uses. You add only the ones you need, vault by vault.</p>

      <h2 id="catalog"><span class="step">1</span>Find it</h2>
      <p>Open <b>Plugin catalog</b> in the sidebar, or <b>+ Add plugin</b> on a vault’s Plugins tab. Every plugin is a
      GitHub release checked against its <code>SHA256SUMS</code>.</p>
      ${shot('catalog.png', 'The Plugin catalog: cards for Kubernetes, Azure CLI, GitHub CLI, Git, DigitalOcean and Linode, each with Add to a vault.', 'The six official plugins.')}

      <h2 id="read"><span class="step">2</span>Read what it asks for</h2>
      <p><b>Add to a vault…</b> opens a page that says, before anything happens:</p>
      <div class="table"><table>
        <tr><th>Section</th><th>Tells you</th></tr>
        <tr><td>Which vault</td><td>Where it goes. A locked vault is unlocked as part of the same approval</td></tr>
        <tr><td>Internet it may reach</td><td>Every host, and why: <i>the plugin needs it</i>. Some plugins may ask for more later, always with your approval</td></tr>
        <tr><td>What it brings</td><td>Its tools with their versions, optional tools, and the programs it runs in the vault</td></tr>
        <tr><td>Files it makes on your Mac</td><td>Each stand-in file, under <code>~/.cv/exports</code></td></tr>
      </table></div>

      <h2 id="add"><span class="step">3</span>Add it</h2>
      ${labHTML('lab-add', 'Download, check, then your approval', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>Slow downloads happened before you were asked, so approving is quick. The prompt named the plugin and
      the vault. The app then opened the plugin’s tab in that vault.</p></div>

      <h2 id="later"><span class="step">4</span>Update or remove</h2>
      <p>Each plugin tab has <b>Update</b> and <b>Remove</b>, both with your approval. An update that wants new hosts or
      tools lists them first. The catalog’s <b>Updates and development</b> section sets how often the app checks, and
      whether updates that ask for nothing new install by themselves. Removing a plugin removes its tools, sign-ins, files and rules from that vault; a cloud plugin
      signs out first.</p>

      <div class="callout warn"><strong class="t">Rules stay vault-wide</strong>
      <p>A host one plugin may reach can be reached by every plugin in the same vault. Keep unrelated work in separate
      vaults. See <a href="#/use/rules">Rules and activity</a>.</p></div>

      <p>Start with GitHub CLI: it makes <code>gh</code> and <code>git</code> on your Mac use the vault.</p>`
    return runLab(root, 'lab-add', beats)
  },
}
