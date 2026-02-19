import { NextResponse } from "next/server";
import { readMissionControlState } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = readMissionControlState();
  if (!state) return NextResponse.json({ error: "No state" }, { status: 500 });

  return NextResponse.json({
    lastPrice: state.last_price,
    lastPriceTimestamp: state.last_price_timestamp,
    botPaused: state.bot_paused,
    killSwitch: state.kill_switch,
    dashboardVersion: state.dashboard_version,
    lastUpdate: state.last_update_timestamp,
  });
}
