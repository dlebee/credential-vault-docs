# Releasing on GitHub

A plugin repository publishes a normal GitHub release. Its assets are the package. There is no zip file and no store of its own.

The starter release folders are in <RepoLink kind="sdk">SDK examples</RepoLink>.

## Layout

The release assets, and a development folder, use the same layout:

```
cvplugin.yaml
plugin.wasm
noted-linux-arm64
noted-linux-amd64
SHA256SUMS
```

`cvplugin.yaml` is the manifest. Its fixed name is how the app finds it. `plugin.wasm` runs sandboxed in the app. Each daemon is one file per CPU type, named `<daemon>-linux-arm64` and `<daemon>-linux-amd64`. `icon.png` is optional.

`SHA256SUMS` lists every other file in the release, including `cvplugin.yaml`. The manifest’s `assets` map pins every other file by SHA-256, so verifying the manifest verifies the whole release.

The installer refuses:

- a changed asset
- a missing checksum
- a mismatched repository
- the placeholder digest `sha256:…`
- a GitHub release that is not marked immutable

A development folder is not checked for the immutable flag.

## Tags

The manifest `version` is `0.1.0` (no leading `v`). The release tag is `v0.1.0`, or `<path>/v0.1.0` when `path` is set.

Official plugins that share the app repository use tags such as `plugins/kubernetes/v0.2.0`. The app finds a plugin’s newest release by that tag prefix, not GitHub’s single “latest”.

The manifest `version` must match the tag. `CheckTag` is that check.

## Identity

The manifest’s `repository` must match where the app downloaded the release from. `author` is only a display name.

With `path` set, the release tag must start with that path, so one plugin in a shared repository cannot publish as another.

## Immutable releases

Require the repository’s immutable-release setting so assets cannot be swapped under the same tag. The installer refuses a GitHub release that is not marked immutable.

## Install and update

Install reads one release. The Mac downloads `cvplugin.yaml` from the chosen tag, then each asset it lists, and refuses any asset whose hash does not match or that is not listed.

The vault never gets `github.com` as a host. Downloads stay on the Mac. Files are pushed into the vault.

Update compares releases. Same crossings: one approval to update. More crossings: the prompt shows only what is new. Cancelling keeps the old version.

An update that asks for nothing new still needs approval unless quiet updates are on. A new host, tool, daemon, channel, or export, or dynamic rules turning on, always prompts.

## First-party plugins

The six shipped plugins live in folders of the app repository, but each has its own manifest, `plugin.wasm`, and daemons, built and released by its own tag. They install through the same download, check, and approval path as anyone else’s plugin.

The app’s official list is a shortcut to find them, not a bundle. Any other repository can still be pasted in.

## Build notes

Use `-trimpath` and `-buildvcs=false` so the bytes do not depend on the checkout path or on git metadata. The same inputs should produce the same bytes.

Ship both linux CPU types. A vault is one CPU; a release that only ships the other CPU is refused for that vault.
