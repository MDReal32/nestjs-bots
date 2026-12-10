import swc from "unplugin-swc";
import { defineConfig } from "vite";
import dtsPlugin from "vite-plugin-dts";

export default defineConfig({
  plugins: [swc.vite(), dtsPlugin({ bundleTypes: true })],
  ssr: {
    external: ["@mdreal/nestjs-bots"]
  },
  build: {
    outDir: "build",
    ssr: true,
    lib: {
      entry: { "nestjs-discord": "src/main.ts" },
      formats: ["es", "cjs"],
      fileName: (format, entryName) => `${entryName}.${format === "cjs" ? "cjs" : "js"}`
    }
  }
});
