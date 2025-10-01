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
    WHERE tool_name != 'unknown' AND tool_name != 'result'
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

