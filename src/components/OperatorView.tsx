"use client";
import StatusPill from "@/components/StatusPill";
import SystemHealth from "@/components/SystemHealth";
import TradingPanel from "@/components/TradingPanel";
import InboxPanel from "@/components/InboxPanel";
import { usePolling } from "@/hooks/usePolling";
import OnboardingTour from "@/src/components/OnboardingTour";

interface HealthData {
  gateway?: {
    recentErrors?: number;
  };
}

export default function OperatorView(){
  const { data } = usePolling<HealthData>('/api/health', 60_000);
  return (
    <div className="space-y-4">
      <OnboardingTour />
      <div className="flex items-center justify-between">
        <div>
          <StatusPill status={(data?.gateway?.recentErrors ?? 0) > 0 ? 'warning':'ok'} lastChecked={new Date().toISOString()} summary={data ? 'Morning pipeline OK' : 'Loading...'} />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-8 space-y-4">
          <TradingPanel />
          <div className="bg-surface-800 rounded-xl p-4 border border-surface-600">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">Quick Actions</h3>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-accent-blue text-white text-sm rounded hover:bg-accent-blue/80" onClick={async()=>{await fetch('/api/actions/run-health',{method:'POST'})}}>Run health check</button>
              <button className="px-3 py-1.5 bg-accent-green text-white text-sm rounded hover:bg-accent-green/80" onClick={async()=>{await fetch('/api/actions/post-summary',{method:'POST'})}}>Post morning summary</button>
            </div>
          </div>
        </div>

        <div className="col-span-4 space-y-4">
          <SystemHealth />
          <InboxPanel />
        </div>
      </div>
    </div>
  )
}
