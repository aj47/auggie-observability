const Database = require('better-sqlite3');
const db = new Database('./data/analytics.sqlite', { readonly: true });

console.log('\n=== Checking CLI Commands ===');
const cliCheck = db.prepare(`
  SELECT COUNT(*) as total,
         SUM(CASE WHEN cli_command IS NOT NULL AND cli_command != '' THEN 1 ELSE 0 END) as with_cli
  FROM tool_invocations 
  WHERE tool_name = 'launch-process'
`).get();

console.log(`Total launch-process invocations: ${cliCheck.total}`);
console.log(`With CLI command: ${cliCheck.with_cli}`);
console.log(`Without CLI command: ${cliCheck.total - cliCheck.with_cli}`);

console.log('\n=== Sample launch-process tool (session af7ef602) ===');
const sample = db.prepare(`
  SELECT id, tool_name, cli_command, substr(input_json, 1, 100) as input_preview
  FROM tool_invocations 
  WHERE session_id = 'af7ef602-68d6-434e-9890-0e26a5eceab0' 
    AND tool_name = 'launch-process'
  LIMIT 3
`).all();

sample.forEach(row => {
  console.log(`\nID: ${row.id}`);
  console.log(`Tool: ${row.tool_name}`);
  console.log(`CLI Command: ${row.cli_command || '(null)'}`);
  console.log(`Input JSON preview: ${row.input_preview}...`);
});

console.log('\n=== Checking Exchange Timestamps ===');
const timestampCheck = db.prepare(`
  SELECT COUNT(*) as total,
         SUM(CASE WHEN started_at IS NULL OR started_at = '' THEN 1 ELSE 0 END) as missing_start,
         SUM(CASE WHEN finished_at IS NULL OR finished_at = '' THEN 1 ELSE 0 END) as missing_finish
  FROM exchanges
`).get();

console.log(`Total exchanges: ${timestampCheck.total}`);
console.log(`Missing started_at: ${timestampCheck.missing_start}`);
console.log(`Missing finished_at: ${timestampCheck.missing_finish}`);

console.log('\n=== Sample exchanges (session af7ef602) ===');
const exchangeSample = db.prepare(`
  SELECT sequence_id, started_at, finished_at
  FROM exchanges 
  WHERE session_id = 'af7ef602-68d6-434e-9890-0e26a5eceab0'
  LIMIT 3
`).all();

exchangeSample.forEach(ex => {
  console.log(`\nSeq ${ex.sequence_id}:`);
  console.log(`  started_at: '${ex.started_at}'`);
  console.log(`  finished_at: '${ex.finished_at}'`);
});

db.close();
console.log('\n✅ Done\n');

