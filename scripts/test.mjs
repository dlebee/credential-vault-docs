import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const docs = path.join(root, "docs");

const skipDir = new Set([
  "node_modules",
  "dist",
  ".cv-task",
  ".git",
  "cache",
]);

const todoAllow = new Set([
  path.join(root, "docs/.vitepress/config.mts"),
  path.join(root, "docs/security.md"),
]);

const referenceJson = [
  "docs/write-plugin/protocol.md",
  "docs/write-plugin/components.md",
  "docs/write-plugin/index.md",
];

const referenceYaml = [
  "docs/write-plugin/manifest.md",
  "docs/write-plugin/index.md",
];

const errors = [];
const homePrefix = "/" + "Users" + "/";
const unfinished = "TO" + "DO";
const unfinishedRe = new RegExp("\\b" + unfinished + "\\b");
const ownerName = "dle" + "bee";
const ownerAllow = path.join(root, "docs/.vitepress/config.mts");

function fail(msg) {
  errors.push(msg);
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDir.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

function fences(markdown, lang) {
  const re = new RegExp("```" + lang + "\\n([\\s\\S]*?)```", "g");
  const out = [];
  let m;
  while ((m = re.exec(markdown))) out.push(m[1]);
  return out;
}

function build() {
  const r = spawnSync("npm", ["run", "build"], {
    cwd: root,
    stdio: "inherit",
    env: process.env,
  });
  if (r.status !== 0) {
    fail("vitepress build failed");
  }
}

function checkForbiddenText() {
  for (const file of walk(root)) {
    const rel = path.relative(root, file);
    if (rel.startsWith("docs/.vitepress/dist")) continue;
    let text;
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (text.includes(homePrefix)) {
      fail(`${rel}: contains an absolute home-directory path`);
    }
    if (unfinishedRe.test(text) && !todoAllow.has(file)) {
      fail(`${rel}: contains ${unfinished} outside the allowed placeholders`);
    }
    if (text.includes(ownerName) && file !== ownerAllow) {
      fail(`${rel}: contains the owner name outside the config placeholders`);
    }
  }
  if (fs.existsSync(dist)) {
    for (const file of walk(dist)) {
      const text = fs.readFileSync(file, "utf8");
      if (text.includes(homePrefix)) {
        fail(`${path.relative(root, file)}: contains an absolute home-directory path`);
      }
    }
  }
}

function checkExamples() {
  for (const rel of referenceJson) {
    const text = fs.readFileSync(path.join(root, rel), "utf8");
    const blocks = fences(text, "json");
    if (blocks.length === 0) fail(`${rel}: no JSON examples`);
    blocks.forEach((block, i) => {
      try {
        JSON.parse(block);
      } catch (err) {
        fail(`${rel}: JSON example ${i + 1} does not parse: ${err.message}`);
      }
    });
  }
  for (const rel of referenceYaml) {
    const text = fs.readFileSync(path.join(root, rel), "utf8");
    const blocks = fences(text, "yaml");
    if (blocks.length === 0) fail(`${rel}: no YAML examples`);
    blocks.forEach((block, i) => {
      try {
        yaml.load(block);
      } catch (err) {
        fail(`${rel}: YAML example ${i + 1} is not valid YAML: ${err.message}`);
      }
    });
  }
}

function htmlFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(full, files);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function idsIn(html) {
  const ids = new Set();
  const re = /\sid=["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(html))) ids.add(m[1]);
  return ids;
}

function resolveTarget(fromFile, href) {
  const [rawPath, hash] = href.split("#");
  const clean = rawPath.split("?")[0];
  let target;
  if (!clean) {
    target = fromFile;
  } else if (clean.startsWith("/")) {
    // The site is built for a base path (GitHub Pages serves it under
    // /credential-vault-docs/): absolute links carry it, dist does not.
    const base = process.env.DOCS_BASE || "/credential-vault-docs/";
    const rel = base !== "/" && clean.startsWith(base) ? clean.slice(base.length - 1) : clean;
    target = path.join(dist, rel);
  } else {
    target = path.resolve(path.dirname(fromFile), clean);
  }
  const candidates = [];
  if (clean.endsWith("/")) {
    candidates.push(path.join(target, "index.html"));
  } else if (path.extname(target)) {
    candidates.push(target);
  } else {
    candidates.push(target);
    candidates.push(target + ".html");
    candidates.push(path.join(target, "index.html"));
  }
  const found = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
  return { found, hash: hash || "", candidates };
}

function checkLinks() {
  if (!fs.existsSync(dist)) {
    fail("dist/ is missing; build did not write the site");
    return;
  }
  const pages = htmlFiles(dist);
  if (pages.length === 0) fail("dist/ has no HTML pages");

  const cspPages = pages.filter((p) => {
    const html = fs.readFileSync(p, "utf8");
    return html.includes("Content-Security-Policy");
  });
  if (cspPages.length !== pages.length) {
    fail("every built page must carry a Content-Security-Policy meta tag");
  }

  for (const file of pages) {
    const html = fs.readFileSync(file, "utf8");
    const cspMatch = html.match(
      /http-equiv="Content-Security-Policy" content="([^"]*)"/,
    );
    if (!cspMatch) continue;
    const csp = cspMatch[1];
    if (csp.includes("'unsafe-inline'") && /script-src[^;]*'unsafe-inline'/.test(csp)) {
      fail(`${path.relative(dist, file)}: script-src must not allow unsafe-inline`);
    }
    const inline = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = inline.exec(html))) {
      const digest = createHash("sha256").update(m[1], "utf8").digest("base64");
      const token = `'sha256-${digest}'`;
      if (!csp.includes(token)) {
        fail(
          `${path.relative(dist, file)}: inline script is not allowed by the CSP hash`,
        );
      }
    }
    if (/<(?:script|link)[^>]+(?:src|href)=["']https?:\/\//i.test(html)) {
      fail(`${path.relative(dist, file)}: loads a remote script or stylesheet`);
    }
  }

  for (const file of pages) {
    const html = fs.readFileSync(file, "utf8");
    const hrefs = [];
    const re = /\s(?:href|src)=["']([^"']+)["']/g;
    let m;
    while ((m = re.exec(html))) hrefs.push(m[1]);

    for (const href of hrefs) {
      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("data:") ||
        href.startsWith("javascript:")
      ) {
        continue;
      }
      const { found, hash } = resolveTarget(file, href);
      if (!found) {
        fail(`${path.relative(dist, file)}: broken link ${href}`);
        continue;
      }
      if (hash) {
        const targetHtml = fs.readFileSync(found, "utf8");
        const ids = idsIn(targetHtml);
        if (!ids.has(hash) && !ids.has(decodeURIComponent(hash))) {
          fail(
            `${path.relative(dist, file)}: missing anchor #${hash} on ${path.relative(dist, found)}`,
          );
        }
      }
    }
  }
}

function checkConfigPlaceholders() {
  const config = fs.readFileSync(
    path.join(root, "docs/.vitepress/config.mts"),
    "utf8",
  );
  if (!config.includes("sdkRepo")) fail("config.mts must define sdkRepo");
  if (!config.includes("appRepo")) fail("config.mts must define appRepo");
  const security = fs.readFileSync(path.join(root, "docs/security.md"), "utf8");
  if (!unfinishedRe.test(security)) {
    fail("security.md must mark the security contact as unfinished");
  }
}

build();
checkForbiddenText();
checkExamples();
checkLinks();
checkConfigPlaceholders();

if (errors.length) {
  for (const e of errors) console.error("FAIL:", e);
  console.error(`${errors.length} check(s) failed`);
  process.exit(1);
}
console.log("docs checks passed");
