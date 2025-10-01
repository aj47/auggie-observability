import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    // Check CLI commands
    const cliCheck = query<{ total: number; with_cli: number }>(
      `SELECT COUNT(*) as total,
              SUM(CASE WHEN cli_command IS NOT NULL AND cli_command != '' THEN 1 ELSE 0 END) as with_cli
       FROM tool_invocations 
       WHERE tool_name = 'launch-process'`
    )[0];

    // Sample launch-process tools from session af7ef602
    const sampleTools = query<{ id: number; tool_name: string; cli_command: string | null; input_json: string }>(
      `SELECT id, tool_name, cli_command, substr(input_json, 1, 200) as input_json
       FROM tool_invocations 
       WHERE session_id = 'af7ef602-68d6-434e-9890-0e26a5eceab0' 
         AND tool_name = 'launch-process'
       LIMIT 3`
    );

    // Check timestamps
    const timestampCheck = query<{ total: number; missing_start: number; missing_finish: number }>(
      `SELECT COUNT(*) as total,
              SUM(CASE WHEN started_at IS NULL OR started_at = '' THEN 1 ELSE 0 END) as missing_start,
              SUM(CASE WHEN finished_at IS NULL OR finished_at = '' THEN 1 ELSE 0 END) as missing_finish
       FROM exchanges`
    )[0];

    // Sample exchanges from session af7ef602
    const sampleExchanges = query<{ sequence_id: number; started_at: string; finished_at: string }>(
      `SELECT sequence_id, started_at, finished_at
       FROM exchanges 
       WHERE session_id = 'af7ef602-68d6-434e-9890-0e26a5eceab0'
       LIMIT 3`
    );

    return NextResponse.json({
      cliCommands: {
        total: cliCheck.total,
        withCli: cliCheck.with_cli,
        withoutCli: cliCheck.total - cliCheck.with_cli,
        samples: sampleTools,
      },
      timestamps: {
        total: timestampCheck.total,
        missingStart: timestampCheck.missing_start,
        missingFinish: timestampCheck.missing_finish,
        samples: sampleExchanges,
      },
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error checking data:", err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

