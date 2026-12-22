import type { Lesson } from './types.ts'
import { shot } from '../ui/shot.ts'

export const home: Lesson = {
  id: '',
  title: 'Credential Vault Docs',
  render(root) {
    root.innerHTML = `
      <div class="hero">
        <span class="eyebrow" style="color:var(--mint)">Credential Vault docs</span>
        <h1>Your CLI logins, <span class="grad">sealed</span> on your Mac</h1>
        <p class="lead">Credential Vault keeps cloud, cluster and git logins in small encrypted VMs that open only when
        you say so, with Touch ID, your Mac password or a security key. gh, git and kubectl keep working as before. Every page here is short: a picture that moves, the real
        screens, and the commands to try.</p>
      </div>

      ${shot('vault-open.png', 'The Credential Vault window with an open vault named work, its time left, and Keep open longer and Lock buttons.', 'A vault, open for 15 minutes after one touch.')}

      <h2>Pick your door</h2>
      <div class="door">
        <a href="#/use/install"><code>the app</code><h3>Use</h3><p>Install, back up your recovery code, make a vault, add GitHub, Git, Kubernetes and your clouds.</p></a>
        <a href="#/security/how-it-works"><code>how</code><h3>Security</h3><p>Stand-ins on the Mac, logins in a locked VM, and what it doesn’t protect against.</p></a>
        <a href="#/build/tutorial"><code>SDK</code><h3>Build plugins</h3><p>Write a plugin for your own tool, and make plugins work together.</p></a>
      </div>

      <div class="callout warn"><strong class="t">Start with the recovery code</strong>
      <p>The first time the app opens, it gives you 12 words. They are the way back into your vaults if Touch ID
      stops opening them. <a href="#/use/recovery-code">Back them up properly</a> before anything else.</p></div>

      <div class="callout"><strong class="t">How to read a lesson</strong>
      <p>Each lesson has a <strong>WATCH</strong> panel: the picture and the terminal move together, and every command has a
      Copy button. <code>$</code> is your Mac’s Terminal; <code>#</code> is a shell inside a vault.</p></div>`
  },
}
