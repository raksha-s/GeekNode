import { StrictMode } from "react";
import React from "react";
import ReactDOM, { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import { hydrateTheme } from "./lib/theme";
import { seedDevProjectIfEmpty } from "./lib/seedDevProject";
import "./main.css";

hydrateTheme();

if (import.meta.env.DEV) {
  // Auto-seed a sample project on first load so the workspace is reachable
  // without running the wizard. Idempotent — bails out as soon as any
  // project exists. Tree-shaken from prod builds.
  seedDevProjectIfEmpty();

  void import("@axe-core/react").then(({ default: axe }) => {
    axe(React, ReactDOM, 1000);
  });
}

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Root element #root not found in index.html");

createRoot(rootEl).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
