import express from "express";
import cors from "cors";
import { initDb } from "./database.js";
import notesRouter from "./routes/notes.js";
import subjectsRouter from "./routes/subjects.js";
import statsRouter from "./routes/stats.js";

const PORT = 3001;

/**
 * Start the Express API server.
 * @param {string} [dbPath] — optional database path. If omitted, database.js uses legacy default.
 * @returns {Promise<import('http').Server>} — resolves when the server is listening.
 */
export function startServer(dbPath) {
  if (dbPath) {
    initDb(dbPath);
  }

  const app = express();

  app.use(
    cors({
      origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
      ],
    })
  );
  app.use(express.json());

  app.use("/api/notes", notesRouter);
  app.use("/api/subjects", subjectsRouter);
  app.use("/api/stats", statsRouter);

  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(`API server running on http://localhost:${PORT}`);
      resolve(server);
    });
  });
}

// Backwards compatibility: if run directly via `node server/index.js`
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("server/index.js") ||
    process.argv[1].endsWith("server\\index.js"));

if (isDirectRun) {
  startServer();
}
