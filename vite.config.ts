import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Connect, Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Persist learner state to a file on disk, not in the browser's per-origin
// IndexedDB. IndexedDB is scoped to scheme+host+port, so progress saved on one
// dev port is invisible after the port changes. A disk file is the same no
// matter which port Vite binds to, so progress survives any restart.
const PROGRESS_FILE = fileURLToPath(
  new URL("./.sensei-progress.json", import.meta.url),
);

function progressFilePlugin(): Plugin {
  const middleware: Connect.NextHandleFunction = async (req, res) => {
    try {
      if (req.method === "GET") {
        if (!existsSync(PROGRESS_FILE)) {
          res.statusCode = 204;
          res.end();
          return;
        }
        res.setHeader("Content-Type", "application/json");
        res.end(await readFile(PROGRESS_FILE, "utf8"));
        return;
      }
      if (req.method === "PUT") {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        await writeFile(PROGRESS_FILE, Buffer.concat(chunks).toString("utf8"));
        res.statusCode = 204;
        res.end();
        return;
      }
      res.statusCode = 405;
      res.end();
    } catch {
      res.statusCode = 500;
      res.end();
    }
  };

  // Both the dev server and the preview server expose connect middlewares.
  const register = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use("/__progress", middleware);
  };

  return {
    name: "sensei-progress-file",
    configureServer: register,
    configurePreviewServer: register,
  };
}

export default defineConfig({
  plugins: [react(), progressFilePlugin()],
  test: {
    // Bun's install cache holds dependencies' own *.test.ts files; don't run them.
    exclude: ["**/node_modules/**", "**/dist/**", "**/.bun-install/**"],
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
});
