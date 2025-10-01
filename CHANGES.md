# Changes: Focus on Actual CLI Commands for Engineering Managers

## Problem
The AI insights were analyzing internal agent tool calls (like `launch-process`, `str-replace-editor`) instead of the actual terminal commands that developers run (like `git`, `npm`, `docker`). This made the insights less relevant for engineering managers who want to understand what developers are actually doing.

## Solution
Modified the analytics to prioritize **actual CLI terminal commands** over internal agent implementation details.

## Changes Made

### 1. Filter Out Internal Agent Tools (`lib/insights.ts`)
- **Function**: `getToolErrorRatesForSessions()`
- **Change**: Added exclusion list for internal agent tools:
  - `launch-process`, `str-replace-editor`, `view`, `save-file`, `remove-files`
  - `codebase-retrieval`, `grep-search`, `read-process`, `write-process`
  - `kill-process`, `list-processes`, `diagnostics`, browser tools
- **Result**: Tool error rates now only include user-facing tools (if any remain)

### 2. Add Detailed CLI Command Analysis (`lib/insights.ts`)
- **New Function**: `getCLICommandDetails()`
- **Returns**: For each CLI command:
  - `base_command`: The command name (git, npm, docker, etc.)
  - `total_executions`: How many times it was run
  - `failures`: Number of failed executions
  - `failure_rate_pct`: Percentage of failures
  - `sessions_used`: Number of sessions where this command was used
- **Result**: Rich data about actual developer activity

### 3. Reorder Input Data Priority (`lib/insights.ts`)
- **Before**: `toolErrorRates` was first, `topCLI` was later
- **After**: `cliCommandDetails` is first (primary focus), `toolErrorRates` is secondary
- **Result**: LLM focuses on CLI commands as the main signal

### 4. Update LLM Prompt (`lib/insights.ts`)
- **Key Changes**:
  - "Focus on ACTUAL DEVELOPER ACTIVITY via CLI commands (git, npm, docker, etc.)"
  - "Ignore internal agent implementation details"
  - "Prioritize insights from cliCommandDetails (actual terminal commands) over toolErrorRates"
  - Specific instructions to analyze CLI command failure rates, usage patterns, and productivity signals
- **Result**: LLM generates insights focused on what developers are doing, not how the agent works

### 5. Update Persisted Data (`lib/insights.ts`)
- **Before**: Stored `toolErrorRates` prominently
- **After**: Stores `cliCommandDetails` (15 items) as primary, `toolErrorRates` reduced to 5 items
- **Result**: Database reflects the new priority on CLI commands

## Results

### Before
```json
{
  "usage": [
    "Top tools: launch-process (455 calls), str-replace-editor (473).",
    "CLI: git (111), du (43 for storage), npm (36 for builds)."
  ]
}
```

### After
```json
{
  "usage": [
    "Git: 111 executions for commits/pushes across repos.",
    "Npm: 36 runs for package management and builds.",
    "Swift/xcodebuild: 58 total for iOS/macOS development tasks."
  ],
  "task_categories": [
    "Version control: Git (111 executions) for branching/pushing.",
    "Package management: Npm/brew/pnpm (55 total) for installs.",
    "Building/testing: Swift/xcodebuild (58) for app compilation.",
    "File operations: Ls/find/rm/du (96) for navigation/cleanup.",
    "Containerization: Docker (17) for local stacks."
  ]
}
```

## Benefits for Engineering Managers

1. **Understand Developer Activity**: See what commands developers are actually running (git, npm, docker, pytest, etc.)
2. **Identify Workflow Patterns**: Understand if teams are using CI/CD, containerization, testing frameworks
3. **Spot Reliability Issues**: See which CLI commands are failing and how often
4. **Track Tool Adoption**: Monitor adoption of tools like Docker, Kubernetes, testing frameworks
5. **Assess Productivity**: Understand if developers are spending time on builds, tests, deployments
6. **Risk Management**: Identify risky commands like `rm -rf`, `sudo`, `git push --force`

## Technical Details

### Data Flow
1. Session logs contain `tool_invocations` with `cli_command` field
2. `cli_command` stores actual terminal commands (e.g., "git push origin main")
3. `getCLICommandDetails()` extracts first word (e.g., "git") and aggregates stats
4. LLM receives `cliCommandDetails` as primary input
5. LLM generates insights focused on CLI commands
6. Dashboard displays insights emphasizing developer activity

### Example CLI Commands Tracked
- **Version Control**: git, svn
- **Package Management**: npm, yarn, pnpm, pip, cargo, go
- **Build Tools**: npm, webpack, vite, xcodebuild, gradle, maven
- **Testing**: pytest, jest, mocha, cargo test
- **Containerization**: docker, kubectl, podman
- **Deployment**: wrangler, vercel, heroku
- **System**: ls, find, grep, sed, awk, curl

## Files Modified
- `lib/insights.ts`: Core analytics logic
  - `getToolErrorRatesForSessions()`: Filter internal tools
  - `getCLICommandDetails()`: New function for CLI analysis
  - `getManagerInsights()`: Reorder data priority, update prompt

