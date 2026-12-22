import type { Lesson } from '../types.ts'
import { appRepo } from '../../config.ts'

const row = (what: string, how: string) => `<tr><td>${what}</td><td>${how}</td></tr>`

export const protects: Lesson = {
  id: 'security/protects',
  title: 'What it protects, and what not',
  render(root) {
    root.innerHTML = `
      <span class="eyebrow">Security · Threat model</span>
      <h1>What it <span class="grad">protects</span>, and what not</h1>
      <p class="lead">Any program running as you can read files in your home folder. That is where cloud tokens,
      kubeconfigs and git credentials usually sit. Credential Vault’s job is to keep them out of there.</p>

      <div class="callout warn"><strong class="t">Not audited yet</strong>
      <p>Credential Vault has not had an outside security review. Read this page as the design and what the
      tests check, not as a guarantee.</p></div>

      <h2 id="does"><span class="step">1</span>It protects against</h2>
      <div class="table"><table>
        <tr><th>Threat</th><th>How</th></tr>
        ${row('Secrets in home-folder files', 'Tools on the Mac get stand-ins: a kubeconfig that points at a local channel, a gh config with a placeholder token, git remotes that go through the vault. The real logins live on the vault’s encrypted disk.')}
        ${row('A plugin screen reading your token', 'Tokens are typed into a secure window the app draws. They go straight to the plugin’s program in the vault; its screen only hears “delivered”. Plugin screens can’t ask a daemon for integration answers either.')}
        ${row('A plugin screen reaching the network', 'A plugin’s screen runs sandboxed in the app with no files, no network and no sockets, under a memory cap and a time limit.')}
        ${row('A vault calling a host you didn’t allow', 'Every connection goes through the vault’s rules: allowed hosts only, refused address ranges, no TLS interception. New hosts need your approval.')}
        ${row('A locked vault still serving tools', 'Channels refuse, open connections are cut, plugins stop and the VM shuts down.')}
        ${row('A plugin download that was swapped', 'Every file is checked against the release’s SHA256SUMS before you are asked, and again when the app reads its plugin code.')}
        ${row('Another program changing a vault’s rules or settings', 'Plugin records, rules and settings carry a seal made with a key that only an unlock opens. Changed files are refused until you trust them. Until your first unlock after the app starts, they can’t be checked yet.')}
        ${row('An AI app opening a vault by itself', 'It can only ask. The prompt shows its name and reason, and it never receives credentials.')}
        ${row('A copied vault disk opened under another name', 'Each disk key is sealed to its vault’s key.')}
      </table></div>

      <h2 id="doesnt"><span class="step">2</span>It does not protect against</h2>
      <div class="table"><table>
        <tr><th>Threat</th><th>Why, and what to do</th></tr>
        ${row('A plugin you added to a vault', 'Plugins in one vault trust each other: one can read the others’ sign-ins, and rules apply vault-wide. Keep unrelated work in separate vaults.')}
        ${row('Root or kernel control of the Mac while a vault is open', 'Such an attacker could read the running VM’s memory. Short windows keep that time small.')}
        ${row('What an allowed host receives', 'The vault doesn’t decrypt traffic, so it can’t see or limit what goes to an allowed host.')}
        ${row('Your recovery code in the wrong hands', 'It opens every vault without your unlock methods. Keep it off this Mac.')}
        ${row('Someone who can use one of your unlock methods', 'Any one method opens every vault: your finger, your Mac’s login password, or your security key and its PIN. Add only the ones you trust. The Mac password is only as strong as the password.')}
        ${row('Another program of yours, while a vault is open', 'Any program running as you can use the stand-ins during that time. It can’t take the login, but it can use it. Keep windows short.')}
        ${row('Who published a plugin', 'Checksums prove the files match the release. They don’t yet prove who made it.')}
      </table></div>

      <h2 id="report"><span class="step">3</span>Reporting a vulnerability</h2>
      <p>Please don’t open a public issue. Use <a href="${appRepo}/security" target="_blank" rel="noopener">the app
      repository’s security page</a> to report privately. Say what you found, how to reproduce it, the version, and
      whether a vault was unlocked.</p>`
  },
}
