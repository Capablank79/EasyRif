import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";
import postgres from "postgres";
import { describe } from "vitest";

export interface PgTestEnv {
  appUrl: string | undefined;
  migratorUrl: string | undefined;
  betterAuthSecret: string | undefined;
  requirePg: boolean;
}

const ENV_PATH = path.resolve(import.meta.dirname, "..", "..", ".env.local");

function readLocalEnv(): Record<string, string | undefined> {
  try {
    return parseEnv(readFileSync(ENV_PATH, "utf8").replace(/^\uFEFF/, ""));
  } catch {
    return {};
  }
}

export function loadPgTestEnv(): PgTestEnv {
  const local = readLocalEnv();
  return {
    appUrl: process.env.DATABASE_URL ?? local.DATABASE_URL,
    migratorUrl: process.env.DATABASE_URL_MIGRATOR ?? local.DATABASE_URL_MIGRATOR,
    betterAuthSecret: process.env.BETTER_AUTH_SECRET ?? local.BETTER_AUTH_SECRET,
    requirePg: process.env.REQUIRE_PG_TESTS === "1",
  };
}

export const pgEnv = loadPgTestEnv();

export function isPgTestsEnabled(options?: { requireSecret?: boolean }): boolean {
  const hasUrls = Boolean(pgEnv.appUrl && pgEnv.migratorUrl);
  const hasSecret = !options?.requireSecret || Boolean(pgEnv.betterAuthSecret);
  if (pgEnv.requirePg && (!hasUrls || !hasSecret)) {
    const missing: string[] = [];
    if (!pgEnv.appUrl) missing.push("DATABASE_URL");
    if (!pgEnv.migratorUrl) missing.push("DATABASE_URL_MIGRATOR");
    if (options?.requireSecret && !pgEnv.betterAuthSecret) missing.push("BETTER_AUTH_SECRET");
    throw new Error(`REQUIRE_PG_TESTS=1 pero faltan variables de conexión: ${missing.join(", ")}`);
  }
  return hasUrls && hasSecret;
}

export function describePg(name: string, fn: () => void, options?: { requireSecret?: boolean }): void {
  describe.skipIf(!isPgTestsEnabled(options))(name, fn);
}

export function ensurePgProcessEnv(secret?: string): void {
  if (!pgEnv.appUrl) {
    throw new Error("DATABASE_URL no está configurada para tests PG.");
  }
  process.env.DATABASE_URL = pgEnv.appUrl;
  if (secret !== undefined) {
    process.env.BETTER_AUTH_SECRET = secret;
  } else if (pgEnv.betterAuthSecret) {
    process.env.BETTER_AUTH_SECRET = pgEnv.betterAuthSecret;
  }
}

export function createMigratorSql(max = 2): postgres.Sql {
  if (!pgEnv.migratorUrl) {
    throw new Error("DATABASE_URL_MIGRATOR no está configurada para tests PG.");
  }
  return postgres(pgEnv.migratorUrl, { max, onnotice: () => {} });
}

export function createAppSql(max = 12): postgres.Sql {
  if (!pgEnv.appUrl) {
    throw new Error("DATABASE_URL no está configurada para tests PG.");
  }
  return postgres(pgEnv.appUrl, { max, onnotice: () => {} });
}
