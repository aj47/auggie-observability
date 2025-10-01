# Augment Analytics 📊

> A comprehensive analytics dashboard for [Augment Code](https://www.augmentcode.com/) AI assistant usage. Track your coding patterns, tool usage, and productivity metrics with beautiful visualizations and deep insights.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)

## ✨ Features

### 📊 Core Analytics

- **Session Tracking**: Monitor total sessions, exchanges, and tool invocations
- **Time Analysis**: View sessions per day and session duration distributions
- **Tool Usage**: Analyze which tools are used most frequently and their error rates
- **Productivity Metrics**: Calculate average session duration and activity trends
- **Temporal Patterns**: Hour-of-day and day-of-week activity heatmaps
- **Repository Analytics**: Track which repositories you work on most
- **File Analytics**: See most changed files and file extensions
- **Session Deep Dive**: Drill down into individual sessions with exchange timelines
- **Error Tracking**: Monitor tool error rates and return codes

### 🤖 LLM-Powered Insights (Optional)

- **Engineering Manager Dashboard**: AI-generated insights tailored for team observability
- **Automatic Analysis**: Analyzes last 30 sessions for patterns and trends
- **Smart Caching**: Persists insights in database to avoid redundant API calls
- **Toggle Control**: Enable/disable LLM analysis with a simple toggle
- **Free Tier Available**: Uses OpenRouter's free Grok model by default

### 🎯 Key Capabilities

- **Idempotent Ingestion**: Smart file tracking prevents re-processing unchanged sessions
- **Real-time Dashboard**: Interactive charts with Recharts library
- **Local-first**: All data stored locally in SQLite database
- **Fast Performance**: Optimized queries with better-sqlite3 and strategic indexes
- **Schema Evolution**: Automatic migrations for new columns and features
- **Session Detail View**: Click through to see full exchange timeline with tools and files
- **Privacy-focused**: Your data never leaves your machine (unless you enable LLM insights)

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- Augment Code installed with session data in `~/.augment/sessions`

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/auggie-analytics.git
cd auggie-analytics

# Install dependencies
npm install

# (Optional) Set up environment variables for LLM insights
cp .env.example .env.local
# Edit .env.local and add your OPENROUTER_API_KEY

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### First Run

1. **Ingest Session Data**: Click "Ingest Session Data" on the home page
2. **View Dashboard**: Click "View Dashboard" to see your analytics
3. **Enable LLM Insights** (Optional): Toggle "Enable LLM Analysis" for AI-powered insights

## 📖 Usage

### Dashboard Overview

The dashboard provides multiple views:

- **Overview Stats**: Total sessions, exchanges, tool invocations, and average duration
- **Sessions Per Day**: Bar chart showing activity over the last 30 days
- **Session Durations**: Scatter plot of session lengths
- **Top CLI Commands**: Most frequently run terminal commands (git, npm, docker, etc.)
- **Tool Error Rates**: Error rates for tools with 5+ invocations (color-coded by severity)
- **Activity by Hour**: When you're most active during the day
- **Activity by Day of Week**: Which days you use Augment most
- **Top Repositories**: Which repos you work on most frequently
- **Top File Extensions**: Most commonly changed file types
- **Most Changed Files**: Files you modify most often
- **Recent Sessions**: Latest sessions with clickable links to detail view
- **LLM Insights** (Optional): AI-generated insights for engineering managers

### Session Detail View

Click on any session ID in the "Recent Sessions" table to see:

- Session metadata (created, modified, file path)
- Exchange timeline with request/response snippets
- Tools used in each exchange with success/error status
- Changed files per exchange
- Summary statistics (total files changed, tool errors, completion rate)

### LLM Insights

When enabled, the dashboard generates insights including:

- **Summary**: High-level overview of recent activity
- **Adoption**: Usage patterns and engagement metrics
- **Usage**: Tool and command usage breakdown
- **Reliability**: Error rates and stability metrics
- **Productivity**: Efficiency and performance indicators
- **Risk**: Potential issues and risky operations detected
- **Recommendations**: Actionable suggestions for improvement
- **Outliers**: Unusual patterns or anomalies

## 🏗️ Architecture

### Tech Stack

- **Frontend**: Next.js 15 with React Server Components
- **Styling**: Tailwind CSS v4
- **Database**: SQLite (better-sqlite3) with WAL mode
- **Charts**: Recharts
- **Language**: TypeScript
- **LLM Integration**: OpenRouter API (optional)

### Database Schema

The application uses SQLite with the following tables:

- **sessions**: Session metadata and file tracking for idempotent ingestion
- **exchanges**: Individual AI assistant interactions with latency tracking
- **tool_invocations**: Tool calls and results with error tracking
- **ide_context**: Repository and workspace information
- **changed_files**: Files modified during sessions
- **llm_insights**: Cached LLM-generated insights with session signatures

### Schema Evolution

The app includes automatic migrations that:
- Add new columns (`started_at`, `tool_use_id`) to existing tables
- Create performance indexes on frequently queried columns
- Run automatically on first ingestion after upgrade
- Safe to run multiple times (idempotent)

## ⚡ Performance

- **Ingestion Speed**: ~241 sessions in < 1 second
- **Query Performance**: All dashboard queries execute in < 50ms
- **Optimized Indexes**: 10 strategic indexes on sessions, exchanges, tools, repos, and files
- **WAL Mode**: SQLite Write-Ahead Logging for concurrent read performance
- **Smart Caching**: LLM insights cached by session signature to avoid redundant API calls

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Optional: Custom path to Augment sessions directory
# Default: ~/.augment/sessions
AUGMENT_SESSIONS_DIR=/path/to/custom/sessions

# Optional: OpenRouter API key for LLM-powered insights
# Get your free API key at: https://openrouter.ai/
OPENROUTER_API_KEY=your_api_key_here
```

### LLM Insights Setup

1. Sign up for a free account at [OpenRouter](https://openrouter.ai/)
2. Get your API key from the dashboard
3. Add it to `.env.local` as `OPENROUTER_API_KEY`
4. Toggle "Enable LLM Analysis" in the dashboard
5. Insights are generated automatically and cached in the database

**Note**: The app uses the free `x-ai/grok-4-fast:free` model by default. You can modify the model in `lib/openrouter.ts`.

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)**: Visual tour of all features with screenshots
- **[IMPROVEMENTS.md](IMPROVEMENTS.md)**: Detailed technical improvements and architecture
- **[CHANGELOG.md](CHANGELOG.md)**: Version history and release notes

## 🧪 Testing

The application has been fully tested end-to-end:

### Test Results ✅

- ✅ Initial page load
- ✅ Data ingestion (241 sessions ingested, 8 skipped)
- ✅ Idempotent re-ingestion (all 249 skipped on second run)
- ✅ Dashboard rendering with real data
- ✅ Chart interactivity
- ✅ Navigation flow
- ✅ LLM insights generation and caching

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for the [Augment Code](https://www.augmentcode.com/) AI assistant
- Powered by [Next.js](https://nextjs.org/), [Recharts](https://recharts.org/), and [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- LLM insights via [OpenRouter](https://openrouter.ai/)

## 📧 Support

If you encounter any issues or have questions:

1. Check the [QUICK_START.md](QUICK_START.md) guide
2. Review existing [GitHub Issues](https://github.com/yourusername/auggie-analytics/issues)
3. Open a new issue with detailed information

---

**Made with ❤️ for the Augment Code community**
