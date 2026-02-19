import { NextResponse } from "next/server";
import { readCronJobs } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET() {
  const jobs = readCronJobs();
  return NextResponse.json({ jobs });
}
