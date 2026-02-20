"use client";
import { usePolling } from "@/hooks/usePolling";

interface PipelineItem {
  source?: string;
  gist?: string;
  title?: string;
  recommendation?: 'Investigate' | 'Monitor' | 'Ignore';
}

interface PipelineData {
  items?: PipelineItem[];
}

export default function InboxPanel() {
  const { data } = usePolling<PipelineData>('/api/pipeline', 60_000);
  const items = data?.items || [];
  
  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Inbox</h2>
      <div className="space-y-3">
        {items.slice(0, 5).map((item: any, i: number) => (
          <div key={i} className="p-3 bg-surface-900/50 rounded-lg border border-surface-600">
            <div className="text-xs text-gray-400 mb-1">{item.source || 'Unknown'}</div>
            <div className="text-sm text-gray-200 truncate">{item.gist || item.title || 'No summary'}</div>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded ${item.recommendation === 'Investigate' ? 'bg-accent-red/20 text-accent-red' : item.recommendation === 'Monitor' ? 'bg-accent-amber/20 text-accent-amber' : 'bg-gray-700 text-gray-400'}`}>
                {item.recommendation || 'Ignore'}
              </span>
              <button className="text-xs text-accent-blue hover:underline">Details</button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-sm text-gray-500 text-center py-4">No new items</div>
        )}
      </div>
    </div>
  );
}
