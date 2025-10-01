import crypto from "crypto";
import { query, run, initSchema, migrate } from "./db";
import { openrouterChat } from "./openrouter";

export type ManagerInsights = {
  status: "disabled" | "missing_api_key" | "cached" | "fresh" | "no_data" | "error";
  created_at?: string;
  model?: string;
  sessions_count?: number;
  sessions_signature?: string;
  insights?: any; // structured JSON from LLM
  error?: string;
};

function placeholders(n: number) {
  return Array(n).fill("?").join(",");
}

function nowIso() { return new Date().toISOString(); }

function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function getLastNSessionIds(n: number): { id: string; created_at: string }[] {
  // If n is 0, get all sessions
  if (n === 0) {
    return query<{ session_id: string; created_at: string }>(
      `SELECT session_id, COALESCE(created_at, '') as created_at
       FROM sessions
       ORDER BY created_at DESC`
    ).map(r => ({ id: r.session_id, created_at: r.created_at }));
  }

  return query<{ session_id: string; created_at: string }>(
    `SELECT session_id, COALESCE(created_at, '') as created_at
     FROM sessions
     ORDER BY created_at DESC
     LIMIT ?`,
    [n]
  ).map(r => ({ id: r.session_id, created_at: r.created_at }));
}

function getToolErrorRatesForSessions(sessionIds: string[]) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  // Exclude internal agent tools that are not relevant to engineering managers
  const excludedTools = ['launch-process', 'str-replace-editor', 'view', 'save-file', 'remove-files',
                         'codebase-retrieval', 'grep-search', 'read-process', 'write-process',
                         'kill-process', 'list-processes', 'diagnostics', 'browser_click_Playwright',
                         'browser_navigate_Playwright', 'browser_snapshot_Playwright', 'result', 'unknown'];
  const excludeClause = excludedTools.map(() => '?').join(',');
  const sql = `
    SELECT
      u.tool_name,
      COUNT(*) as total,
      SUM(CASE WHEN r.is_error = 1 OR (r.return_code IS NOT NULL AND r.return_code != 0) THEN 1 ELSE 0 END) as errors,
      ROUND(100.0 * SUM(CASE WHEN r.is_error = 1 OR (r.return_code IS NOT NULL AND r.return_code != 0) THEN 1 ELSE 0 END) / COUNT(*), 1) as error_rate_pct
    FROM tool_invocations u
    LEFT JOIN tool_invocations r ON r.tool_use_id = u.tool_use_id AND r.tool_name = 'result'
    WHERE u.tool_name NOT IN (${excludeClause}) AND u.session_id IN (${ph})
    GROUP BY u.tool_name
    ORDER BY errors DESC, total DESC
    LIMIT 20`;
  return query(sql, [...excludedTools, ...sessionIds]);
}

function getTopCLIForSessions(sessionIds: string[], limit = 20) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  const sql = `
    SELECT
      CASE WHEN cli_command IS NULL OR cli_command = '' THEN '(unknown)'
           ELSE SUBSTR(cli_command, 1, INSTR(cli_command || ' ', ' ') - 1)
      END as command,
      COUNT(*) as count
    FROM tool_invocations
    WHERE cli_command IS NOT NULL AND cli_command != '' AND session_id IN (${ph})
    GROUP BY command
    ORDER BY count DESC
    LIMIT ?`;
  return query(sql, [...sessionIds, limit]);
}

function getCLICommandDetails(sessionIds: string[], limit = 30) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  const sql = `
    SELECT
      CASE WHEN cli_command IS NULL OR cli_command = '' THEN '(unknown)'
           ELSE SUBSTR(cli_command, 1, INSTR(cli_command || ' ', ' ') - 1)
      END as base_command,
      COUNT(*) as total_executions,
      SUM(CASE WHEN is_error = 1 OR (return_code IS NOT NULL AND return_code != 0) THEN 1 ELSE 0 END) as failures,
      ROUND(100.0 * SUM(CASE WHEN is_error = 1 OR (return_code IS NOT NULL AND return_code != 0) THEN 1 ELSE 0 END) / COUNT(*), 1) as failure_rate_pct,
      COUNT(DISTINCT session_id) as sessions_used
    FROM tool_invocations
    WHERE cli_command IS NOT NULL AND cli_command != '' AND session_id IN (${ph})
    GROUP BY base_command
    ORDER BY total_executions DESC
    LIMIT ?`;
  return query(sql, [...sessionIds, limit]);
}

