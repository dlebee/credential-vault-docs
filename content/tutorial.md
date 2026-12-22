# Write a plugin

This tutorial follows the Go starter in the SDK examples: <RepoLink kind="sdk">SDK examples</RepoLink>. The same plugin also exists as a Rust starter and a TypeScript starter. The tab, the daemon protocol, and the manifest are the same in all three.

Any language that builds WebAssembly with an Extism kit can write `plugin.wasm`. This walkthrough uses Go, as the Go starter does. `plugin.wasm` uses `github.com/extism/go-pdk` v1.1.3.

Copy the starter, or start from a new folder with the same files. A first-time author can follow the starter README:

1. Read `cvplugin.yaml`. The fields that need approval are `channels`, `networkRules` and `exports`. Everything else is identity and files.
2. Read `wasm/main.go`. Each exported function is one protocol method. Host calls go through `cv` as JSON-RPC.
3. Read `noted/server.go`. The daemon listens on the control socket and on the secret channel. Slow work returns at once and notifies later.
4. Run `make` and look at `dist/`. That folder is what the app installs.

Hello is a development plugin in the app tree. It is never shipped. This tutorial uses the Go starter.

## 1. Layout

```
go/
├── cvplugin.yaml     source manifest; asset digests are placeholders
├── Makefile          writes dist/ the way a GitHub release is laid out
├── wasm/             plugin.wasm (Go, wasip1, Extism ABI)
├── noted/            daemon (linux in the vault)
└── dist/             build output
    ├── cvplugin.yaml manifest with real sha256 digests
    ├── plugin.wasm
    ├── noted-linux-arm64
    ├── noted-linux-amd64
    └── SHA256SUMS
```

A GitHub release uses the same layout as `dist/`. See [Releasing on GitHub](/write-plugin/releasing).

## 2. Manifest

Write `cvplugin.yaml`. Quote versions. `manifest` is the integer `1`. The Go starter’s source manifest is:

```yaml
manifest: 1
id: starter-go
name: Starter
version: "0.1.0"
protocol: cv.plugin.v1
author: Example
repository: github.com/example/cv-starter-go
description: Starter plugin in Go; notes, a token, and an export
license: Apache-2.0

tools:
  helper:
    version: "1.0.0"
    url: "https://example.com/helper-1.0.0"
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    optional: true
    description: Optional helper you add from this tab

daemons:
  noted:
    channels:
      secret:
        type: unix

exports:
  - notes/{{vault}}.txt
  - notes/all.txt

networkRules:
  static:
    - example.com:443
  dynamic: false

assets:
  plugin.wasm: "sha256:…"
  noted-linux-arm64: "sha256:…"
  noted-linux-amd64: "sha256:…"
```

The optional tool `helper` is an exact pin from `example.com`. Replace the URL and digest before you ship a real plugin.

The source manifest keeps the placeholder digest `sha256:…` (the ellipsis character). The build writes real digests into `dist/cvplugin.yaml`. The installer refuses the placeholder.

The static rule `example.com:443` is the only host this vault may reach.

Every field is listed in the [manifest reference](/write-plugin/manifest).

## 3. Daemon

The daemon is an ordinary Linux program. The vault supervisor starts `noted` with:

| Variable | Meaning |
| --- | --- |
| `CV_VAULT` | vault name |
| `CV_CONTROL_SOCKET` | unix socket the daemon listens on; JSON-RPC from `plugin.wasm` |
| `CV_CHANNEL_SECRET_SOCKET` | channel `secret`: `askSecret` bytes |
| `CV_DATA_DIR` | daemon state, kept across restarts and unlocks |

`noted` reads those four variables and refuses to start if any is empty. From `noted/server.go`:

```go
// configFromEnv reads the four variables every noted process needs.
// A missing value is a start failure: the supervisor always sets them.
func configFromEnv(getenv func(string) string) (config, error) {
	cfg := config{
		Vault:         strings.TrimSpace(getenv("CV_VAULT")),
		ControlSocket: strings.TrimSpace(getenv("CV_CONTROL_SOCKET")),
		SecretSocket:  strings.TrimSpace(getenv("CV_CHANNEL_SECRET_SOCKET")),
		DataDir:       strings.TrimSpace(getenv("CV_DATA_DIR")),
		Now:           time.Now,
	}
	if cfg.Vault == "" {
		return config{}, errors.New("CV_VAULT is empty")
	}
	if cfg.ControlSocket == "" {
		return config{}, errors.New("CV_CONTROL_SOCKET is empty")
	}
	if cfg.SecretSocket == "" {
		return config{}, errors.New("CV_CHANNEL_SECRET_SOCKET is empty")
	}
	if cfg.DataDir == "" {
		return config{}, errors.New("CV_DATA_DIR is empty")
	}
	return cfg, nil
}
```

