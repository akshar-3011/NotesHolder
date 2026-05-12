export default function TopicGroup({
  topic,
  notes,
  selectedNoteId,
  onNoteSelect,
  isOpen,
  onToggle,
}) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onToggle}
        className="text-left w-full text-gray-400 text-sm font-semibold flex items-center justify-between"
      >
        <span>{topic}</span>
        <span className="text-xs text-gray-500 bg-gray-800 rounded-full px-2 py-0.5">
          {notes.length}
        </span>
      </button>
      {isOpen && (
        <div className="pl-3 space-y-1">
          {notes.map((note) => {
            const isSelected = note.id === selectedNoteId;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => onNoteSelect(note.id)}
                className={`w-full text-left text-sm px-2 py-1 rounded ${
                  isSelected
                    ? "bg-gray-700 text-white"
                    : "text-gray-300 hover:text-gray-100"
                }`}
              >
                {note.title}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
