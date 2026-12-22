# Integrations

An integration lets one plugin ask another plugin in the same vault for something it has: a list of clusters, a kubeconfig, a git token. The call goes daemon to daemon inside the vault. The answer never passes through `plugin.wasm`, the app or the audit log.

Two words matter:

- A plugin **accepts** a call when other plugins may answer it for it. Kubernetes accepts `v1/cluster-list`. Git accepts `v1/git-credential`.
- A plugin **provides** a call when it answers it for another plugin. Azure CLI provides `v1/cluster-list` to Kubernetes and `v1/git-credential` to Git.

The accepting plugin never names its providers. It asks the vault "who answers this?" and shows what it gets. A new provider, such as a future GitLab plugin offering git credentials for `gitlab.com`, needs no change to the plugin that accepts the call.

## Namespaces and call names

Every plugin has a namespace: `cv/<id>` for an official plugin, `<owner>/<id>` for others. A call's full name is the accepting plugin's namespace, then the call:

| Accepting plugin | Call | Full name |
|---|---|---|
| Kubernetes | `v1/cluster-list` | `cv/kubernetes/v1/cluster-list` |
| Kubernetes | `v1/kubeconfig` | `cv/kubernetes/v1/kubeconfig` |
| Git | `v1/git-hosts` | `cv/git/v1/git-hosts` |
| Git | `v1/git-credential` | `cv/git/v1/git-credential` |

Calls carry a version (`v1`). A change that breaks old providers gets a new call, `v2/...`, and the accepting plugin can accept both while providers move.

## Manifest

The accepting plugin lists the calls it accepts:

```yaml
# Git's cvplugin.yaml
integrations:
  accepts:
    - v1/git-hosts
    - v1/git-credential
```

A providing plugin names the plugin it answers for, that plugin's namespace, and the calls:

```yaml
# GitHub CLI's cvplugin.yaml
integrations:
  provides:
    git:                  # the accepting plugin's id
      name: cv/git        # its namespace
      calls:
        - v1/git-hosts
        - v1/git-credential
```

One plugin may provide to several. Azure CLI provides to both Kubernetes and Git:

```yaml
integrations:
  provides:
    kubernetes:
      name: cv/kubernetes
      calls: [v1/cluster-list, v1/kubeconfig]
    git:
      name: cv/git
      calls: [v1/git-hosts, v1/git-credential]
```

The vault relays a call only when both sides declare it. A plugin cannot answer, or ask, a call its manifest does not name.

## How a call travels

1. Each daemon of an accepting plugin gets `CV_INTEGRATION_SOCKET`, a unix socket served by the vault's supervisor.
2. The daemon writes one JSON line to list providers:

   ```json
   {"id":1,"call":"providers","for":"v1/git-credential"}
   ```

   The answer lists the running plugins that provide it:

   ```json
   {"id":1,"result":{"providers":[{"plugin":"github-cli","title":"GitHub CLI"}]}}
   ```

3. It then calls one provider:

   ```json
   {"id":2,"to":"github-cli","call":"v1/git-credential","params":{"host":"github.com"}}
   ```

4. The supervisor sends the provider's daemon a normal JSON-RPC request on its control stream, with the full name as the method:

   ```json
   {"jsonrpc":"2.0","id":"cv-int-7","method":"cv/git/v1/git-credential","params":{"host":"github.com"}}
   ```

5. The provider answers like any other request. The supervisor hands the result back on the integration socket and writes an `integration.call` entry to the vault's audit log with the caller, the provider, the call and whether it worked. The audit entry never holds params or results.

A provider must run exactly one daemon. Each call is bounded to three minutes.

## The rule that keeps tokens in the vault

Integration methods, any method with a `/` in its name, are reachable only through the supervisor's relay. If `plugin.wasm`, or anything else on the Mac, sends one to a daemon, the vault refuses it with "integration calls come only from plugins in this vault". So a provider can hand out tokens and kubeconfigs on an integration call without them ever reaching the plugin UI.

Providers should still check every call: answer only for what they serve, and give a clear error otherwise.

## Example: Kubernetes

Kubernetes accepts two calls.

