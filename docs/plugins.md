# Plugins we ship

The official catalog lists six plugins. Each is built and installed like any other plugin: a manifest, `plugin.wasm`, and daemons. Hello is a development plugin. It is never shipped and never listed in the catalog.

A Shell plugin appears in the design notes. It is not in the rewrite’s `plugins/` tree yet: <span class="coming">coming</span>.

Official plugins currently live in <RepoLink kind="app">the app repository</RepoLink> under `plugins/<id>/`. Releases are tagged `plugins/<id>/v<version>`.

## Kubernetes

`kubectl` and cluster credentials. Cluster tokens stay in the vault. The Mac kubeconfig points at a TLS channel and carries no cluster secret.

**What it does.** The `kubed` daemon is a reverse proxy inside the vault. The app opens the `kubectl` channel on `127.0.0.1` with TLS and a client certificate. `kubed` strips `Authorization`, `Proxy-Authorization`, and `Impersonate-*` from the Mac request, adds the credentials stored in the vault, and forwards to the real API. HTTP/1.1 upgrades (WebSocket and SPDY) pass through so watch, `logs -f`, exec, and port-forward work.

**Add clusters** lists clusters from the other cloud tools in the same vault:

- `az account list` and `az aks list`, then `az aks get-credentials`
- `doctl kubernetes cluster list` and `doctl kubernetes cluster kubeconfig save`
- `linode-cli lke clusters-list` and `linode-cli lke kubeconfig-view`

**Import kubeconfig** adds clusters from a file pick. **Remove** drops the selected rows.

AKS clusters whose kubeconfig uses `kubelogin` run that binary when it is installed. `kubelogin` is an optional tool of the Azure CLI plugin. The Kubernetes tab says when it is missing.

**Hosts.** Static: `login.microsoftonline.com:443`, `management.azure.com:443`, `api.digitalocean.com:443`, `api.linode.com:443` (finding clusters). Dynamic: each cluster API host, Touch ID per cluster.

**Files on the Mac.**

- `~/.cv/exports/kubernetes/kube/prod.config` — vault `prod`
- `~/.cv/exports/kubernetes/kube/config` — merge of every vault

Put this in your shell start file:

```sh
export KUBECONFIG=~/.kube/config:~/.cv/exports/kubernetes/kube/config
```

**Tools.** `kubectl` `>=1.36 <1.40`.

This plugin does not take a typed token. There is no secret channel.

**k9s.** An optional tool: **Add k9s** on the Use tab downloads it, asks Touch ID, and puts it in the vault. Run `k9s` in the vault shell; it sees the same clusters as kubectl there.

## Azure CLI

`az` signed in inside the vault. Tokens stay in Azure’s config directory on the vault disk.

**What it does.** Sign-in is `az login --use-device-code`. The tab shows the device URL and code. After sign-in you pick subscriptions. Only picked subscriptions are stored. Kubernetes lists AKS clusters from those ids.

The tools table shows `az` as installed and `kubelogin` as optional. **Add** installs `kubelogin` with Touch ID.

**Hosts.** `login.microsoftonline.com:443`, `management.azure.com:443`, `graph.microsoft.com:443`. The daemon does not call `graph.microsoft.com`; `az` may.

**Files on the Mac.** None. You use the tab or a vault shell.

**Tools.** `az` `>=2.94 <3` from `github:Azure/azure-cli`. Optional `kubelogin` `>=0.2.22 <0.3` from `github:Azure/kubelogin`.

No channel and no exports. No secret channel: device-code sign-in happens in `az` inside the vault.

## GitHub CLI

`gh` runs inside the vault. The GitHub token stays in gh’s config on the vault disk.

**What it does.** **Sign in to GitHub** starts the device flow. The view shows the user code. After approval the daemon reads the token and runs `gh auth login --with-token` on stdin. The token never goes to `plugin.wasm`, a view, a log, or an audit field.

Signed in: accounts table (login, scopes, active), **Use this one**, **Sign out**, **Sign in to another account…**, **Refresh**. Git uses the active account's token for `github.com` through the [git integration](/write-plugin/integrations#example-git).

Other plugins in the same vault may ask the `cli` daemon for the token. `plugin.wasm` never does.

**Hosts.** `github.com:443`, `api.github.com:443`.

