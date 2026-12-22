import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const scriptPath = path.resolve(process.cwd(), "scripts/db/run-sql.mjs");

function runCli(args: string[], envOverrides: Record<string, string | undefined> = {}) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...envOverrides,
    },
    encoding: "utf8",
  });
}

describe("scripts/db/run-sql.mjs", () => {
  it("exits with code 2 when file argument is missing", () => {
    const res = runCli([], { DATABASE_URL_MIGRATOR: "postgres://u:p@localhost:5432/db" });
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("Uso: run-sql.mjs");
  });

  it("exits with code 2 when DATABASE_URL_MIGRATOR is missing", () => {
    const res = runCli(["scripts/db/02-permisos-app.sql"], { DATABASE_URL_MIGRATOR: "" });
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("DATABASE_URL_MIGRATOR");
  });

  it("exits with code 2 when SQL file does not exist on disk", () => {
    const res = runCli(["scripts/db/__does_not_exist__.sql"], {
      DATABASE_URL_MIGRATOR: "postgres://u:p@localhost:5432/db",
    });
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("Archivo SQL no encontrado");
  });

  it("accepts --no-tx flag before file and still validates file existence", () => {
    const res = runCli(["--no-tx", "scripts/db/__does_not_exist__.sql"], {
      DATABASE_URL_MIGRATOR: "postgres://u:p@localhost:5432/db",
    });
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("Archivo SQL no encontrado");
  });
});