`v1/cluster-list` takes no params. A provider answers with what its sign-in can see:

```json
{
  "signedIn": true,
  "clusters": [
    {"id": "sub-a:rg-prod:aks-prod", "name": "aks-prod", "group": "Subscription A", "location": "eastus", "version": "1.31"}
  ],
  "errors": [{"group": "Subscription B", "error": "no access"}],
  "note": ""
}
```

`signedIn: false` means "installed but signed out"; Kubernetes shows that next to the provider. `note` says why a signed-in provider lists nothing, for example a token without Kubernetes access.

`v1/kubeconfig` takes `{"id": "<cluster id>"}` and answers with that cluster's kubeconfig. Kubernetes stores it in the vault and adds the cluster's address to the vault's network rules after one approval for all picked clusters.

Providers today: Azure CLI (AKS), DigitalOcean (DOKS), Linode (LKE).

## Example: Git

Git accepts two calls. It uses them for every host whose token source is **auto**, the default. A token pasted on Git's Hosts tab is the fallback.

`v1/git-hosts` takes no params. A provider says which hosts it signs in to; `*.domain` covers one level of subdomain:

```json
{"signedIn": true, "account": "octocat", "hosts": ["github.com"]}
```

Git's Hosts tab shows the provider and account for each host, such as "GitHub CLI · octocat". Git reuses this answer for 30 seconds.

`v1/git-credential` takes `{"host": "<host>"}` and answers with the credential for one host:

```json
{"username": "x-access-token", "token": "…", "scheme": "basic", "expiresAt": "2026-12-20T12:00:00Z"}
```

- `scheme` is `basic` (the default: `username:token` as HTTP Basic) or `bearer` (`Authorization: Bearer <token>`).
- `expiresAt` is optional, RFC 3339. Git reuses a token until two minutes before it expires, and for at most two minutes when there is none, so a sign-out in the provider takes effect quickly.
- When the host answers 401, Git forgets the token and asks again on the next request.

Providers today:

| Plugin | Hosts | Credential |
|---|---|---|
| GitHub CLI | every host gh has an account on, usually `github.com` | the active account's token, `basic` |
| Azure CLI | `dev.azure.com`, `*.visualstudio.com` | an Entra token for Azure DevOps from `az account get-access-token`, `bearer`, with its expiry |

Git declares no hosts of its own. It asks the vault for each concrete host a provider brings with `askHosts`, naming the provider in `via`: one approval, and the Rules tab shows the rule as added by `git` and provided by `azure-cli`, the same way a cluster Kubernetes adds shows the plugin that listed it. A host the vault can already reach, such as `github.com`, which GitHub CLI declares for `gh` itself, does not prompt. A wildcard such as `*.visualstudio.com` cannot be asked; add your concrete host on Git's Hosts tab. `v1/git-hosts` answers with those hosts even while signed out (`signedIn: false`), so git is routed to the vault and told which plugin to sign in with. When a provider is added to or removed from the vault, Git notices and rewrites git's config for the new hosts.

A GitLab plugin would provide the same two calls for `gitlab.com` or a self-hosted GitLab, and declare that host. Git would list it with no change.

## A complete example

The SDK examples have a pair of recipes that work together, with a test that runs both in one vault: <RepoLink kind="sdk" path="recipes/integrate-board">integrate-board</RepoLink> accepts `v1/items`, and <RepoLink kind="sdk" path="recipes/integrate-feed">integrate-feed</RepoLink> provides it.

## Writing a provider

1. Add `integrations.provides` to your manifest for the plugin you answer.
2. In your daemon, handle the full method names (`cv/git/v1/git-credential`) like any other request.
3. Answer only for what your sign-in covers. Return an error for anything else.
4. Never log the result. The vault does not log it either.

## Writing a plugin that accepts calls

1. Add `integrations.accepts` to your manifest.
2. In your daemon, read `CV_INTEGRATION_SOCKET`, list providers, and call them. Each request is one JSON line with an `id`; each answer is one line with `result` or `error`.
3. Treat "no providers" and `signedIn: false` as normal states your UI explains, not errors.
