import { NextResponse } from "next/server";
import { run } from "@/lib/db";
import { ingestAll } from "@/lib/ingest";

export async function POST() {
  try {
    console.log("🗑️  Clearing all data...");

    // Clear all tables
    run("DELETE FROM tool_invocations");
    run("DELETE FROM changed_files");
    run("DELETE FROM exchanges");
    run("DELETE FROM sessions");
    run("DELETE FROM llm_insights");

    console.log("✅ Data cleared - database is now empty");

    return NextResponse.json({
      success: true,
      message: "All data cleared. Restart the app to re-ingest sessions.",
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error clearing data:", err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

