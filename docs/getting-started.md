# Getting started

This page is the path from a new Mac to kubectl and git through a vault. The signed macOS app is <span class="coming">coming</span>. Until that build ships, treat the steps below as the product flow the rewrite implements and tests.

## Install

Credential Vault runs on macOS on Apple silicon, with Touch ID and Apple’s Virtualization.framework.

Linux and Windows apps are <span class="coming">coming</span> after the Mac version.

A public download of the signed app is <span class="coming">coming</span>. Source for the app lives in <RepoLink kind="app">the app repository</RepoLink>.

## Create a vault

Open the app and choose **New vault**. Give it a short name such as `prod`. A vault name is a slug: a letter, then letters, digits, or dashes.

The first vault on this Mac also creates the installation sign-in:

1. A master key for the installation.
2. A Secure Enclave key that wraps that master key. Touch ID is required to unwrap it.
3. A recovery code that wraps the master key a second time. The app shows the code once, in a native sheet. Save it somewhere that is not this Mac.

Each vault then gets its own disk key, sealed to the master key and bound to the vault name. A later vault asks for Touch ID once, then stays locked.

Default size is 2048 MB of memory and 2 CPUs. The default unlock window is 15 minutes.

## Unlock with Touch ID

A locked vault shows an unlock card. Unlock asks Touch ID. The prompt names the vault and the reason, for example `unlock prod for kubectl`.

On success the app:

1. unwraps the disk key
2. starts the vault VM
3. waits until the guest agent answers
4. pushes installed tools and daemons
5. starts those daemons
6. loads each plugin’s `plugin.wasm` and calls `start`

The vault stays open for its window (1 minute, 4 minutes, 15 minutes, 1 hour, or 8 hours). An app-wide cap can shorten that window. When the window ends, the vault locks: plugins get `stop`, channels refuse new connections, and the VM stops.

**Keep open** asks Touch ID again and extends the window. **Lock** does not ask.

A restart of the app starts every vault locked. The window is not written down, because the guest is gone and the disk key was not saved.

## Add a plugin from the catalog

In a vault, press **+**, or open **Plugin catalog**. Pick an official plugin, or paste a repository such as `github.com/example/cv-hello`.

The app reads the release manifest and shows only what is open:

- channels (local ports or sockets on this Mac)
- files the plugin writes for other programs
- internet hosts the vault may reach
- tools it will install

Touch ID confirms the add. The Mac downloads every file, checks the hashes, resolves tool version ranges, and pushes everything into the vault. A tab appears for that plugin.

Only add plugins you trust. A plugin can read everything in that vault. Use a separate vault to keep plugins apart.

Installing from a local folder is a development setting. It is off by default. Turning it on needs Touch ID and shows a banner while it is on.

## Shared kubeconfig and git include

After you add Kubernetes, put this line in your shell start file so `kubectl` sees every vault’s clusters:

```sh
export KUBECONFIG=~/.kube/config:~/.cv/exports/kubernetes/kube/config
```

The shared file is `~/.cv/exports/kubernetes/kube/config`. One vault’s file is `~/.cv/exports/kubernetes/kube/prod.config` for vault `prod`. Contexts are named `<vault>/<cluster>`. The kubeconfig points at a TLS port on `127.0.0.1` and carries a client certificate. It does not contain a cluster token.

After you add Git, add this include to `~/.gitconfig` once. It covers every vault:

```
[include]
	path = ~/.cv/exports/git/config
```

Vault `prod` also writes `~/.cv/exports/git/prod.gitconfig`. That file rewrites remotes for the hosts this vault serves so git talks to the vault proxy. The Git tab’s **Setup** view shows the include and a **Fix** button while the include is not marked done. The plugin cannot edit `~/.gitconfig` itself.

While a vault is locked, those exported files stay on disk. The local ports they name refuse connections.

## The vault buddy

The vault buddy is a small window that floats above other apps. It shows each vault’s unlock timer so a vault does not lock on you by surprise.

The card lists every vault with its ring and state (open with time left, locks soon, locked) and one action: **Lock**, **Keep open**, or **Unlock**. Double-click the header to open the Credential Vault window. Drag the card by the header; it remembers the corner.

Two minutes before an open vault locks, a reminder appears. It says what stops working and offers **Keep open 15 min** (Touch ID) or **Let it lock**. It never keeps a vault open without Touch ID.

The buddy shows vault names and times only. It never shows accounts, hosts, or anything from inside a vault. Hide it from the menu bar item or Settings; the reminder can still arrive as a notification.

Buddy settings live under Settings → Vault buddy.

## Recovery code

The recovery code unlocks every vault on this installation. It is shown once when the first vault is created, in a native sheet. The web UI never shows or types it.

The code is 128 random bits plus a checksum, written as Crockford base32 in groups of four, for example `SNF0-074N-…`. Typing accepts spaces, hyphens, any letter case, and the lookalikes I and L for 1, and O for 0.

Use Settings → Recovery → **Recover vaults…** when Touch ID no longer opens them: a new Mac, or a reset Touch ID. The code brings every vault back. Open windows lock. The same code still works until you make a new one.

**Make a new code…** retires the old code and asks for Touch ID.

**Destroy all vaults…** deletes every vault, its disk, every sign-in in it, and the shared recovery code. It cannot be undone.

Keep the recovery code off this Mac. Anyone who has the code and the vault disks can recover the installation after the Secure Enclave key is gone.