function getExchangeLatenciesForSessions(sessionIds: string[], limit = 100) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  const sql = `
    SELECT session_id, sequence_id,
      (JULIANDAY(finished_at) - JULIANDAY(started_at)) * 86400 as latency_seconds
    FROM exchanges
    WHERE started_at IS NOT NULL AND finished_at IS NOT NULL
      AND started_at != '' AND finished_at != ''
      AND session_id IN (${ph})
    ORDER BY latency_seconds DESC
    LIMIT ?`;
  return query(sql, [...sessionIds, limit]);
}

function getTopReposForSessions(sessionIds: string[], limit = 10) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  const sql = `
    SELECT repo_root,
           COUNT(DISTINCT session_id) as sessions,
           COUNT(*) as exchanges
    FROM ide_context
    WHERE repo_root IS NOT NULL AND repo_root != '' AND session_id IN (${ph})
    GROUP BY repo_root
    ORDER BY sessions DESC, exchanges DESC
    LIMIT ?`;
  return query(sql, [...sessionIds, limit]);
}

function getLanguageBreakdownForSessions(sessionIds: string[]) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  const rows = query<{ file_path: string }>(
    `SELECT file_path FROM changed_files WHERE file_path IS NOT NULL AND file_path != '' AND session_id IN (${ph})`,
    sessionIds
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
  return Array.from(counts.entries()).map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count);
}

function getSessionExchangeSamples(sessionId: string) {
  const first = query<{ request_message: string; response_text: string }>(
    `SELECT request_message, response_text FROM exchanges WHERE session_id = ? AND request_message IS NOT NULL AND request_message != '' ORDER BY sequence_id ASC LIMIT 1`,
    [sessionId]
  )[0];
  const last = query<{ request_message: string; response_text: string }>(
    `SELECT request_message, response_text FROM exchanges WHERE session_id = ? AND request_message IS NOT NULL AND request_message != '' ORDER BY sequence_id DESC LIMIT 1`,
    [sessionId]
  )[0];
  const err = query<{ output_preview: string }>(
    `SELECT output_preview FROM tool_invocations WHERE session_id = ? AND tool_name = 'result' AND (is_error = 1 OR (return_code IS NOT NULL AND return_code != 0)) ORDER BY id DESC LIMIT 1`,
    [sessionId]
  )[0];
  const trim = (s?: string) => (s || '').slice(0, 280);
  return {
    first_request: trim(first?.request_message),
    last_request: trim(last?.request_message),
    sample_error: trim(err?.output_preview),
  };
}

function riskyCliSignalsForSessions(sessionIds: string[]) {
  if (sessionIds.length === 0) return [];
  const ph = placeholders(sessionIds.length);
  const rows = query<{ cli_command: string }>(
    `SELECT cli_command FROM tool_invocations WHERE cli_command IS NOT NULL AND cli_command != '' AND session_id IN (${ph})`,
    sessionIds
  );
  const risky = [/\brm\s+-rf\b/i, /\bsudo\b/i, /git\s+push\s+--force/i, /DROP\s+TABLE/i, /kubectl\s+delete\b/i];
  const counts = new Map<string, number>();
  for (const { cli_command } of rows) {
    for (const r of risky) {
      if (r.test(cli_command)) counts.set(r.source, (counts.get(r.source) || 0) + 1);
    }
  }
  return Array.from(counts.entries()).map(([pattern, count]) => ({ pattern, count }));
}

function fetchCached(signature: string) {
  const row = query<{ id: number; created_at: string; model: string; insights_json: string; sessions_count: number; sessions_signature: string }>(
    `SELECT id, created_at, model, insights_json, sessions_count, sessions_signature FROM llm_insights WHERE sessions_signature = ? ORDER BY datetime(created_at) DESC LIMIT 1`,
    [signature]
  )[0];
  if (!row) return null;
  try {
    return { created_at: row.created_at, model: row.model, sessions_count: row.sessions_count, sessions_signature: row.sessions_signature, insights: JSON.parse(row.insights_json) };
  } catch {
    return { created_at: row.created_at, model: row.model, sessions_count: row.sessions_count, sessions_signature: row.sessions_signature, insights: row.insights_json };
  }
}

