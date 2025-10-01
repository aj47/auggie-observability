# Augment Analytics

A comprehensive analytics dashboard for Augment Code AI assistant usage. This application ingests session files from `~/.augment/sessions`, performs extensive analysis, and provides rich insights into your coding patterns, tool usage, and productivity metrics.

## Features

### 📊 Analytics & Insights

- **Session Tracking**: Monitor total sessions, exchanges, and tool invocations
- **Time Analysis**: View sessions per day and session duration distributions
- **Tool Usage**: Analyze which tools are used most frequently
- **Productivity Metrics**: Calculate average session duration and activity trends

### 🎯 Key Capabilities

- **Idempotent Ingestion**: Smart file tracking prevents re-processing unchanged sessions
- **Real-time Dashboard**: Interactive charts with Recharts library
- **Local-first**: All data stored locally in SQLite database
- **Fast Performance**: Optimized queries with better-sqlite3

## Architecture

### Tech Stack

- **Frontend**: Next.js 15 with React Server Components
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **Charts**: Recharts
- **Language**: TypeScript

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Usage

### 1. Ingest Session Data

Navigate to `http://localhost:3000` and click "Ingest Session Data" to process your Augment session files.

### 2. View Dashboard

Click "View Dashboard" to see your analytics with real-time data visualization.

## Testing

The application has been fully tested end-to-end using Playwright:

### Test Results ✅

- ✅ Initial page load
- ✅ Data ingestion (241 sessions ingested, 8 skipped)
- ✅ Idempotent re-ingestion (all 249 skipped on second run)
- ✅ Dashboard rendering with real data
- ✅ Chart interactivity
- ✅ Navigation flow

## Performance

- **Ingestion Speed**: ~241 sessions in < 1 second
- **Query Performance**: All dashboard queries execute in < 50ms

## License

MIT
