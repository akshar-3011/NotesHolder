import { defineConfig } from "electron-vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  main: {
    build: {
      lib: {
        entry: "electron/index.js",
      },
      rollupOptions: {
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
