// Checks for the docs site: it builds, it names no private paths or the
// owner outside src/config.ts, reference examples parse, every in-site link
// goes to a lesson, and every screenshot a lesson shows exists.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (m) => errors.push(m);
const skip = new Set(["node_modules", "dist", ".git", ".cv-task", "cache"]);
const homePrefix = "/" + "Users" + "/";
const unfinished = new RegExp("\\b" + "TO" + "DO" + "\\b");
const ownerName = "dle" + "bee";
const ownerAllow = path.join(root, "src/config.ts");

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}
const text = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return ""; } };

// 1. builds
if (spawnSync("npm", ["run", "build"], { cwd: root, stdio: "inherit" }).status !== 0) fail("build failed");

// 2. no private paths, no owner name outside config, nothing unfinished
for (const f of walk(root)) {
  if (/\.(png|jpg|ico)$/.test(f) || f.endsWith("package-lock.json")) continue;
  const t = text(f), rel = path.relative(root, f);
  if (t.includes(homePrefix)) fail(`${rel}: contains an absolute home-directory path`);
  if (unfinished.test(t)) fail(`${rel}: contains an unfinished marker`);
  if (t.includes(ownerName) && f !== ownerAllow && !rel.startsWith("scripts/")) fail(`${rel}: names the owner outside src/config.ts`);
}

// 3. reference examples parse
const fences = (md, lang) => [...md.matchAll(new RegExp("```" + lang + "\\n([\\s\\S]*?)```", "g"))].map((m) => m[1]);
for (const rel of ["content/protocol.md", "content/components.md", "content/tutorial.md"]) {
  const blocks = fences(text(path.join(root, rel)), "json");
  if (!blocks.length) fail(`${rel}: no JSON examples`);
  blocks.forEach((b, i) => { try { JSON.parse(b); } catch (e) { fail(`${rel}: JSON example ${i + 1}: ${e.message}`); } });
}
for (const rel of ["content/manifest.md", "content/tutorial.md"]) {
  const blocks = fences(text(path.join(root, rel)), "yaml");
  if (!blocks.length) fail(`${rel}: no YAML examples`);
  blocks.forEach((b, i) => { try { yaml.load(b); } catch (e) { fail(`${rel}: YAML example ${i + 1}: ${e.message}`); } });
}

// 4. links and screenshots
const src = walk(path.join(root, "src")).filter((f) => f.endsWith(".ts"));
const ids = new Set([""]);
for (const f of src) for (const m of text(f).matchAll(/(?:\bid: |mdLesson\()'([a-z0-9/-]*)'/g)) ids.add(m[1]);
const md = walk(path.join(root, "content")).map(text).join("\n");
const mdText = md.replace(/\]\(\/write-plugin\/?\)/g, "](#/build/tutorial)").replace(/\]\(\/write-plugin\/([a-z-]+)/g, "](#/build/$1");
for (const f of src) {
  const t = text(f);
  for (const m of t.matchAll(/href="#\/([a-z0-9/-]*)"/g)) if (!ids.has(m[1])) fail(`${path.relative(root, f)}: link to unknown lesson #/${m[1]}`);
  for (const m of t.matchAll(/shot\('([^']+)'/g)) if (!fs.existsSync(path.join(root, "public/shots", m[1]))) fail(`${path.relative(root, f)}: missing screenshot ${m[1]}`);
}
for (const m of mdText.matchAll(/\]\(#\/([a-z0-9/-]*)/g)) if (!ids.has(m[1])) fail(`content: link to unknown lesson #/${m[1]}`);

if (errors.length) {
  console.error(errors.map((e) => "FAIL: " + e).join("\n"));
  console.error(`${errors.length} check(s) failed`);
  process.exit(1);
}
console.log("docs checks passed");
