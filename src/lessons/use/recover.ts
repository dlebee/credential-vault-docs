import type { Lesson } from '../types.ts'
import { shot } from '../../ui/shot.ts'

export const recover: Lesson = {
  id: 'use/recover',
  title: 'Recover your vaults',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Everyday</span>
      <h1>Recover your <span class="grad">vaults</span></h1>
      <p class="lead">If Touch ID no longer opens your vaults, your 12 recovery words bring all of them back at once.</p>

      <h2 id="when"><span class="step">1</span>When you need it</h2>
      <p>Touch ID changed (you removed and re-added fingerprints), or it was reset. The app then says: <i>Your
      fingerprints changed, so Touch ID can no longer open your vaults. Use Recover vaults with your recovery code.</i>
      While Touch ID still works, recovery is refused: there is nothing to recover.</p>

      <h2 id="how"><span class="step">2</span>Recover</h2>
      <p>Settings → <b>Recovery</b> → <b>Recover vaults…</b> (or <b>Recover vaults…</b> on the first screen). A native
      window asks for your 12 words, in order, separated by spaces. The first four letters of each word are enough.</p>
      ${shot('recovery-settings.png', 'Settings, Recovery: Recover vaults, New recovery code with Make a new code, and Destroy all vaults.', 'Settings → Recovery.')}
      <p>On success the app says <i>Recovered 2 vaults</i>, and Touch ID opens them again. Your vaults, plugins and
      sign-ins are as you left them.</p>

      <div class="callout warn"><strong class="t">Then make a new code</strong>
      <p>Recovering doesn’t replace your words. If you think anyone else saw them, press <b>Make a new code…</b> and back
      up the new one the same way as the first.</p></div>

      <h2 id="new-mac"><span class="step">3</span>A new Mac</h2>
      <p>Recovery needs your vaults’ files, the <code>~/.cv</code> folder. Copy it from the old Mac first (with the app
      quit), then use <b>Recover vaults…</b>. Without those files there is nothing to bring back, and you start fresh:
      each plugin just signs in again.</p>
      <div class="callout"><strong class="t">Not tested end to end yet</strong>
      <p>Moving vaults to another Mac this way follows from how recovery works, but it hasn’t been tried on two real Macs
      yet. Keep your logins reachable another way until it has.</p></div>`
  },
}
