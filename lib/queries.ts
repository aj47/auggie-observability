import { query } from "./db";

export interface SessionsPerDay {
  day: string;
  count: number;
}

export interface SessionDuration {
  session_id: string;
  duration_seconds: number;
}

export interface ToolUsage {
  tool_name: string;
  count: number;
}

export interface SessionStats {
  total_sessions: number;
  total_exchanges: number;
  total_tools: number;
  avg_session_duration: number;
}

export function getSessionsPerDay(): SessionsPerDay[] {
  const sql = `
    SELECT
      DATE(created_at) as day,
      COUNT(*) as count
    FROM sessions
    WHERE created_at IS NOT NULL
    GROUP BY DATE(created_at)
    ORDER BY day DESC
    LIMIT 30
  `;
  return query<SessionsPerDay>(sql);
}

export function getSessionDurations(): SessionDuration[] {
  const sql = `
    SELECT
      e.session_id,
      (JULIANDAY(MAX(e.finished_at)) - JULIANDAY(MIN(e.finished_at))) * 86400 as duration_seconds
    FROM exchanges e
    WHERE e.finished_at IS NOT NULL
    GROUP BY e.session_id
    HAVING COUNT(*) > 1
    ORDER BY duration_seconds DESC
    LIMIT 100
  `;
  return query<SessionDuration>(sql);
}

export function getToolUsage(): ToolUsage[] {
  const sql = `
    SELECT
      tool_name,
      COUNT(*) as count
    FROM tool_invocations
    WHERE tool_name != 'unknown'
      AND tool_name != 'result'
      AND tool_name != 'launch-process'
    GROUP BY tool_name
    ORDER BY count DESC
    LIMIT 20
  `;
  return query<ToolUsage>(sql);
}

export function getSessionStats(): SessionStats {
  const sql = `
    SELECT
      (SELECT COUNT(*) FROM sessions) as total_sessions,
      (SELECT COUNT(*) FROM exchanges) as total_exchanges,
      (SELECT COUNT(*) FROM tool_invocations WHERE tool_name != 'result') as total_tools,
      (SELECT AVG(duration_seconds) FROM (
        SELECT (JULIANDAY(MAX(finished_at)) - JULIANDAY(MIN(finished_at))) * 86400 as duration_seconds
        FROM exchanges
        WHERE finished_at IS NOT NULL
        GROUP BY session_id
        HAVING COUNT(*) > 1
      )) as avg_session_duration
  `;
  const rows = query<SessionStats>(sql);
  return rows[0] || {
    total_sessions: 0,
    total_exchanges: 0,
    total_tools: 0,
    avg_session_duration: 0,
  };
}

export function getRecentSessions(limit: number = 10) {
  const sql = `
    SELECT
      s.session_id,
      s.created_at,
      s.modified_at,
      COUNT(e.id) as exchange_count
    FROM sessions s
    LEFT JOIN exchanges e ON s.session_id = e.session_id
    GROUP BY s.session_id, s.created_at, s.modified_at
    ORDER BY s.created_at DESC
    LIMIT ?
  `;
  return query(sql, [limit]);
}

export interface ToolErrorRate {
  tool_name: string;
  total: number;
  errors: number;
  error_rate_pct: number;
}

export function getToolErrorRates(): ToolErrorRate[] {
  const sql = `
    SELECT
      u.tool_name,
      COUNT(*) as total,
      SUM(CASE WHEN r.is_error = 1 OR (r.return_code IS NOT NULL AND r.return_code != 0) THEN 1 ELSE 0 END) as errors,
      ROUND(100.0 * SUM(CASE WHEN r.is_error = 1 OR (r.return_code IS NOT NULL AND r.return_code != 0) THEN 1 ELSE 0 END) / COUNT(*), 1) as error_rate_pct
    FROM tool_invocations u
    LEFT JOIN tool_invocations r ON r.tool_use_id = u.tool_use_id AND r.tool_name = 'result'
    WHERE u.tool_name != 'result' AND u.tool_name != 'unknown'
    GROUP BY u.tool_name
    HAVING COUNT(*) >= 5
    ORDER BY error_rate_pct DESC, total DESC
    LIMIT 20
  `;
  return query<ToolErrorRate>(sql);
}

