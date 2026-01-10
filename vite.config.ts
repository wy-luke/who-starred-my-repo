/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import viteTsConfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

const isTest = !!process.env.VITEST;

export default defineConfig({
  server: {
    port: 3001,
    open: true,
  },
  esbuild: {
    drop: process.env.NODE_ENV === "production" ? ["console", "debugger"] : [],
  },

  plugins: [
    ...(isTest ? [] : [nitro()]),
    devtools(),
    // this is the plugin that enables path aliases
    viteTsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart(),
    viteReact({ babel: { plugins: ["babel-plugin-react-compiler"] } }),
  ],
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    clearMocks: true,
    restoreMocks: true,
    mockReset: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/api/graphql.ts", "src/components/stargazer-card.tsx", "src/utils/**/*.ts"],
      exclude: ["src/utils/reportWebVitals.ts"],
    },
  },
});
