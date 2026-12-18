import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  test: {
    include: ["packages/*/src/**/*.test.{ts,tsx}", "examples/*/lib/**/*.test.mjs"],
  },
});
