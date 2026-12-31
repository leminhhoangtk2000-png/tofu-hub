import { createModules, ensureSchema } from "./schema.mjs";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
const url = process.env.DATABASE_URL;
const directory = process.env.HUB_DATA_DIR || resolve(".data");
const namespace = process.env.HUB_DEMO === "1" ? "sandbox" : "pilot";
async function connect() {
  if (url)
    return new Pool({
      connectionString: url,
      max: 5,
      connectionTimeoutMillis: 8000,
    });
  if (namespace !== "sandbox") throw Error("PostgreSQL required");
  mkdirSync(directory, { recursive: true });
  return new PGlite(resolve(/* turbopackIgnore: true */ directory, "pg-local"));
}
async function init() {
  const db = await connect();
  if (db instanceof Pool) {
    try {
      const conn = await db.connect();
      try {
        await conn.query("BEGIN");
        await ensureSchema(conn);
        await conn.query("COMMIT");
      } catch (e) {
        await conn.query("ROLLBACK");
        throw e;
      } finally {
        conn.release();
      }
      db.on("error", (err) =>
        console.error("Idle PostgreSQL connection failed", err.name),
      );
    } catch (err) {
      await db.end();
      throw err;
    }
  } else await db.exec(createModules);
  return db;
}
async function database() {
  const g = globalThis as any;
  return await (g.tofuStore ??= init().catch((err) => {
    delete g.tofuStore;
    throw err;
  }));
}

// Check the database and worker without loading the entire community or
// pretending a fresh seed is a working deployment.
export async function pilotReady() {
  if (namespace !== "pilot" || !url) return false;
  const db = await database();
  const { rows } = await db.query(
    "SELECT name,CASE WHEN name='core' THEN data->>'heartbeat' END AS beat FROM tofu_modules WHERE scope=$1",
    [namespace],
  );
  const age = Date.now() - Number(rows.find((r) => r.name === "core")?.beat);
  return (
    age >= -30000 &&
    age < 180000 &&
    ["core", "events", "arena", "gallery"].every((k) =>
      rows.some((r) => r.name === k),
    )
  );
}
export async function transaction(
  seed: () => any,
  write: boolean,
  fn: (s: any) => Promise<any>,
  beforeCommit?: (tx: any) => Promise<void>,
) {
  const db = await database();
  async function run(tx: any) {
    // One pilot workspace. Serialize mutations to enforce quotas, vote and redemption uniqueness.
    if (write)
      await tx.query(
        "SELECT name FROM tofu_modules WHERE scope=$1 AND name=$2 FOR UPDATE",
        [namespace, "core"],
      );
    const rows = (
      await tx.query("SELECT name,data FROM tofu_modules WHERE scope=$1", [
        namespace,
      ])
    ).rows;
    const s = rows.length
      ? Object.fromEntries(rows.map((r) => [r.name, r.data]))
      : seed();
    if (!write) return fn(s);
    const before = Object.fromEntries(
      rows.map((r) => [r.name, JSON.stringify(r.data)]),
    );
    const out = await fn(s);
    if (write)
      for (const [k, v] of Object.entries(s)) {
        const str = JSON.stringify(v);
        if (str !== before[k])
          await tx.query(
            "INSERT INTO tofu_modules(scope,name,data) VALUES($1,$2,$3::jsonb) ON CONFLICT(scope,name) DO UPDATE SET data=excluded.data,updated_at=now()",
            [namespace, k, str],
          );
      }
    return out;
  }
  if (!url) return db.transaction(run);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    if (write)
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
        "tofu-" + namespace,
      ]);
    const out = await run(client);
    await beforeCommit?.(client);
    await client.query("COMMIT");
    return out;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
