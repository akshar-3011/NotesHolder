import express from "express";
import cors from "cors";
import { getDb, initDb } from "./database-Bsf2672E.js";
const router$2 = express.Router();
const safeParse = (str) => {
  if (!str) return [];
  try {
    return JSON.parse(str);
  } catch {
    return [];
  }
};
const parseNote = (note) => ({
  ...note,
  tags: safeParse(note.tags),
  relatedNoteIds: safeParse(note.relatedNoteIds)
});
router$2.get("/", (req, res) => {
  try {
    const db = getDb();
    const notes = db.prepare("SELECT * FROM notes").all().map(parseNote);
    res.json(notes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});
router$2.get("/:id", (req, res) => {
  try {
    const db = getDb();
    const note = db.prepare("SELECT * FROM notes WHERE id = ?").get(req.params.id);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    return res.json(parseNote(note));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch note" });
  }
});
router$2.post("/", (req, res) => {
  try {
    const db = getDb();
    const {
      id,
      title,
      subjectId,
      topic,
      type,
      tags,
      content,
      source,
      relatedNoteIds,
      createdAt,
      updatedAt
    } = req.body;
    if (!id || typeof id !== "string" || !title || typeof title !== "string") {
      return res.status(400).json({ error: "id and title are required and must be strings" });
    }
    const statement = db.prepare(
      `
      INSERT INTO notes
        (id, title, subjectId, topic, type, tags, content, source, relatedNoteIds, createdAt, updatedAt)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    );
    statement.run(
      id,
      title,
      subjectId ?? null,
      topic ?? null,
      type ?? null,
      JSON.stringify(tags ?? []),
      content ?? null,
      source ?? null,
      JSON.stringify(relatedNoteIds ?? []),
      createdAt ?? null,
      updatedAt ?? null
    );
    const note = db.prepare("SELECT * FROM notes WHERE id = ?").get(id);
    return res.status(201).json(parseNote(note));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create note" });
  }
});
router$2.put("/:id", (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare("SELECT id FROM notes WHERE id = ?").get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Note not found" });
    }
    const {
      title,
      subjectId,
      topic,
      type,
      tags,
      content,
      source,
      relatedNoteIds,
      createdAt,
      updatedAt
    } = req.body;
    if (!title || typeof title !== "string") {
      return res.status(400).json({ error: "title is required and must be a string" });
    }
    const statement = db.prepare(
      `
      UPDATE notes
      SET title = ?,
          subjectId = ?,
          topic = ?,
          type = ?,
          tags = ?,
          content = ?,
          source = ?,
          relatedNoteIds = ?,
          createdAt = ?,
          updatedAt = ?
      WHERE id = ?
    `
    );
    statement.run(
      title,
      subjectId ?? null,
      topic ?? null,
      type ?? null,
      JSON.stringify(tags ?? []),
      content ?? null,
      source ?? null,
      JSON.stringify(relatedNoteIds ?? []),
      createdAt ?? null,
      updatedAt ?? null,
      req.params.id
    );
    const note = db.prepare("SELECT * FROM notes WHERE id = ?").get(req.params.id);
    return res.json(parseNote(note));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update note" });
  }
});
router$2.delete("/:id", (req, res) => {
  try {
    const db = getDb();
    const idToDelete = req.params.id;
    const existing = db.prepare("SELECT id FROM notes WHERE id = ?").get(idToDelete);
    if (!existing) {
      return res.status(404).json({ error: "Note not found" });
    }
    const performDelete = db.transaction(() => {
      const allNotes = db.prepare("SELECT id, relatedNoteIds FROM notes").all();
      const updateNoteStmt = db.prepare("UPDATE notes SET relatedNoteIds = ? WHERE id = ?");
      for (const n of allNotes) {
        const rIds = safeParse(n.relatedNoteIds);
        if (rIds.includes(idToDelete)) {
          const cleanedIds = rIds.filter((id) => id !== idToDelete);
          updateNoteStmt.run(JSON.stringify(cleanedIds), n.id);
        }
      }
      db.prepare("DELETE FROM notes WHERE id = ?").run(idToDelete);
    });
    performDelete();
    return res.json({ deleted: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete note" });
  }
});
const router$1 = express.Router();
router$1.get("/", (req, res) => {
  try {
    const db = getDb();
    const subjects = db.prepare("SELECT * FROM subjects").all();
    res.json(subjects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch subjects" });
  }
});
router$1.post("/", (req, res) => {
  try {
    const db = getDb();
    const { id, name, description, createdAt } = req.body;
    if (!id || typeof id !== "string") {
      return res.status(400).json({ error: "id is required and must be a string" });
    }
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "name is required and must be a string" });
    }
    if (description !== void 0 && description !== null && typeof description !== "string") {
      return res.status(400).json({ error: "description must be a string if provided" });
    }
    const statement = db.prepare(
      `
      INSERT INTO subjects (id, name, description, createdAt)
      VALUES (?, ?, ?, ?)
    `
    );
    statement.run(id, name, description ?? null, createdAt ?? null);
    const subject = db.prepare("SELECT * FROM subjects WHERE id = ?").get(id);
    return res.status(201).json(subject);
  } catch (error) {
    if (error.message?.includes("UNIQUE constraint")) {
      return res.status(409).json({ error: "A subject with this ID already exists" });
    }
    console.error(error);
    res.status(500).json({ error: "Failed to create subject" });
  }
});
const router = express.Router();
router.get("/", (req, res) => {
  try {
    const db = getDb();
    const totalNotes = db.prepare("SELECT COUNT(*) as count FROM notes").get().count;
    const totalSubjects = db.prepare("SELECT COUNT(*) as count FROM subjects").get().count;
    const bySubject = db.prepare(`
      SELECT s.name as subjectName, COUNT(n.id) as count
      FROM subjects s
      LEFT JOIN notes n ON n.subjectId = s.id
      GROUP BY s.id
      ORDER BY count DESC
    `).all();
    const byType = db.prepare(`
      SELECT type, COUNT(*) as count
      FROM notes
      WHERE type IS NOT NULL AND type != ''
      GROUP BY type
      ORDER BY count DESC
    `).all();
    const recentlyUpdated = db.prepare(`
      SELECT n.id, n.title, s.name as subjectName, n.updatedAt
      FROM notes n
      LEFT JOIN subjects s ON n.subjectId = s.id
      ORDER BY n.updatedAt DESC
      LIMIT 5
    `).all();
    res.json({
      totalNotes,
      totalSubjects,
      bySubject,
      byType,
      recentlyUpdated
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load stats" });
  }
});
const PORT = 3001;
function startServer(dbPath) {
  if (dbPath) {
    initDb(dbPath);
  }
  const app = express();
  app.use(
    cors({
      origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
      ]
    })
  );
  app.use(express.json());
  app.use("/api/notes", router$2);
  app.use("/api/subjects", router$1);
  app.use("/api/stats", router);
  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(`API server running on http://localhost:${PORT}`);
      resolve(server);
    });
  });
}
const isDirectRun = process.argv[1] && (process.argv[1].endsWith("server/index.js") || process.argv[1].endsWith("server\\index.js"));
if (isDirectRun) {
  startServer();
}
export {
  startServer
};
