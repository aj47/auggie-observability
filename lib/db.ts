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
      output_preview TEXT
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
  ];

  for (const stmt of statements) {
    run(stmt);
  }
}

