#!/bin/bash

# Clear all database files to force re-ingestion on next startup
echo "🗑️  Clearing database files..."

rm -f data/analytics.sqlite
rm -f data/analytics.sqlite-shm
rm -f data/analytics.sqlite-wal
rm -f auggie.db

echo "✅ Database files cleared!"
echo "📝 Next time you start the app, it will re-ingest all sessions."

