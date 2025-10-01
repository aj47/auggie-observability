# Changelog

All notable changes to Augment Analytics will be documented in this file.

## [Unreleased] - 2025-10-01

### Added

#### Database & Schema
- **Schema Migration System**: Automatic migration function that safely adds new columns
- **New Column**: `exchanges.started_at` for exchange latency tracking
- **New Column**: `tool_invocations.tool_use_id` for linking tool calls to results
- **Performance Indexes**: 10 strategic indexes on frequently queried columns
  - sessions(created_at)
  - exchanges(session_id, finished_at)
  - tool_invocations(tool_name, session_id, tool_use_id)
  - ide_context(repo_root, session_id)
  - changed_files(file_path, session_id)

#### Analytics Queries
- **Tool Error Rates**: Calculate error percentage per tool with result linking
- **Hourly Activity**: Sessions by hour of day (0-23)
- **Day of Week Activity**: Sessions by day with day names
- **Top Repositories**: Most frequently used repos with session/exchange counts
- **Top Files**: Most changed files across all sessions
- **File Extensions**: Breakdown of changes by file type
- **Session Detail Queries**: Full session metadata, exchanges, tools, and files
- **Exchange Latency**: Duration calculation for each exchange

#### UI Components
- **ErrorRateChart**: Color-coded horizontal bar chart for tool error rates
- **HourlyActivityChart**: Bar chart showing activity by hour
- **DayOfWeekChart**: Bar chart showing activity by day of week
- **DataTable**: Reusable table component with custom column rendering

#### Pages & Features
- **Session Detail Page**: `/dashboard/session/[id]` with:
  - Session metadata and summary statistics
  - Exchange timeline with request/response previews
  - Tool invocations with success/error indicators
  - Changed files per exchange
  - Duration and completion status
- **Enhanced Dashboard**: Added 7 new insight sections:
  - Tool error rates
  - Hourly activity
  - Day of week activity
  - Top repositories
  - Top file extensions
  - Most changed files
  - Recent sessions with clickable links

#### Data Quality
- **Ingestion**: Now captures `startedAt` from chat history
- **Ingestion**: Stores `tool_use_id` for accurate tool-result linking
- **Git Hygiene**: Added `.gitignore` entries for SQLite database files

#### Documentation
- **IMPROVEMENTS.md**: Comprehensive guide to all enhancements
- **Updated README.md**: New features, schema info, and usage guide
- **CHANGELOG.md**: This file

### Changed
- **Dashboard Layout**: Reorganized with new sections and better grouping
- **Recent Sessions**: Now includes clickable links to detail pages
- **File Path Display**: Truncated long paths for better readability

### Performance
- All queries maintain sub-50ms execution time
- Indexes reduce query time for large datasets
- Efficient JOINs using indexed columns

### Migration Notes
- Migrations run automatically on first ingestion after upgrade
- Existing data is preserved and not modified
- Safe to run multiple times (idempotent)
- No manual intervention required

## [0.1.0] - Initial Release

### Added
- Basic session ingestion from `~/.augment/sessions`
- SQLite database with WAL mode
- Idempotent ingestion with file mtime tracking
- Dashboard with:
  - Sessions per day chart
  - Session durations scatter plot
  - Top CLI commands chart (actual terminal commands)
  - Summary statistics
- Next.js 15 with React Server Components
- Tailwind CSS styling
- Recharts for data visualization

