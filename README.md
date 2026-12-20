# Credential Vault documentation

Public documentation site for Credential Vault. This folder will become its own repository. It is a static VitePress site: no analytics, no remote fonts or scripts, no cookies.

The rewrite sources and the SDK examples live next to this folder. Point at them with relative variables:

```sh
REWRITE_ROOT=../credential-vault-rewrite
SDK_ROOT=../credential-vault-sdk-examples
```

Do not change those trees from this repository.

## Build and test

```sh
npm ci
npm run build
npm test
```

`npm run build` writes the site to `dist/` (gitignored). `npm test` builds again, then checks:

- every internal link and anchor resolves
- every JSON example on the reference pages parses
- manifest examples are valid YAML
- no file contains an absolute home-directory path
- the unfinished-placeholder word appears only in the two repository placeholders in `docs/.vitepress/config.mts` and in the security contact on the Security page
- the owner name from those placeholders appears in no other source file

VitePress is pinned to 1.6.4. js-yaml is pinned to 4.1.0.

## Layout

```
docs/                     pages
docs/.vitepress/          VitePress config and theme
docs/.vitepress/config.mts
                          sdkRepo and appRepo live here, in one place
docs/.vitepress/theme/    tokens, light and dark, RepoLink
scripts/test.mjs          link, JSON, YAML, and path checks
dist/                     build output
```

Pages:

| Path | Content |
| --- | --- |
| `/` | What Credential Vault is and why |
| `/getting-started` | Install, vault, Touch ID, catalog, kubeconfig, git include, buddy, recovery |
| `/concepts` | Vaults, plugins, trust, rules, egress, exports, channels, audit, askSecret, recovery |
| `/plugins` | The six shipped plugins |
| `/ai` | MCP, pairing, Claude Desktop, the six tools |
| `/write-plugin/` | Tutorial and references |
| `/security` | Threat model and reporting |
| `/faq` | Short answers |

## Decisions

- Content comes from the rewrite docs and READMEs. Features that are not built yet are marked coming.
- Light and dark themes use the design-system colours. Inter is copied from the VitePress package into `dist/` and served from the site. No font or script is loaded from a remote host. Display and mono stacks keep the token fallbacks (`system-ui`, `ui-monospace`).
- A Content-Security-Policy meta tag is set on every page. `style-src` allows inline styles because VitePress injects them. Scripts stay `'self'` plus SHA-256 hashes of VitePress’s inline boot scripts.
- Links to the SDK examples and the app repository go through `sdkRepo` and `appRepo` in the site config, via the `RepoLink` component.
- The official plugin manifests in the rewrite use author `credential-vault`. Page examples use `github.com/example/…` for repositories. Sample hostnames use `example.com` or the public services a plugin targets.
- The plugin tutorial follows the Go starter in the SDK examples.

## Open issues

- The owner still needs to set the public SDK examples URL, the app repository URL, and the security contact.
- The signed macOS app, real Touch ID, and real vault VMs are not shipped yet. Getting started describes the product flow the rewrite implements.
- VitePress local search runs in the browser from same-origin assets.
