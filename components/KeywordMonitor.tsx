"use client";

import { useState, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";

interface Keyword {
  id: string;
  palabra: string;
  zona: string;
  urgencia: number;
}

export default function KeywordMonitor() {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/keywords")
      .then((r) => r.json())
      .then((data) => { setKeywords(data); setLoading(false); });
  }, []);

  async function addKeyword() {
    if (!input.trim()) return;
    const res = await fetch("/api/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ palabra: input.trim() }),
    });
    if (res.ok) {
      const kw = await res.json();
      setKeywords((prev) => [kw, ...prev]);
      setInput("");
    }
  }

  async function remove(id: string) {
    await fetch(`/api/keywords/${id}`, { method: "DELETE" });
    setKeywords((prev) => prev.filter((k) => k.id !== id));
  }

  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">Monitor de Keywords</h2>

      <div className="flex gap-2 mb-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addKeyword()}
          placeholder="Agregar keyword..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          onClick={addKeyword}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-2 transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 size={20} className="animate-spin text-gray-500" />
        </div>
      ) : (
        <div className="space-y-2">
          {keywords.map((k) => (
            <div key={k.id} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
              <div className={`w-2 h-2 rounded-full shrink-0 ${k.urgencia >= 8 ? "bg-red-500" : k.urgencia >= 6 ? "bg-yellow-500" : "bg-green-500"}`} />
              <span className="text-xs text-white flex-1">{k.palabra}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded ${k.zona === "RURAL" ? "bg-green-900 text-green-300" : k.zona === "URBANA" ? "bg-blue-900 text-blue-300" : "bg-gray-700 text-gray-300"}`}>
                {k.zona.toLowerCase()}
              </span>
              <span className={`text-xs font-bold ${k.urgencia >= 8 ? "text-red-400" : k.urgencia >= 6 ? "text-yellow-400" : "text-green-400"}`}>
                U:{k.urgencia}
              </span>
              <button onClick={() => remove(k.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
