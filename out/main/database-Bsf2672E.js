import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
let db = null;
let currentDbPath = null;
function initDb(dbPath) {
  if (db) return db;
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  currentDbPath = dbPath;
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subjectId TEXT,
      topic TEXT,
      type TEXT,
      tags TEXT,
      content TEXT,
      source TEXT,
      relatedNoteIds TEXT,
      createdAt TEXT,
      updatedAt TEXT,
      FOREIGN KEY (subjectId) REFERENCES subjects(id)
    );
  `);
  return db;
}
function getDb() {
  if (!db) {
    const legacyPath = path.join(
      path.resolve("server", "data"),
      "knowledge.db"
    );
    initDb(legacyPath);
  }
  return db;
}
function getDbPath() {
  return currentDbPath;
}
function closeDb() {
  if (db) {
    db.close();
    db = null;
    currentDbPath = null;
  }
}
const database = { get: getDb };
export {
  closeDb,
  database as default,
  getDb,
  getDbPath,
  initDb
};
