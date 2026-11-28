import React from "react";
import ReactDOM from "react-dom/client";
import i18n from "./i18n"; // Initialise i18n (bundled resources) before App renders
import App from "./App";
import "./styles/globals.css";

const container = document.getElementById("root") as HTMLElement;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The home page is prerendered in English with the dark theme (the defaults).
// Hydrate only when this visitor would see exactly that; otherwise render
// fresh, which replaces the prerendered markup on the first commit. Dutch
// visitors never see it: index.html hides #root for them until this renders.
const path = window.location.pathname.replace(/\/+$/, "");
const isHome = path === "" || path === "/index.html";
const isEnglish = (i18n.resolvedLanguage ?? i18n.language) === "en";
const isDark = document.documentElement.classList.contains("dark");

if (container.hasChildNodes() && isHome && isEnglish && isDark) {
  ReactDOM.hydrateRoot(container, app);
} else {
  ReactDOM.createRoot(container).render(app);
}
