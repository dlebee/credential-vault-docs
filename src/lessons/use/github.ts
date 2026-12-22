import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, off, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

const signSvg = `<svg class="viz" viewBox="0 0 720 210" role="img" aria-label="Signing in to GitHub: the plugin shows a device code; you enter it on github.com/login/device in your browser; the token lands in the vault and never on the Mac.">
  <g class="box on" id="tab"><rect x="14" y="40" width="220" height="130" rx="12"/></g>
  <text x="124" y="70" text-anchor="middle" class="label">GitHub CLI tab</text>
  <text x="124" y="104" text-anchor="middle" class="sub" id="code"></text>
  <text x="124" y="134" text-anchor="middle" class="tiny" id="tab-s">Sign in to GitHub</text>
  <path class="wire" id="w1" d="M234 105 L300 105"/>
  <g class="box ghost" id="web"><rect x="300" y="40" width="190" height="130" rx="12"/></g>
  <text x="395" y="70" text-anchor="middle" class="label">your browser</text>
  <text x="395" y="100" text-anchor="middle" class="tiny">github.com/login/device</text>
  <text x="395" y="130" text-anchor="middle" class="sub" id="web-s"></text>
  <path class="wire" id="w2" d="M490 105 L540 105"/>
  <g class="box ghost" id="vault"><rect x="540" y="40" width="166" height="130" rx="14"/></g>
  <text x="623" y="70" text-anchor="middle" class="label">vault work</text>
  <text x="623" y="104" text-anchor="middle" class="sub hide" id="tok">gh token</text>
  <text x="623" y="134" text-anchor="middle" class="tiny hide" id="tok2">stays here</text>
</svg>`

const signBeats: Beat[] = [
  { say: 'Press Sign in to GitHub. The tab shows a one-time code and a Copy button.', draw: (s) => {
      text(s, '#code', 'ABCD-1234'); text(s, '#tab-s', 'Waiting for you to approve')
    }, hold: 2200 },
  { say: 'Open github.com/login/device, enter the code, and approve.', draw: (s) => {
      on(s, '#w1'); cls(s, '#web', 'on', 'ghost'); text(s, '#web-s', 'Authorize ✓')
    }, hold: 2200 },
  { say: 'The token arrives in the vault. The tab says Signed in to GitHub as you.', draw: (s) => {
      on(s, '#w2'); cls(s, '#vault', 'on', 'ghost'); cls(s, '#tok, #tok2', '', 'hide'); text(s, '#tab-s', 'Signed in as octocat')
    }, hold: 2600 },
]

const ghSvg = `<svg class="viz" viewBox="0 0 720 200" role="img" aria-label="gh in Terminal: while vault work is open, gh uses the vault's sign-in, and the vault adds the real token on the way to GitHub. When it locks, gh goes back to your own login.">
  <g class="box on" id="term"><rect x="14" y="50" width="150" height="100" rx="12"/></g>
  <text x="89" y="88" text-anchor="middle" class="label">Terminal</text>
  <text x="89" y="110" text-anchor="middle" class="sub">gh</text>
  <path class="wire" id="w1" d="M164 100 L250 100"/>
  <g class="box" id="cfg"><rect x="250" y="64" width="170" height="72" rx="10"/></g>
  <text x="335" y="92" text-anchor="middle" class="sub" id="cfg-1">~/.config/gh</text>
  <text x="335" y="114" text-anchor="middle" class="tiny" id="cfg-2">your own login</text>
  <path class="wire" id="w2" d="M420 100 L480 100"/>
  <g class="box ghost" id="vault"><rect x="480" y="40" width="226" height="120" rx="14"/></g>
  <text x="593" y="72" text-anchor="middle" class="label">vault work</text>
  <text x="593" y="100" text-anchor="middle" class="tiny">adds the real token</text>
  <text x="593" y="140" text-anchor="middle" class="phase" id="phase">locked</text>
</svg>`

const ghBeats: Beat[] = [
  { say: 'You unlock vault work. The buddy says: gh in Terminal now uses work’s GitHub sign-in.', draw: (s) => {
      cls(s, '#vault', 'on', 'ghost'); text(s, '#phase', 'open'); text(s, '#cfg-2', 'points at the vault (no token)')
    }, hold: 2400 },
  { say: 'gh works as usual. Its requests go through the vault, which adds the token.', cmd: 'gh auth status', draw: (s) => on(s, '#w1', '#cfg', '#w2'),
    out: ['github.com', '  ✓ Logged in to github.com account octocat', '  - Active account: true'], hold: 2200 },
  { cmd: 'gh pr list', say: 'Any gh command works the same way.', out: ['Showing 2 of 2 open pull requests in octo/app'], hold: 2200 },
  { say: 'The vault locks. gh is back on your own login, and the buddy tells you.', draw: (s) => {
      off(s, '#w1', '#w2'); cls(s, '#vault', 'ghost', 'on'); text(s, '#phase', 'locked'); text(s, '#cfg-2', 'your own login')
    }, hold: 2600 },
]

export const github: Lesson = {
  id: 'use/github',
  title: 'GitHub CLI and gh',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Plugins</span>
      <h1>GitHub CLI and <span class="grad">gh</span></h1>
      <p class="lead">The GitHub CLI plugin signs in to GitHub inside the vault. While the vault is open, <code>gh</code>
      in your Mac’s Terminal uses that sign-in. The token itself never leaves the vault.</p>

      <h2 id="sign-in"><span class="step">1</span>Sign in</h2>
      ${labHTML('lab-gh-sign', 'A device code, approved in your browser', signSvg, signBeats)}
      ${shot('gh.png', 'The GitHub CLI tab signed in: an accounts table with login, scopes and state, and buttons Use this one, Sign out, Sign in to another account, Refresh, and the gh in Terminal switch.', 'Signed in. You can add more accounts and choose the active one.')}

      <h2 id="gh"><span class="step">2</span>Use gh in Terminal</h2>
      <p>There is nothing to set up: the switch <b>gh in Terminal uses <i>vault</i>’s sign-in</b> is on at first. When exactly one open vault has GitHub CLI, the app points <code>gh</code> on your
      Mac at it, and puts your own <code>gh</code> setup back when the vault locks.</p>
      ${labHTML('lab-gh', 'gh follows the open vault', ghSvg, ghBeats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p><code>gh</code> read a config with a placeholder token and an address on your Mac. The vault swapped in the real
      token, only for GitHub’s own addresses. Your own <code>~/.config/gh</code> was set aside and came back when the
      vault locked. Quitting the app also puts it back.</p></div>

      <div class="callout warn"><strong class="t">Two things gh can’t do this way</strong>
      <p><code>gh auth login</code> on the Mac doesn’t sign the vault in: sign in from the tab. And <code>gh repo clone</code>
      or a push uses <code>git</code>, which goes through the <a href="#/use/git">Git plugin</a>. If two open vaults both
      have GitHub CLI, <code>gh</code> uses your own login until one locks.</p></div>

      <p>Next: Git, so clone and push go through the vault too.</p>`
    const a = runLab(root, 'lab-gh-sign', signBeats)
    const b = runLab(root, 'lab-gh', ghBeats)
    return () => { a(); b() }
  },
}
