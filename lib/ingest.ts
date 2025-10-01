import fs from "fs/promises";
import path from "path";
import { SESSIONS_DIR } from "./paths";
import { query, run } from "./db";

interface SessionFile {
  sessionId: string;
  created: string;
  modified: string;
  chatHistory: ChatHistoryItem[];
}

interface ChatHistoryItem {
  sequenceId?: number;
  finishedAt?: string;
  startedAt?: string;
  completed?: boolean;
  exchange?: Exchange;
  changedFiles?: string[];
  changedFilesSkipped?: string[];
  changedFilesSkippedCount?: number;
}

interface Exchange {
  request_message?: string;
  response_text?: string;
  request_id?: string;
  request_nodes?: ExchangeNode[];
  response_nodes?: ExchangeNode[];
}

interface ExchangeNode {
  id?: number;
  type?: number;
  content?: string;
  tool_use?: ToolUse;
  tool_result_node?: ToolResultNode;
  ide_state_node?: IdeStateNode;
  text_node?: TextNode;
}

interface ToolUse {
  tool_use_id?: string;
  tool_name?: string;
  input_json?: string;
  is_partial?: boolean;
}

interface ToolResultNode {
  tool_use_id?: string;
  content?: string;
  is_error?: boolean;
}

interface IdeStateNode {
  workspace_folders?: WorkspaceFolder[];
  current_terminal?: CurrentTerminal;
}

interface WorkspaceFolder {
  repository_root?: string;
  folder_root?: string;
}

interface CurrentTerminal {
  terminal_id?: number;
  current_working_directory?: string;
}

interface TextNode {
  content?: string;
}

export async function listSessionFiles(): Promise<string[]> {
  try {
    const files = await fs.readdir(SESSIONS_DIR);
    return files
      .filter((f) => f.endsWith(".json"))
      .map((f) => path.join(SESSIONS_DIR, f));
  } catch (err) {
    console.error("Error reading sessions directory:", err);
    return [];
  }
}

export async function getFileMtime(filePath: string): Promise<number> {
  try {
    const stats = await fs.stat(filePath);
    return stats.mtimeMs;
  } catch {
    return 0;
  }
}

export function shouldIngest(filePath: string, mtime: number): boolean {
  const rows = query<{ file_mtime: number }>(
    "SELECT file_mtime FROM sessions WHERE file_path = ?",
    [filePath]
  );
  if (rows.length === 0) return true;
  return rows[0].file_mtime < mtime;
}

export async function parseSessionFile(
  filePath: string
): Promise<SessionFile | null> {
  try {
    const content = await fs.readFile(filePath, "utf-8");
    return JSON.parse(content) as SessionFile;
  } catch (err) {
    console.error(`Error parsing ${filePath}:`, err);
    return null;
  }
}

export function ingestSession(
  filePath: string,
  session: SessionFile,
  mtime: number
) {
  const { sessionId, created, modified, chatHistory } = session;

  // Upsert session
  run(
    `INSERT OR REPLACE INTO sessions (session_id, created_at, modified_at, file_path, file_mtime)
     VALUES (?, ?, ?, ?, ?)`,
    [sessionId, created, modified, filePath, mtime]
  );

  // Delete old exchanges/tools/context for this session
  run("DELETE FROM exchanges WHERE session_id = ?", [sessionId]);
  run("DELETE FROM tool_invocations WHERE session_id = ?", [sessionId]);
  run("DELETE FROM ide_context WHERE session_id = ?", [sessionId]);
  run("DELETE FROM changed_files WHERE session_id = ?", [sessionId]);

  // Insert exchanges and related data
  for (const item of chatHistory || []) {
    if (!item.exchange) continue;

    const { sequenceId, finishedAt, startedAt, completed, exchange, changedFiles } = item;

    // Insert exchange
    run(
      `INSERT INTO exchanges (session_id, sequence_id, finished_at, started_at, completed, request_message, response_text)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionId,
        sequenceId || 0,
        finishedAt || "",
        startedAt || "",
        completed ? 1 : 0,
        exchange.request_message || "",
        exchange.response_text || "",
      ]
    );

    // Extract tool invocations from response_nodes
    const responseNodes = exchange.response_nodes || [];
    for (const node of responseNodes) {
      if (node.tool_use) {
        const tu = node.tool_use;
        const cli = extractCliFromInput(tu.tool_name || "", tu.input_json || "");
        run(
          `INSERT INTO tool_invocations (session_id, sequence_id, tool_name, input_json, is_error, return_code, output_preview, tool_use_id, cli_command)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            sessionId,
            sequenceId || 0,
            tu.tool_name || "unknown",
            tu.input_json || "",
            0,
            0,
            "",
            tu.tool_use_id || null,
            cli,
          ]
        );
      }
    }

    // Extract tool results from request_nodes
    const requestNodes = exchange.request_nodes || [];
    for (const node of requestNodes) {
      if (node.tool_result_node) {
        const result = node.tool_result_node;
        const returnCode = extractReturnCode(result.content || "");
        run(
          `INSERT INTO tool_invocations (session_id, sequence_id, tool_name, input_json, is_error, return_code, output_preview, tool_use_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            sessionId,
            sequenceId || 0,
            "result",
            "",
            result.is_error ? 1 : 0,
            returnCode || 0,
            (result.content || "").substring(0, 500),
            result.tool_use_id || null,
          ]
        );
      }

      if (node.ide_state_node) {
        const ide = node.ide_state_node;
        const workspace = ide.workspace_folders?.[0];
        const terminal = ide.current_terminal;
        run(
          `INSERT INTO ide_context (session_id, sequence_id, repo_root, folder_root, cwd)
           VALUES (?, ?, ?, ?, ?)`,
          [
            sessionId,
            sequenceId || 0,
            workspace?.repository_root || "",
            workspace?.folder_root || "",
            terminal?.current_working_directory || "",
          ]
        );
      }
    }

    // Insert changed files
    for (const file of changedFiles || []) {
      if (file && typeof file === "string") {
        run(
          `INSERT INTO changed_files (session_id, sequence_id, file_path)
           VALUES (?, ?, ?)`,
          [sessionId, sequenceId || 0, file]
        );
      }
    }
  }
}

function extractReturnCode(content: string): number | null {
  const match = content.match(/<return-code>\s*(\d+)\s*<\/return-code>/);
  return match ? parseInt(match[1], 10) : null;
}

export async function ingestAll(): Promise<{
  total: number;
  ingested: number;
  skipped: number;
}> {
  const files = await listSessionFiles();
  let ingested = 0;
  let skipped = 0;

  for (const filePath of files) {
    const mtime = await getFileMtime(filePath);
    const should = shouldIngest(filePath, mtime);

    if (!should) {
      skipped++;
      continue;
    }

    const session = await parseSessionFile(filePath);
    if (!session) {
      skipped++;
      continue;
    }

    ingestSession(filePath, session, mtime);
    ingested++;
  }

  return { total: files.length, ingested, skipped };
}

function extractCliFromInput(toolName: string, inputJson: string): string | null {
  try {
    const obj = inputJson ? JSON.parse(inputJson) : null;
    if (!obj) return null;
    // Common CLI-related tools in Augment sessions
    if (toolName === "launch-process" && typeof obj.command === "string") {
      return obj.command;
    }
    if (toolName === "write-process" && typeof obj.input_text === "string") {
      // This may include commands typed into an existing terminal
      return obj.input_text;
    }
    return null;
  } catch {
    return null;
  }
}

