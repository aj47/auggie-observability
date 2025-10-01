import { NextResponse } from "next/server";
import { query, run } from "@/lib/db";

export async function POST() {
  try {
    console.log("Updating CLI commands for existing tool invocations...");

    // Get all launch-process tool invocations that don't have cli_command set
    const tools = query<{ id: number; input_json: string }>(
      `SELECT id, input_json FROM tool_invocations 
       WHERE tool_name = 'launch-process' 
       AND (cli_command IS NULL OR cli_command = '')`
    );

    console.log(`Found ${tools.length} launch-process invocations without CLI commands`);

    let updated = 0;
    for (const tool of tools) {
      try {
        const input = JSON.parse(tool.input_json);
        if (input.command && typeof input.command === "string") {
          run(
            `UPDATE tool_invocations SET cli_command = ? WHERE id = ?`,
            [input.command, tool.id]
          );
          updated++;
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }

    console.log(`✅ Updated ${updated} tool invocations with CLI commands`);

    return NextResponse.json({
      success: true,
      total: tools.length,
      updated,
    });
  } catch (error: any) {
    console.error("Error updating CLI commands:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

