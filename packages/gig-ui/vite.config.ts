import { defineConfig } from "vite";
import packageJson from "./package.json" with { type: "json" };

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  define: { __MOBTALE_SDK_VERSION__: JSON.stringify(packageJson.version) },
  build: {
    target: "es2019",
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    // hls.js is a lazy chunk and is checked by check:size, not by this warning.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      // index.html is the hosted UI partners load; preview.html shows every screen for review.
      input: { index: "index.html", preview: "preview.html" },
    },
  },
});
