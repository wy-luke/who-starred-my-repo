/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import viteTsConfigPaths from "vite-tsconfig-paths";

const isTest = !!process.env.VITEST;

export default defineConfig({
  server: {
    port: 3001,
    open: true,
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
    include: ["tests/**/*.test.ts"],
    environment: "node",
    clearMocks: true,
    restoreMocks: true,
    mockReset: true,
  },
  esbuild: {
    drop: ["console", "debugger"],
  },
});
