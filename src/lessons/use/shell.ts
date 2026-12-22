import type { Lesson } from '../types.ts'
import { labHTML, runLab, cls, type Beat } from '../../ui/lab.ts'

const svg = `<svg class="viz" viewBox="0 0 720 180" role="img" aria-label="A vault shell is a terminal inside the vault, with every plugin's tools and sign-ins. It closes when the vault locks.">
  <g class="box on" id="vault"><rect x="160" y="20" width="400" height="140" rx="14"/></g>
  <text x="360" y="48" text-anchor="middle" class="label">vault work · Shell 1</text>
  <text x="360" y="80" text-anchor="middle" class="sub">az · gh · git · kubectl · doctl · linode-cli · k9s</text>
  <text x="360" y="104" text-anchor="middle" class="tiny">every sign-in in the vault</text>
  <text x="360" y="140" text-anchor="middle" class="phase" id="phase">open</text>
</svg>`

const beats: Beat[] = [
  { say: 'Every plugin’s tool is on the path, already signed in.', cmd: 'gh api user --jq .login', admin: true, out: ['octocat'], hold: 1800 },
  { say: 'kubectl knows every cluster in the vault, as vault/cluster contexts.', cmd: 'kubectl get nodes --context work/aks-prod', admin: true, out: ['NAME                       STATUS   ROLES    AGE   VERSION', 'aks-system-12345678-vmss0  Ready    <none>   9d    v1.31.2'], hold: 2200 },
  { say: 'When the vault locks, its shells close.', draw: (s) => cls(s, '#vault', 'bad', 'on'), hold: 2400 },
]

export const shell: Lesson = {
  id: 'use/shell',
  title: 'The vault shell',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Everyday</span>
      <h1>The vault <span class="grad">shell</span></h1>
      <p class="lead">A <strong>shell</strong> is a terminal inside a vault. It has every plugin’s tools and every sign-in
      in that vault, which is why it is off until you turn it on.</p>

      <h2 id="on"><span class="step">1</span>Turn shells on</h2>
      <p>On the vault’s <b>Settings</b> tab, switch on <b>Shells</b>. The prompt says <i>A shell can use every sign-in in
      it</i>. A <b>Shells</b> tab appears; <b>+ New shell</b> opens one (up to 8). The first one takes a moment: it installs
      bash and the usual tools in the vault.</p>

      <h2 id="use"><span class="step">2</span>Use it</h2>
      ${labHTML('lab-shell', 'Tools that are already signed in', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>You ran the real CLIs where the logins live. Nothing you type there touches your Mac’s home folder.</p></div>

      <h2 id="terminal"><span class="step">3</span>From your own Terminal</h2>
      <p>The app’s helper <code>cv</code> opens the same shell in Terminal, after your approval:</p>
      <pre>cv shell work</pre>
      <p>The helper is inside the app, at <code>Credential Vault.app/Contents/MacOS/cv</code>.</p>

      <div class="callout warn"><strong class="t">Turn it off when you’re done</strong>
      <p>Switching <b>Shells</b> off closes every open shell in that vault.</p></div>`
    return runLab(root, 'lab-shell', beats)
  },
}
