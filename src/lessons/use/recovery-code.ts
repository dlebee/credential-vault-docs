import type { Lesson } from '../types.ts'
import { labHTML, runLab, on, cls, text, type Beat } from '../../ui/lab.ts'
import { shot } from '../../ui/shot.ts'

// Example words only: the app draws real ones from the 2048-word BIP-39 list.
const svg = `<svg class="viz" viewBox="0 0 720 270" role="img" aria-label="The native Recovery words window: the 12 words are hidden until you press Show, then you tick that you wrote them down, press Continue, and type two of them back to check your copy.">
  <g class="box on" id="win"><rect x="20" y="14" width="500" height="242" rx="12"/></g>
  <text x="270" y="36" text-anchor="middle" class="sub">Recovery words</text>
  <text x="40" y="66" class="label" id="head">Write down your 12 recovery words</text>
  <text x="40" y="86" class="tiny" id="body">Keep them off this Mac: on paper, or a password manager.</text>
  <g id="grid">
  <text x="46" y="112" class="tiny">1.</text><text x="70" y="112" class="sub w" data-w="apple">•••••</text>
  <text x="164" y="112" class="tiny">2.</text><text x="188" y="112" class="sub w" data-w="river">•••••</text>
  <text x="282" y="112" class="tiny">3.</text><text x="306" y="112" class="sub w" data-w="candle">•••••</text>
  <text x="400" y="112" class="tiny">4.</text><text x="424" y="112" class="sub w" data-w="orbit">•••••</text>
  <text x="46" y="142" class="tiny">5.</text><text x="70" y="142" class="sub w" data-w="velvet">•••••</text>
  <text x="164" y="142" class="tiny">6.</text><text x="188" y="142" class="sub w" data-w="harbor">•••••</text>
  <text x="282" y="142" class="tiny">7.</text><text x="306" y="142" class="sub w" data-w="maple">•••••</text>
  <text x="400" y="142" class="tiny">8.</text><text x="424" y="142" class="sub w" data-w="sketch">•••••</text>
  <text x="46" y="172" class="tiny">9.</text><text x="70" y="172" class="sub w" data-w="tunnel">•••••</text>
  <text x="164" y="172" class="tiny">10.</text><text x="188" y="172" class="sub w" data-w="ember">•••••</text>
  <text x="282" y="172" class="tiny">11.</text><text x="306" y="172" class="sub w" data-w="quartz">•••••</text>
  <text x="400" y="172" class="tiny">12.</text><text x="424" y="172" class="sub w" data-w="glide">•••••</text>
  </g>
  <g class="box" id="show"><rect x="40" y="196" width="230" height="24" rx="7"/></g>
  <text x="155" y="212" text-anchor="middle" class="tiny" id="show-t">Show (make sure no one is watching)</text>
  <g class="box ghost" id="tick"><rect x="40" y="228" width="14" height="14" rx="3"/></g>
  <text x="62" y="240" class="tiny" id="tick-t">I've written it down somewhere that isn't this Mac</text>
  <g class="box ghost" id="cont"><rect x="420" y="224" width="84" height="24" rx="7"/></g>
  <text x="462" y="240" text-anchor="middle" class="tiny" id="cont-t">Continue</text>
  <g class="box ghost" id="paper"><rect x="548" y="40" width="152" height="196" rx="8"/></g>
  <text x="624" y="64" text-anchor="middle" class="label">your copy</text>
  <text x="624" y="84" text-anchor="middle" class="tiny">paper, or a password</text>
  <text x="624" y="98" text-anchor="middle" class="tiny">manager on your phone</text>
  <text x="566" y="126" class="sub hide" id="p1">1 apple   7 maple</text>
  <text x="566" y="146" class="sub hide" id="p2">2 river   8 sketch</text>
  <text x="566" y="166" class="sub hide" id="p3">3 candle  9 tunnel</text>
  <text x="566" y="186" class="tiny hide" id="p4">… all 12, in order</text>
  <text x="624" y="220" text-anchor="middle" class="phase" id="phase"></text>
</svg>`

const reveal = (s: SVGElement) => s.querySelectorAll<SVGTextElement>('.w').forEach((e) => (e.textContent = e.dataset.w ?? ''))

