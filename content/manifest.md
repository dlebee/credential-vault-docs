# Manifest reference

The manifest is `cvplugin.yaml`. The app accepts a strict subset of YAML: one document, no anchors, aliases, tags, or merge keys. Unknown keys are refused. Quote versions and ranges: YAML would read `1.10` as a number.

`manifest` must be the integer `1`, not the string `"1"`.

## Top-level fields

| Field | Required | Meaning |
| --- | --- | --- |
| `manifest` | yes | Format version, `1` |
| `id` | yes | Short name inside a vault. `[a-z0-9-]`, does not start or end with a dash |
| `name` | yes | What the tab and prompts call it |
| `version` | yes | Semver without a leading `v`. Must match the release tag |
| `protocol` | yes | `cv.plugin.v1` |
| `author` | yes | Display name. The author’s own words |
| `repository` | yes | `github.com/owner/repo`. Must match where the release was downloaded from |
| `path` | no | Folder when several plugins share a repository, such as `plugins/kubernetes` |
| `description` | no | One line for the catalog and the prompt |
| `license` | no | One SPDX identifier, such as `Apache-2.0` |
| `minApp` | no | Oldest Credential Vault this release works with, such as `"0.9.0"`. See below |
| `assets` | yes | SHA-256 of every other release file |
| `tools` | no | Tools to install in the vault |
| `daemons` | no | Programs the supervisor runs in the vault |
| `exports` | no | Files written for other programs on the Mac |
| `networkRules` | no | Outbound hosts |
| `variables` | no | Values you set; rules and export names can use them |
| `integrations` | no | Calls this plugin accepts from, or provides to, other plugins in the vault |

`vault` and `plugin` cannot be declared as variables. They are built in.

Set `minApp` only when the release needs something new from the app. An older app refuses to install the release, or update to it, and asks to update Credential Vault first. Apps before 0.9.0 do not know the field and refuse the manifest as an unknown key. Development builds skip the check.

## Example

```yaml
manifest: 1
id: kubernetes
name: Kubernetes
version: "0.2.0"
protocol: cv.plugin.v1
author: credential-vault
repository: github.com/example/credential-vault
path: plugins/kubernetes
description: kubectl and your clusters, credentials kept in the vault
license: Apache-2.0

tools:
  kubectl: ">=1.36 <1.40"

daemons:
  kubed:
    channels:
      kubectl:
        type: tcp
        tls: true

exports:
  - kube/config
  - kube/{{vault}}.config

networkRules:
  static:
    - login.microsoftonline.com:443
    - management.azure.com:443
    - api.digitalocean.com:443
    - api.linode.com:443
  dynamic: true

assets:
  plugin.wasm: "sha256:…"
  kubed-linux-arm64: "sha256:…"
  kubed-linux-amd64: "sha256:…"
```

## version, repository, path

Plugin `version` is `major.minor.patch`, optional pre-release and build, without a leading `v`. The release tag is `v<version>`, or `<path>/v<version>` when `path` is set.

`repository` is exactly `github.com/owner/repo`. A trailing `.git`, a URL, or an extra path segment is refused.

`path` is a relative folder: no leading slash, no `.` or `..` segment.

## assets

`plugin.wasm` is required. Each daemon needs at least one asset named `<daemon>-linux-amd64` or `<daemon>-linux-arm64`. An asset of that shape whose daemon is not declared is refused. Other names such as `icon.png` are allowed.

Digests are `sha256:` plus 64 hex digits. The sample placeholder `sha256:…` is accepted by the parser so sample files validate. An installer refuses that placeholder.

## tools

A tool is either a range string or a mapping.

```yaml
tools:
  kubectl: ">=1.36 <1.40"
  gh:
    version: ">=2.108 <3"
    from: "github:cli/cli"
  kubelogin:
    version: ">=0.2.22 <0.3"
    from: "github:Azure/kubelogin"
    optional: true
    description: Lets kubectl sign in to AKS clusters with your az login
    suggest: kubernetes
  oldtool:
    version: "3.4.1"
    url: "https://example.com/oldtool-3.4.1-linux-arm64.tar.gz"
    sha256: "9f2c0123456789abcdef0123456789abcdef0123456789abcdef0123456789ab"
```

