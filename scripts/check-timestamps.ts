#!/usr/bin/env tsx

import { query } from "../lib/db";

console.log("Checking exchange timestamps...");

// Check exchanges with missing or empty timestamps
const emptyTimestamps = query<{ count: number }>(
  `SELECT COUNT(*) as count FROM exchanges 
   WHERE started_at IS NULL OR started_at = '' 
   OR finished_at IS NULL OR finished_at = ''`
);

console.log(`Exchanges with missing/empty timestamps: ${emptyTimestamps[0].count}`);

// Check a sample exchange
const sample = query<{ session_id: string; sequence_id: number; started_at: string; finished_at: string }>(
  `SELECT session_id, sequence_id, started_at, finished_at 
   FROM exchanges 
   WHERE session_id = 'af7ef602-68d6-434e-9890-0e26a5eceab0'
   LIMIT 5`
);

console.log("\nSample exchanges from session af7ef602:");
sample.forEach(ex => {
  console.log(`  Seq ${ex.sequence_id}: started='${ex.started_at}' finished='${ex.finished_at}'`);
});

// Check total exchanges
const total = query<{ count: number }>(
  `SELECT COUNT(*) as count FROM exchanges`
);

console.log(`\nTotal exchanges: ${total[0].count}`);

