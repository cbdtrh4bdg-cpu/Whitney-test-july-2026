import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Builds the entire app into ONE self-contained dist/index.html (all JS + CSS
// inlined) that runs by just opening it in a browser — no server needed.
// `npm run build:html`
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: "dist-html",
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 100_000,
  },
});
