import "dotenv/config";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";

import { getDb } from "./server/db.ts";
import { hashPassword, LOCAL_PASSWORD_MIN_LENGTH } from "./server/passwordAuth.ts";
import { users } from "./drizzle/schema.ts";

/**
 * Creates or repairs the local owner account.
 *
 * Credentials are read from the environment — nothing is hardcoded, so this
 * file is safe to keep in the repository.
 *
 *   OWNER_USERNAME   required  the login username
 *   OWNER_PASSWORD   required  at least 8 characters
 *   OWNER_OPEN_ID    optional  when set, the account is pinned to this openId
 *                              and promoted to super_owner
 *
 * Run with: npx tsx setup_owner.ts
 */

function fail(message: string): never {
  console.error(`\n[setup-owner] ${message}\n`);
  process.exit(1);
}

async function main() {
  const username = (process.env.OWNER_USERNAME ?? "").trim();
  const password = process.env.OWNER_PASSWORD ?? "";
  const configuredOpenId = (process.env.OWNER_OPEN_ID ?? "").trim();

  if (!username) {
    fail("OWNER_USERNAME is not set. Add it to .env (see .env.example).");
  }
  if (!password) {
    fail("OWNER_PASSWORD is not set. Add it to .env (see .env.example).");
  }
  if (password.length < LOCAL_PASSWORD_MIN_LENGTH) {
    fail(`OWNER_PASSWORD must be at least ${LOCAL_PASSWORD_MIN_LENGTH} characters.`);
  }

  const db = await getDb();
  if (!db) {
    fail("Database unavailable. Set DATABASE_URL in .env and apply the schema first (pnpm db:push).");
  }

  const passwordHash = hashPassword(password);
  const existing = (
    await db.select().from(users).where(eq(users.username, username)).limit(1)
  )[0];

  if (configuredOpenId) {
    const clash = (
      await db.select().from(users).where(eq(users.openId, configuredOpenId)).limit(1)
    )[0];
    if (clash && clash.id !== existing?.id) {
      fail(
        `OWNER_OPEN_ID is already used by another account (id=${clash.id}, username=${clash.username ?? "—"}).`,
      );
    }
  }

  const role = configuredOpenId ? ("super_owner" as const) : ("owner" as const);
  const openId = configuredOpenId || existing?.openId || `local_${crypto.randomUUID()}`;

  if (existing) {
    await db
      .update(users)
      .set({
        passwordHash,
        role,
        accessStatus: "active",
        openId,
        lastSignedIn: new Date(),
      })
      .where(eq(users.id, existing.id));
    console.log(`[setup-owner] Updated existing account "${username}".`);
  } else {
    await db.insert(users).values({
      openId,
      name: username,
      username,
      passwordHash,
      loginMethod: "password",
      role,
      accessStatus: "active",
      lastSignedIn: new Date(),
    });
    console.log(`[setup-owner] Created account "${username}".`);
  }

  console.log(`[setup-owner] role:   ${role}`);
  console.log(`[setup-owner] openId: ${openId}`);

  if (!configuredOpenId) {
    console.log(
      "\n[setup-owner] Note: this account is an owner, not the super owner.\n" +
        "              To make it the super owner, set OWNER_OPEN_ID to the openId above\n" +
        "              in .env, then run this script again.",
    );
  } else {
    console.log("\n[setup-owner] Done — sign in with OWNER_USERNAME / OWNER_PASSWORD.");
  }
}

main().catch(error => {
  console.error("[setup-owner] Unexpected failure:", error);
  process.exit(1);
});