export interface HourlyActivity {
  hour: string;
  count: number;
}

export function getHourlyActivity(): HourlyActivity[] {
  const sql = `
    SELECT
      STRFTIME('%H', created_at) as hour,
      COUNT(*) as count
    FROM sessions
    WHERE created_at IS NOT NULL
    GROUP BY hour
    ORDER BY hour
  `;
  return query<HourlyActivity>(sql);
}

export interface DayOfWeekActivity {
  dow: string;
  day_name: string;
  count: number;
}

export function getDayOfWeekActivity(): DayOfWeekActivity[] {
  const sql = `
    SELECT
      STRFTIME('%w', created_at) as dow,
      CASE STRFTIME('%w', created_at)
        WHEN '0' THEN 'Sunday'
        WHEN '1' THEN 'Monday'
        WHEN '2' THEN 'Tuesday'
        WHEN '3' THEN 'Wednesday'
        WHEN '4' THEN 'Thursday'
        WHEN '5' THEN 'Friday'
        WHEN '6' THEN 'Saturday'
      END as day_name,
      COUNT(*) as count
    FROM sessions
    WHERE created_at IS NOT NULL
    GROUP BY dow
    ORDER BY dow
  `;
  return query<DayOfWeekActivity>(sql);
}

export interface TopRepo {
  repo_root: string;
  sessions: number;
  exchanges: number;
}

export function getTopRepos(limit: number = 10): TopRepo[] {
  const sql = `
    SELECT
      repo_root,
      COUNT(DISTINCT session_id) as sessions,
      COUNT(*) as exchanges
    FROM ide_context
    WHERE repo_root IS NOT NULL AND repo_root != ''
    GROUP BY repo_root
    ORDER BY sessions DESC, exchanges DESC
    LIMIT ?
  `;
  return query<TopRepo>(sql, [limit]);
}

export interface TopFile {
  file_path: string;
  count: number;
}

export function getTopFiles(limit: number = 20): TopFile[] {
  const sql = `
    SELECT
      file_path,
      COUNT(*) as count
    FROM changed_files
    WHERE file_path IS NOT NULL AND file_path != ''
    GROUP BY file_path
    ORDER BY count DESC
    LIMIT ?
  `;
  return query<TopFile>(sql, [limit]);
}

export interface FileExtension {
  extension: string;
  count: number;
}

