# Credential Vault documentation

The public documentation site for Credential Vault. It is a static Vite and TypeScript site: no analytics, no remote fonts or scripts, no cookies.

## Work on it

```sh
npm ci
npm run dev
npm test
```

`npm run build` writes the site to `dist/` (gitignored). `npm test` builds, then checks that:

- every link to a lesson goes to one that exists
- every screenshot a lesson shows exists
- the JSON and YAML examples on the reference pages parse
- no file has an absolute home-directory path or an unfinished marker
- the owner's name appears only in `src/config.ts`

Every push to `main` runs these checks and publishes the site to GitHub Pages.

## Layout

| Path | Content |
| --- | --- |
| `src/lessons/use/` | How to use the app, one lesson per file |
| `src/lessons/security/` | How it works, and what it protects |
| `src/lessons/build/` | Wraps the reference pages in `content/` |
| `src/nav/` | The sidebar. A new lesson needs an entry here |
| `src/ui/` | The moving pictures (`lab.ts`) and screenshots (`shot.ts`) |
| `src/config.ts` | Links to the app and SDK example repositories, in one place |
| `content/` | The plugin tutorial and references, in Markdown |
| `public/shots/` | Screenshots of the app |

## Screenshots

They show the real interface with test data, never a real account. In the app repository, `ui/e2e/tests/docs-shots.spec.ts` takes them and writes `ui/e2e/out/docs-<name>.png`. Copy each one here as `public/shots/<name>.png`.
