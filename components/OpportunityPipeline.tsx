"use client";
import { usePolling } from "@/hooks/usePolling";
import { ArrowRight, Inbox, Search, CheckSquare, ThumbsUp, Zap } from "lucide-react";
import type { PipelineStage } from "@/lib/types";

const stageIcons: Record<string, React.ElementType> = {
  Intake: Inbox,
  Enriched: Search,
  Reviewed: CheckSquare,
  Approved: ThumbsUp,
  Acted: Zap,
};

const stageColors: Record<string, string> = {
  Intake: "from-gray-700 to-gray-600",
  Enriched: "from-accent-blue/20 to-accent-blue/10",
  Reviewed: "from-accent-amber/20 to-accent-amber/10",
  Approved: "from-accent-green/20 to-accent-green/10",
  Acted: "from-accent-purple/20 to-accent-purple/10",
};

const countColors: Record<string, string> = {
  Intake: "text-gray-300",
  Enriched: "text-accent-blue",
  Reviewed: "text-accent-amber",
  Approved: "text-accent-green",
  Acted: "text-accent-purple",
};

export default function OpportunityPipeline() {
  const { data, loading } = usePolling<{ stages: PipelineStage[] }>("/api/pipeline", 10_000);

  if (loading || !data) {
    return (
      <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 animate-pulse">
        <div className="h-4 bg-surface-700 rounded w-44 mb-4" />
        <div className="h-20 bg-surface-700 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-surface-800 rounded-xl p-5 border border-surface-600">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-accent-amber" />
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Opportunity Pipeline</h2>
      </div>

      {/* Pipeline flow */}
      <div className="flex items-center gap-1">
        {data.stages.map((stage, i) => {
          const Icon = stageIcons[stage.name] || Inbox;
          return (
            <div key={stage.name} className="flex items-center">
              <div className={`flex flex-col items-center p-3 rounded-lg bg-gradient-to-b ${stageColors[stage.name] || "from-gray-700 to-gray-600"} min-w-[100px]`}>
                <Icon className="w-5 h-5 text-gray-400 mb-1" />
                <span className={`text-xl font-bold font-mono ${countColors[stage.name] || "text-gray-300"}`}>
                  {stage.count}
                </span>
                <span className="text-[10px] text-gray-500 mt-0.5">{stage.name}</span>
              </div>
              {i < data.stages.length - 1 && (
                <ArrowRight className="w-4 h-4 text-gray-600 mx-1 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
