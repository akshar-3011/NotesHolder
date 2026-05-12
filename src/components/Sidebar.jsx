import { useEffect, useMemo, useState } from "react";
import TopicGroup from "./TopicGroup.jsx";

const typeOptions = [
  { label: "All", value: "all" },
  { label: "Concept", value: "concept" },
  { label: "Tutorial", value: "tutorial" },
  { label: "Reference", value: "reference" },
  { label: "Snippet", value: "snippet" },
];

export default function Sidebar({
  groupedData,
  allSubjects,
  selectedNoteId,
  onNoteSelect,
  searchQuery,
  onSearchChange,
  activeType,
  onTypeChange,
  activeTag,
  onClearTag,
  totalCount,
  filteredCount,
  onNewNote,
  onNewSubject,
}) {
  const initialSubjectState = useMemo(() => {
    const state = {};
    groupedData.forEach((group) => {
      state[group.subject.id] = true;
    });
    return state;
  }, [groupedData]);

  const initialTopicState = useMemo(() => {
    const state = {};
    groupedData.forEach((group) => {
      Object.keys(group.topics).forEach((topic) => {
        state[`${group.subject.id}:${topic}`] = true;
      });
    });
    return state;
  }, [groupedData]);

  const [openSubjects, setOpenSubjects] = useState(initialSubjectState);
  const [openTopics, setOpenTopics] = useState(initialTopicState);
  const [showNewSubject, setShowNewSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectDescription, setNewSubjectDescription] = useState("");

  useEffect(() => {
    setOpenSubjects(initialSubjectState);
    setOpenTopics(initialTopicState);
  }, [initialSubjectState, initialTopicState]);

  const toggleSubject = (subjectId) => {
    setOpenSubjects((prev) => ({
      ...prev,
      [subjectId]: !prev[subjectId],
    }));
  };

  const toggleTopic = (subjectId, topic) => {
    const key = `${subjectId}:${topic}`;
    setOpenTopics((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const filtersActive = Boolean(
    searchQuery.trim() || activeType !== "all" || activeTag
  );

  const subjectsToRender = filtersActive
    ? groupedData.map((group) => group.subject)
    : allSubjects.slice().sort((a, b) => a.name.localeCompare(b.name));

  return (
    <aside className="w-[280px] bg-gray-900 border-r border-gray-800 overflow-y-auto p-4 space-y-4">
      <div className="space-y-2">
        <button
          type="button"
          onClick={onNewNote}
          className="w-full rounded bg-blue-900 text-blue-200 text-sm px-3 py-2"
        >
          + New Note
        </button>
        <button
          type="button"
          onClick={() => setShowNewSubject((prev) => !prev)}
          className="w-full rounded bg-gray-800 text-gray-200 text-sm px-3 py-2"
        >
          + New Subject
        </button>
        {showNewSubject && (
          <div className="space-y-2 rounded border border-gray-800 p-3">
            <input
              value={newSubjectName}
              onChange={(event) => setNewSubjectName(event.target.value)}
              placeholder="Subject name"
              className="w-full rounded bg-gray-950 border border-gray-800 px-2 py-1 text-sm text-gray-100"
            />
            <input
              value={newSubjectDescription}
              onChange={(event) =>
                setNewSubjectDescription(event.target.value)
              }
              placeholder="Description (optional)"
              className="w-full rounded bg-gray-950 border border-gray-800 px-2 py-1 text-sm text-gray-100"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!newSubjectName.trim()) return;
                  onNewSubject({
                    name: newSubjectName,
                    description: newSubjectDescription,
                  });
                  setNewSubjectName("");
                  setNewSubjectDescription("");
                  setShowNewSubject(false);
                }}
                className="bg-blue-900 text-blue-200 text-xs px-3 py-1 rounded"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewSubjectName("");
                  setNewSubjectDescription("");
                  setShowNewSubject(false);
                }}
                className="bg-gray-800 text-gray-200 text-xs px-3 py-1 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {activeTag && (
        <div className="flex items-center gap-2">
          <span className="bg-gray-800 text-gray-300 text-xs px-2 py-0.5 rounded-full">
            #{activeTag}
          </span>
          <button
            type="button"
            onClick={onClearTag}
            className="text-gray-400 text-xs"
          >
            ×
          </button>
        </div>
      )}

      <input
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search notes..."
        className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100 placeholder:text-gray-500 focus:outline-none"
      />

      <div className="flex flex-wrap gap-2">
        {typeOptions.map((option) => {
          const isActive = activeType === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onTypeChange(option.value)}
              className={`text-xs px-2 py-1 rounded-full border ${
                isActive
                  ? "bg-gray-700 text-white border-gray-600"
                  : "bg-gray-800 text-gray-400 border-gray-800"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="text-xs text-gray-400">
        Showing {filteredCount} of {totalCount} notes
      </div>

      <div className="space-y-6">
        {groupedData.length === 0 ? (
          <div className="text-sm text-gray-400">No notes found.</div>
        ) : (
          subjectsToRender.map((subject) => {
            const group = groupedData.find(
              (item) => item.subject.id === subject.id
            );
            const topics = group?.topics ?? {};
            const hasTopics = Object.keys(topics).length > 0;

            return (
              <div key={subject.id} className="space-y-3">
                <button
                  type="button"
                  onClick={() => toggleSubject(subject.id)}
                  className="text-left w-full text-gray-100 font-semibold"
                >
                  {subject.name}
                </button>

                {openSubjects[subject.id] && hasTopics && (
                  <div className="pl-3 space-y-3">
                    {Object.entries(topics).map(([topic, notes]) => (
                      <TopicGroup
                        key={`${subject.id}-${topic}`}
                        topic={topic}
                        notes={notes}
                        selectedNoteId={selectedNoteId}
                        onNoteSelect={onNoteSelect}
                        isOpen={openTopics[`${subject.id}:${topic}`]}
                        onToggle={() => toggleTopic(subject.id, topic)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
