import { useEffect, useState } from "react";
import { fetchStats } from "../utils/apiUtils.js";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const PIE_COLORS = {
  concept: "#3b82f6",
  tutorial: "#10b981",
  reference: "#f59e0b",
  snippet: "#8b5cf6",
  default: "#6b7280"
};

export default function Dashboard({ onNoteSelect, setView }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchStats()
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(true);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400">
        Loading stats...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex h-full items-center justify-center text-red-400">
        Could not load stats. Is the server running?
      </div>
    );
  }

  const topType = stats.byType.length > 0 ? stats.byType[0].type : "none";
  const lastUpdated = stats.recentlyUpdated.length > 0 ? stats.recentlyUpdated[0].updatedAt : "never";

  return (
    <div className="p-8 space-y-8 bg-gray-950 text-gray-100 min-h-full">
      <h1 className="text-3xl font-semibold">Dashboard</h1>

      {/* Section 1 - Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 p-6 rounded text-center">
          <div className="text-sm text-gray-400 mb-2">Total Notes</div>
          <div className="text-3xl font-bold">{stats.totalNotes}</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 p-6 rounded text-center">
          <div className="text-sm text-gray-400 mb-2">Subjects</div>
          <div className="text-3xl font-bold">{stats.totalSubjects}</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 p-6 rounded text-center">
          <div className="text-sm text-gray-400 mb-2">Top Type</div>
          <div className="text-3xl font-bold text-blue-400">{topType}</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 p-6 rounded text-center">
          <div className="text-sm text-gray-400 mb-2">Last Updated</div>
          <div className="text-xl font-bold mt-2">{lastUpdated}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Section 2 - Notes by Subject */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded space-y-4">
          <h2 className="text-lg font-semibold text-gray-300">Notes by Subject</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bySubject}>
                <XAxis dataKey="subjectName" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: '#374151' }} 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Section 3 - Notes by Type */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded space-y-4 flex flex-col">
          <h2 className="text-lg font-semibold text-gray-300">Notes by Type</h2>
          <div className="flex-1 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.byType}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  isAnimationActive={false}
                >
                  {stats.byType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.type] || PIE_COLORS.default} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {stats.byType.map((entry, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gray-300">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: PIE_COLORS[entry.type] || PIE_COLORS.default }}
                />
                <span>{entry.type} ({entry.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 4 - Recently Updated Notes */}
      <div className="bg-gray-900 border border-gray-800 p-6 rounded space-y-4">
        <h2 className="text-lg font-semibold text-gray-300">Recently Updated Notes</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-sm">
                <th className="py-3 px-4 font-normal">Title</th>
                <th className="py-3 px-4 font-normal">Subject</th>
                <th className="py-3 px-4 font-normal">Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentlyUpdated.map((note) => (
                <tr key={note.id} className="border-b border-gray-800/50 hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 px-4">
                    <button 
                      onClick={() => {
                        onNoteSelect(note.id);
                        setView('notes');
                      }}
                      className="text-blue-400 hover:text-blue-300 font-medium text-left"
                    >
                      {note.title}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-gray-300">{note.subjectName}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{note.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {stats.recentlyUpdated.length === 0 && (
            <div className="py-8 text-center text-gray-500">
              No notes found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
