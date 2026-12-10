import swc from "unplugin-swc";
import { defineConfig } from "vite";
import dtsPlugin from "vite-plugin-dts";

export default defineConfig({
  plugins: [swc.vite(), dtsPlugin({ bundleTypes: true, include: ["src"] })],
  ssr: {
    external: [
      "@mdreal/nestjs-bots",
      "@mdreal/nestjs-discord",
      "@nestjs/common",
      "@nestjs/core",
      "@nestjs/testing",
      "discord.js"
    ]
  },
  build: {
    outDir: "build",
    ssr: true,
    lib: {
      entry: {
        "nestjs-discord-testing": "src/main.ts",
        "matchers": "src/matchers/index.ts"
      },
      formats: ["es", "cjs"],
      fileName: (format, entryName) => `${entryName}.${format === "cjs" ? "cjs" : "js"}`
    }
  }
});
