# Testing your plugin on fakes

The rewrite tests the whole system without a Mac’s hardware: fake Touch ID, fake Secure Enclave, a fake VM that runs the real vault agent in-process, fake GitHub, and fake cloud APIs. Fakes compile only with the `fakes` build tag. Release builds never have that tag.

The SDK examples test every starter and recipe this way: <RepoLink kind="sdk">SDK examples</RepoLink>. From that repository, `make test` validates each manifest, checks `dist/` digests and `SHA256SUMS`, loads each `plugin.wasm` in the wasm host with a fake host, drives `start`, every `ui` event and `merge`, and installs the three starters into the engine on fakes.

## What to test

| Layer | What runs | What is faked |
| --- | --- | --- |
| Daemon unit tests | your daemon, unix sockets in a temp dir | the CLI, with a stand-in binary |
| plugin.wasm | your wasm, loaded in the wasm host, with a fake host callback | the app |
| Component trees | every view your `ui` returns | — |
| Dist | `make`, `SHA256SUMS`, manifest digests | — |
| Engine / integration | real engine, real wasm, host-built daemons | Touch ID, VM boundary, internet, releases, tools |

## Daemon tests

Listen on unix sockets in a temporary directory. Drive JSON-RPC on the control socket. For a channel, dial the channel socket and speak the daemon’s own protocol.

Use a stand-in for any CLI (`az`, `gh`, `doctl`, `linode-cli`, `kubectl`). Tests should not run the real tools.

Cap output and time in the runner. Check that a token never appears in argv, env, logs, or JSON-RPC results.

A fakes-tagged daemon test can talk to the fake internet through a local CONNECT proxy.

## plugin.wasm tests

Build `plugin.wasm` and load it with the wasm host. Pass a `Host` callback that answers `cv`.

Drive `start`, every view state, and each button, form, file, and select event. Validate every tree with the component validator. Unknown components or props must fail.

Slow actions should return the busy tree at once. A later `notify` completes them.

For `askSecret`, assert that the wasm result is only `delivered` or `cancelled`, and that the view, logs, and audit fields do not contain the typed value.

## Dist tests

`make dist` must write:

- `cvplugin.yaml` with real `sha256:` digests
- `plugin.wasm`
- `<daemon>-linux-arm64` and `<daemon>-linux-amd64`
- `SHA256SUMS` listing every other file

Check that no release file contains a home-directory path.

## Engine tests

The engine scenario installs `dist/` on fakes, unlocks, drives the tab, and locks. The Go starter’s engine flow is unlock, view, the daemon call, the secret, the export, and lock. The tests assert that the secret never appears in a view, a log, or an audit entry.

A hostile `plugin.wasm` must get no files and no network, and must stop at the memory cap and the time limit.

## Fakes you can script

| Port | Fake |
| --- | --- |
| Touch ID | approve, cancel, time out, record the reason text |
| Secure Enclave | wrap and unwrap, refuse without approval, simulate a new fingerprint |
| VM | boot, crash, slow start, cut the link |
| Internet | GitHub, Entra, ARM, AKS, DigitalOcean, Linode |
| Releases | local folder, changed asset, mismatched repository |
| Native prompt | scripted secret and recovery code |

## Commands

From a starter folder:

```sh
make test
```

From the SDK examples repository:

```sh
make test
```

The app rewrite’s own suite, for the shipped plugins:

```sh
go test -race -count=1 ./...
go test -race -count=1 -tags fakes ./...
go test -race -count=1 -tags fakes -timeout 20m ./itest/...
```

These commands run headless. They do not open the app.