const beats: Beat[] = [
  {
    say: 'Get started opens a native window. Your words never appear on the app’s page.',
    draw: () => {},
    hold: 2200,
  },
  {
    say: 'Press Show only when no one can see your screen.',
    draw: (s) => {
      reveal(s)
      cls(s, '#show, #show-t', 'hide')
    },
    hold: 2000,
  },
  {
    say: 'Write all 12 words in order, away from this Mac.',
    draw: (s) => {
      on(s, '#paper')
      cls(s, '#paper', '', 'ghost')
      cls(s, '#p1, #p2, #p3, #p4', '', 'hide')
    },
    hold: 2600,
  },
  {
    say: 'Tick the box. Continue works only after Show and the tick.',
    draw: (s) => {
      cls(s, '#tick', 'on', 'ghost')
      cls(s, '#cont', 'on', 'ghost')
    },
  },
  {
    say: 'The check asks for two words by position. Type them from your copy, not from memory.',
    draw: (s) => {
      text(s, '#head', 'Check your backup')
      text(s, '#body', 'Type two of the words from your copy, not from memory.')
      cls(s, '#grid, #tick, #tick-t', 'hide')
      cls(s, '#show, #show-t', '', 'hide')
      text(s, '#show-t', 'Word 3: candle     Word 9: tunnel')
      text(s, '#cont-t', 'Confirm')
    },
    hold: 2600,
  },
  {
    say: 'Both match. Next you choose how to unlock. A wrong word starts over with new words.',
    draw: (s) => text(s, '#phase', '✓ checked'),
    hold: 2600,
  },
]

export const recoveryCode: Lesson = {
  id: 'use/recovery-code',
  title: 'Back up your recovery code',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Start</span>
      <h1>Back up your <span class="grad">recovery code</span></h1>
      <p class="lead">The first time you open the app, it makes one <strong>recovery code</strong>: 12 words. They bring
      back every vault if Touch ID stops opening them. Do this step properly. It takes two minutes.</p>
      <p><span class="who">done by <b>you</b> · once per Mac</span></p>

      <h2 id="why"><span class="step">1</span>What the words do</h2>
      <p>Normally one of your <a href="#/use/unlock-methods">unlock methods</a> opens your vaults. Touch ID’s key sits in
      this Mac’s Secure Enclave: on a new Mac, or after your fingerprints change, that key is gone. The 12 words replace
      it, so they open your vaults <em>without</em> any of your methods. Treat them like the keys to every vault at once.</p>
      ${shot('setup-welcome.png', 'The app’s first screen: Keep your CLI logins sealed, with Get started and Recover vaults buttons.', 'The first screen. <b>Get started</b> makes your code; <b>Recover vaults…</b> is for bringing vaults back on a new Mac.')}

      <h2 id="write"><span class="step">2</span>Write them down</h2>
      <p>Press <b>Get started</b>. The app’s page says <i>Continue in the window that opened</i>: the words are shown, and
      later typed, only in a separate macOS window, never on the page.</p>
      ${labHTML('lab-recovery', 'Writing down and checking your 12 words', svg, beats)}

      <div class="callout ok"><strong class="t">What just happened</strong>
      <p>You saw the words once and proved your copy is right. The app does not keep them: they are shown once and are not
      stored. Only your copy can recover your vaults now.</p></div>

      <h2 id="where"><span class="step">3</span>Where to keep them</h2>
      <div class="table"><table>
        <tr><th>Do</th><th>Don’t</th></tr>
        <tr><td>Paper, in order, somewhere safe at home</td><td>A screenshot, a photo, or a note on this Mac</td></tr>
        <tr><td>A password manager on your phone</td><td>Email, chat, or a file synced to the cloud from this Mac</td></tr>
        <tr><td>A second copy in another safe place</td><td>Anywhere someone who uses this Mac can read</td></tr>
      </table></div>

      <div class="callout warn"><strong class="t">About the Copy button</strong>
      <p>The window has a <b>Copy</b> button. The words then stay on the clipboard, and macOS may share it with your other
      Apple devices. If you use it, paste straight into your password manager, then copy something else.</p></div>

      <h2 id="check"><span class="step">4</span>Check your backup</h2>
      <p><b>Continue</b> leads to <i>Check your backup</i>: type the two words it asks for, by position, from your copy.
      A wrong answer starts over with new words, so nothing half-saved is left. After <b>Confirm</b>, the page asks you
      to <i>Choose how to unlock</i>. Nothing is saved until you have set up a method: the code waits 15 minutes for it.</p>

      <h2 id="later"><span class="step">5</span>Later</h2>
      <div class="table"><table>
        <tr><th>You want to</th><th>Where</th></tr>
        <tr><td>See the words again</td><td>You can’t. Make a new code instead: Settings → Recovery → <b>Make a new code…</b> (asks for your approval, retires the old one)</td></tr>
        <tr><td>Open your vaults on a new Mac</td><td><a href="#/use/recover">Recover your vaults</a></td></tr>
      </table></div>

      <p>Your code is safe. Next, choose how to unlock.</p>`
    return runLab(root, 'lab-recovery', beats)
  },
}
