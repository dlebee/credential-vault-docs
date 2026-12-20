# Concepts

## Vaults and unlock windows

A vault is a small Linux VM with its own disk, plugins, sign-ins, shells, activity, and network rules. The sidebar lists vaults. Plugins, Shells, Activity (Network and Audit), Rules, and Settings are tabs inside a vault.

Unlocking a vault asks Touch ID, starts the VM, and opens an unlock window. Windows are 1 minute, 4 minutes, 15 minutes, 1 hour, or 8 hours. The app-wide cap is 1 hour, 8 hours, or 24 hours. A vault window cannot exceed that cap.

Two minutes before the window ends (unless the window itself is that short), the vault buddy reminds you. **Keep open** asks Touch ID. **Lock** does not.

While a vault is locked:

- plugin daemons are stopped
- channels refuse connections
- the VM is off
- exported files stay on the Mac, but the ports they name refuse

Unlocking `prod` does not open `dev`. Each vault has its own disk key, window, and rules. One installation sign-in covers every vault: one Secure Enclave key, one recovery code.

The Shells tab is part of the app, not a plugin. Shell commands in the rewrite UI are <span class="coming">coming</span>.

## Plugins

A plugin is three things:

| Part | Where it runs | What it does |
| --- | --- | --- |
| `cvplugin.yaml` | read by the app | identity, files, daemons, tools, channels, network rules, exports |
| `plugin.wasm` | sandboxed in the app | `start`, `stop`, `ui`, `merge`; draws the tab as a JSON tree |
| daemons | inside the vault | the real work: proxies, CLIs, signing |

`plugin.wasm` has no files, no network, and no sockets. It talks to the app through one host function. Daemons talk to the internet only through the vault egress proxy, and only to hosts the rules allow.

The app calls four methods on `plugin.wasm`: `start` when the vault unlocks, `stop` when it locks, `ui` when the tab opens or you click, and `merge` when a shared export must be rebuilt.

A plugin screen cannot wait on slow work. `ui` is one synchronous call. The plugin returns a busy view at once, starts the work in its daemon, and the daemon notifies when done. The app delivers that as `ui` with `kind: "notify"`.

See [Write a plugin](/write-plugin/) for the format.

## Trust model

Adding a plugin means trusting it with that vault, like installing any program.

Plugins in one vault are not separated from each other. They can call each other’s daemons. The Git plugin reads the GitHub token from the GitHub CLI daemon inside the same vault. Kubernetes lists clusters with `az`, `doctl`, and `linode-cli` in the same vault.

The vault is the boundary. A plugin you add can read everything in that vault. The question at install is “do I trust this author with this vault?”, not a list of permissions.

What is open is short and explicit: channels, network rules, and export names. Those, plus the repository the plugin comes from, are the install prompt.

The app never reads channel bytes. It copies them. A locked vault refuses the connection; it cannot answer in the tool’s own protocol.

## Network rules

Each vault has an allowlist of `host:port` (or `*.domain:port`). Three kinds:

| Kind | Who decides the hosts | When you approve |
| --- | --- | --- |
| static (fixed) | the plugin author, in the release | at install |
| variable | you, from choices or typed values | at install, and on each change of the value |
| asked | the plugin, while it runs, if `networkRules.dynamic` is true | each new host, with Touch ID |

Rules are never removed with a delete button. Every rule can be **blocked**. Unblocking asks for Touch ID. Blocking a host blocks every plugin in that vault that uses it.

A blocked host stays blocked if a variable stops listing it, or if the last plugin that claimed it is removed. Putting the host back does not clear the block.

Asked rules stay after the plugin is removed, so installing it again does not ask a second time.

A host is a DNS name, never an IP address. `*.example.com` matches one or more labels under `example.com`. It does not match `example.com` itself.

## Egress

Daemons reach the internet only through the vault egress proxy. Inside the vault, `HTTPS_PROXY` is the only way out.

The proxy:

- accepts **CONNECT** only; any other method is 405
- allows a destination only when the vault’s rules allow it
- resolves the name once, checks every returned address, and dials a pinned IP
- replies `200 Connection Established`, then peeks the TLS ClientHello
- refuses the tunnel when SNI is missing or does not match the host
- copies bytes both ways and counts them
- does **not** decrypt or terminate TLS

