import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const svg = `<svg class="viz" viewBox="0 0 720 220" role="img" aria-label="git clone on the Mac: the vault's block in ~/.gitconfig sends github.com to the vault's Git channel. Git asks GitHub CLI, inside the vault, for the token, and the request reaches GitHub. The token never reaches the Mac.">
  <g class="box on" id="mac"><rect x="14" y="70" width="140" height="80" rx="12"/></g>
  <text x="84" y="104" text-anchor="middle" class="label">git on the Mac</text>
  <text x="84" y="124" text-anchor="middle" class="tiny">no token</text>
  <path class="wire" id="w1" d="M154 110 L226 110"/>
  <g class="box" id="vault"><rect x="226" y="24" width="330" height="172" rx="14"/></g>
  <text x="391" y="48" text-anchor="middle" class="sub">vault work</text>
  <g class="box" id="git"><rect x="246" y="66" width="130" height="70" rx="10"/></g>
  <text x="311" y="96" text-anchor="middle" class="label">Git</text>
  <text x="311" y="116" text-anchor="middle" class="tiny">proxy</text>
  <path class="wire" id="w2" d="M376 101 L416 101"/>
  <g class="box ghost" id="ghcli"><rect x="416" y="66" width="124" height="70" rx="10"/></g>
  <text x="478" y="96" text-anchor="middle" class="label">GitHub CLI</text>
  <text x="478" y="116" text-anchor="middle" class="tiny" id="gh-s">signed in</text>
  <text x="391" y="170" text-anchor="middle" class="tiny hide" id="ask">git-credential for github.com</text>
  <path class="wire" id="w3" d="M556 110 L612 110"/>
  <g class="box ghost" id="gh"><rect x="612" y="78" width="96" height="64" rx="10"/></g>
  <text x="660" y="114" text-anchor="middle" class="label">GitHub</text>
</svg>`

const beats: Beat[] = [
  { say: 'With the switch on, a plain https://github.com URL goes to the vault.', cmd: 'git clone https://github.com/octo/app.git', draw: (s) => on(s, '#w1', '#vault', '#git'), hold: 1600 },
  { say: 'Git asks GitHub CLI, in the same vault, for a github.com credential.', draw: (s) => {
      on(s, '#w2'); cls(s, '#ghcli', 'on', 'ghost'); cls(s, '#ask', '', 'hide')
    }, hold: 2200 },
  { say: 'Git adds it and talks to GitHub. Your Mac only ever saw the vault’s local address.', draw: (s) => {
      on(s, '#w3'); cls(s, '#gh', 'on', 'ghost')
    }, out: ["Cloning into 'app'...", 'remote: Enumerating objects: 214, done.', 'Receiving objects: 100% (214/214), done.'], hold: 2400 },
  { say: 'A push is refused by the vault with 403 until you allow push for that host.', cmd: 'git push', draw: (s) => text(s, '#gh-s', 'push: denied'), hold: 2600 },
]

export const git: Lesson = {
  id: 'use/git',
  title: 'Git',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Plugins</span>
      <h1><span class="grad">Git</span> through the vault</h1>
      <p class="lead">The Git plugin lets <code>git</code> on your Mac clone, pull and push over HTTPS with credentials
      that stay in the vault. It asks for no hosts when you add it: the plugins that sign in to a git host bring it.</p>

      <h2 id="hosts"><span class="step">1</span>Where hosts come from</h2>
      <div class="table"><table>
        <tr><th>Plugin in the same vault</th><th>Brings</th><th>Credential</th></tr>
        <tr><td>GitHub CLI</td><td><code>github.com</code></td><td>the active account’s token</td></tr>
        <tr><td>Azure CLI</td><td><code>dev.azure.com</code>, <code>*.visualstudio.com</code></td><td>an Azure DevOps token from your Azure sign-in, refreshed before it expires</td></tr>
        <tr><td>None: your own server</td><td><b>Your own host</b>, in the same list</td><td>a token you paste, into the vault</td></tr>
      </table></div>
      <p>On the <b>Hosts</b> tab, press <b>Add a git source…</b>, pick where the sign-in comes from, then <b>Add
      source</b>. The app asks for your approval if the vault can’t reach that host yet. Each host has its own switch:
      off, git on your Mac uses its own login there.</p>
      ${shot('git-hosts.png', 'Git’s Hosts tab: a switch for git on this Mac, then Azure DevOps through Azure CLI and GitHub through GitHub CLI, both on with push denied, and an Add a git source button.', 'Under each host: the plugin and account that sign in, and whether push is allowed.')}

      <h2 id="include"><span class="step">2</span>Turn it on for your Mac</h2>
      <p>At the top of the <b>Hosts</b> tab, switch on <b>git on this Mac goes through this vault</b>, and approve. The app
      adds one marked block to <code>~/.gitconfig</code>, and the status turns ready. Switching it off removes that block
      and nothing else.</p>

      <h2 id="use"><span class="step">3</span>Use git as usual</h2>
      ${labHTML('lab-git', 'git clone, with a token you never see', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>The block in <code>~/.gitconfig</code> rewrote the GitHub URL to the vault’s local Git channel. Git asked GitHub CLI for the token over the
      vault’s own integration, used it, and never handed it back to your Mac.</p></div>

      <div class="callout warn"><strong class="t">Push is off at first</strong>
      <p>Press <b>Edit</b> next to a host, set <b>Push</b> to <i>allowed</i>, then <b>Save host</b>. Until then, <code>git push</code> to that
      host gets 403 from the vault. When the vault is locked, git can’t reach these hosts at all.</p></div>

      <h2 id="sign"><span class="step">4</span>Signing commits</h2>
      <p>The <b>Signing keys</b> tab makes SSH signing keys inside the vault. <b>Use to sign commits</b> sets git to sign
      with that key; the private half never leaves the vault.</p>

      <p>Next: your Kubernetes clusters.</p>`
    return runLab(root, 'lab-git', beats)
  },
}
