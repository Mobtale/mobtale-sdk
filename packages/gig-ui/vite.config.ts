import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  build: {
    target: "es2019",
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    // hls.js is a lazy chunk and is checked by check:size, not by this warning.
    chunkSizeWarningLimit: 600,
  },
});
