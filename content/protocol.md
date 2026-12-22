# Protocol reference

`cv.plugin.v1` is the JSON-RPC 2.0 conversation between the app and `plugin.wasm`. Channels are raw pipes and never carry these messages.

One JSON value per call. A batch is refused. Unknown fields and duplicate keys are refused. `jsonrpc` must be `"2.0"`. A request `id` is a JSON string or an integer.

The guest exports `start`, `stop`, `ui`, and `merge`. To ask the app for something it calls `cv`. That call carries one JSON-RPC message.

## Methods the app calls on plugin.wasm

| Method | Params | Success result |
| --- | --- | --- |
| `start` | vault, channels, variables, helper | `{}` |
| `stop` | `{}` or omitted | `{}` |
| `ui` | event | a JSON object (the component tree) |
| `merge` | per-vault file bodies | `{ "contentBase64": "…" }` |

### start

Sent when a vault unlocks. `ca`, `cert`, and `key` are file paths, all set or all omitted. `variables` maps a name to your values. `helper` is the absolute path of the app’s command-line helper on the Mac, omitted when the app has none.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "start",
  "params": {
    "vault": "prod",
    "channels": {
      "api": {
        "address": "https://127.0.0.1:41020",
        "ca": "~/.cv/channels/prod/hello/api/ca.pem",
        "cert": "~/.cv/channels/prod/hello/api/cert.pem",
        "key": "~/.cv/channels/prod/hello/api/key.pem"
      }
    },
    "variables": {
      "hosts": ["github.com"]
    },
    "helper": "/Applications/Credential Vault.app/Contents/MacOS/cv-helper"
  }
}
```

```json
{ "jsonrpc": "2.0", "id": 1, "result": {} }
```

A unix or plain tcp channel sends only `address`.

### stop

Sent when a vault locks. Params may be omitted.

```json
{ "jsonrpc": "2.0", "id": 1, "method": "stop", "params": {} }
```

```json
{ "jsonrpc": "2.0", "id": 1, "result": {} }
```

### ui

`kind` is `open`, `click`, `submit`, `file`, `select`, `notify`, or `toggle`. The result is the next component tree.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "ui",
  "params": { "kind": "click", "id": "check" }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": { "stack": [{ "text": { "value": "Hello" } }] }
}
```

The other kinds:

```json
{ "kind": "open" }
```

```json
{
  "kind": "submit",
  "id": "demo-form",
  "values": { "name": "lab", "count": 2, "hosts": ["a", "b"] }
}
```

```json
{
  "kind": "file",
  "id": "import",
  "name": "kubeconfig",
  "contentBase64": "aGVsbG8="
}
```

```json
{ "kind": "select", "id": "clusters", "rows": ["aks-prod"] }
```

```json
{
  "kind": "notify",
  "name": "checkDone",
  "values": { "text": "pong" }
}
```

`open` may carry an id and otherwise has no payload. `submit` values are strings, JSON numbers, or lists of strings. `file` sends the file name and its bytes. `select` sends the selected row ids; `[]` means the selection was cleared. `toggle` sends a `switch`'s id and its new state in `on` (`{ "kind": "toggle", "id": "gh-on-mac", "on": false }`); the next tree's `value` says what is true. `notify` is sent when a daemon notification arrives: `name` is the daemon method and `values` is that notification’s params object.

A plugin returns its busy view at once, starts slow work in its daemon, and the daemon notifies when done.

### merge

The app passes each vault’s copy of a shared export. The plugin returns the merged file. `hello` as base64 is `aGVsbG8=`.

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "merge",
  "params": {
    "files": {
      "prod": "aGVsbG8=",
      "dev": "aGVsbG8="
    }
  }
}
```

```json
{ "jsonrpc": "2.0", "id": 4, "result": { "contentBase64": "aGVsbG8=" } }
```

## Host calls plugin.wasm makes on the app

| Method | Kind | Success result |
| --- | --- | --- |
| `daemon` | request | the daemon’s JSON result |
| `export` | request | `{}` |
| `askHost` | request | `{}` |
| `addTool` | request | `{}` |
| `askSecret` | request | `{ "result": "delivered" }` or `{ "result": "cancelled" }` |
| `store` | request | `{ "value": "…" }` on get; `{}` on set or delete |
| `audit` | notification | none |
| `log` | notification | none |

`audit` and `log` have no id and no reply.

### daemon

`call` is a complete request. The method inside it belongs to the plugin author.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "daemon",
  "params": {
    "daemon": "kubed",
    "call": { "jsonrpc": "2.0", "id": 3, "method": "listContexts" }
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": { "contexts": ["aks-prod", "aks-staging"] }
}
```

