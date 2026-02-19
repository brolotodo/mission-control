import { NextResponse } from "next/server";
import { buildActivityTimeline } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const events = buildActivityTimeline();
  return NextResponse.json({ events });
}
