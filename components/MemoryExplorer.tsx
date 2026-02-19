"use client";
import { useState, useEffect, useCallback } from "react";
import { Brain, Search, FileText } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface MemoryFile {
  name: string;
  preview: string;
  modified: number;
  matchCount: number;
}

export default function MemoryExplorer() {
  const [query, setQuery] = useState("");
  const [files, setFiles] = useState<MemoryFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchMemory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/memory?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setFiles(data.files);
    } catch {
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    const timer = setTimeout(fetchMemory, query ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchMemory, query]);

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-4 h-4 text-accent-purple" />
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Memory</h2>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search memories..."
          className="w-full bg-surface-700 border border-surface-600 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent-purple/50"
        />
      </div>

      {/* Files */}
      <div className="space-y-1 max-h-52 overflow-y-auto">
        {loading ? (
          <div className="text-xs text-gray-500 p-2">Searching...</div>
        ) : files.length === 0 ? (
          <div className="text-xs text-gray-500 p-2">No results</div>
        ) : (
          files.slice(0, 20).map((file) => (
            <div key={file.name}>
              <button
                onClick={() => setExpanded(expanded === file.name ? null : file.name)}
                className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-surface-700/50 transition-colors text-left"
              >
                <FileText className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span className="text-sm text-gray-200 truncate flex-1">{file.name}</span>
                {file.matchCount > 0 && (
                  <span className="text-[10px] text-accent-purple bg-accent-purple/10 px-1.5 py-0.5 rounded">
                    {file.matchCount} match{file.matchCount > 1 ? "es" : ""}
                  </span>
                )}
                <span className="text-[10px] text-gray-600 shrink-0">
                  {formatDistanceToNow(new Date(file.modified), { addSuffix: true })}
                </span>
              </button>
              {expanded === file.name && (
                <div className="mx-2 mb-2 p-3 bg-surface-900 rounded-lg border border-surface-600">
                  <pre className="text-[11px] text-gray-400 whitespace-pre-wrap font-mono leading-relaxed max-h-40 overflow-y-auto">
                    {file.preview}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
