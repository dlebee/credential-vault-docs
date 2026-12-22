# Components reference

A plugin screen is a JSON tree. Each node is an object with exactly one key: the component name. The value is that component’s props. Unknown components or props are refused; the error includes the JSON path.

`stack` and `row` are the two exceptions: their value is the children array itself.

Text is never treated as HTML. URLs, where a component has one, must be `https`. On/off settings use `switch`.

Limits: depth 32, 500 nodes, 16 KiB per string, 1000 table rows. Ids match `^[A-Za-z][A-Za-z0-9._:-]{0,63}$` and are unique in a tree.

The plugin answers every event with the next whole tree.

## Layout

### stack

Value: children array.

```json
{ "stack": [{ "text": { "value": "Hello" } }] }
```

### row

Value: children array. Children sit on one horizontal line.

```json
{ "row": [{ "button": { "id": "ok", "label": "OK" } }] }
```

### section

| Prop | Type | Required |
| --- | --- | --- |
| `title` | string | no |
| `children` | node array | yes |

```json
{
  "section": {
    "title": "Account",
    "children": [{ "text": { "value": "Signed in" } }]
  }
}
```

### tabs

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `selected` | tab id | no (defaults to the first tab) |
| `tabs` | array of `{id, label, children}` | yes, non-empty |

Tab changes stay in the host. They do not emit an event.

```json
{
  "tabs": {
    "id": "git-tabs",
    "selected": "hosts",
    "tabs": [
      {
        "id": "hosts",
        "label": "Hosts",
        "children": [{ "text": { "value": "Hosts" } }]
      },
      {
        "id": "keys",
        "label": "Signing keys",
        "children": [{ "text": { "value": "Keys" } }]
      }
    ]
  }
}
```

### divider

Empty props object.

```json
{ "divider": {} }
```

## Text

### text

| Prop | Type | Required |
| --- | --- | --- |
| `value` | string | yes |
| `tone` | `default`, `muted`, or `error` | no |

```json
{ "text": { "value": "Hello", "tone": "muted" } }
```

### heading

| Prop | Type | Required |
| --- | --- | --- |
| `value` | string | yes |
| `level` | `1`, `2`, or `3` | no (default 2) |

```json
{ "heading": { "value": "Kubernetes", "level": 2 } }
```

### status

| Prop | Type | Required |
| --- | --- | --- |
| `level` | `ready`, `warning`, or `error` | yes |
| `text` | string | yes |
| `fixId` | id | no. When set, the host draws a **Fix** button that emits `{ "kind": "click", "id": "<fixId>" }` |

```json
{
  "status": {
    "level": "warning",
    "text": "git config is missing the vault include line",
    "fixId": "git-fix"
  }
}
```

### badge

| Prop | Type | Required |
| --- | --- | --- |
| `text` | string | yes |
| `tone` | `neutral`, `ready`, `warning`, or `error` | no |

```json
{ "badge": { "text": "repo", "tone": "ready" } }
```

### code

| Prop | Type | Required |
| --- | --- | --- |
| `value` | string | yes |

```json
{ "code": { "value": "kubectl get ns" } }
```

### copyLine

| Prop | Type | Required |
| --- | --- | --- |
| `value` | string | yes |
| `label` | string | no |

Copy stays in the host (clipboard). It does not emit an event.

```json
{
  "copyLine": {
    "value": "export KUBECONFIG=~/.kube/config:~/.cv/exports/kubernetes/kube/config",
    "label": "KUBECONFIG"
  }
}
```

## Data

### list

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | no |
| `items` | array of `{id, label, detail?}` | yes |
| `empty` | string | no |

```json
{
  "list": {
    "id": "accounts",
    "items": [{ "id": "a1", "label": "work", "detail": "active" }],
    "empty": "No accounts"
  }
}
```

### table

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `columns` | array of `{id, label}` | yes, non-empty |
| `rows` | array of `{id, cells}` | yes |
| `select` | `none`, `single`, or `many` | yes |
| `sortable` | boolean | yes |
| `searchable` | boolean | yes |
| `empty` | string | no |

`cells` is an object whose keys are column ids and whose values are strings. Selection is by row click (no checkbox). A selection change emits `{ "kind": "select", "id": "clusters", "rows": ["aks-prod"] }` where `rows` is the list of selected row ids. Search and sort stay in the host.

```json
{
  "table": {
    "id": "clusters",
    "columns": [
      { "id": "name", "label": "Cluster" },
      { "id": "where", "label": "Where" }
    ],
    "rows": [
      {
        "id": "aks-prod",
        "cells": { "name": "aks-prod", "where": "Azure" }
      }
    ],
    "select": "many",
    "sortable": true,
    "searchable": true,
    "empty": "No clusters"
  }
}
```

### keyValue

| Prop | Type | Required |
| --- | --- | --- |
| `items` | array of `{key, value}` (strings) | yes |

```json
{
  "keyValue": {
    "items": [
      { "key": "Account", "value": "user@example.com" },
      { "key": "Tenant", "value": "example" }
    ]
  }
}
```

### progress

| Prop | Type | Required |
| --- | --- | --- |
| `value` | number 0..100 | yes |
| `label` | string | no |

```json
{ "progress": { "value": 40, "label": "Installing" } }
```

## Input

### form

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `children` | node array | yes |
| `submitLabel` | string | no (default `Submit`) |

Submit emits `{ "kind": "submit", "id": "demo-form", "values": {} }` with the current `field`, `select`, and `pick` values inside the form.

