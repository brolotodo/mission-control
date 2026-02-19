import DashboardLayout from "@/components/DashboardLayout";
import SystemHealth from "@/components/SystemHealth";

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="grid grid-cols-12 gap-4">
        {/* Left column: Activity + Pipeline */}
        <div className="col-span-8 space-y-4">
          <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 h-64 flex items-center justify-center text-gray-500">
            Activity Timeline (coming next)
          </div>
          <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 h-48 flex items-center justify-center text-gray-500">
            Opportunity Pipeline (coming soon)
          </div>
        </div>

        {/* Right column: Health + Portfolio + Approvals */}
        <div className="col-span-4 space-y-4">
          <SystemHealth />
          <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 h-40 flex items-center justify-center text-gray-500">
            Portfolio & P&L (coming next)
          </div>
          <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 h-40 flex items-center justify-center text-gray-500">
            Pending Approvals (coming soon)
          </div>
        </div>

        {/* Full width bottom row */}
        <div className="col-span-6">
          <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 h-48 flex items-center justify-center text-gray-500">
            Memory Explorer (coming soon)
          </div>
        </div>
        <div className="col-span-6">
          <div className="bg-surface-800 rounded-xl p-5 border border-surface-600 h-48 flex items-center justify-center text-gray-500">
            Schedule (coming soon)
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