export async function getManagerInsights(opts: { enableLLM: boolean; lastN?: number } ): Promise<ManagerInsights> {
  const lastN = opts.lastN ?? 30;

  // Ensure schema (safe to call repeatedly)
  initSchema();
  migrate();

  // Gather last N sessions
  const sessions = getLastNSessionIds(lastN);
  const sessionIds = sessions.map(s => s.id);
  if (sessionIds.length === 0) return { status: "no_data" };

  const signature = sha256(sessionIds.join(","));

  if (!opts.enableLLM) {
    return { status: "disabled", sessions_count: sessionIds.length, sessions_signature: signature };
  }

  // Reuse cache if available
  const cached = fetchCached(signature);
  if (cached) {
    return { status: "cached", created_at: cached.created_at, model: cached.model, sessions_count: cached.sessions_count, sessions_signature: cached.sessions_signature, insights: cached.insights };
  }

  // Build compact input summary
  const toolErrorRates = getToolErrorRatesForSessions(sessionIds);
  const cliCommandDetails = getCLICommandDetails(sessionIds, 25);
  const topCLI = getTopCLIForSessions(sessionIds, 15);
  const latencies = getExchangeLatenciesForSessions(sessionIds, 50);
  const topRepos = getTopReposForSessions(sessionIds, 10);
  const lang = getLanguageBreakdownForSessions(sessionIds);
  const riskyCli = riskyCliSignalsForSessions(sessionIds);
  const sessionSummaries = sessions.map(s => ({
    session_id: s.id,
    created_at: s.created_at,
    samples: getSessionExchangeSamples(s.id)
  }));

  const inputSummary = {
    window: { last_sessions: sessionIds.length },
    cliCommandDetails, // Primary focus: actual terminal commands with error rates
    topCLI,
    toolErrorRates, // Secondary: only non-internal tools
    latencies,
    topRepos,
    language: lang,
    riskyCli,
    sessionSummaries,
  };

  // Prepare LLM prompt
  const system = {
    role: "system" as const,
    content:
      "You are an analytics copilot for engineering managers evaluating developer productivity with AI coding agents. Focus on ACTUAL DEVELOPER ACTIVITY via CLI commands (git, npm, docker, etc.) - these show what developers are really doing. Ignore internal agent implementation details. Output strict JSON with keys: summary, adoption, usage, reliability, productivity, risk, recommendations, outliers, prompt_types, task_categories, what_works, what_doesnt_work. Each key should be an array of SHORT bullet items (strings): summary (1-2 bullets, max 20 words each), adoption (2-3 bullets, max 15 words each), usage (2-3 bullets, max 15 words each - FOCUS on cliCommandDetails showing actual terminal commands like git, npm, docker, pytest, etc.), reliability (2-3 bullets, max 15 words each - analyze CLI command failure rates from cliCommandDetails), productivity (2-3 bullets, max 15 words each - what CLI commands indicate productive work), risk (2-3 bullets, max 15 words each), recommendations (3-4 bullets, max 30 words each - MUST include reasoning using 'because' or 'since'), outliers (2-3 bullets, max 15 words each), prompt_types (3-5 bullets categorizing common prompt patterns, max 15 words each), task_categories (3-5 bullets categorizing types of tasks based on CLI commands used, max 15 words each), what_works (2-4 bullets identifying successful CLI patterns, max 15 words each), what_doesnt_work (2-4 bullets identifying problematic CLI patterns, max 15 words each). Be extremely concise. Use metrics and numbers. Prioritize insights from cliCommandDetails (actual terminal commands) over toolErrorRates. For recommendations, always explain WHY using data."
  };
  const user = { role: "user" as const, content: JSON.stringify(inputSummary) };

  // Call OpenRouter
  try {
    const resp = await openrouterChat([system, user]);
    const content = resp.choices?.[0]?.message?.content || "{}";
    let insights: any;
    try { insights = JSON.parse(content); } catch { insights = { summary: ["LLM did not return JSON"], raw: content }; }

    // Persist
    const createdAt = nowIso();
    const model = "x-ai/grok-4-fast:free";
    run(
      `INSERT INTO llm_insights (created_at, model, sessions_signature, sessions_count, params_json, input_summary_json, insights_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [createdAt, model, signature, sessionIds.length, JSON.stringify({ lastN }), JSON.stringify({
        // keep small footprint: store only high-level metrics
        cliCommandDetails: cliCommandDetails.slice(0, 15), // Primary: actual CLI commands
        topCLI: topCLI.slice(0, 10),
        toolErrorRates: toolErrorRates.slice(0, 5), // Reduced: only non-internal tools
        topRepos: topRepos.slice(0, 10),
        language: lang.slice(0, 10)
      }), JSON.stringify(insights)]
    );

    return { status: "fresh", created_at: createdAt, model, sessions_count: sessionIds.length, sessions_signature: signature, insights };
  } catch (e: any) {
    if (/OPENROUTER_API_KEY/.test(String(e?.message))) {
      return { status: "missing_api_key", error: e.message, sessions_count: sessionIds.length, sessions_signature: signature };
    }
    return { status: "error", error: String(e?.message || e), sessions_count: sessionIds.length, sessions_signature: signature };
  }
}

