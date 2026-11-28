// Injects the prerendered English pages into build/index.html and build/404.html.
// Run after `vite build` and `vite build --ssr src/entry-server.tsx`.
// GitHub Pages serves 404.html for every unknown path, so it gets the NotFound
// page (never the home page), plus noindex so search engines skip it. Having
// its <h1> in the HTML keeps crawlers that skip JavaScript from seeing an
// empty page.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const outDir = resolve(root, "build");
const ssrEntry = resolve(root, "build-ssr/entry-server.js");
const placeholder = '<div id="root"></div>';
const robotsIndex = /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/;
const titleTag = /<title>[^<]*<\/title>/;
const notFoundTitle = (
  JSON.parse(readFileSync(resolve(root, "src/locales/en/translation.json"), "utf8")) as {
    notFound: { pageTitle: string };
  }
).notFound.pageTitle;

const template = readFileSync(resolve(outDir, "index.html"), "utf8");
if (!template.includes(placeholder)) {
  throw new Error(`build/index.html has no ${placeholder} to fill`);
}
if (!robotsIndex.test(template) || !titleTag.test(template)) {
  throw new Error("build/index.html has no robots meta tag or title to replace");
}

const { render } = (await import(pathToFileURL(ssrEntry).href)) as {
  render: (path?: string) => Promise<string>;
};

// The head in index.html owns <title> and every <meta>. A prerender that emits
// its own would duplicate them (Bing flags more than one description).
const assertNoHeadTags = (html: string, page: string) => {
  if (/<(title|meta)[\s>]/.test(html)) {
    throw new Error(`${page} prerender contains <title> or <meta> tags`);
  }
};

const home = await render("/");
assertNoHeadTags(home, "home");
if (home.length < 1000 || !home.includes("VanRoey") || !home.includes("<h1")) {
  throw new Error(`home prerender looks wrong (${home.length} chars)`);
}
writeFileSync(
  resolve(outDir, "index.html"),
  template.replace(placeholder, `<div id="root">${home}</div>`),
);

const notFound = await render("/404");
assertNoHeadTags(notFound, "404");
if (!notFound.includes("<h1") || notFound.includes('id="hero-title"')) {
  throw new Error("404 prerender looks wrong");
}
writeFileSync(
  resolve(outDir, "404.html"),
  template
    .replace(placeholder, `<div id="root">${notFound}</div>`)
    .replace(robotsIndex, '<meta name="robots" content="noindex, follow" />')
    .replace(titleTag, `<title>${notFoundTitle.replace(/&/g, "&amp;")}</title>`),
);

rmSync(resolve(root, "build-ssr"), { recursive: true, force: true });

console.log(
  `prerendered home (${(home.length / 1024).toFixed(1)} KB) and 404 (${(notFound.length / 1024).toFixed(1)} KB)`,
);