| Field | Meaning |
| --- | --- |
| `version` | Range (`>=1.36 <1.40`, `^2.1`, `3.4.1`) or exact version when `url` is set |
| `from` | Source: `github:owner/repo`, `pypi:name`, or `rpm:…` |
| `url` | `https` URL of an exact pin, no user info |
| `sha256` | 64 hex digits, no prefix; set only together with `url` |
| `optional` | You add the tool from the tab; never installed by itself |
| `description` | One line for an optional tool |
| `suggest` | Another plugin id. When that plugin is in the vault, the tab offers this tool first. It never installs anything |

`from` and `url` cannot both be set. `!=` is refused in a range. Known tool by name: `kubectl` from dl.k8s.io. Anything else needs `from` or a pin.

Optional tools bring no rules of their own. Adding a tool never opens a new host.

## daemons

```yaml
daemons:
  proxy:
    channels:
      git:
        type: tcp
      secret:
        type: unix
  agent:
    channels:
      ssh:
        type: unix
```

Each daemon’s file is the asset `<name>-linux-{arch}`. The supervisor starts and restarts each one. Every daemon gets a control link automatically.

An empty mapping `cli: {}` is a daemon with no channels.

### channels

| Setting | Values | What the app opens |
| --- | --- | --- |
| `type` | `tcp` | a TCP port on `127.0.0.1` |
| `type` | `unix` | a socket file under `~/.cv/` |
| `tls` | `true` or `false` (default) | wraps a `tcp` channel in TLS; refused on `unix` |

The channel name is a label, shown in the prompt and the audit log. Two daemons that use the same channel name are refused.

## networkRules

```yaml
networkRules:
  static:
    - github.com:443
    - "{{hosts}}:443"
  dynamic: false
```

| Field | Meaning |
| --- | --- |
| `static` | `host:port` list approved at install. Placeholders may sit in the host, the port, or both |
| `dynamic` | `true` if the plugin may ask for more hosts later, with the user’s approval. Default `false` |

A host is a DNS name that contains a dot, `localhost`, or `*.domain` where `domain` itself contains a dot. A bare `*`, a wildcard of one label (`*.com`), a single-label name other than `localhost`, and an IP address are refused.

A static rule is `host:port` with the port in `1..65535` and no leading zero.

## variables

```yaml
variables:
  hosts:
    description: Hosts this plugin serves
    type: host
    list: true
    choices:
      - github.com
      - gitlab.com
      - bitbucket.org
      - dev.azure.com
      - "*.visualstudio.com"
    custom: true
```

| Field | Meaning |
| --- | --- |
| `description` | One-line label on the settings form |
| `type` | `host`, `text`, or `number` |
| `list` | Several values; each becomes its own rule or export name |
| `choices` | Values the form offers |
| `custom` | You may type a value that is not in `choices` |
| `pattern` | Go regular expression on `text` and `number` only. Unanchored unless you write `^` and `$` |

A variable needs `choices` or `custom: true`. Only you change a value. Each change shows the exact rules it adds or removes, and needs your approval.

`host` is a host name or `*.domain`, never a bare `*` or a whole top-level domain. A value substituted into an export must be a single path segment.

## exports

```yaml
exports:
  - kube/config
  - kube/{{vault}}.config
```

Names are relative. A segment that is empty, `.`, or `..`, a leading slash, and a backslash are refused.

Placeholders:

| Placeholder | Filled by |
| --- | --- |
| `{{vault}}` | the vault’s name |
| `{{plugin}}` | the plugin’s id |
| `{{yourName}}` | a variable you set |

A name with `{{vault}}` is per vault. A name without `{{vault}}` is shared and is written only by `merge`.

Every export lands in `~/.cv/exports/<plugin>/`.

## integrations

```yaml
integrations:
  accepts:                 # other plugins may answer these for this one
    - v1/git-credential
  provides:                # this plugin answers these for another one
    kubernetes:            # that plugin's id
      name: cv/kubernetes  # its namespace: cv/<id> official, <owner>/<id> others
      calls:
        - v1/cluster-list
```

Calls are `v<N>/<name>`. See [Integrations](/write-plugin/integrations) for how calls travel and the calls Kubernetes and Git accept.

## Conventions instead of fields

| Instead of a field | The convention |
| --- | --- |
| The plugin’s WASM | The release asset named `plugin.wasm` |
| Sign-in folders | Each plugin gets a private folder on the vault disk; Remove deletes it |
| Port numbers | The app picks them and keeps them stable per vault and path |
| Tab name and icon | `name`, and an optional `icon.png` asset |
| Resource limits | Set by the engine |
| Plugin to plugin | Plugins in one vault call each other’s daemons directly |
