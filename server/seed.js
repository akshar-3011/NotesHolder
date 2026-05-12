import fs from "fs";
import path from "path";
import { getDb } from "./database.js";

const subjectsPath = path.resolve("src", "data", "subjects.json");
const notesPath = path.resolve("src", "data", "notes.json");

const subjects = JSON.parse(fs.readFileSync(subjectsPath, "utf-8"));
const notes = JSON.parse(fs.readFileSync(notesPath, "utf-8"));

const db = getDb();

const insertSubject = db.prepare(
  `
  INSERT OR IGNORE INTO subjects (id, name, description, createdAt)
  VALUES (?, ?, ?, ?)
`
);

const insertNote = db.prepare(
  `
  INSERT OR IGNORE INTO notes
    (id, title, subjectId, topic, type, tags, content, source, relatedNoteIds, createdAt, updatedAt)
  VALUES
    (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`
);

const insertSubjects = db.transaction((items) => {
  for (const subject of items) {
    insertSubject.run(
      subject.id,
      subject.name,
      subject.description ?? null,
      subject.createdAt ?? null
    );
  }
});

const insertNotes = db.transaction((items) => {
  for (const note of items) {
    insertNote.run(
      note.id,
      note.title,
      note.subjectId ?? null,
      note.topic ?? null,
      note.type ?? null,
      JSON.stringify(note.tags ?? []),
      note.content ?? null,
      note.source ?? null,
      JSON.stringify(note.relatedNoteIds ?? []),
      note.createdAt ?? null,
      note.updatedAt ?? null
    );
  }
});

insertSubjects(subjects);
insertNotes(notes);

console.log(`Seeded ${subjects.length} subjects and ${notes.length} notes.`);
