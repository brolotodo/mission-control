import { NextResponse } from "next/server";
import { readMemoryFiles } from "@/lib/file-readers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toLowerCase() || "";

  let files = readMemoryFiles();
  if (query) {
    files = files.filter(
      (f) => f.name.toLowerCase().includes(query) || f.content.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({
    files: files.map((f) => ({
      name: f.name,
      preview: f.content.slice(0, 500),
      modified: f.modified,
      matchCount: query
        ? (f.content.toLowerCase().match(new RegExp(query, "g")) || []).length
        : 0,
    })),
  });
}