It listens on the control socket and on the secret channel.

Control is newline-delimited JSON-RPC 2.0. The daemon methods are:

| Method | Result |
| --- | --- |
| `ping`, `status` | `{ok, vault, note, hasToken}` |
| `setNote` | stores `title` and returns `{ok, note}` |
| `check` | returns `{started: true}` at once, then notifies `checkDone` |

The method switch in `noted/server.go`:

```go
	switch req.Method {
	case "ping", "status":
		note, hasToken := cfg.snapshot()
		return marshalRPC(rpcResponse{
			JSONRPC: jsonrpcVersion,
			ID:      req.ID,
			Result: map[string]any{
				"ok":       true,
				"vault":    cfg.Vault,
				"note":     note,
				"hasToken": hasToken,
			},
		})
	case "check":
		return marshalRPC(rpcResponse{
			JSONRPC: jsonrpcVersion,
			ID:      req.ID,
			Result:  map[string]any{"started": true},
		})
	case "setNote":
		var params struct {
			Title string `json:"title"`
		}
		if len(req.Params) > 0 {
			_ = json.Unmarshal(req.Params, &params)
		}
		cfg.setNote(params.Title)
		return marshalRPC(rpcResponse{
			JSONRPC: jsonrpcVersion,
			ID:      req.ID,
			Result:  map[string]any{"ok": true, "note": params.Title},
		})
	default:
		return marshalRPC(rpcResponse{
			JSONRPC: jsonrpcVersion,
			ID:      req.ID,
			Error:   &rpcError{Code: codeMethodNotFound, Message: "method not found"},
		})
	}
```

A `status` reply looks like this:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "ok": true,
    "vault": "prod",
    "note": "lab",
    "hasToken": false
  }
}
```

`check` is the slow path. The daemon answers `{started: true}`, then `finishCheck` in `noted/server.go` writes a notification with no id:

```go
// finishCheck notifies plugin.wasm that the slow check finished. The
// app delivers this as ui kind notify, name checkDone, with values
// taken from params. The busy view stays up until that notify arrives.
func finishCheck(out *controlConn, cfg *config) {
	now := cfg.Now
	if now == nil {
		now = time.Now
	}
	note, err := json.Marshal(map[string]any{
		"jsonrpc": jsonrpcVersion,
		"method":  "checkDone",
		"params": map[string]any{
			"ok":    true,
			"vault": cfg.Vault,
			"time":  now().UTC().Format(time.RFC3339),
			"text":  "noted is up in " + cfg.Vault,
		},
	})
	if err != nil {
		return
	}
	_ = out.write(note)
}
```

```json
{
  "jsonrpc": "2.0",
  "method": "checkDone",
  "params": {
    "ok": true,
    "vault": "prod",
    "time": "2026-12-19T12:00:00Z",
    "text": "noted is up in prod"
  }
}
```

The secret channel protocol is a 4-byte big-endian length, then that many bytes. The daemon writes `ok\n` and closes. The token stays in the daemon. A length above 64 KiB is dropped. From `noted/server.go`:

```go
// serveSecret reads askSecret deliveries: a 4-byte big-endian length,
// then that many bytes. The daemon writes ok\n and closes. The value
// stays in this process. plugin.wasm only learns delivered or cancelled
// from the host call askSecret.
func serveSecret(ctx context.Context, ln net.Listener, cfg *config) error {
	// ...
		go func() {
			defer conn.Close()
			var hdr [4]byte
			if _, err := io.ReadFull(conn, hdr[:]); err != nil {
				return
			}
			n := binary.BigEndian.Uint32(hdr[:])
			if n > 64<<10 {
				return
			}
			body := make([]byte, n)
			if _, err := io.ReadFull(conn, body); err != nil {
				return
			}
			writeTestSecret(body)
			cfg.markToken()
			_, _ = io.WriteString(conn, "ok\n")
		}()
	// ...
}
```

The daemon builds for both vault CPU types as part of `make dist` in step 5.

## 4. plugin.wasm

`plugin.wasm` runs sandboxed in the app with the Extism ABI. It exports `start`, `stop`, `ui`, and `merge`. To ask the app for something it calls `cv` with one JSON-RPC message. The Go starter uses `encoding/json` only. It does not import the app module.

From `wasm/main.go`:

```go
// cv is the one function the app gives every plugin. The plugin writes a
// JSON-RPC request into Extism memory and reads the reply the same way.
//
//go:wasmimport extism:host/user cv
func cvHost(offset uint64) uint64
```

```go
func daemonCall(method string, params any) (json.RawMessage, error) {
	id := nextID.Add(1)
	call := map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"method":  method,
	}
	if params != nil {
		call["params"] = params
	}
	return hostRequest("daemon", map[string]any{
		"daemon": daemonName,
		"call":   call,
	})
}

