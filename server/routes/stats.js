import express from "express";
import { getDb } from "../database.js";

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

export default router;