The app writes the plugin name on the vault connection and the daemon wrapper on each message. A plugin can only reach its own daemons.

### export

`name` is a relative path under the plugin’s export directory. It must be a per-vault name from the manifest.

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "export",
  "params": { "name": "kube/prod.config", "contentBase64": "aGVsbG8=" }
}
```

```json
{ "jsonrpc": "2.0", "id": 5, "result": {} }
```

`contentBase64` is standard base64 with padding. One decoded value is at most 512 KiB. The whole message is at most 1 MiB.

### askHost

The host is a concrete address, not a URL and not a wildcard. Allowed only when `networkRules.dynamic` is true. `{}` means you approved it.

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "askHost",
  "params": {
    "host": "aks-prod.eastus.azmk8s.io",
    "reason": "Allow cluster aks-prod"
  }
}
```

```json
{ "jsonrpc": "2.0", "id": 6, "result": {} }
```

The grant applies to the asking plugin as a whole, so every daemon of that plugin may use the host.

### addTool

`tool` is an optional tool named in the plugin manifest. The app asks for the user’s approval, resolves the tool, pushes it into the open vault, and records it.

```json
{
  "jsonrpc": "2.0",
  "id": 8,
  "method": "addTool",
  "params": { "tool": "kubelogin" }
}
```

```json
{ "jsonrpc": "2.0", "id": 8, "result": {} }
```

### askSecret

The app draws a native prompt and writes the typed bytes to the named daemon channel. `plugin.wasm` never sees the value.

```json
{
  "jsonrpc": "2.0",
  "id": 9,
  "method": "askSecret",
  "params": {
    "daemon": "cli",
    "channel": "secret",
    "reason": "Sign in to Linode",
    "label": "API token"
  }
}
```

```json
{ "jsonrpc": "2.0", "id": 9, "result": { "result": "delivered" } }
```

```json
{ "jsonrpc": "2.0", "id": 9, "result": { "result": "cancelled" } }
```

The daemon must declare that channel. Delivered and cancelled are audited. The value and its length are not fields.

### store

`op` is `get`, `set`, or `delete`. `set` includes `value`. `get` and `delete` do not. Store remembers small strings (at most 64 KiB), not files. The store is per vault and per plugin.

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "store",
  "params": { "op": "set", "key": "theme", "value": "dark" }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "store",
  "params": { "op": "get", "key": "theme" }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "store",
  "params": { "op": "delete", "key": "theme" }
}
```

```json
{ "jsonrpc": "2.0", "id": 7, "result": { "value": "dark" } }
```

### audit

A notification. There is no reply.

```json
{
  "jsonrpc": "2.0",
  "method": "audit",
  "params": {
    "event": "added cluster aks-prod",
    "fields": { "cluster": "aks-prod" }
  }
}
```

`fields` is a string-to-string map. Do not put secrets in `event` or `fields`.

### log

A notification. `level` is `debug`, `info`, `warn`, or `error`.

```json
{
  "jsonrpc": "2.0",
  "method": "log",
  "params": { "level": "info", "message": "refreshing kubeconfig" }
}
```

### notify

`notify` is not a host call from `plugin.wasm`. When a daemon writes a JSON-RPC notification (no id) on the control connection, the app delivers it to `plugin.wasm` as `ui`:

```json
{ "jsonrpc": "2.0", "method": "checkDone", "params": { "text": "hellod is up" } }
```

```json
{
  "jsonrpc": "2.0",
  "id": 9,
  "method": "ui",
  "params": {
    "kind": "notify",
    "name": "checkDone",
    "values": { "text": "hellod is up" }
  }
}
```

The app then tells the UI to reload the plugin view.

## Errors

Standard codes: parse error `-32700`, invalid request `-32600`, method not found `-32601`, invalid params `-32602`, internal error `-32603`. Server errors use `-32099` through `-32000`.

A denied `askHost`, an unknown daemon, a store miss, and an export the manifest did not declare are the app’s responses.

## Versions

`protocol: cv.plugin.v1` is this method set. A new optional field or method keeps v1. A breaking change is v2. A plugin whose protocol the app does not speak is refused.

## Sandbox limits

The plugin gets no files, no network, and no sockets. Default caps: 128 MiB of linear memory, 1 MiB of input and output per call. A deadline that fires during a call stops the plugin; load it again.

`http_request` from the Extism kit fails. `config_get` returns no value.
