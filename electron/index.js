import { app, BrowserWindow } from "electron";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Single instance lock ──
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

const isDev = !app.isPackaged;

// ── Database path in userData ──
const userDataPath = app.getPath("userData");
const dbPath = path.join(userDataPath, "knowledge.db");

// ── Data migration: copy old DB on first launch ──
function migrateOldDatabase() {
  if (fs.existsSync(dbPath)) return; // already exists in userData

  const oldDbPath = path.resolve("server", "data", "knowledge.db");
  if (fs.existsSync(oldDbPath)) {
    fs.copyFileSync(oldDbPath, dbPath);
    console.log("Migrated existing database to userData path:", dbPath);
  }
}

// ── Wait for server to accept connections ──
async function waitForServer(url, maxRetries = 20, delayMs = 500) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return true;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

// ── Main ──
app.whenReady().then(async () => {
  try {
    // 1. Migrate old data if needed
    migrateOldDatabase();

    // 2. Start Express server with the userData database path
    const { startServer } = await import("../server/index.js");
    await startServer(dbPath);
    console.log("Express server started");

    // 3. Run backup
    try {
      const { runBackup } = await import("../server/backup.js");
      const backupsDir = path.join(userDataPath, "backups");
      await runBackup(backupsDir);
    } catch (backupErr) {
      console.warn("Backup on launch failed (non-fatal):", backupErr.message);
    }

    // 4. Wait for server readiness
    await waitForServer("http://localhost:3001/api/stats");

    // 5. Create window
    const win = new BrowserWindow({
      width: 1280,
      height: 800,
      title: "Knowledge System",
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    // 6. Load content
    if (isDev) {
      win.loadURL("http://localhost:5173");
    } else {
      const rendererPath = path.join(__dirname, "../renderer/index.html");
      win.loadFile(rendererPath);
    }

    // Focus existing window if user tries to open a second instance
    app.on("second-instance", () => {
      if (win.isMinimized()) win.restore();
      win.focus();
    });
  } catch (error) {
    console.error("Failed to start application:", error);
    app.quit();
  }
});

// ── Graceful shutdown ──
app.on("before-quit", async () => {
  try {
    const { closeDb } = await import("../server/database.js");
    closeDb();
    console.log("Database connection closed");
  } catch {
    // Already closed or not initialized
  }
});

app.on("window-all-closed", () => {
  app.quit();
});
