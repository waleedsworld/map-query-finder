import { defineConfig } from "vitest/config";
import path from "path";

// Vitest configuration. Unit tests target the pure data-transformation and
// helper utilities that back the search UI, so a lightweight `node`
// environment is sufficient (no DOM required).
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    globals: true,
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
