import { NextResponse } from "next/server";
import { buildPipelineOverview } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const overview = buildPipelineOverview();
  return NextResponse.json(overview);
}
