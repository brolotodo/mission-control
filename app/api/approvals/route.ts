import { NextResponse } from "next/server";
import { readMissionControlState, readOpportunityLog } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = readMissionControlState();
  const opps = readOpportunityLog(200);

  // Find opportunities that need approval
  const pendingApprovals = opps
    .filter((o) => o.decision_tag === "REQUIRES_APPROVAL")
    .filter((o) => {
      // Check if not already acted upon in state
      const stateEntry = state?.opportunity_states[o.id];
      return !stateEntry || stateEntry.status !== "approved";
    })
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());

  return NextResponse.json({ pendingApprovals });
}
