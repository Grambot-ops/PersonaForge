import React from "react";
import ReactDOM from "react-dom/client";
import "./i18n"; // Initialise i18n (bundled resources) before App renders
import App from "./App";
import "./styles/globals.css";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
