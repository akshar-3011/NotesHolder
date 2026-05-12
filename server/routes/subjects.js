import express from "express";
import { getDb } from "../database.js";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const db = getDb();
    const subjects = db.prepare("SELECT * FROM subjects").all();
    res.json(subjects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch subjects" });
  }
});

router.post("/", (req, res) => {
  try {
    const db = getDb();
    const { id, name, description, createdAt } = req.body;
    
    if (!id || typeof id !== "string") {
      return res.status(400).json({ error: "id is required and must be a string" });
    }
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "name is required and must be a string" });
    }
    if (description !== undefined && description !== null && typeof description !== "string") {
      return res.status(400).json({ error: "description must be a string if provided" });
    }

    const statement = db.prepare(
      `
      INSERT INTO subjects (id, name, description, createdAt)
      VALUES (?, ?, ?, ?)
    `
    );
    statement.run(id, name, description ?? null, createdAt ?? null);

    const subject = db
      .prepare("SELECT * FROM subjects WHERE id = ?")
      .get(id);
    return res.status(201).json(subject);
  } catch (error) {
    if (error.message?.includes("UNIQUE constraint")) {
      return res.status(409).json({ error: "A subject with this ID already exists" });
    }
    console.error(error);
    res.status(500).json({ error: "Failed to create subject" });
  }
});

export default router;
