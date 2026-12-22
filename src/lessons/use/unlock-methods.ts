import type { Lesson } from '../types.ts'
import { shot } from '../../ui/shot.ts'

export const unlockMethods: Lesson = {
  id: 'use/unlock-methods',
  title: 'Unlock methods',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Start</span>
      <h1>Unlock <span class="grad">methods</span></h1>
      <p class="lead">An <strong>unlock method</strong> is how you prove it’s you: Touch ID, your Mac password, or a
      security key. You pick one during setup and can add more. They work for the whole app: any one of them opens every
      vault.</p>

      <h2 id="pick"><span class="step">1</span>The three methods</h2>
      <div class="table"><table>
        <tr><th>Method</th><th>What you do</th><th>Good to know</th></tr>
        <tr><td>Touch ID</td><td>Touch the sensor</td><td>Recommended. Its key can’t be copied off this Mac. It stops working if the fingerprints on this Mac change</td></tr>
        <tr><td>Mac password</td><td>Type your Mac’s login password in the system’s own window</td><td>Works on a Mac without Touch ID. Anyone who knows that password can open every vault on this Mac</td></tr>
        <tr><td>Security key</td><td>Plug it in and touch it, and type its PIN if it has one</td><td>Any FIDO2 key that supports <code>hmac-secret</code>, such as a YubiKey 5. Its secret stays on the key</td></tr>
      </table></div>
      ${shot('setup-method.png', 'Setup, Choose how to unlock: Touch ID marked Recommended, Mac password and Security key, each with a Use button.', 'Setup asks for your first method, right after your recovery code.')}

      <h2 id="add"><span class="step">2</span>Add another</h2>
      <p>Open <b>Unlock methods</b> in the sidebar and press <b>Add</b>. The app asks your current method once, then the
      new one. Your vaults and your recovery code stay as they are.</p>
      ${shot('unlock-methods.png', 'The Unlock methods page: Touch ID is the default, a note says only one method opens your vaults, and Mac password and Security key can be added.', 'The <b>Unlock methods</b> page.')}

      <div class="callout warn"><strong class="t">Have at least two</strong>
      <p>If your only method stops working, you need your recovery code, and today the code can only replace a Touch ID
      that stopped working. With only a security key or only your Mac password, add a second method, or a second key,
      now. See <a href="#/use/recover">Recover your vaults</a>.</p></div>

      <h2 id="default"><span class="step">3</span>Your default</h2>
      <p>Every request asks your <strong>default</strong> method, and buttons name it: <b>Unlock with Touch ID</b>,
      <b>Create with Mac password</b>. To use a different one just once, press <b>Use another method</b> on the locked
      vault.</p>
      <p>You can’t remove the default or your only method. Press <b>Set as default</b> on another one first.</p>

      <div class="callout"><strong class="t">In these docs</strong>
      <p>Pictures show Touch ID. If your default is another method, your buttons and prompts name that one instead.</p></div>

      <p>Next, make your first vault.</p>`
  },
}
