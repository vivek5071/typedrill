import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { setChangeListener } from "./persistence/db";
import { hydrateFromDisk, scheduleDiskSync } from "./persistence/diskSync";
import "./styles/globals.scss";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

function render() {
  createRoot(root!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}

// Load disk-backed progress into IndexedDB before first paint, then mirror every
// later change back to disk. If there is no dev endpoint this all no-ops and the
// app runs purely on IndexedDB.
void hydrateFromDisk().finally(() => {
  setChangeListener(scheduleDiskSync);
  render();
});
