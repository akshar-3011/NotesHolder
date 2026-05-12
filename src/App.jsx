import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import NoteForm from "./components/NoteForm.jsx";
import NoteViewer from "./components/NoteViewer.jsx";
import GraphView from "./components/GraphView.jsx";
import Dashboard from "./components/Dashboard.jsx";
import { getFilteredNotes, groupBySubjectAndTopic } from "./utils/dataUtils.js";
import {
  createNote,
  createSubject,
  deleteNote,
  fetchNotes,
  fetchSubjects,
  updateNote,
} from "./utils/apiUtils.js";

const getInitialNoteId = (groupedData) => {
  if (!groupedData.length) {
    return null;
  }

  const firstSubject = groupedData[0];
  const topicKeys = Object.keys(firstSubject.topics);
  if (!topicKeys.length) {
    return null;
  }

  const firstTopicNotes = firstSubject.topics[topicKeys[0]];
  if (!firstTopicNotes || !firstTopicNotes.length) {
    return null;
  }

  return firstTopicNotes[0].id;
};

export default function App() {
  const [allNotes, setAllNotes] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);

  const fullGroupedData = useMemo(
    () => groupBySubjectAndTopic(allNotes, allSubjects),
    [allNotes, allSubjects]
  );
  const [selectedNoteId, setSelectedNoteId] = useState(() =>
    getInitialNoteId(fullGroupedData)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState("all");
  const [activeTag, setActiveTag] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [previousNoteId, setPreviousNoteId] = useState(null);
  const [view, setView] = useState("notes");

  const filteredNotes = useMemo(
    () => getFilteredNotes(allNotes, searchQuery, activeType, activeTag),
    [allNotes, searchQuery, activeType, activeTag]
  );
  const groupedData = useMemo(
    () => groupBySubjectAndTopic(filteredNotes, allSubjects),
    [filteredNotes, allSubjects]
  );

  useEffect(() => {
    Promise.all([fetchSubjects(), fetchNotes()])
      .then(([subjects, notes]) => {
        setAllSubjects(subjects);
        setAllNotes(notes);
      })
      .catch((err) => {
        console.error(err);
        alert("Failed to load data from server. Is the backend running?");
      });
  }, []);

  useEffect(() => {
    if (!filteredNotes.length) {
      setSelectedNoteId(null);
      return;
    }

    const stillExists = filteredNotes.some(
      (note) => note.id === selectedNoteId
    );
    if (!stillExists) {
      setSelectedNoteId(filteredNotes[0].id);
    }
  }, [filteredNotes, selectedNoteId]);

  useEffect(() => {
    if (activeTag) {
      const tagStillExists = allNotes.some((note) =>
        (note.tags || []).includes(activeTag)
      );
      if (!tagStillExists) {
        setActiveTag(null);
      }
    }
  }, [activeTag, allNotes]);


  const selectedNote =
    allNotes.find((note) => note.id === selectedNoteId) ?? null;

  const todayIso = () => new Date().toISOString().slice(0, 10);

  const handleNewNote = () => {
    setPreviousNoteId(selectedNoteId);
    setEditingNote(null);
    setIsFormOpen(true);
  };

  const handleEditNote = () => {
    if (!selectedNote) {
      return;
    }
    setPreviousNoteId(selectedNoteId);
    setEditingNote(selectedNote);
    setIsFormOpen(true);
  };

  const handleCancelForm = () => {
    setIsFormOpen(false);
    setEditingNote(null);
    setSelectedNoteId(previousNoteId);
  };

  const handleSaveNote = async (formValues) => {
    try {
      const isEditing = Boolean(editingNote);
      const nextNote = {
        ...(editingNote ?? {}),
        ...formValues,
        id: isEditing ? editingNote.id : `note_${Date.now()}`,
        createdAt: isEditing ? editingNote.createdAt : todayIso(),
        updatedAt: todayIso(),
      };

      const savedNote = isEditing
        ? await updateNote(nextNote)
        : await createNote(nextNote);

      setAllNotes((prev) => {
        const existingIndex = prev.findIndex((note) => note.id === savedNote.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = savedNote;
          return updated;
        }
        return [...prev, savedNote];
      });
      setIsFormOpen(false);
      setEditingNote(null);
      setSelectedNoteId(savedNote.id);
    } catch (error) {
      console.error(error);
      alert(error.message || "Failed to save note.");
    }
  };

  const handleSaveSubject = async ({ name, description }) => {
    try {
      const normalizedName = name.trim();
      if (!normalizedName) {
        return;
      }
      const id = `sub_${normalizedName.toLowerCase().replace(/\s+/g, "_")}`;
      if (allSubjects.some((subject) => subject.id === id)) {
        return;
      }
      const newSubject = {
        id,
        name: normalizedName,
        description: description.trim(),
        createdAt: todayIso(),
      };
      const savedSubject = await createSubject(newSubject);
      setAllSubjects((prev) => [...prev, savedSubject]);
    } catch (error) {
      console.error(error);
      alert(error.message || "Failed to save subject.");
    }
  };

  const handleDeleteNote = async (noteToDelete) => {
    try {
      await deleteNote(noteToDelete.id);
      
      // Also update allNotes locally to remove the deleted ID from other notes' relatedNoteIds
      setAllNotes((prev) => {
        const updated = prev
          .filter((note) => note.id !== noteToDelete.id)
          .map((note) => ({
            ...note,
            relatedNoteIds: (note.relatedNoteIds || []).filter(
              (id) => id !== noteToDelete.id
            ),
          }));
        
        // Compute next selected note from the updated list
        const nextNote = updated.length > 0 ? updated[0] : null;
        setSelectedNoteId(nextNote?.id ?? null);
        
        return updated;
      });
    } catch (error) {
      console.error(error);
      alert(error.message || "Failed to delete note.");
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-gray-950 text-gray-100 flex">
      {view !== "dashboard" && (
        <Sidebar
          groupedData={groupedData}
          allSubjects={allSubjects}
          selectedNoteId={selectedNoteId}
          onNoteSelect={setSelectedNoteId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeType={activeType}
          onTypeChange={setActiveType}
          activeTag={activeTag}
          onClearTag={() => setActiveTag(null)}
          totalCount={allNotes.length}
          filteredCount={filteredNotes.length}
          onNewNote={handleNewNote}
          onNewSubject={handleSaveSubject}
        />
      )}
      <main className="flex-1 bg-gray-950 flex flex-col overflow-hidden">
        <div className="bg-gray-900 border-b border-gray-800 p-4 flex gap-4 shrink-0">
          <button 
            onClick={() => setView("notes")}
            className={`px-4 py-2 text-sm rounded ${view === "notes" ? "bg-blue-900 text-blue-200" : "bg-gray-800 text-gray-300"}`}
          >
            Notes
          </button>
          <button 
            onClick={() => setView("graph")}
            className={`px-4 py-2 text-sm rounded ${view === "graph" ? "bg-blue-900 text-blue-200" : "bg-gray-800 text-gray-300"}`}
          >
            Graph
          </button>
          <button 
            onClick={() => setView("dashboard")}
            className={`px-4 py-2 text-sm rounded ${view === "dashboard" ? "bg-blue-900 text-blue-200" : "bg-gray-800 text-gray-300"}`}
          >
            Dashboard
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {view === "dashboard" ? (
            <Dashboard onNoteSelect={setSelectedNoteId} setView={setView} />
          ) : view === "graph" ? (
            <GraphView 
              allNotes={allNotes} 
              allSubjects={allSubjects} 
              onNoteSelect={setSelectedNoteId} 
              setView={setView} 
            />
          ) : isFormOpen ? (
            <NoteForm
              initialValues={editingNote}
              subjects={allSubjects}
              allNotes={allNotes}
              onSave={handleSaveNote}
              onCancel={handleCancelForm}
            />
          ) : (
            <NoteViewer
              note={selectedNote}
              onTagSelect={setActiveTag}
              onNoteSelect={setSelectedNoteId}
              onEdit={handleEditNote}
              onDelete={handleDeleteNote}
              allNotes={allNotes}
              allSubjects={allSubjects}
            />
          )}
        </div>
      </main>
    </div>
  );
}
