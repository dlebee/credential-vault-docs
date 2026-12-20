---
layout: home
hero:
  name: Credential Vault
  text: Cloud, cluster, and git credentials stay inside small Linux vaults. Touch ID opens a vault for a short window.
  actions:
    - theme: brand
      text: Getting started
      link: /getting-started
    - theme: alt
      text: How it works
      link: /concepts
---

## What it is

Credential Vault is a macOS app for Apple silicon. It keeps the tokens and sign-ins that `kubectl`, `git`, `gh`, `az`, `doctl`, and `linode-cli` need off the Mac.

Each vault is a small Linux virtual machine. Its disk is encrypted. The key that opens that disk is released only after Touch ID. While the vault is locked, tools on the Mac cannot use those credentials.

The Mac never stores the real secret in `~/.kube/config`, `~/.azure`, or a git token file. Tools talk to a local stand-in: a kubeconfig that points at a vault channel, or git rewritten to a local proxy. The vault adds the real credential on the way out.

## Why

Elevated credentials usually sit in plain files under your home folder. Any process running as you can read them: a bad package, a compromised editor extension, or an AI tool following a prompt injection.

Credential Vault changes that:

- **Credentials never live on the Mac.** The real token stays on the vault disk. The Mac gets a stand-in that works only while that vault is unlocked.
- **Touch ID for every unlock.** The operating system draws the Touch ID prompt, with the reason in it. There is no password fallback for the vault key.
- **Each vault is a small Linux VM.** Unlocking one vault does not open another. Plugins in one vault share that vault. Separate vaults keep them apart.

## What you install

Everything that talks to a cloud, a cluster, or a git host is a plugin. The app itself has no Kubernetes, git, or cloud code.

A plugin is:

- a manifest, `cvplugin.yaml`
- a sandboxed `plugin.wasm` that runs in the app and draws its tab with a fixed set of components
- one or more daemons that run inside the vault

The plugins we ship are [Kubernetes](/plugins#kubernetes), [Azure CLI](/plugins#azure-cli), [GitHub CLI](/plugins#github-cli), [Git](/plugins#git), [DigitalOcean](/plugins#digitalocean), and [Linode](/plugins#linode).

## Status

The rewrite of the app is in progress. The signed macOS app, real Touch ID, and real vault VMs are <span class="coming">coming</span>. The plugin format, the engine, and the six plugins already run in tests on fakes.

Start with [Getting started](/getting-started), then [Concepts](/concepts). To write your own plugin, follow [Write a plugin](/write-plugin/).
