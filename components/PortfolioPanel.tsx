"use client";
import { usePolling } from "@/hooks/usePolling";
import {
  TrendingUp, TrendingDown, DollarSign, Shield, Pause,
  Activity, Target, BarChart3, Clock, Zap,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { PortfolioData } from "@/lib/types";

function PnlBadge({ value, prefix = "" }: { value: number; prefix?: string }) {
  const color = value > 0 ? "text-accent-green" : value < 0 ? "text-accent-red" : "text-gray-400";
  return (
    <span className={`font-mono font-bold ${color}`}>
      {prefix}{value >= 0 ? "+" : ""}{value.toFixed(2)}
    </span>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-gray-500">{label}</span>
      <span className={`text-xs font-mono ${color ?? "text-gray-300"}`}>{value}</span>
    </div>
  );
}

export default function PortfolioPanel() {
  const { data, loading } = usePolling<PortfolioData>("/api/portfolio", 5_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-28 mb-4" />
        <div className="h-40 bg-surface-700 rounded" />
      </div>
    );
  }

  const { snapshot, tradeStats, positions, trades } = data;

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent-green" />
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Portfolio</h2>
        </div>
        <div className="flex items-center gap-2">
          {data.botPaused ? (
            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-accent-amber/10 text-accent-amber text-[10px] rounded-full border border-accent-amber/20">
              <Pause className="w-2.5 h-2.5" /> Paused
            </div>
          ) : data.killSwitch ? (
            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-accent-red/10 text-accent-red text-[10px] rounded-full border border-accent-red/20">
              <Shield className="w-2.5 h-2.5" /> Kill Switch
            </div>
          ) : (
            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-accent-green/10 text-accent-green text-[10px] rounded-full border border-accent-green/20">
              <Activity className="w-2.5 h-2.5" /> Live
            </div>
          )}
        </div>
      </div>

      {/* Price + Live Action */}
      <div className="flex items-baseline justify-between mb-3">
        <div className="flex items-baseline gap-1.5">
          <DollarSign className="w-3.5 h-3.5 text-gray-500 self-center" />
          <span className="text-xl font-mono font-bold text-gray-100">
            {(snapshot?.price ?? data.lastPrice).toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </span>
          <span className="text-[10px] text-gray-500">BTC-PERP</span>
        </div>
        {snapshot && (
          <div className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
            snapshot.action === "HOLD"
              ? "bg-surface-700 text-gray-400"
              : snapshot.action === "BUY" || snapshot.action === "LONG"
                ? "bg-accent-green/10 text-accent-green"
                : "bg-accent-red/10 text-accent-red"
          }`}>
            {snapshot.action}
          </div>
        )}
      </div>

      {/* Daily P&L strip */}
      <div className="flex items-center gap-3 mb-3 p-2 rounded-lg bg-surface-900/50">
        <div className="flex-1">
          <div className="text-[9px] text-gray-600 mb-0.5">Today</div>
          <div className="flex items-center gap-1">
            <PnlBadge value={tradeStats.todayPnl} prefix="$" />
            <span className="text-[9px] text-gray-600">({tradeStats.todayTrades} trades)</span>
          </div>
        </div>
        <div className="w-px h-6 bg-surface-700" />
        <div className="flex-1">
          <div className="text-[9px] text-gray-600 mb-0.5">All-time</div>
          <div className="flex items-center gap-1">
            <PnlBadge value={tradeStats.totalPnl} prefix="$" />
            <span className="text-[9px] text-gray-600">({tradeStats.total} trades)</span>
          </div>
        </div>
      </div>

      {/* Open Positions */}
      {positions.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Target className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Open Positions
            </span>
          </div>
          <div className="space-y-1.5">
            {positions.map((pos) => {
              const currentPrice = snapshot?.price ?? data.lastPrice;
              const unrealizedPct = pos.side === "LONG"
                ? ((currentPrice - pos.entry) / pos.entry) * 100
                : ((pos.entry - currentPrice) / pos.entry) * 100;
              const unrealizedUsd = (unrealizedPct / 100) * pos.size_usd;
              return (
                <div key={pos.id} className="p-2 rounded-lg bg-surface-900/50 border border-surface-600">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      {pos.side === "LONG" ? (
                        <TrendingUp className="w-3 h-3 text-accent-green" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-accent-red" />
                      )}
                      <span className={`text-xs font-bold ${pos.side === "LONG" ? "text-accent-green" : "text-accent-red"}`}>
                        {pos.side}
                      </span>
                      <span className="text-[10px] text-gray-500">${pos.size_usd}</span>
                    </div>
                    <PnlBadge value={unrealizedUsd} prefix="$" />
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[9px]">
                    <div>
                      <span className="text-gray-600">Entry</span>
                      <span className="text-gray-400 ml-1 font-mono">{pos.entry.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">TP</span>
                      <span className="text-gray-400 ml-1 font-mono">+{pos.take_profit_pct}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">SL</span>
                      <span className="text-gray-400 ml-1 font-mono">-{pos.stop_loss_pct}%</span>
                    </div>
                  </div>
                  <div className="text-[8px] text-gray-600 mt-1">
                    {pos.strategy} · opened {formatDistanceToNow(new Date(pos.opened_at), { addSuffix: true })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Market Features (from snapshot) */}
      {snapshot && (
        <div className="mb-3 p-2 rounded-lg bg-surface-900/50">
          <div className="flex items-center gap-1.5 mb-1.5">
            <BarChart3 className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Market Regime
            </span>
            <span className={`ml-auto text-[10px] font-mono font-bold ${
              snapshot.features.regime === "TRENDING_UP" ? "text-accent-green"
                : snapshot.features.regime === "TRENDING_DOWN" ? "text-accent-red"
                  : "text-accent-blue"
            }`}>
              {snapshot.features.regime}
            </span>
          </div>
          <div className="space-y-0.5">
            <StatRow label="Z-Score" value={snapshot.features.z_score.toFixed(2)}
              color={Math.abs(snapshot.features.z_score) > 2 ? "text-accent-amber" : "text-gray-300"} />
            <StatRow label="Momentum" value={`${(snapshot.features.momentum_pct * 100).toFixed(2)}%`}
              color={snapshot.features.momentum_pct > 0 ? "text-accent-green" : "text-accent-red"} />
            <StatRow label="Volatility" value={`${(snapshot.features.volatility_pct * 100).toFixed(2)}%`} />
            <StatRow label="SMA-20" value={snapshot.features.sma_20.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              color={snapshot.features.price_above_sma20 ? "text-accent-green" : "text-accent-red"} />
          </div>
        </div>
      )}

      {/* Performance Stats */}
      <div className="mb-3 p-2 rounded-lg bg-surface-900/50">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Zap className="w-3 h-3 text-gray-500" />
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
            Performance
          </span>
        </div>
        <div className="space-y-0.5">
          <StatRow label="Win Rate" value={`${tradeStats.winRate}%`}
            color={tradeStats.winRate >= 60 ? "text-accent-green" : tradeStats.winRate >= 40 ? "text-accent-amber" : "text-accent-red"} />
          <StatRow label="Avg Win" value={`$${tradeStats.avgWin.toFixed(2)}`} color="text-accent-green" />
          <StatRow label="Avg Loss" value={`$${tradeStats.avgLoss.toFixed(2)}`} color="text-accent-red" />
          {snapshot?.risk_metrics && (
            <>
              <StatRow label="Sharpe" value={snapshot.risk_metrics.sharpe_ratio.toFixed(2)}
                color={snapshot.risk_metrics.sharpe_ratio > 1 ? "text-accent-green" : "text-accent-amber"} />
              <StatRow label="Expectancy" value={`$${snapshot.risk_metrics.fee_adjusted_expectancy.toFixed(2)}`}
                color={snapshot.risk_metrics.fee_adjusted_expectancy > 0 ? "text-accent-green" : "text-accent-red"} />
              <StatRow label="Max Drawdown" value={`${snapshot.risk_metrics.max_drawdown_pct.toFixed(2)}%`}
                color={snapshot.risk_metrics.max_drawdown_pct > 5 ? "text-accent-red" : "text-gray-300"} />
            </>
          )}
        </div>
      </div>

      {/* Recent Trades */}
      {trades.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Clock className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              Recent Trades
            </span>
          </div>
          <div className="space-y-1 max-h-36 overflow-y-auto">
            {trades.map((trade, i) => (
              <div key={i} className="flex items-center gap-2 p-1.5 rounded bg-surface-900/50 text-[10px]">
                <span className={`font-mono font-bold w-10 ${
                  trade.side === "SELL" || trade.side === "SHORT" ? "text-accent-red" : "text-accent-green"
                }`}>
                  {trade.side}
                </span>
                <span className="text-gray-400 font-mono flex-1">
                  @{trade.price.toLocaleString()}
                </span>
                <span className="text-gray-600 truncate max-w-[60px]">{trade.strategy}</span>
                <PnlBadge value={trade.pnl} prefix="$" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
