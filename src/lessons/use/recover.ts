import type { Lesson } from '../types.ts'
import { shot } from '../../ui/shot.ts'

export const recover: Lesson = {
  id: 'use/recover',
  title: 'Recover your vaults',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Everyday</span>
      <h1>Recover your <span class="grad">vaults</span></h1>
      <p class="lead">If Touch ID stops opening your vaults, your 12 recovery words bring all of them back at once.</p>

      <h2 id="when"><span class="step">1</span>When you need it</h2>
      <div class="table"><table>
        <tr><th>What happened</th><th>What to do</th></tr>
        <tr><td>Your fingerprints changed, or Touch ID was reset</td><td>Recover, below. The app says <i>Your fingerprints changed, so Touch ID can no longer open your vaults</i></td></tr>
        <tr><td>You lost a security key, and have another key or method</td><td>No recovery needed. Unlock with the other one, then remove the lost key on <a href="#/use/unlock-methods">Unlock methods</a></td></tr>
        <tr><td>Your only method was a security key or your Mac password, and it’s gone</td><td>The app can’t recover this yet, even with the right words</td></tr>
      </table></div>
      <p>While Touch ID still works, recovery is refused: there is nothing to recover.</p>

      <div class="callout warn"><strong class="t">What recovery can’t do yet</strong>
      <p>Recovery makes a new Touch ID key to replace the old one. It can’t replace a lost security key or a Mac password
      key, and it needs a Mac with working Touch ID. If you don’t use Touch ID, keep two methods, or two security
      keys, so you never depend on the words alone.</p></div>

      <h2 id="how"><span class="step">2</span>Recover</h2>
      <p>Settings → <b>Recovery</b> → <b>Recover vaults…</b> (or <b>Recover vaults…</b> on the first screen). A native
      window asks for your 12 words, in order, separated by spaces. The first four letters of each word are enough.</p>
      ${shot('recovery-settings.png', 'Settings, Recovery: Recover vaults, New recovery code with Make a new code, Trust changed files, and Destroy all vaults.', 'Settings → Recovery.')}
      <p>On success the app says <i>Recovered 2 vaults</i>, and Touch ID opens them again. Your vaults, plugins and
      sign-ins are as you left them.</p>

      <div class="callout warn"><strong class="t">Then make a new code</strong>
      <p>Recovering doesn’t replace your words. If you think anyone else saw them, press <b>Make a new code…</b> and back
      up the new one the same way as the first.</p></div>

      <h2 id="new-mac"><span class="step">3</span>A new Mac</h2>
      <p>This works only if Touch ID was one of your methods. Recovery needs your vaults’ files, the <code>~/.cv</code> folder. Copy it from the old Mac first (with the app
      quit), then press <b>Recover vaults…</b> on the new one. Without those files there is nothing to bring back, and you start fresh:
      each plugin just signs in again.</p>
      <div class="callout"><strong class="t">Not tested end to end yet</strong>
      <p>Moving vaults to another Mac this way follows from how recovery works, but it hasn’t been tried on two real Macs
      yet. Keep your logins reachable another way until it has.</p></div>

      <h2 id="trust"><span class="step">4</span>“Trust changed files”</h2>
      <p>Use <b>Trust changed files…</b> on the same page with care. The app refuses plugin, rule and settings files that another
      program changed. If that was you, for example after restoring a backup, this lists the files and trusts them as they
      are now, with your approval. If it wasn’t you, don’t trust them.</p>`
  },
}
