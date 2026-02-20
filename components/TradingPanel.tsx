"use client";
import { usePolling } from "@/hooks/usePolling";
import { Line } from "recharts";

export default function TradingPanel() {
  const { data } = usePolling<any>("/api/trading/summary", 15_000);

  if (!data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-6 bg-surface-700 rounded w-24 mb-3" />
        <div className="h-28 bg-surface-700 rounded" />
      </div>
    );
  }

  const trades = data.recentTrades || [];

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-sm font-semibold text-gray-200">Paper Trading</div>
          <div className="text-lg font-bold text-gray-100">{data.pnl24h >= 0 ? `+$${data.pnl24h.toFixed(2)}` : `-$${Math.abs(data.pnl24h).toFixed(2)}`}</div>
        </div>
      </div>

      <div className="mb-3">
        {/* Simple sparkline placeholder */}
        <div className="h-10">
          {/* Recharts or simple SVG could render here; using placeholder for Phase 1 */}
        </div>
      </div>

      <div>
        <div className="text-xs text-gray-400 mb-2">Last trades</div>
        <div className="space-y-2">
          {trades.slice(0,5).map((t:any)=> (
            <div key={t.id} className="flex items-center justify-between text-sm">
              <div className="truncate w-2/3">{t.time} • {t.market} • {t.side} • ${t.size}</div>
              <button className="text-xs text-accent-blue" onClick={async()=>{
                await fetch('/api/actions/flag-trade',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:t.id})});
                // transient inline feedback (test-friendly)
                const el = document.createElement('span'); el.textContent=' Flagged'; el.className='text-xs text-accent-green ml-2';
                (document.currentScript||document.body).appendChild(el);
                setTimeout(()=>el.remove(),3000);
              }}>Flag</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
