import { NextResponse } from "next/server";
import { buildPortfolioData } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = buildPortfolioData();
  if (!data) return NextResponse.json({ error: "No state" }, { status: 500 });
  return NextResponse.json(data);
}
