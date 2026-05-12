import { useMemo, useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import MarkdownEditor from "./MarkdownEditor";

const typeOptions = ["concept", "tutorial", "reference", "snippet"];
const sourceOptions = ["self", "course", "book", "ai", "article"];

export default function NoteForm({ initialValues, subjects, allNotes = [], onSave, onCancel }) {
  const initialTags = initialValues?.tags ? initialValues.tags.join(", ") : "";
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [subjectId, setSubjectId] = useState(initialValues?.subjectId ?? "");
  const [topic, setTopic] = useState(initialValues?.topic ?? "");
  const [type, setType] = useState(initialValues?.type ?? "concept");
  const [tags, setTags] = useState(initialTags);
  const [source, setSource] = useState(initialValues?.source ?? "self");
  const [relatedNoteIds, setRelatedNoteIds] = useState(initialValues?.relatedNoteIds ?? []);
  const [relatedSearch, setRelatedSearch] = useState("");
  const [error, setError] = useState("");

  const contentRef = useRef(initialValues?.content ?? "");
  const [previewContent, setPreviewContent] = useState(initialValues?.content ?? "");
  const [editorMode, setEditorMode] = useState("split");
  const editorCommandRef = useRef(null);

  const availableNotesToLink = useMemo(() => {
    if (!relatedSearch.trim()) return [];
    const query = relatedSearch.toLowerCase();
    return allNotes.filter(n => 
      n.id !== initialValues?.id && 
      !relatedNoteIds.includes(n.id) && 
      n.title.toLowerCase().includes(query)
    );
  }, [allNotes, relatedSearch, relatedNoteIds, initialValues]);

  const linkedNotes = useMemo(() => {
    return relatedNoteIds.map(id => allNotes.find(n => n.id === id)).filter(Boolean);
  }, [allNotes, relatedNoteIds]);

  const handleAddRelated = (noteId) => {
    setRelatedNoteIds(prev => [...prev, noteId]);
    setRelatedSearch("");
  };

  const handleRemoveRelated = (noteId) => {
    setRelatedNoteIds(prev => prev.filter(id => id !== noteId));
  };

  const subjectOptions = useMemo(
    () => subjects.slice().sort((a, b) => a.name.localeCompare(b.name)),
    [subjects]
  );

  const handleSave = () => {
    if (!title.trim() || !subjectId || !topic.trim() || !contentRef.current.trim()) {
      setError("Title, Subject, Topic, and Content are required.");
      return;
    }

    setError("");
    const tagList = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    onSave({
      title: title.trim(),
      subjectId,
      topic: topic.trim(),
      type,
      tags: tagList,
      content: contentRef.current.trim(),
      source,
      relatedNoteIds,
    });
  };

  const wrapText = (prefix, suffix) => {
    if (!editorCommandRef.current) return;
    const view = editorCommandRef.current;
    const selection = view.state.selection.main;
    const text = view.state.sliceDoc(selection.from, selection.to);
    view.dispatch({
      changes: { from: selection.from, to: selection.to, insert: prefix + text + suffix },
      selection: { anchor: selection.from + prefix.length, head: selection.to + prefix.length }
    });
    view.focus();
  };

  const insertAtLineStart = (prefix) => {
    if (!editorCommandRef.current) return;
    const view = editorCommandRef.current;
    const line = view.state.doc.lineAt(view.state.selection.main.head);
    view.dispatch({
      changes: { from: line.from, insert: prefix },
      selection: { anchor: view.state.selection.main.head + prefix.length }
    });
    view.focus();
  };

  const insertHr = () => {
    if (!editorCommandRef.current) return;
    const view = editorCommandRef.current;
    const head = view.state.selection.main.head;
    view.dispatch({
      changes: { from: head, insert: "\n---\n" },
      selection: { anchor: head + 5 }
    });
    view.focus();
  };

  const handleBold = () => wrapText("**", "**");
  const handleItalic = () => wrapText("_", "_");
  const handleCode = () => wrapText("`", "`");
  const handleHeading = () => insertAtLineStart("## ");
  const handleTask = () => insertAtLineStart("- [ ] ");

  return (
    <div className="flex flex-col h-full bg-gray-950 overflow-auto">
      <div className="p-8 pb-4 space-y-6 shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-100">
            {initialValues ? "Edit Note" : "New Note"}
          </h1>
          <div className="flex items-center gap-2 bg-gray-900 rounded p-1">
            <button
              type="button"
              onClick={() => setEditorMode("split")}
              className={`px-3 py-1 text-xs rounded ${editorMode === "split" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"}`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("preview")}
              className={`px-3 py-1 text-xs rounded ${editorMode === "preview" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"}`}
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("edit")}
              className={`px-3 py-1 text-xs rounded ${editorMode === "edit" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"}`}
            >
              Edit
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-300 col-span-2 sm:col-span-1">
            <span>Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
            />
          </label>

          <label className="space-y-2 text-sm text-gray-300 col-span-2 sm:col-span-1">
            <span>Subject</span>
            <select
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
              className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
            >
              <option value="" disabled>Select a subject</option>
              {subjectOptions.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm text-gray-300 col-span-2 sm:col-span-1">
            <span>Topic</span>
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
            />
          </label>

          <label className="space-y-2 text-sm text-gray-300 col-span-2 sm:col-span-1">
            <span>Type</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
            >
              {typeOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm text-gray-300 col-span-2 sm:col-span-1">
            <span>Tags</span>
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="comma,separated,tags"
              className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
            />
          </label>

          <label className="space-y-2 text-sm text-gray-300 col-span-2 sm:col-span-1">
            <span>Source</span>
            <select
              value={source}
              onChange={(event) => setSource(event.target.value)}
              className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
            >
              {sourceOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex-1 min-h-[400px] flex border-y border-gray-800">
        {editorMode !== "preview" && (
          <div className={`flex flex-col ${editorMode === "edit" ? "w-full" : "w-1/2"}`}>
            <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800 shrink-0">
              <span className="text-xs text-gray-500 font-semibold">Markdown</span>
              <div className="flex gap-1">
                <button type="button" onClick={handleBold} className="w-6 h-6 flex items-center justify-center text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded font-bold">B</button>
                <button type="button" onClick={handleItalic} className="w-6 h-6 flex items-center justify-center text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded italic">I</button>
                <button type="button" onClick={handleCode} className="w-6 h-6 flex items-center justify-center text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded font-mono">`</button>
                <button type="button" onClick={handleHeading} className="w-6 h-6 flex items-center justify-center text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded font-bold">H</button>
                <button type="button" onClick={insertHr} className="w-6 h-6 flex items-center justify-center text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded">—</button>
                <button type="button" onClick={handleTask} className="w-8 h-6 flex items-center justify-center text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded">[ ]</button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden relative">
              <MarkdownEditor
                initialValue={contentRef.current}
                onChange={(val) => {
                  contentRef.current = val;
                  setPreviewContent(val);
                }}
                editorCommandRef={editorCommandRef}
              />
            </div>
          </div>
        )}
        
        {editorMode !== "edit" && (
          <div className={`flex flex-col bg-gray-950 ${editorMode === "preview" ? "w-full" : "w-1/2 border-l border-gray-800"}`}>
            <div className="px-4 py-2 bg-gray-900 border-b border-gray-800 shrink-0">
              <span className="text-xs text-gray-500 font-semibold">Preview</span>
            </div>
            <div className="flex-1 p-8 overflow-auto prose-container">
              <ReactMarkdown
                components={{
                  code({ inline, children }) {
                    if (inline) {
                      return <code className="bg-gray-900 px-1 rounded text-gray-100 font-mono text-sm">{children}</code>;
                    }
                    return (
                      <pre className="bg-gray-900 p-4 rounded overflow-x-auto">
                        <code className="font-mono text-sm text-gray-100">{String(children).replace(/\n$/, "")}</code>
                      </pre>
                    );
                  },
                  h1({ children }) { return <h1 className="text-2xl font-semibold">{children}</h1>; },
                  h2({ children }) { return <h2 className="text-xl font-semibold mt-6">{children}</h2>; },
                  p({ children }) { return <p className="text-gray-300 leading-relaxed">{children}</p>; },
                  ul({ children }) { return <ul className="list-disc pl-6 text-gray-300">{children}</ul>; },
                  li({ children }) { return <li className="mb-1">{children}</li>; },
                }}
              >
                {previewContent}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 pt-4 space-y-6 shrink-0">
        <label className="space-y-2 text-sm text-gray-300 relative block">
          <span>Related Notes</span>
          <input
            value={relatedSearch}
            onChange={(event) => setRelatedSearch(event.target.value)}
            placeholder="Search notes to link..."
            className="w-full rounded bg-gray-950 border border-gray-800 px-3 py-2 text-sm text-gray-100"
          />
          {availableNotesToLink.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-gray-900 border border-gray-800 rounded shadow-lg max-h-48 overflow-y-auto">
              {availableNotesToLink.map(note => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => handleAddRelated(note.id)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-800"
                >
                  {note.title}
                </button>
              ))}
            </div>
          )}
          {linkedNotes.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {linkedNotes.map(note => (
                <span key={note.id} className="inline-flex items-center gap-1 bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs">
                  {note.title}
                  <button type="button" onClick={() => handleRemoveRelated(note.id)} className="text-gray-500 hover:text-red-400">
                    &times;
                  </button>
                </span>
              ))}
            </div>
          )}
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex gap-3">
          <button type="button" onClick={handleSave} className="bg-blue-900 text-blue-200 text-sm px-4 py-2 rounded">Save</button>
          <button type="button" onClick={onCancel} className="bg-gray-800 text-gray-200 text-sm px-4 py-2 rounded">Cancel</button>
        </div>
      </div>
    </div>
  );
}
