import Link from "next/link";
import {
  getSessionDetail,
  getSessionExchanges,
  getSessionTools,
  getSessionChangedFiles,
} from "@/lib/queries";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SessionDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = getSessionDetail(id);

  if (!session) {
    notFound();
  }

  const exchanges = getSessionExchanges(id);
  const tools = getSessionTools(id);
  const changedFiles = getSessionChangedFiles(id);

  // Calculate session duration from exchanges
  const validExchanges = exchanges.filter(e => e.started_at && e.finished_at && e.started_at !== '' && e.finished_at !== '');
  let sessionDuration = "N/A";
  if (validExchanges.length > 0) {
    const firstExchange = validExchanges[0];
    const lastExchange = validExchanges[validExchanges.length - 1];
    const durationMs = new Date(lastExchange.finished_at).getTime() - new Date(firstExchange.started_at).getTime();
    const durationMinutes = Math.round(durationMs / 60000);
    sessionDuration = durationMinutes > 0 ? `${durationMinutes}m` : `${Math.round(durationMs / 1000)}s`;
  }

  // Group tools by sequence_id for easier display
  const toolsBySequence = tools.reduce((acc, tool) => {
    if (!acc[tool.sequence_id]) {
      acc[tool.sequence_id] = [];
    }
    acc[tool.sequence_id].push(tool);
    return acc;
  }, {} as Record<number, typeof tools>);

  // Group changed files by sequence_id
  const filesBySequence = changedFiles.reduce((acc, file) => {
    if (!acc[file.sequence_id]) {
      acc[file.sequence_id] = [];
    }
    acc[file.sequence_id].push(file.file_path);
    return acc;
  }, {} as Record<number, string[]>);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-blue-600 hover:text-blue-800 underline mb-4 inline-block"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">Session Detail</h1>
          <p className="mt-2 text-gray-600">
            Session ID: <span className="font-mono">{session.session_id}</span>
          </p>
        </div>

        {/* Session Metadata */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Session Information
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Created</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {session.created_at
                  ? new Date(session.created_at).toLocaleString()
                  : "N/A"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Modified</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {session.modified_at
                  ? new Date(session.modified_at).toLocaleString()
                  : "N/A"}
              </dd>
            </div>
            <div className="md:col-span-2">
              <dt className="text-sm font-medium text-gray-500">File Path</dt>
              <dd className="mt-1 text-sm text-gray-900 font-mono break-all">
                {session.file_path}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Duration</dt>
              <dd className="mt-1 text-sm text-gray-900">{sessionDuration}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Total Exchanges</dt>
              <dd className="mt-1 text-sm text-gray-900">{exchanges.length}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Total Tool Calls</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {tools.filter((t) => t.tool_name !== "result").length}
              </dd>
            </div>
          </dl>
        </div>

        {/* Exchange Timeline */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Exchange Timeline
          </h2>
          {exchanges.length === 0 ? (
            <p className="text-gray-500">No exchanges found</p>
          ) : (
            <div className="space-y-6">
              {exchanges.map((exchange) => {
                const exchangeTools = toolsBySequence[exchange.sequence_id] || [];
                const exchangeFiles = filesBySequence[exchange.sequence_id] || [];
                const toolUses = exchangeTools.filter((t) => t.tool_name !== "result");
                const toolResults = exchangeTools.filter((t) => t.tool_name === "result");

                return (
                  <div
                    key={exchange.id}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          Exchange #{exchange.sequence_id}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {exchange.started_at && exchange.finished_at &&
                           exchange.started_at !== '' && exchange.finished_at !== ''
                            ? `Duration: ${Math.round(
                                (new Date(exchange.finished_at).getTime() -
                                  new Date(exchange.started_at).getTime()) /
                                  1000
                              )}s`
                            : "Duration: N/A"}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded ${
                          exchange.completed
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {exchange.completed ? "Completed" : "Incomplete"}
                      </span>
                    </div>

                    {exchange.request_message && (
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-1">
                          Request:
                        </h4>
                        <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          {exchange.request_message.substring(0, 200)}
                          {exchange.request_message.length > 200 ? "..." : ""}
                        </p>
                      </div>
                    )}

                    {toolUses.length > 0 && (
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">
                          Tools Used ({toolUses.length}):
                        </h4>
                        <div className="space-y-2">
                          {toolUses.map((tool) => {
                            const result = toolResults.find(
                              (r) => r.tool_use_id === tool.tool_use_id
                            );
                            const hasError =
                              result &&
                              (result.is_error === 1 ||
                                (result.return_code !== null &&
                                  result.return_code !== 0));

                            // Display CLI command for launch-process, otherwise show tool name
                            const displayName = tool.tool_name === "launch-process" && tool.cli_command
                              ? tool.cli_command
                              : tool.tool_name;

                            return (
                              <div
                                key={tool.id}
                                className="flex flex-col gap-1 text-sm"
                              >
                                <div className="flex items-start gap-2">
                                  <span
                                    className={`px-2 py-1 rounded font-mono text-xs ${
                                      hasError
                                        ? "bg-red-100 text-red-800"
                                        : "bg-blue-100 text-blue-800"
                                    }`}
                                  >
                                    {tool.tool_name === "launch-process" && tool.cli_command ? "CLI" : tool.tool_name}
                                  </span>
                                  {result && (
                                    <span className="text-xs text-gray-500">
                                      {hasError
                                        ? `Error (code: ${result.return_code || "N/A"})`
                                        : "Success"}
                                    </span>
                                  )}
                                </div>
                                {tool.tool_name === "launch-process" && tool.cli_command && (
                                  <code className="text-xs text-gray-700 bg-gray-50 px-2 py-1 rounded block overflow-x-auto">
                                    {tool.cli_command}
                                  </code>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {exchangeFiles.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">
                          Changed Files ({exchangeFiles.length}):
                        </h4>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {exchangeFiles.slice(0, 5).map((file, idx) => (
                            <li key={idx} className="font-mono truncate">
                              {file}
                            </li>
                          ))}
                          {exchangeFiles.length > 5 && (
                            <li className="text-gray-500">
                              ... and {exchangeFiles.length - 5} more
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Total Files Changed
            </h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {new Set(changedFiles.map((f) => f.file_path)).size}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Tool Errors
            </h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {
                tools.filter(
                  (t) =>
                    t.tool_name === "result" &&
                    (t.is_error === 1 || (t.return_code !== null && t.return_code !== 0))
                ).length
              }
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Completion Rate
            </h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {exchanges.length > 0
                ? Math.round(
                    (exchanges.filter((e) => e.completed).length /
                      exchanges.length) *
                      100
                  )
                : 0}
              %
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

