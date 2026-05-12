import express from "express";
import { getDb } from "../database.js";

const router = express.Router();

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
  relatedNoteIds: safeParse(note.relatedNoteIds),
});

router.get("/", (req, res) => {
  try {
    const db = getDb();
    const notes = db.prepare("SELECT * FROM notes").all().map(parseNote);
    res.json(notes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

router.get("/:id", (req, res) => {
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

router.post("/", (req, res) => {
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
      updatedAt,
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

router.put("/:id", (req, res) => {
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
      updatedAt,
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

router.delete("/:id", (req, res) => {
  try {
    const db = getDb();
    const idToDelete = req.params.id;

    const existing = db.prepare("SELECT id FROM notes WHERE id = ?").get(idToDelete);
    if (!existing) {
      return res.status(404).json({ error: "Note not found" });
    }

    const performDelete = db.transaction(() => {
      // First remove references from other notes
      const allNotes = db.prepare("SELECT id, relatedNoteIds FROM notes").all();
      const updateNoteStmt = db.prepare("UPDATE notes SET relatedNoteIds = ? WHERE id = ?");

      for (const n of allNotes) {
        const rIds = safeParse(n.relatedNoteIds);
        if (rIds.includes(idToDelete)) {
          const cleanedIds = rIds.filter(id => id !== idToDelete);
          updateNoteStmt.run(JSON.stringify(cleanedIds), n.id);
        }
      }

      // Then delete the note itself
      db.prepare("DELETE FROM notes WHERE id = ?").run(idToDelete);
    });

    performDelete();
    return res.json({ deleted: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete note" });
  }
});

export default router;
