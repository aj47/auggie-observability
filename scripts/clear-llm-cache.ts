#!/usr/bin/env tsx

import { run } from "../lib/db";

console.log("Clearing LLM insights cache...");
run("DELETE FROM llm_insights");
console.log("✅ Cache cleared! Next analysis will generate fresh insights with the updated prompt.");

