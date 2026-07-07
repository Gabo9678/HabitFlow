// Connectivity check: verifies the Neon database is reachable over
// WebSockets (port 443) using the same driver the app uses.
// Run with: pnpm exec node scripts/db-check.mjs
import "dotenv/config";
import { Pool } from "@neondatabase/serverless";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const result = await pool.query("SELECT version()");
console.log("Connected:", result.rows[0].version);
await pool.end();
