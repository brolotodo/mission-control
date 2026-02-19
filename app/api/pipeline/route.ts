import { NextResponse } from "next/server";
import { buildPipelineStages } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const stages = buildPipelineStages();
  return NextResponse.json({ stages });
}
