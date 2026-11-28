// Injects the prerendered English home page into build/index.html.
// Run after `vite build` and `vite build --ssr src/entry-server.tsx`.
// 404.html keeps the empty template: GitHub Pages serves it for every unknown
// path, and those must render NotFound, not the home page.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const outDir = resolve(root, "build");
const ssrEntry = resolve(root, "build-ssr/entry-server.js");
const placeholder = '<div id="root"></div>';

const template = readFileSync(resolve(outDir, "index.html"), "utf8");
if (!template.includes(placeholder)) {
  throw new Error(`build/index.html has no ${placeholder} to fill`);
}

const { render } = (await import(pathToFileURL(ssrEntry).href)) as {
  render: () => Promise<string>;
};
const html = await render();
if (html.length < 1000 || !html.includes("VanRoey")) {
  throw new Error(`prerender looks wrong (${html.length} chars)`);
}

writeFileSync(
  resolve(outDir, "index.html"),
  template.replace(placeholder, `<div id="root">${html}</div>`),
);
writeFileSync(resolve(outDir, "404.html"), template);
rmSync(resolve(root, "build-ssr"), { recursive: true, force: true });

console.log(`prerendered home page: ${(html.length / 1024).toFixed(1)} KB of HTML`);