There is no TLS interception. The proxy cannot see HTTP paths or methods. Connection records keep time, host, bytes, duration, and result.

Always refused, whatever the rules:

- loopback (`127.0.0.0/8`, `::1`)
- link-local (`169.254.0.0/16`, including `169.254.169.254`, and `fe80::/10`)
- unspecified and the rest of `0.0.0.0/8`, multicast, and broadcast
- the same checks after unwrapping IPv4-mapped IPv6, NAT64, 6to4, and Teredo

RFC1918, CGNAT (`100.64.0.0/10`), and unique local (`fc00::/7`) are refused unless a rule is marked private, and that rule is an exact host. A wildcard rule never opens a private range.

A public IP literal is still refused, because rules never match an IP.

If rules cannot be loaded, the vault fails closed: the connection is refused.

Egress is labelled per daemon for accounting. That label is not a boundary between plugins in one vault.

When a rule is blocked, live tunnels that no longer match are closed.

## Exports

Plugins write files for other programs on the Mac. Every export lands in `~/.cv/exports/<plugin>/`. The manifest gives relative names only. The app refuses `..`, absolute paths, and symlinks.

- A name with `{{vault}}` is written by each vault’s copy of the plugin, for its own vault only.
- A name without `{{vault}}` is shared. No single vault’s copy can write it. When a per-vault file changes, the app calls `merge` with that plugin’s per-vault files (already on disk, no secrets in them). The plugin returns the shared file.

A locked vault’s file stays in the merge. Its contexts refuse until the vault is unlocked.

The app clears the folder on Remove. It does not read what is inside, except to merge shared files.

## Channels

A channel is a named pipe from a tool on the Mac to a daemon in the vault.

| Type | What the app opens |
| --- | --- |
| `tcp` | a TCP port on `127.0.0.1` |
| `tcp` with `tls: true` | the same, wrapped in TLS with the app’s certificate; the client must present a client certificate the app issued |
| `unix` | a socket file under `~/.cv/` |

UDP is not offered.

The port (or socket path) stays the same per vault, plugin, and channel, so exported files do not change. The app copies bytes and does not read them. One audit line is written per connection: who, bytes, time, never the content.

While the vault is locked, the listener stays up so the port does not move, and the accepted connection is closed. A tool sees a dropped connection.

Plain `tcp` (Git’s channel) has no client certificate, because git will not trust the app’s certificate. The daemon must check the caller. The Git proxy checks a local header.

## Audit and activity

Each vault has an append-only audit log on the Mac, outside the guest disk, so it can be read while the vault is locked. Each record is one JSON line. The line stores the SHA-256 of the previous record.

Activity has two views:

- **Network:** connections the egress proxy allowed or refused, with counters per rule
- **Audit:** unlocks, locks, plugin changes, rule changes, channel open and close, exports, `askSecret` delivered or cancelled

Audit fields never include channel bytes, export file bodies, or `askSecret` values. Callers must keep secrets out of the log.

## askSecret

When a plugin needs a secret you type, such as an API token, `plugin.wasm` calls `askSecret`. The app draws a native secure prompt, not the web view. The prompt names the plugin, the vault, and why.

The typed bytes go to a new pipe on the named daemon and channel inside the vault. The daemon reads a 4-byte big-endian length, then that many bytes, writes `ok`, and closes.

`plugin.wasm` gets back only `delivered` or `cancelled`. It never sees the value, or anything derived from it, including a hash. The token never reaches the plugin tab, a log line, or an audit field.

That is why DigitalOcean and Linode sign-in use `askSecret`, and why Git’s pasted token uses it. Device-code sign-in (Azure CLI, GitHub CLI) never asks you to type a token at all: the daemon runs the device flow inside the vault.

A plugin `field` of kind `secret` in a tab does not collect the token in the web UI. The UI shows that it is waiting for the secure prompt.

## Recovery

One recovery code covers every vault. It is shown and typed only in native windows.

Recover runs only when the Secure Enclave key is gone or invalidated (a new fingerprint, a new Mac). The code opens the master key, a new sealer key wraps it, and every vault is available again without rewriting disk keys.

If the sealer key still works, recover refuses. Use Touch ID instead.

Making a new recovery code asks Touch ID and retires the previous code.

See [Getting started](/getting-started#recovery-code) for how to save and type the code.
