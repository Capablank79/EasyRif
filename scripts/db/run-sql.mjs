// Ejecuta un archivo SQL con el rol de migraciones (DATABASE_URL_MIGRATOR). No imprime credenciales.
// Uso: node --env-file-if-exists=.env.local scripts/db/run-sql.mjs [--no-tx] <archivo.sql>
import { existsSync, readFileSync } from "node:fs";
import postgres from "postgres";

const args = process.argv.slice(2);
const noTx = args.includes("--no-tx");
const file = args.find((arg) => !arg.startsWith("--"));
const url = process.env.DATABASE_URL_MIGRATOR;

if (!file || !url) {
  console.error("Uso: run-sql.mjs [--no-tx] <archivo.sql>; requiere DATABASE_URL_MIGRATOR.");
  process.exit(2);
}

if (!existsSync(file)) {
  console.error(`ERROR: Archivo SQL no encontrado: ${file}`);
  process.exit(2);
}

const sqlText = readFileSync(file, "utf8");
const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  if (noTx) {
    await sql.unsafe(sqlText);
  } else {
    await sql.begin(async (tx) => {
      await tx.unsafe(sqlText);
    });
  }
  console.log(`OK: ${file}${noTx ? " (--no-tx)" : ""}`);
} catch (e) {
  console.error(`ERROR: ${e.message}`);
  process.exitCode = 1;
} finally {
  await sql.end();
}