func hostRequest(method string, params any) (json.RawMessage, error) {
	id := nextID.Add(1)
	req := map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"method":  method,
		"params":  params,
	}
	reply, err := callHost(req)
	if err != nil {
		return nil, err
	}
	var resp struct {
		Result json.RawMessage `json:"result"`
		Error  *struct {
			Message string `json:"message"`
		} `json:"error"`
	}
	if err := json.Unmarshal(reply, &resp); err != nil {
		return nil, err
	}
	if resp.Error != nil {
		return nil, fmt.Errorf("%s", resp.Error.Message)
	}
	return resp.Result, nil
}
```

`daemonCall` takes one id for the inner request. `hostRequest` takes the next id for the outer `daemon` call.

The wasm build is part of `make dist` in step 5.

### start

`start` remembers the vault and asks `noted` for `status`. From `wasm/main.go`:

```go
// start runs when the vault unlocks. params is StartParams: vault name,
// channel addresses, and any variables the user set.
//
//go:wasmexport start
func start() int32 {
	var params struct {
		Vault string `json:"vault"`
	}
	if err := pdk.InputJSON(&params); err != nil {
		return fail(fmt.Errorf("start params: %w", err))
	}
	pdk.SetVar(varVault, []byte(params.Vault))
	pdk.SetVar(varBusy, nil)
	if err := ping(); err != nil {
		pdk.SetVar(varLevel, []byte("warning"))
		pdk.SetVar(varStatus, []byte(err.Error()))
	}
	if err := pdk.OutputJSON(map[string]any{}); err != nil {
		return fail(err)
	}
	return 0
}
```

A unix channel sends only `address`. The starter’s `start` reads the vault name:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "start",
  "params": {
    "vault": "prod"
  }
}
```

The inner daemon call is a complete request (`jsonrpc`, `id`, `method`). `daemonCall` and `hostRequest` each take a new id, so the inner id is 2 and the outer id is 3:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "daemon",
  "params": {
    "daemon": "noted",
    "call": { "jsonrpc": "2.0", "id": 2, "method": "status" }
  }
}
```

After a successful status the plugin sends an `audit` notification with event `started` and one `info` log line. `stop` clears the Extism vars and returns `{}`.

### The tab

`ui` returns a component tree. From `wasm/main.go`:

```go
// ui draws the tab. The app sends one event; the plugin returns the next
// whole component tree. Slow work cannot wait here: Check returns a busy
// view at once, the daemon notifies checkDone, and the app calls ui again.
//
//go:wasmexport ui
func ui() int32 {
	var ev struct {
		Kind   string                     `json:"kind"`
		ID     string                     `json:"id"`
		Name   string                     `json:"name"`
		Values map[string]json.RawMessage `json:"values"`
	}
	if err := pdk.InputJSON(&ev); err != nil {
		return fail(fmt.Errorf("ui params: %w", err))
	}
	switch ev.Kind {
	case "click":
		handleClick(ev.ID)
	case "submit":
		if ev.ID == formID {
			handleSubmit(ev.Values)
		}
	case "notify":
		if ev.Name == "checkDone" {
			applyCheck(ev.Values)
		}
	}
	if err := pdk.OutputJSON(view()); err != nil {
		return fail(err)
	}
	return 0
}
```

The starter tab has a `status` line, a **Save note** form, and buttons for the other actions.

```json
{
  "stack": [
    { "status": { "level": "ready", "text": "noted is up in prod" } },
    { "heading": { "value": "Starter" } },
    {
      "form": {
        "id": "note-form",
        "submitLabel": "Save note",
        "children": [
          {
            "field": {
              "id": "note-title",
              "kind": "text",
              "label": "Note title",
              "value": "lab"
            }
          }
        ]
      }
    },
    { "button": { "id": "check", "label": "Check the daemon" } },
    { "text": { "value": "token: no token yet", "tone": "muted" } },
    { "button": { "id": "ask-secret", "label": "Save a token" } },
    { "text": { "value": "no export yet", "tone": "muted" } },
    { "button": { "id": "export", "label": "Export notes" } },
    { "text": { "value": "helper is optional", "tone": "muted" } },
    { "button": { "id": "add-tool", "label": "Add helper" } },
    { "text": { "value": "This vault may reach example.com:443", "tone": "muted" } }
  ]
}
```

The plugin answers every event with the next whole tree. See the [components reference](/write-plugin/components).

### Save note

Submitting the form sends the field value. The plugin calls the daemon `setNote` with that title.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "ui",
  "params": {
    "kind": "submit",
    "id": "note-form",
    "values": { "note-title": "lab" }
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "daemon",
  "params": {
    "daemon": "noted",
    "call": {
      "jsonrpc": "2.0",
      "id": 4,
      "method": "setNote",
      "params": { "title": "lab" }
    }
  }
}
```