export function getFileExtensions(limit: number = 15): FileExtension[] {
  // Get all file paths and extract extensions in JavaScript
  const files = query<{ file_path: string }>(
    `SELECT DISTINCT file_path FROM changed_files WHERE file_path IS NOT NULL AND file_path != ''`
  );

  const extensionCounts = new Map<string, number>();

  for (const { file_path } of files) {
    const lastDot = file_path.lastIndexOf('.');
    const extension = lastDot > 0 ? file_path.substring(lastDot) : '(no extension)';
    extensionCounts.set(extension, (extensionCounts.get(extension) || 0) + 1);
  }

  return Array.from(extensionCounts.entries())
    .map(([extension, count]) => ({ extension, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export interface ExchangeLatency {
  session_id: string;
  sequence_id: number;
  latency_seconds: number;
}

export function getExchangeLatencies(limit: number = 100): ExchangeLatency[] {
  const sql = `
    SELECT
      session_id,
      sequence_id,
      (JULIANDAY(finished_at) - JULIANDAY(started_at)) * 86400 as latency_seconds
    FROM exchanges
    WHERE started_at IS NOT NULL AND finished_at IS NOT NULL
      AND started_at != '' AND finished_at != ''
    ORDER BY latency_seconds DESC
    LIMIT ?
  `;
  return query<ExchangeLatency>(sql, [limit]);
}

export interface SessionDetail {
  session_id: string;
  created_at: string;
  modified_at: string;
  file_path: string;
}

export function getSessionDetail(sessionId: string): SessionDetail | null {
  const sql = `
    SELECT session_id, created_at, modified_at, file_path
    FROM sessions
    WHERE session_id = ?
  `;
  const rows = query<SessionDetail>(sql, [sessionId]);
  return rows[0] || null;
}

export interface SessionExchange {
  id: number;
  sequence_id: number;
  started_at: string;
  finished_at: string;
  completed: number;
  request_message: string;
  response_text: string;
}

export function getSessionExchanges(sessionId: string): SessionExchange[] {
  const sql = `
    SELECT id, sequence_id, started_at, finished_at, completed, request_message, response_text
    FROM exchanges
    WHERE session_id = ?
    ORDER BY sequence_id ASC
  `;
  return query<SessionExchange>(sql, [sessionId]);
}

export interface SessionTool {
  id: number;
  sequence_id: number;
  tool_name: string;
  tool_use_id: string;
  is_error: number;
  return_code: number;
  output_preview: string;
  cli_command: string | null;
}

export function getSessionTools(sessionId: string): SessionTool[] {
  const sql = `
    SELECT id, sequence_id, tool_name, tool_use_id, is_error, return_code, output_preview, cli_command
    FROM tool_invocations
    WHERE session_id = ?
    ORDER BY sequence_id ASC, id ASC
  `;
  return query<SessionTool>(sql, [sessionId]);
}

export interface SessionChangedFile {
  sequence_id: number;
  file_path: string;
}

export function getSessionChangedFiles(sessionId: string): SessionChangedFile[] {
  const sql = `
    SELECT sequence_id, file_path
    FROM changed_files
    WHERE session_id = ?
    ORDER BY sequence_id ASC
  `;
  return query<SessionChangedFile>(sql, [sessionId]);
}

export function getTopCLICommands(limit: number = 20) {
  const sql = `
    SELECT
      CASE
        WHEN cli_command IS NULL OR cli_command = '' THEN '(unknown)'
        ELSE SUBSTR(cli_command, 1, INSTR(cli_command || ' ', ' ') - 1)
      END as command,
      COUNT(*) as count
    FROM tool_invocations
    WHERE cli_command IS NOT NULL AND cli_command != ''
    GROUP BY command
    ORDER BY count DESC
    LIMIT ?
  `;
  return query<{ command: string; count: number }>(sql, [limit]);
}

export function getLanguageBreakdown() {
  const rows = query<{ file_path: string }>(
    `SELECT file_path FROM changed_files WHERE file_path IS NOT NULL AND file_path != ''`
  );
  const extToLang: Record<string, string> = {
    ts: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', jsx: 'JavaScript',
    py: 'Python', go: 'Go', rs: 'Rust', java: 'Java', kt: 'Kotlin', rb: 'Ruby',
    php: 'PHP', cs: 'C#', cpp: 'C++', cxx: 'C++', cc: 'C++', c: 'C', h: 'C/C++ Header', hpp: 'C++ Header',
    md: 'Markdown', sql: 'SQL', sh: 'Shell', bash: 'Shell', zsh: 'Shell', ps1: 'PowerShell',
    yml: 'YAML', yaml: 'YAML', json: 'JSON', toml: 'TOML', ini: 'INI', cfg: 'Config',
    css: 'CSS', scss: 'SCSS', html: 'HTML', vue: 'Vue', swift: 'Swift', m: 'Objective-C', mm: 'Objective-C++',
    dart: 'Dart', r: 'R', jl: 'Julia', scala: 'Scala', pl: 'Perl', ex: 'Elixir', exs: 'Elixir', hs: 'Haskell'
  };
  const counts = new Map<string, number>();
  for (const row of rows) {
    const fp = row.file_path || '';
    const base = fp.split('/').pop() || '';
    const parts = base.split('.');
    if (parts.length < 2) continue;
    const ext = parts.pop()!.toLowerCase();
    const lang = extToLang[ext] || ext.toUpperCase();
    counts.set(lang, (counts.get(lang) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count);
}