```json
{
  "form": {
    "id": "demo-form",
    "submitLabel": "Save",
    "children": [
      {
        "field": {
          "id": "name",
          "kind": "text",
          "label": "Name",
          "value": "lab"
        }
      }
    ]
  }
}
```

### field

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `kind` | `text`, `secret`, or `number` | yes |
| `label` | string | yes |
| `value` | string, or number when `kind` is `number` | no |
| `placeholder` | string | no |

A `secret` field does not collect a token in the web UI. Tokens use `askSecret`.

```json
{
  "field": {
    "id": "name",
    "kind": "text",
    "label": "Name",
    "placeholder": "prod"
  }
}
```

```json
{
  "field": {
    "id": "count",
    "kind": "number",
    "label": "Count",
    "value": 2
  }
}
```

### select

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `label` | string | no |
| `value` | string, must be an option value | no |
| `options` | array of `{value, label}` | yes, non-empty |

Use `select` for on/off choices (`allowed` / `denied`, and similar).

```json
{
  "select": {
    "id": "push",
    "label": "Push",
    "value": "denied",
    "options": [
      { "value": "allowed", "label": "Allowed" },
      { "value": "denied", "label": "Denied" }
    ]
  }
}
```

### pick

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `mode` | `single`, `many`, or `grouped` | yes |
| `label` | string | no |
| `options` | array of `{value, label}` | yes unless `grouped` |
| `groups` | array of `{label, options}` | yes when `grouped` |
| `value` | string, or string array when `mode` is `many` | no |

`many` uses a native multiple select, not checkboxes.

```json
{
  "pick": {
    "id": "subs",
    "mode": "many",
    "label": "Subscriptions",
    "options": [
      { "value": "sub-a", "label": "Subscription A" },
      { "value": "sub-b", "label": "Subscription B" }
    ],
    "value": ["sub-a"]
  }
}
```

```json
{
  "pick": {
    "id": "where",
    "mode": "grouped",
    "label": "Clusters",
    "groups": [
      {
        "label": "Azure",
        "options": [{ "value": "aks-prod", "label": "aks-prod" }]
      }
    ],
    "value": "aks-prod"
  }
}
```

### filePick

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `label` | string | yes |
| `accept` | string | no |

Choosing a file emits `{ "kind": "file", "id": "import", "name": "kubeconfig", "contentBase64": "aGVsbG8=" }`.

```json
{
  "filePick": {
    "id": "import",
    "label": "Import kubeconfig",
    "accept": ".yaml,.yml"
  }
}
```

### button

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `label` | string | yes |
| `needs` | table id | no. The table must exist and have `select` `single` or `many`. The button stays disabled until that table has a selection. |
| `approval` | boolean | no. `true` marks a button whose click asks the user to approve something. The app adds “with Touch ID”, or whichever unlock method it will ask, to the label. |

Never name an unlock method in a label yourself: a plugin can’t know which one the user has. `approval` needs Credential Vault 0.9.0, so set `minApp: "0.9.0"` when you use it.

Click emits `{ "kind": "click", "id": "ok" }`.

```json
{
  "button": { "id": "remove", "label": "Remove", "needs": "clusters" }
}
```

### switch

An on/off control that acts at once, such as turning an integration on or off. Flipping it sends `toggle` with the new state; the plugin answers with the next tree, whose `value` says what is now true. A switch is never inside a `form`.

| Prop | Type | Required |
| --- | --- | --- |
| `id` | id | yes |
| `label` | string | yes |
| `value` | boolean | yes. The state to show: `true` is on |
| `hint` | string | no. A muted line under the label |
| `disabled` | boolean | no. Shown but cannot be flipped, for example while the provider is signed out |

Flipping it emits `{ "kind": "toggle", "id": "gh-on-mac", "on": false }`.

```json
{
  "stack": [
    { "switch": { "id": "gh-on-mac", "label": "gh on this Mac uses this vault's sign-in", "value": true } },
    { "switch": { "id": "k8s-azure", "label": "Clusters from Azure CLI", "value": false, "disabled": true, "hint": "Azure CLI is not signed in" } }
  ]
}
```

## Special

### deviceCode

| Prop | Type | Required |
| --- | --- | --- |
| `url` | https URL | yes |
| `code` | non-empty string | yes |

```json
{
  "deviceCode": {
    "url": "https://github.com/login/device",
    "code": "ABCD-EFGH"
  }
}
```

### terminal

| Prop | Type | Required |
| --- | --- | --- |
| `channel` | id | yes |

v1 draws a placeholder box labelled with the channel name. Bytes travel on the channel, not in the tree.

```json
{ "terminal": { "channel": "terminal" } }
```

### log

| Prop | Type | Required |
| --- | --- | --- |
| `lines` | string array | yes |

```json
{ "log": { "lines": ["line one", "line two"] } }
```

## Events (host to plugin)

```json
{ "kind": "click", "id": "check" }
```

```json
{ "kind": "submit", "id": "demo-form", "values": { "name": "lab" } }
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
{ "kind": "toggle", "id": "gh-on-mac", "on": false }
```

## Notes from the frozen set

1. `stack` / `row` values are children arrays, not `{ "children": [] }` objects.
2. Table cells are strings only. Changing a token source or a push flag uses `select` controls.
3. Many-select uses row click, not checkboxes.
4. `status.fixId` draws a Fix button. A separate Check action is a normal `button`.
