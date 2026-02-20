import { Flame } from "lucide-react";
import StatusPill from "./StatusPill";
import RoleSwitcher from "@/src/components/RoleSwitcher";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-900">
      {/* Header */}
      <header className="border-b border-surface-600 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Flame className="w-6 h-6 text-accent-amber" />
          <h1 className="text-lg font-bold text-gray-100">Iroh Mission Control</h1>
          <span className="text-xs text-gray-500 bg-surface-700 px-2 py-0.5 rounded">v1</span>
        </div>
        <div className="flex items-center gap-6">
          <RoleSwitcher />
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>OpenClaw</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
          </div>
          <div className="hidden md:block">
            <StatusPill status="ok" lastChecked={new Date().toISOString()} summary="All systems nominal — morning pipeline OK" />
          </div>
        </div>
      </header>

      {/* Dashboard Grid */}
      <main className="p-6">
        {children}
      </main>
    </div>
  );
}
