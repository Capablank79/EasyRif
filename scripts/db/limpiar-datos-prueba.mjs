import postgres from "postgres";

// Limpieza de usuarios de prueba (@example.invalid) y organizaciones asociadas, con el rol migrador.
const url = process.env.DATABASE_URL_MIGRATOR;
if (!url) {
  console.error("Requiere DATABASE_URL_MIGRATOR.");
  process.exit(2);
}

let parsed;
try {
  parsed = new URL(url);
} catch {
  console.error("DATABASE_URL_MIGRATOR no es una URL válida.");
  process.exit(2);
}

const hostname = parsed.hostname.toLowerCase();
const isLocalHost =
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  hostname === "::1" ||
  hostname === "[::1]" ||
  hostname.endsWith(".localhost") ||
  hostname.endsWith(".local");
const allowRemote = process.argv.includes("--allow-remote");

if (!isLocalHost && !allowRemote) {
  console.error(
    `Bloqueado: el host "${hostname}" no es local. Usa --allow-remote si realmente deseas limpiar datos de prueba en este destino.`,
  );
  process.exit(2);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  const result = await sql.begin(async (tx) => {
    const before = await tx`SELECT count(*)::int AS n FROM users WHERE email LIKE '%@example.invalid'`;
    const orgs = await tx`SELECT DISTINCT m.organization_id AS id FROM organization_members m JOIN users u ON u.id = m.user_id WHERE u.email LIKE '%@example.invalid'`;
    if (orgs.length > 0) {
      // El historial de asignaciones es append-only: solo la limpieza de pruebas lo desactiva, con el rol migrador.
      await tx`ALTER TABLE booklet_assignments DISABLE TRIGGER booklet_assignments_guard`;
      try {
        for (const o of orgs) {
          await tx`DELETE FROM orders WHERE organization_id = ${o.id}`;
          await tx`DELETE FROM buyer_contacts WHERE organization_id = ${o.id}`;
          await tx`DELETE FROM booklet_assignments WHERE organization_id = ${o.id}`;
          await tx`DELETE FROM sellers WHERE organization_id = ${o.id}`;
          await tx`DELETE FROM raffles WHERE organization_id = ${o.id}`;
          await tx`DELETE FROM organizations WHERE id = ${o.id}`;
        }
      } finally {
        await tx`ALTER TABLE booklet_assignments ENABLE TRIGGER booklet_assignments_guard`.catch(() => {});
      }
    }
    await tx`DELETE FROM users WHERE email LIKE '%@example.invalid'`;
    const after = await tx`SELECT count(*)::int AS n FROM users WHERE email LIKE '%@example.invalid'`;
    return { antes: before[0].n, despues: after[0].n, orgs: orgs.length };
  });
  console.log(JSON.stringify(result));
} finally {
  await sql.end();
}
