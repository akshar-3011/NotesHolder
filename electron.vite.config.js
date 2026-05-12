import { resolve } from "path";
import { defineConfig } from "electron-vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, "electron/index.js"),
        },
        external: ["better-sqlite3", "express", "cors"],
      },
    },
  },
  renderer: {
    root: ".",
    build: {
      rollupOptions: {
        input: "index.html",
      },
    },
    plugins: [react()],
  },
});
