import { createHash } from "node:crypto";
import { defineConfig } from "vitepress";

// TODO: owner sets the public SDK examples repository URL.
export const sdkRepo = "https://github.com/dlebee/credential-vault-sdk-examples";

// TODO: owner sets the public app repository URL.
export const appRepo = "https://github.com/dlebee/credential-vault";

function cspWithScriptHashes(hashes: string[]): string {
  const scriptSrc = ["'self'", ...hashes].join(" ");
  return [
    "default-src 'none'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ].join("; ");
}

const csp = cspWithScriptHashes([]);

function hashInlineScripts(html: string): string[] {
  const hashes: string[] = [];
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const digest = createHash("sha256").update(match[1], "utf8").digest("base64");
    hashes.push(`'sha256-${digest}'`);
  }
  return hashes;
}

export default defineConfig({
  title: "Credential Vault",
  description:
    "Cloud, cluster, and git credentials stay inside Touch ID-gated Linux vaults.",
  lang: "en-US",
  // GitHub Pages serves the site at /credential-vault-docs/. DOCS_BASE
  // overrides it (for example "/" for a custom domain).
  base: process.env.DOCS_BASE || "/credential-vault-docs/",
  cleanUrls: false,
  appearance: true,
  lastUpdated: false,
  useWebFonts: false,
  outDir: "../dist",
  ignoreDeadLinks: false,
  vite: {
    define: {
      __SDK_REPO__: JSON.stringify(sdkRepo),
      __APP_REPO__: JSON.stringify(appRepo),
    },
  },
  head: [
    [
      "meta",
      {
        "http-equiv": "Content-Security-Policy",
        content: csp,
      },
    ],
    ["meta", { name: "referrer", content: "no-referrer" }],
    ["meta", { name: "color-scheme", content: "dark light" }],
  ],
  transformHtml(code) {
    const hashes = hashInlineScripts(code);
    const next = cspWithScriptHashes(hashes);
    return code.replace(
      /http-equiv="Content-Security-Policy" content="[^"]*"/,
      `http-equiv="Content-Security-Policy" content="${next}"`,
    );
  },
  themeConfig: {
    siteTitle: "Credential Vault",
    nav: [
      { text: "Getting started", link: "/getting-started" },
      { text: "Concepts", link: "/concepts" },
      { text: "Plugins", link: "/plugins" },
      { text: "Write a plugin", link: "/write-plugin/" },
      { text: "Security", link: "/security" },
    ],
    sidebar: [
      {
        text: "Guide",
        items: [
          { text: "Home", link: "/" },
          { text: "Getting started", link: "/getting-started" },
          { text: "Concepts", link: "/concepts" },
          { text: "Plugins we ship", link: "/plugins" },
          { text: "Using with AI tools", link: "/ai" },
        ],
      },
      {
        text: "Write a plugin",
        items: [
          { text: "Tutorial", link: "/write-plugin/" },
          { text: "Manifest reference", link: "/write-plugin/manifest" },
          { text: "Protocol reference", link: "/write-plugin/protocol" },
          { text: "Components reference", link: "/write-plugin/components" },
          { text: "Integrations", link: "/write-plugin/integrations" },
          { text: "Testing on fakes", link: "/write-plugin/testing" },
          { text: "Releasing on GitHub", link: "/write-plugin/releasing" },
        ],
      },
      {
        text: "More",
        items: [
          { text: "Security", link: "/security" },
          { text: "FAQ", link: "/faq" },
        ],
      },
    ],
    socialLinks: [],
    footer: {
      message: "Credentials stay in the vault. Touch ID opens it.",
      copyright: "Credential Vault documentation",
    },
    search: {
      provider: "local",
    },
    outline: { level: [2, 3] },
  },
});
