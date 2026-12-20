# Security

Credential Vault is in rewrite. It is not audited, and it is not for real credentials yet. The signed macOS app and a real-hardware test are <span class="coming">coming</span>.

## Threat model, in plain terms

The Mac is a busy place. Any process running as you can read files in your home folder. Admin can read them too. Cloud tokens, kubeconfigs, and git credentials usually sit in those files.

Credential Vault’s job is to keep those secrets off the Mac:

- The vault disk is encrypted. The disk key is wrapped so that Touch ID is required to unwrap the installation key.
- Tools on the Mac get stand-ins. The real secret stays in the vault.
- Unlock is time-boxed. When the window ends, the VM stops.
- Each vault has its own disk, plugins, and rules.

The vault is the trust boundary. Plugins in one vault trust each other.

## What the app protects against

**Secrets in home-folder files.** The Mac kubeconfig points at a local TLS channel and carries no cluster token. Git remotes for vault hosts go through a local proxy. Azure, GitHub, DigitalOcean, and Linode sign-ins live on the vault disk.

**A process reading a token from the plugin tab.** `askSecret` types the token into a native prompt. The bytes go to the daemon. `plugin.wasm` sees only `delivered` or `cancelled`.

**A plugin reaching the network from the sandbox.** `plugin.wasm` has no files, no network, and no sockets. A hostile module is stopped by the memory cap and the time limit.

**A daemon calling a host you did not allow.** Egress is CONNECT only, checked against the vault’s rules, with an SNI check, and with refused address ranges. The proxy does not intercept TLS.

**A plugin writing files outside its export folder.** Export names are relative. `..`, absolute paths, and symlinks are refused. Each plugin has its own folder under `~/.cv/exports/`.

**A copied vault disk opening under another name.** The disk key seal is bound to the vault name.

**A plugin release that does not match its hashes.** Install checks `SHA256SUMS` and the manifest digests. A GitHub release that is not immutable is refused.

**An AI app unlocking a vault on its own.** MCP can ask. Touch ID still decides. The prompt shows the paired name and the reason. MCP never returns credentials.

**A locked vault still serving tools.** Channels refuse while locked. Open pipes are cut. The VM stops.

## What the app does not protect against

**A plugin you chose to trust with a vault.** That plugin can read everything in the vault, including other plugins’ sign-ins. Use a separate vault to keep plugins apart.

**An attacker with root or kernel control of the Mac while a vault is unlocked.** The rewrite notes that such an attacker could read the running VM’s memory. Short windows and shutting the VM down at the end of each window keep that exposure small.

**TLS contents.** The egress proxy does not decrypt. It cannot log HTTP paths. A allowed host can still receive whatever the daemon sends.

**A rewritten audit log that recomputes every hash.** Detecting that needs a commitment kept outside the log directory. That hardening is not in the current audit package.

**Release signatures and GitHub artifact attestations.** Checksums show the bytes match the published list. They do not yet prove who made the release. That is on the hardening list.

**A daemon using a host another plugin in the same vault opened.** Rules belong to plugins, and plugins in one vault trust each other. Per-daemon egress limits are a hardening question, not a current boundary.

**The recovery code in the wrong hands.** The code recovers every vault after the Secure Enclave key is gone. Store it off this Mac.

**Physical access while you are unlocking.** Touch ID is the gate. Someone who can use your finger, or who has the recovery code and the disks, can open vaults.

**Linux and Windows.** Those apps are not in this rewrite.

## Reporting a vulnerability

Please do not open a public issue for a security report.

Contact: TODO (security contact for the owner)

Include:

- what you found
- how to reproduce it
- the version or commit, if you have it
- whether a vault was unlocked

We will acknowledge the report and say what we plan to do. Please give us time to ship a fix before any public write-up.