The status line then reads `saved note lab`.

### Check the daemon

**Check the daemon** returns a busy view at once, asks `noted` to `check`, and `noted` notifies `checkDone` when the check finishes. The app delivers that as `ui` `notify` and reloads the tab.

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "ui",
  "params": { "kind": "click", "id": "check" }
}
```

```json
{
  "stack": [
    { "status": { "level": "warning", "text": "checking the daemon" } },
    { "progress": { "value": 0, "label": "waiting for noted" } }
  ]
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "ui",
  "params": {
    "kind": "notify",
    "name": "checkDone",
    "values": { "text": "noted is up in prod" }
  }
}
```

### Save a token

**Save a token** calls `askSecret`. The typed bytes go only to the daemon’s `secret` channel. The view shows `delivered` or `cancelled`. `plugin.wasm` never sees the value. From `wasm/main.go`:

```go
// askSecret asks the app to prompt for a token. The typed bytes go only to
// the daemon's secret channel. This plugin sees delivered or cancelled.
func askSecret() error {
	result, err := hostRequest("askSecret", map[string]string{
		"daemon":  daemonName,
		"channel": "secret",
		"reason":  "Starter needs a token for the notes daemon",
		"label":   "token",
	})
	if err != nil {
		return err
	}
	var out struct {
		Result string `json:"result"`
	}
	if err := json.Unmarshal(result, &out); err != nil {
		return err
	}
	if out.Result != "delivered" && out.Result != "cancelled" {
		return fmt.Errorf("askSecret result %q", out.Result)
	}
	pdk.SetVar(varSecret, []byte(out.Result))
	return nil
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "askSecret",
  "params": {
    "daemon": "noted",
    "channel": "secret",
    "reason": "Starter needs a token for the notes daemon",
    "label": "token"
  }
}
```

```json
{ "jsonrpc": "2.0", "id": 7, "result": { "result": "delivered" } }
```

### Export notes and merge

**Export notes** writes `notes/<vault>.txt`. From `wasm/main.go`:

```go
func writeExport() error {
	vault := string(pdk.GetVar(varVault))
	if vault == "" {
		return fmt.Errorf("vault is unknown")
	}
	note := string(pdk.GetVar(varNote))
	if note == "" {
		note = "untitled"
	}
	body := []byte(note + " from " + vault + "\n")
	_, err := hostRequest("export", map[string]string{
		"name":          "notes/" + vault + ".txt",
		"contentBase64": base64.StdEncoding.EncodeToString(body),
	})
	if err != nil {
		return err
	}
	pdk.SetVar(varExport, []byte("exported"))
	return nil
}
```

The body is the note, then ` from `, then the vault name, then a newline. The shared name `notes/all.txt` is rebuilt by `merge`. From `wasm/main.go`:

```go
// merge rebuilds notes/all.txt from every vault's per-vault file. files
// maps a vault name to the standard base64 of that vault's export.
//
//go:wasmexport merge
func merge() int32 {
	var params struct {
		Files map[string]string `json:"files"`
	}
	if err := pdk.InputJSON(&params); err != nil {
		return fail(fmt.Errorf("merge params: %w", err))
	}
	names := make([]string, 0, len(params.Files))
	for vault := range params.Files {
		names = append(names, vault)
	}
	sort.Strings(names)
	var body []byte
	for _, vault := range names {
		raw, err := base64.StdEncoding.DecodeString(params.Files[vault])
		if err != nil {
			return fail(fmt.Errorf("merge file %s: %w", vault, err))
		}
		body = append(body, raw...)
	}
	if err := pdk.OutputJSON(map[string]string{
		"contentBase64": base64.StdEncoding.EncodeToString(body),
	}); err != nil {
		return fail(err)
	}
	return 0
}
```

The app passes each vault’s copy; the plugin concatenates them in vault-name order and returns the merged file.

```json
{
  "jsonrpc": "2.0",
  "id": 8,
  "method": "export",
  "params": {
    "name": "notes/prod.txt",
    "contentBase64": "bGFiIGZyb20gcHJvZAo="
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 9,
  "method": "merge",
  "params": {
    "files": {
      "prod": "bGFiIGZyb20gcHJvZAo=",
      "dev": "bGFiIGZyb20gZGV2Cg=="
    }
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 9,
  "result": { "contentBase64": "bGFiIGZyb20gZGV2CmxhYiBmcm9tIHByb2QK" }
}
```

### Add helper

**Add helper** calls `addTool` for the optional tool named in the manifest. The app asks for your approval, then installs the tool. From `wasm/main.go`:

```go
func addTool() error {
	_, err := hostRequest("addTool", map[string]string{"tool": "helper"})
	if err != nil {
		return err
	}
	pdk.SetVar(varTool, []byte("added"))
	return nil
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 10,
  "method": "addTool",
  "params": { "tool": "helper" }
}
```

## 5. Build the release folder

The starter Makefile writes `dist/` with `-trimpath`, `-buildvcs=false` and an empty build id. The same inputs produce the same bytes. `SHA256SUMS` lists every other file in `dist/`.

```sh
make
```

That is the same as `make dist`. The `dist:` target in the starter `Makefile` is:

```makefile
dist:
	rm -rf "$(DISTDIR)"
	mkdir -p "$(DISTDIR)"
	cd wasm && GOOS=wasip1 GOARCH=wasm CGO_ENABLED=0 $(GO) build $(GOFLAGS_BUILD) -buildmode=c-shared -o "$(DISTDIR)/plugin.wasm" .
	GOOS=linux GOARCH=arm64 CGO_ENABLED=0 $(GO) build $(GOFLAGS_BUILD) -o "$(DISTDIR)/noted-linux-arm64" ./noted
	GOOS=linux GOARCH=amd64 CGO_ENABLED=0 $(GO) build $(GOFLAGS_BUILD) -o "$(DISTDIR)/noted-linux-amd64" ./noted
	@wasm=$$(shasum -a 256 "$(DISTDIR)/plugin.wasm" | awk '{print $$1}'); \
	arm=$$(shasum -a 256 "$(DISTDIR)/noted-linux-arm64" | awk '{print $$1}'); \
	amd=$$(shasum -a 256 "$(DISTDIR)/noted-linux-amd64" | awk '{print $$1}'); \
	sed -e "s|plugin.wasm: \"sha256:…\"|plugin.wasm: \"sha256:$$wasm\"|" \
	    -e "s|noted-linux-arm64: \"sha256:…\"|noted-linux-arm64: \"sha256:$$arm\"|" \
	    -e "s|noted-linux-amd64: \"sha256:…\"|noted-linux-amd64: \"sha256:$$amd\"|" \
	    cvplugin.yaml > "$(DISTDIR)/cvplugin.yaml"
	cd "$(DISTDIR)" && shasum -a 256 cvplugin.yaml plugin.wasm noted-linux-arm64 noted-linux-amd64 > SHA256SUMS
```

`make clean` removes `dist/`.

Install from that folder is a development setting of the app, off by default.

## Other languages and recipes

The Rust starter builds `plugin.wasm` with `extism-pdk` 1.4.1. The TypeScript starter bundles with esbuild 0.25.12 and compiles with extism-js v1.7.0. Both use the same `noted` daemon.

The SDK examples also include short recipes, each a complete plugin: `askHost`, a TLS TCP channel, a unix channel, tabs, a table, `store`, `addTool`, and an integration pair (Board accepts a call, Feed provides it). Links go through <RepoLink kind="sdk" path="recipes">the recipes folder</RepoLink>.

## Next

- [Manifest reference](/write-plugin/manifest) — every field
- [Protocol reference](/write-plugin/protocol) — every method and host call
- [Components reference](/write-plugin/components) — every component and prop
- [Testing on fakes](/write-plugin/testing)
- [Releasing on GitHub](/write-plugin/releasing)
