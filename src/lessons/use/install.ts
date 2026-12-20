import type { Lesson } from '../types.ts'
import { appRepo } from '../../config.ts'

export const install: Lesson = {
  id: 'use/install',
  title: 'Install the app',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Use · Start</span>
      <h1>Install the <span class="grad">app</span></h1>
      <p class="lead">Credential Vault is a Mac app. It needs Touch ID and Apple’s virtualization, so it runs on Apple
      silicon only.</p>

      <h2 id="needs"><span class="step">1</span>What you need</h2>
      <div class="table"><table>
        <tr><th>Need</th><th>Why</th></tr>
        <tr><td>A Mac with Apple silicon</td><td>Each vault is a small Linux VM, run with Virtualization.framework</td></tr>
        <tr><td>macOS 14 or later</td><td>The oldest version the app supports</td></tr>
        <tr><td>Touch ID</td><td>It opens every vault. The key sits in this Mac’s Secure Enclave</td></tr>
      </table></div>

      <h2 id="get"><span class="step">2</span>Get the app</h2>
      <p>A signed download is coming. Until then, build it from <a href="${appRepo}" target="_blank" rel="noopener">the app
      repository</a>. You need Go, Node.js and Xcode’s command-line tools. One command builds the vault kernel, the
      interface and the app:</p>
      <pre>git clone ${appRepo}.git
cd credential-vault
make -C apps/macos/packaging app
open "apps/macos/packaging/out/Credential Vault.app"</pre>

      <h2 id="where"><span class="step">3</span>Where it keeps things</h2>
      <p>Everything lives in <code>~/.cv</code>: your vaults’ encrypted disks, the audit log, and the stand-in files
      tools on your Mac read, under <code>~/.cv/exports</code>. Nothing in there opens a vault without Touch ID or your
      recovery code.</p>

      <div class="callout"><strong class="t">The menu bar and the buddy</strong>
      <p>The app adds a lock to the menu bar and, once you have a vault, a small floating <strong>buddy</strong> that
      shows each vault’s time left. Both are covered in <a href="#/use/unlock">Unlock and lock</a>.</p></div>

      <p>When the app opens the first time, it asks you to back up your recovery code. Do that next.</p>`
  },
}
