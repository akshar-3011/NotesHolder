import fs from "fs";
import path from "path";
import { getDb, getDbPath } from "./database.js";

const pad = (n) => n.toString().padStart(2, "0");

/**
 * Run a backup of the currently open database.
 * @param {string} [backupsDir] — directory to store backups. Defaults to server/data/backups.
 * @returns {Promise<string>} — resolves with the backup file path.
 */
export function runBackup(backupsDir) {
  const db = getDb();
  const dbPath = getDbPath();

  if (!backupsDir) {
    backupsDir = path.join(path.dirname(dbPath), "backups");
  }

  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }

  const now = new Date();
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const backupPath = path.join(backupsDir, `knowledge_${timestamp}.db`);

  return db.backup(backupPath).then(() => {
    console.log(`Successfully backed up database to: ${backupPath}`);
    return backupPath;
  });
}

// Backwards compatibility: if run directly via `node server/backup.js`
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("server/backup.js") ||
    process.argv[1].endsWith("server\\backup.js"));

if (isDirectRun) {
  runBackup()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Failed to backup database:", error);
      process.exit(1);
    });
}
