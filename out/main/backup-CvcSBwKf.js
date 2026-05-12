import fs from "fs";
import path from "path";
import { getDb, getDbPath } from "./database-Bsf2672E.js";
const pad = (n) => n.toString().padStart(2, "0");
function runBackup(backupsDir) {
  const db = getDb();
  const dbPath = getDbPath();
  if (!backupsDir) {
    backupsDir = path.join(path.dirname(dbPath), "backups");
  }
  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }
  const now = /* @__PURE__ */ new Date();
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const backupPath = path.join(backupsDir, `knowledge_${timestamp}.db`);
  return db.backup(backupPath).then(() => {
    console.log(`Successfully backed up database to: ${backupPath}`);
    return backupPath;
  });
}
const isDirectRun = process.argv[1] && (process.argv[1].endsWith("server/backup.js") || process.argv[1].endsWith("server\\backup.js"));
if (isDirectRun) {
  runBackup().then(() => process.exit(0)).catch((error) => {
    console.error("Failed to backup database:", error);
    process.exit(1);
  });
}
export {
  runBackup
};