**Files on the Mac.** None.

**Tools.** `gh` `>=2.108 <3` from `github:cli/cli`.

gh state lives in the plugin’s private folder on the vault disk. A sign-in survives lock and unlock, and goes when the plugin is removed.

## Git

git on the Mac talks plain HTTP to the vault’s `git` channel. The proxy daemon forwards smart-HTTP to the real host over HTTPS and adds a token only for hosts this vault serves. Signing keys are made in the vault; the private half never leaves.

**What it does.** The screen has three tabs: **Hosts**, **Signing keys**, **Setup**.

Token sources for a host:

- **auto** (the default): the plugin in this vault that signs in to the host gives the token through the [git integration](/write-plugin/integrations#example-git). GitHub CLI serves `github.com`; Azure CLI serves `dev.azure.com` and `*.visualstudio.com` with its Entra token. The Hosts tab names the plugin and account, such as "GitHub CLI · octocat". With no such plugin, a pasted token is used.
- **only a token you paste**: `askSecret`; the typed bytes go to the proxy `secret` channel and stay in the vault

The proxy requires a local header written into the export. It drops incoming `Authorization` and `Cookie`, adds the host token only for a matching host, maps upstream 401 to 403, and refuses push unless that host allows push.

**Wildcard hosts.** The proxy matches `*.domain` at request time. git’s `insteadOf` has no glob, so the export writes `insteadOf` only for exact hosts. A `*.domain` entry still appears on the Hosts tab.

**Commit signing.** After **Use to sign commits**, the export sets `gpg.format=ssh` and `user.signingkey` (the public key). Those two settings replace your own signing key in every repo that reads the global include.

When the app’s command-line helper is present, the export also sets `commit.gpgsign=true` and `gpg.ssh.program` to the helper path. git runs the helper with ssh-keygen’s arguments. The helper finds the open vault whose agent holds that public key.

The macOS helper is <span class="coming">coming</span>. Until it exists, `start` passes an empty helper, the export does not set `commit.gpgsign`, and `git commit -S` needs `SSH_AUTH_SOCK` set to the vault ssh socket by hand. The Signing keys tab says this.

**Hosts.** One rule per host you pick. Choices: `github.com`, `gitlab.com`, `bitbucket.org`, `dev.azure.com`, `*.visualstudio.com`. You may add your own, such as `git.example.com`.

**Files on the Mac.**

- `~/.cv/exports/git/config` — shared include
- `~/.cv/exports/git/prod.gitconfig` — vault `prod`

```
[include]
	path = ~/.cv/exports/git/config
```

**Tools.** `git` `>=2.45 <3` from `github:git/git`. Tools in a vault are shared, so vault shells see git while this plugin is installed.

**Channels.** `git` is plain TCP (git will not trust the app certificate). `ssh` is a unix socket (ssh-agent protocol). `secret` is a unix socket for pasted tokens.

## DigitalOcean

`doctl` inside the vault. The API token never enters `plugin.wasm`.

**What it does.** **Sign in with a token…** calls `askSecret`. The daemon writes the token into doctl’s config on the vault disk and checks it with `doctl account get`. Signed in: account, Kubernetes clusters (marked when the Kubernetes plugin already has that cluster), **Refresh**, **Sign out**.

Adding a cluster is the Kubernetes plugin’s job. This tab only marks clusters already present.

**Hosts.** `api.digitalocean.com:443` only.

**Files on the Mac.** None.

**Tools.** `doctl` `>=2.19 <3` from `github:digitalocean/doctl`.

**Channels.** A unix `secret` channel on the `cli` daemon, for `askSecret`.

## Linode

`linode-cli` inside the vault. The API token never enters `plugin.wasm`.

**What it does.** **Sign in with a token…** calls `askSecret`. The daemon configures `linode-cli` and checks the token with `linode-cli account view`. A rejected token is not kept. Signed in: account, LKE clusters, **Refresh**, **Sign out**.

LKE cluster addresses are left to the Kubernetes plugin.

**Hosts.** `api.linode.com:443` only.

**Files on the Mac.** None.

**Tools.** `linode-cli` `>=5.71 <6` from `pypi:linode-cli`.

**Channels.** A unix `secret` channel on the `cli` daemon, for `askSecret`.
