// Applies a Prisma migration over WebSockets (port 443) and records it in
// _prisma_migrations, mirroring what `prisma migrate deploy` does over TCP.
// Needed because this network blocks the Postgres port 5432.
// Usage: pnpm exec node scripts/apply-migration.mjs <migration-folder-name>
import "dotenv/config";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Pool } from "@neondatabase/serverless";

const migrationName = process.argv[2];
if (!migrationName) {
  console.error("Usage: node scripts/apply-migration.mjs <migration-folder-name>");
  process.exit(1);
}

const sql = await readFile(
  new URL(`../prisma/migrations/${migrationName}/migration.sql`, import.meta.url),
  "utf8"
);
const checksum = createHash("sha256").update(sql).digest("hex");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
      id                  VARCHAR(36) PRIMARY KEY NOT NULL,
      checksum            VARCHAR(64) NOT NULL,
      finished_at         TIMESTAMPTZ,
      migration_name      VARCHAR(255) NOT NULL,
      logs                TEXT,
      rolled_back_at      TIMESTAMPTZ,
      started_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
      applied_steps_count INTEGER NOT NULL DEFAULT 0
    )
  `);

  const already = await client.query(
    'SELECT 1 FROM "_prisma_migrations" WHERE migration_name = $1 AND finished_at IS NOT NULL',
    [migrationName]
  );
  if (already.rowCount > 0) {
    console.log(`Migration ${migrationName} is already applied. Nothing to do.`);
    process.exit(0);
  }

  await client.query("BEGIN");
  await client.query(sql);
  await client.query(
    `INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, started_at, applied_steps_count)
     VALUES ($1, $2, now(), $3, now(), 1)`,
    [randomUUID(), checksum, migrationName]
  );
  await client.query("COMMIT");
  console.log(`Applied and recorded migration: ${migrationName}`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
