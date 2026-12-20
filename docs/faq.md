# FAQ

## Where do the credentials live?

On the vault disk, inside the Linux VM. The Mac gets stand-ins: a kubeconfig with no cluster token, git rewritten to a local proxy, CLIs that run in the vault.

## Does unlocking one vault open the others?

No. Each vault has its own disk, window, and rules. One Touch ID sign-in covers the installation, but each unlock names one vault.

## Why Touch ID every time?

The vault key is wrapped so that unwrap needs Touch ID. There is no password fallback for that key. Keep open, install, unblock, and similar actions that change what is open also ask.

## What happens when the window ends?

The vault locks. Plugins get `stop`. Channels refuse. The VM stops. Exported files stay on the Mac; the ports they name refuse until you unlock again.

## Can a plugin draw its own UI?

No. `plugin.wasm` returns a JSON tree of the fixed component set. The app draws it. Plugin text is always text. A plugin cannot ship UI code.

## Can two plugins in one vault see each other’s tokens?

Yes. Plugins in one vault trust each other. Git reads the GitHub token from the GitHub CLI daemon in the same vault. Use a separate vault when you need a boundary.

## Why can’t I delete a network rule?

Rules are never removed with a delete button. Block refuses a host. Unblock asks for Touch ID. A blocked host stays blocked so a plugin cannot quietly ask again.

## Does the proxy inspect HTTPS?

No. It allows CONNECT, checks the rules, peeks SNI, and copies bytes. It does not decrypt TLS.

## Why did kubectl fail while the vault was locked?

The kubeconfig points at a local port. While the vault is locked, that port refuses the connection. Unlock the vault and try again.

## Where do I put the kubeconfig and git include?

```sh
export KUBECONFIG=~/.kube/config:~/.cv/exports/kubernetes/kube/config
```

```
[include]
	path = ~/.cv/exports/git/config
```

The Kubernetes and Git tabs show the same lines.

## I typed a token. Did the plugin tab see it?

No. `askSecret` uses a native prompt. The bytes go to the daemon. `plugin.wasm` sees `delivered` or `cancelled`.

## Can an AI tool read my tokens?

No. The MCP tools never return credentials, tokens, or command output. An AI app can ask to unlock a vault. Touch ID shows the paired name and the reason.

## What if I get a new Mac or reset Touch ID?

Use the recovery code. Settings → Recovery → Recover vaults. The code is shown once when the first vault is created. The app does not store it.

## Is Hello in the catalog?

No. Hello is a development plugin for the plugin system. It is never shipped.

## Can I install a plugin from a folder?

Yes, as a development setting. It is off by default. Turning it on needs Touch ID and shows a banner. The folder must be laid out like a GitHub release.

## When can I download the Mac app?

The signed macOS app is <span class="coming">coming</span>. The rewrite currently runs in tests on fakes.

## Linux or Windows?

<span class="coming">Coming</span> after the Mac version. Each will be its own app on the same core.

## How do I write a plugin?

Follow [Write a plugin](/write-plugin/). The Go, Rust, and TypeScript starters are in <RepoLink kind="sdk">SDK examples</RepoLink>.

## How do I report a security issue?

See [Security](/security#reporting-a-vulnerability). Do not open a public issue for a vulnerability.
