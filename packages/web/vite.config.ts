import { defineConfig } from "vite";
import packageJson from "./package.json" with { type: "json" };

// The loader partners install: an ES module for bundlers and a script tag build
// that sets window.MobtaleSDK.
export default defineConfig({
  define: { __MOBTALE_SDK_VERSION__: JSON.stringify(packageJson.version) },
  build: {
    target: "es2019",
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: "src/index.ts",
      name: "MobtaleSDK",
      formats: ["es", "iife"],
      fileName: (format) => `microgig-sdk.${format === "es" ? "js" : "iife.js"}`,
    },
  },
});
