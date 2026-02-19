import DashboardLayout from "@/components/DashboardLayout";
import SystemHealth from "@/components/SystemHealth";
import ActivityTimeline from "@/components/ActivityTimeline";
import ScheduleCalendar from "@/components/ScheduleCalendar";
import PortfolioPanel from "@/components/PortfolioPanel";
import OpportunityPipeline from "@/components/OpportunityPipeline";
import ApprovalsQueue from "@/components/ApprovalsQueue";
import MemoryExplorer from "@/components/MemoryExplorer";

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="grid grid-cols-12 gap-4">
        {/* Left column */}
        <div className="col-span-8 space-y-4">
          <ActivityTimeline />
          <OpportunityPipeline />
        </div>

        {/* Right column */}
        <div className="col-span-4 space-y-4">
          <SystemHealth />
          <PortfolioPanel />
          <ApprovalsQueue />
        </div>

        {/* Bottom row */}
        <div className="col-span-6">
          <MemoryExplorer />
        </div>
        <div className="col-span-6">
          <ScheduleCalendar />
        </div>
      </div>
    </DashboardLayout>
  );
}
