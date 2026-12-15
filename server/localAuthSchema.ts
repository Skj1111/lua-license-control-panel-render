import { sql } from "drizzle-orm";
import { getDb } from "./db";

const REQUIRED_COLUMNS: Record<string, string> = {
  username: "varchar(32) NULL",
  passwordHash: "varchar(256) NULL",
  usernameChangedAt: "timestamp NULL",
  accessStatus: "enum('pending','active','revoked') NOT NULL DEFAULT 'pending'",
  accessExpiresAt: "timestamp NULL",
};

/**
 * Repairs only missing local-auth columns in an existing panel database.
 * This is intentionally additive and idempotent: it never drops, renames, or
 * rewrites existing tables or license data.
 */
export async function ensureLocalAuthSchema() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Local-auth schema check skipped: database unavailable");
    return;
  }

  const [tableRowsRaw] = await db.execute(sql`
    select TABLE_NAME as tableName
    from information_schema.tables
    where table_schema = database() and table_name = 'users'
    limit 1
  `);
  const tableRows = tableRowsRaw as unknown as Array<{ tableName?: string }>;
  if (!tableRows.length) {
    throw new Error("The production database is missing the users table; apply the panel schema before starting the server");
  }

  const [columnRowsRaw] = await db.execute(sql`
    select COLUMN_NAME as columnName
    from information_schema.columns
    where table_schema = database() and table_name = 'users'
  `);
  const columnRows = columnRowsRaw as unknown as Array<{ columnName?: string }>;
  const existingColumns = new Set(columnRows.map(row => row.columnName));

  for (const [columnName, definition] of Object.entries(REQUIRED_COLUMNS)) {
    if (existingColumns.has(columnName)) continue;
    await db.execute(sql.raw(`alter table \`users\` add column \`${columnName}\` ${definition}`));
    console.log(`[Database] Added missing local-auth column: ${columnName}`);
  }
}
