import { useMemo, useRef, useState, useEffect } from "react";
import ForceGraph2D from "react-force-graph-2d";

const COLORS = [
  "#f87171", // red-400
  "#fb923c", // orange-400
  "#fbbf24", // amber-400
  "#34d399", // emerald-400
  "#38bdf8", // light-blue-400
  "#818cf8", // indigo-400
  "#c084fc", // purple-400
  "#f472b6", // pink-400
];

export default function GraphView({ allNotes, allSubjects, onNoteSelect, setView }) {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight
      });
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const subjectColors = useMemo(() => {
    const sortedSubjects = [...allSubjects].sort((a, b) => a.id.localeCompare(b.id));
    const map = new Map();
    sortedSubjects.forEach((subject, index) => {
      map.set(subject.id, COLORS[index % COLORS.length]);
    });
    return map;
  }, [allSubjects]);

  const graphData = useMemo(() => {
    return {
      nodes: allNotes.map((note) => ({
        id: note.id,
        name: note.title,
        type: note.type,
        subjectId: note.subjectId,
        color: subjectColors.get(note.subjectId) || "#9ca3af"
      })),
      links: allNotes.flatMap((note) =>
        (note.relatedNoteIds || [])
          .filter((targetId) => allNotes.some((n) => n.id === targetId))
          .map((targetId) => ({
            source: note.id,
            target: targetId
          }))
      )
    };
  }, [allNotes, subjectColors]);

  const handleNodeClick = (node) => {
    onNoteSelect(node.id);
    setView('notes');
  };

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="flex-1 overflow-hidden" ref={containerRef}>
        {dimensions.width > 0 && dimensions.height > 0 && (
          <ForceGraph2D
            width={dimensions.width}
            height={dimensions.height}
            graphData={graphData}
            nodeLabel="name"
            nodeColor="color"
            linkColor={() => "#374151"}
            onNodeClick={handleNodeClick}
          />
        )}
      </div>
      
      {/* Legend */}
      <div className="bg-gray-900 border-t border-gray-800 p-4">
        <div className="flex flex-wrap gap-4 justify-center">
          {allSubjects.map((subject) => (
            <div key={subject.id} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: subjectColors.get(subject.id) }} 
              />
              <span className="text-xs text-gray-300">{subject.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
