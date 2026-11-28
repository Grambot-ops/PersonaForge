// Build-time prerender of the home page in English (scripts/prerender.ts).
// Never shipped to the browser: it only produces the static HTML that crawlers,
// link previews and the first paint see before the client bundle loads.
import React from "react";
import { prerender } from "react-dom/static";
import i18n from "./i18n";
import App from "./App";

export async function render(path = "/"): Promise<string> {
  await i18n.changeLanguage("en");
  // prerender (unlike renderToString) waits for the lazy Projects/CV/Contact
  // sections, so their content ends up in the HTML too.
  const { prelude } = await prerender(
    <React.StrictMode>
      <App initialPath={path} />
    </React.StrictMode>,
  );
  return new Response(prelude).text();
}
