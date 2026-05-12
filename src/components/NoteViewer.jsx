import ReactMarkdown from "react-markdown";
import { getRelatedNotes } from "../utils/dataUtils.js";

export default function NoteViewer({
  note,
  onTagSelect,
  onNoteSelect,
  onEdit,
  onDelete,
  allNotes,
  allSubjects,
}) {
  if (!note) {
    return (
      <div className="p-8 text-gray-400">
        Select a note to view its content.
      </div>
    );
  }

  const relatedNotes = getRelatedNotes(note.relatedNoteIds, allNotes);
  const linkedFromNotes = allNotes.filter(n => n.relatedNoteIds?.includes(note.id));
  const subjectMap = new Map(
    allSubjects.map((subject) => [subject.id, subject])
  );

  return (
    <div className="p-8 space-y-6">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-semibold text-gray-100">
            {note.title}
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="bg-gray-800 text-gray-200 text-xs px-3 py-1 rounded"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm("Delete this note? This cannot be undone.")
                ) {
                  onDelete(note);
                }
              }}
              className="bg-red-900 text-red-200 text-xs px-3 py-1 rounded"
            >
              Delete
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-blue-900 text-blue-300 text-xs px-2 py-0.5 rounded">
            {note.type}
          </span>
          {(note.tags || []).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagSelect(tag)}
              className="bg-gray-800 text-gray-400 text-xs px-2 py-0.5 rounded"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
      <hr className="border-gray-800" />
      <ReactMarkdown
        components={{
          code({ inline, children }) {
            if (inline) {
              return (
                <code className="bg-gray-900 px-1 rounded text-gray-100 font-mono text-sm">
                  {children}
                </code>
              );
            }
            return (
              <pre className="bg-gray-900 p-4 rounded overflow-x-auto">
                <code className="font-mono text-sm text-gray-100">
                  {String(children).replace(/\n$/, "")}
                </code>
              </pre>
            );
          },
          h1({ children }) {
            return <h1 className="text-2xl font-semibold">{children}</h1>;
          },
          h2({ children }) {
            return <h2 className="text-xl font-semibold mt-6">{children}</h2>;
          },
          p({ children }) {
            return <p className="text-gray-300 leading-relaxed">{children}</p>;
          },
          ul({ children }) {
            return <ul className="list-disc pl-6 text-gray-300">{children}</ul>;
          },
          li({ children }) {
            return <li className="mb-1">{children}</li>;
          },
        }}
      >
        {note.content}
      </ReactMarkdown>
      {relatedNotes.length > 0 && (
        <>
          <hr className="border-gray-800" />
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-400">
              Related Notes
            </h2>
            <div className="grid gap-3">
              {relatedNotes.map((relatedNote) => {
                const subject = subjectMap.get(relatedNote.subjectId);
                return (
                  <button
                    key={relatedNote.id}
                    type="button"
                    onClick={() => onNoteSelect(relatedNote.id)}
                    className="w-full text-left bg-gray-900 border border-gray-800 rounded p-3 space-y-1"
                  >
                    <div className="text-sm font-semibold text-gray-100">
                      {relatedNote.title}
                    </div>
                    <div className="text-xs text-gray-400">
                      {subject?.name}
                    </div>
                    <span className="inline-flex bg-blue-900 text-blue-300 text-xs px-2 py-0.5 rounded">
                      {relatedNote.type}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
      {linkedFromNotes.length > 0 && (
        <>
          <hr className="border-gray-800" />
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-400">
              Linked From
            </h2>
            <div className="grid gap-3">
              {linkedFromNotes.map((linkedNote) => {
                const subject = subjectMap.get(linkedNote.subjectId);
                return (
                  <button
                    key={linkedNote.id}
                    type="button"
                    onClick={() => onNoteSelect(linkedNote.id)}
                    className="w-full text-left bg-gray-900 border border-gray-800 rounded p-3 space-y-1"
                  >
                    <div className="text-sm font-semibold text-gray-100">
                      {linkedNote.title}
                    </div>
                    <div className="text-xs text-gray-400">
                      {subject?.name}
                    </div>
                    <span className="inline-flex bg-blue-900 text-blue-300 text-xs px-2 py-0.5 rounded">
                      {linkedNote.type}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
