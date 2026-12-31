// Serialize first boot when the web service and worker start together.
export const createModules =
  "CREATE TABLE IF NOT EXISTS tofu_modules(scope text, name text, data jsonb NOT NULL, updated_at timestamptz default now(), PRIMARY KEY(scope,name))";
export async function ensureSchema(db) {
  await db.query(
    "SELECT pg_advisory_xact_lock(hashtext('tofu-create-modules'))",
  );
  await db.query(createModules);
}
