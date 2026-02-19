"use client";
import { usePolling } from "@/hooks/usePolling";
import { TrendingUp, DollarSign, Shield, Pause } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface PortfolioData {
  lastPrice: number;
  lastPriceTimestamp: string;
  botPaused: boolean;
  killSwitch: boolean;
  dashboardVersion: string;
  lastUpdate: string;
}

export default function PortfolioPanel() {
  const { data, loading } = usePolling<PortfolioData>("/api/portfolio", 15_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-28 mb-4" />
        <div className="h-16 bg-surface-700 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent-green" />
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Portfolio</h2>
        </div>
        <span className="text-[10px] text-gray-500">{data.dashboardVersion}</span>
      </div>

      {/* BTC Price */}
      <div className="mb-4">
        <div className="flex items-baseline gap-2">
          <DollarSign className="w-4 h-4 text-gray-500" />
          <span className="text-2xl font-mono font-bold text-gray-100">
            {data.lastPrice.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </span>
          <span className="text-xs text-gray-500">BTC-PERP</span>
        </div>
        <div className="text-[10px] text-gray-500 ml-6">
          {formatDistanceToNow(new Date(data.lastPriceTimestamp), { addSuffix: true })}
        </div>
      </div>

      {/* Bot Status */}
      <div className="flex gap-2">
        {data.botPaused && (
          <div className="flex items-center gap-1 px-2 py-1 bg-accent-amber/10 text-accent-amber text-xs rounded-full border border-accent-amber/20">
            <Pause className="w-3 h-3" /> Paused
          </div>
        )}
        {data.killSwitch && (
          <div className="flex items-center gap-1 px-2 py-1 bg-accent-red/10 text-accent-red text-xs rounded-full border border-accent-red/20">
            <Shield className="w-3 h-3" /> Kill Switch
          </div>
        )}
        {!data.botPaused && !data.killSwitch && (
          <div className="flex items-center gap-1 px-2 py-1 bg-accent-green/10 text-accent-green text-xs rounded-full border border-accent-green/20">
            <Shield className="w-3 h-3" /> Active
          </div>
        )}
      </div>
    </div>
  );
}
