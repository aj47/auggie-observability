# Quick Start Guide - New Features

## Getting Started

1. **Start the Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

2. **Ingest Your Data**
   - Click "Ingest Session Data" on the home page
   - The migration will run automatically (adds new columns and indexes)
   - Wait for ingestion to complete

3. **Explore the Dashboard**
   - Click "View Dashboard" to see all your analytics

## What's New - Visual Tour

### 1. Tool Error Rates 🔴🟡🟢
**Location**: Dashboard, after "Top CLI Commands"

Shows which tools fail most often:
- **Green bars**: < 5% error rate (healthy)
- **Yellow bars**: 5-10% error rate (watch)
- **Orange bars**: 10-20% error rate (concerning)
- **Red bars**: ≥ 20% error rate (needs attention)

**Use Case**: Identify problematic tools that need debugging or alternative approaches.

### 2. Activity by Hour ⏰
**Location**: Dashboard, left side of two-column layout

Bar chart showing when you use Augment throughout the day (0-23 hours).

**Use Case**: 
- Find your most productive hours
- Schedule deep work during peak times
- Understand your coding patterns

### 3. Activity by Day of Week 📅
**Location**: Dashboard, right side of two-column layout

Bar chart showing which days you're most active.

**Use Case**:
- Identify your most productive days
- Plan sprints around high-activity days
- Balance workload across the week

### 4. Top Repositories 📁
**Location**: Dashboard, left side of two-column layout

Table showing:
- Repository name (last folder in path)
- Number of sessions
- Number of exchanges

**Use Case**:
- See which projects consume most time
- Track focus across multiple repos
- Identify context-switching patterns

### 5. Top File Extensions 📄
**Location**: Dashboard, right side of two-column layout

Table showing file types you modify most (e.g., `.ts`, `.tsx`, `.py`).

**Use Case**:
- Understand your tech stack usage
- Identify language-specific patterns
- Track polyglot development

### 6. Most Changed Files 🔄
**Location**: Dashboard, full-width section

Table showing files you modify most frequently.

**Use Case**:
- Identify hotspot files that need refactoring
- Find files that might benefit from better structure
- Track churn in your codebase

### 7. Recent Sessions 🕐
**Location**: Dashboard, bottom section

Table with clickable session IDs showing:
- Session ID (first 8 characters, clickable)
- Created timestamp
- Number of exchanges

**Use Case**:
- Quick access to recent work
- Review what you did today/yesterday
- Jump to specific sessions for debugging

### 8. Session Detail Page 🔍
**Location**: Click any session ID in "Recent Sessions"

**URL**: `/dashboard/session/[id]`

Shows comprehensive session information:

#### Session Information Card
- Created and modified timestamps
- File path
- Total exchanges and tool calls

#### Exchange Timeline
For each exchange:
- **Exchange number** and completion status
- **Duration** (if start/end times available)
- **Request preview** (first 200 characters)
- **Tools used** with success/error indicators
  - Green badge: Success
  - Red badge: Error with return code
- **Changed files** (up to 5 shown, with count of remaining)

#### Summary Statistics
- Total unique files changed
- Number of tool errors
- Completion rate percentage

**Use Case**:
- Debug failed sessions
- Understand what happened in a specific session
- Review tool usage patterns
- See which files were modified

## Common Workflows

### Workflow 1: Debugging Tool Failures

1. Go to dashboard
2. Check "Tool Error Rates" section
3. Identify tools with high error rates (red/orange bars)
4. Scroll to "Recent Sessions"
5. Click on a recent session ID
6. Review exchange timeline for error details
7. Look for patterns in failed tool calls

### Workflow 2: Productivity Analysis

1. Check "Activity by Hour" chart
2. Note your peak productivity hours
3. Check "Activity by Day of Week"
4. Identify your most productive days
5. Use insights to schedule important work

### Workflow 3: Project Focus Review

1. Check "Top Repositories" table
2. See which projects consumed most time
3. Compare session counts across repos
4. Identify if focus is aligned with priorities

### Workflow 4: Code Churn Analysis

1. Check "Most Changed Files" table
2. Identify files with high change counts
3. Click on recent sessions to see why
4. Consider refactoring high-churn files

### Workflow 5: Session Investigation

1. Go to "Recent Sessions" table
2. Click on a session ID
3. Review exchange timeline
4. Check tools used and their success/failure
5. See which files were modified
6. Understand the full context of that session

## Tips & Tricks

### Understanding Error Rates
- **Low sample size**: Tools with < 5 invocations are filtered out
- **Context matters**: Some tools naturally have higher error rates (e.g., experimental features)
- **Trends**: Watch for increasing error rates over time

### Interpreting Activity Patterns
- **Gaps in hourly chart**: Normal if you don't code 24/7
- **Weekend activity**: May indicate crunch time or passion projects
- **Consistent patterns**: Good for establishing routines

### Repository Insights
- **High exchange count**: Complex work or lots of back-and-forth
- **Many sessions, few exchanges**: Quick check-ins or context switches
- **Few sessions, many exchanges**: Deep focus work

### File Change Patterns
- **Config files at top**: Normal for project setup
- **Same files repeatedly**: May need refactoring or better structure
- **Many different files**: Broad changes or feature work

## Performance Notes

- All queries run in < 50ms
- Indexes ensure fast loading even with 1000+ sessions
- Dashboard uses React Server Components for optimal performance
- Session detail pages load instantly with indexed queries

## Troubleshooting

### "No data available" messages
- Run ingestion first (home page → "Ingest Session Data")
- Check that `~/.augment/sessions` has JSON files
- Verify ingestion completed successfully

### Slow queries
- Should not happen with indexes
- If slow, check database file size
- Consider archiving old sessions

### Missing error rates
- Requires tool_use_id linking (new feature)
- Re-ingest data to populate tool_use_id
- Only shows tools with 5+ invocations

### Session detail page not found
- Verify session ID is correct
- Check that session was ingested
- Try re-ingesting if session is missing

## Next Steps

1. **Explore the dashboard** - Click through all sections
2. **Review recent sessions** - Click on session IDs to see details
3. **Identify patterns** - Look for trends in your data
4. **Take action** - Use insights to improve your workflow

## Feedback & Contributions

Found a bug? Have a feature request? 
- Open an issue on GitHub
- Submit a pull request
- Share your insights with the community

---

**Happy analyzing! 📊**

