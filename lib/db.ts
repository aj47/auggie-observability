import Database from "better-sqlite3";
import { DB_PATH } from "./paths";

let dbInstance: Database.Database | null = null;

export function getDB(): Database.Database {
  if (!dbInstance) {
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma("journal_mode = WAL");
  }
  return dbInstance;
}

export function query<T = any>(sql: string, params: any[] = []): T[] {
  const db = getDB();
  return db.prepare(sql).all(...params) as T[];
}

export function run(sql: string, params: any[] = []): void {
  const db = getDB();
  db.prepare(sql).run(...params);
}

export function initSchema() {
  const db = getDB();

  const statements = [
    `CREATE TABLE IF NOT EXISTS sessions (
      session_id TEXT PRIMARY KEY,
      created_at TEXT,
      modified_at TEXT,
      file_path TEXT,
      file_mtime INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS exchanges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      sequence_id INTEGER,
      finished_at TEXT,
      completed INTEGER,
      request_message TEXT,
      response_text TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS tool_invocations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      sequence_id INTEGER,
      tool_name TEXT,
      input_json TEXT,
      is_error INTEGER,
      return_code INTEGER,
      output_preview TEXT,
      tool_use_id TEXT,
      cli_command TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS ide_context (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      sequence_id INTEGER,
      repo_root TEXT,
      folder_root TEXT,
      cwd TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS changed_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      sequence_id INTEGER,
      file_path TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS llm_insights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT,
      model TEXT,
      sessions_signature TEXT,
      sessions_count INTEGER,
      params_json TEXT,
      input_summary_json TEXT,
      insights_json TEXT
    )`,
  ];

  for (const stmt of statements) {
    run(stmt);
  }
}

export function migrate() {
  const db = getDB();

  // Add started_at column to exchanges if it doesn't exist
  const exchangeCols = query<{ name: string }>(
    `PRAGMA table_info(exchanges)`
  );
  if (!exchangeCols.find((c) => c.name === "started_at")) {
    run(`ALTER TABLE exchanges ADD COLUMN started_at TEXT`);
  }

  // Add tool_use_id column to tool_invocations if it doesn't exist
  const toolCols = query<{ name: string }>(
    `PRAGMA table_info(tool_invocations)`
  );
  if (!toolCols.find((c) => c.name === "tool_use_id")) {
    run(`ALTER TABLE tool_invocations ADD COLUMN tool_use_id TEXT`);
  }

  // Create indexes for performance
  const indexes = [
    `CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON sessions(created_at)`,
    `CREATE INDEX IF NOT EXISTS idx_exchanges_session ON exchanges(session_id)`,
    `CREATE INDEX IF NOT EXISTS idx_exchanges_finished ON exchanges(finished_at)`,
    `CREATE INDEX IF NOT EXISTS idx_tools_name ON tool_invocations(tool_name)`,
    `CREATE INDEX IF NOT EXISTS idx_tools_session ON tool_invocations(session_id)`,
    `CREATE INDEX IF NOT EXISTS idx_tools_use_id ON tool_invocations(tool_use_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ide_repo ON ide_context(repo_root)`,
    `CREATE INDEX IF NOT EXISTS idx_ide_session ON ide_context(session_id)`,
    `CREATE INDEX IF NOT EXISTS idx_changed_files_path ON changed_files(file_path)`,
    `CREATE INDEX IF NOT EXISTS idx_changed_files_session ON changed_files(session_id)`,
    `CREATE INDEX IF NOT EXISTS idx_llm_sig ON llm_insights(sessions_signature)`,
    `CREATE INDEX IF NOT EXISTS idx_llm_created ON llm_insights(created_at)`,
  ];

  for (const idx of indexes) {
    run(idx);
  }

  // Add cli_command column if it doesn't exist
  if (!toolCols.find((c) => c.name === "cli_command")) {
    run(`ALTER TABLE tool_invocations ADD COLUMN cli_command TEXT`);
  }

  // Add additional index for CLI commands
  run(`CREATE INDEX IF NOT EXISTS idx_tools_cli ON tool_invocations(cli_command)`);
}

