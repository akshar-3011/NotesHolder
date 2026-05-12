import { app, BrowserWindow } from "electron";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import __cjs_mod__ from "node:module";
const __filename = import.meta.filename;
const __dirname = import.meta.dirname;
const require2 = __cjs_mod__.createRequire(import.meta.url);
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}
const isDev = !app.isPackaged;
const userDataPath = app.getPath("userData");
const dbPath = path.join(userDataPath, "knowledge.db");
function migrateOldDatabase() {
  if (fs.existsSync(dbPath)) return;
  const oldDbPath = path.resolve("server", "data", "knowledge.db");
  if (fs.existsSync(oldDbPath)) {
    fs.copyFileSync(oldDbPath, dbPath);
    console.log("Migrated existing database to userData path:", dbPath);
  }
}
async function waitForServer(url, maxRetries = 20, delayMs = 500) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return true;
    } catch {
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`Server did not become ready at ${url}`);
}
app.whenReady().then(async () => {
  try {
    migrateOldDatabase();
    const { startServer } = await import("./index-C-1CMTql.js");
    await startServer(dbPath);
    console.log("Express server started");
    try {
      const { runBackup } = await import("./backup-CvcSBwKf.js");
      const backupsDir = path.join(userDataPath, "backups");
      await runBackup(backupsDir);
    } catch (backupErr) {
      console.warn("Backup on launch failed (non-fatal):", backupErr.message);
    }
    await waitForServer("http://localhost:3001/api/stats");
    const win = new BrowserWindow({
      width: 1280,
      height: 800,
      title: "Knowledge System",
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true
      }
    });
    if (isDev) {
      win.loadURL("http://localhost:5173");
    } else {
      const rendererPath = path.join(__dirname$1, "../renderer/index.html");
      win.loadFile(rendererPath);
    }
    app.on("second-instance", () => {
      if (win.isMinimized()) win.restore();
      win.focus();
    });
  } catch (error) {
    console.error("Failed to start application:", error);
    app.quit();
  }
});
app.on("before-quit", async () => {
  try {
    const { closeDb } = await import("./database-Bsf2672E.js");
    closeDb();
    console.log("Database connection closed");
  } catch {
  }
});
app.on("window-all-closed", () => {
  app.quit();
});
