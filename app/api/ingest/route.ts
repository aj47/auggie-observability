import { NextResponse } from "next/server";
import { initSchema, migrate } from "@/lib/db";
import { ingestAll } from "@/lib/ingest";
import { SESSIONS_DIR } from "@/lib/paths";

export async function POST() {
  try {
    // Initialize schema
    await initSchema();
    // Apply lightweight migrations and indexes
    migrate();

    // Ingest all sessions
    const result = await ingestAll();

    return NextResponse.json({
      success: true,
      sessionsDir: SESSIONS_DIR,
      ...result,
    });
  } catch (error: any) {
    console.error("Ingestion error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Use POST to trigger ingestion",
    sessionsDir: SESSIONS_DIR,
  });
}

