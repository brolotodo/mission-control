import { NextResponse } from "next/server";
import { checkHealth } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await checkHealth();
  return NextResponse.json(health);
}
