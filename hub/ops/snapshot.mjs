import pg from "pg";
import {
  mkdir,
  readFile,
  writeFile,
  stat,
  rename,
  rm,
  mkdtemp,
} from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { ensureSchema } from "../features/schema.mjs";

const [mode, path] = process.argv.slice(2);
const { DATABASE_URL, HUB_DATA_DIR, HUB_DEMO } = process.env;
if (
  !["backup", "restore"].includes(mode) ||
  !path ||
  !DATABASE_URL ||
  !HUB_DATA_DIR ||
  HUB_DEMO === "1"
)
  throw Error(
    "Set pilot DATABASE_URL, HUB_DATA_DIR and supply backup or restore plus a directory",
  );
const root = resolve(path),
  dir = resolve(HUB_DATA_DIR),
  uploads = join(dir, "uploads");
if (root === dir || root.startsWith(dir + "/") || dir.startsWith(root + "/"))
  throw Error("Keep backups separate from runtime storage");
const db = new pg.Client({
  connectionString: DATABASE_URL,
  connectionTimeoutMillis: 8000,
});
const digest = (b) => createHash("sha256").update(b).digest("hex");
function media(modules) {
  if (Object.keys(modules).sort().join() !== "arena,core,events,gallery")
    throw Error("Incomplete pilot snapshot");
  const ids = [
    ...modules.gallery.entries.map((x) => x.image),
    ...modules.gallery.campaigns.map((x) => x.cover),
  ].filter((id) => id && !id.startsWith("/"));
  if (ids.some((id) => !/^[a-f0-9-]{36}$/.test(id)))
    throw Error("Unexpected media reference");
  return [...new Set(ids)];
}
async function absent(p) {
  try {
    await stat(p);
    throw Error(
      "Destination already exists. Restore only into a new location.",
    );
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
}
await db.connect();
let temp;
try {
  if (mode === "backup") {
    const { rows } = await db.query(
      "SELECT name,data FROM tofu_modules WHERE scope='pilot'",
    );
    const modules = Object.fromEntries(rows.map((x) => [x.name, x.data])),
      files = {};
    const ids = media(modules);
    await mkdir(root, { mode: 0o700 });
    for (const id of ids) {
      const bytes = await readFile(join(uploads, id));
      files[id] = digest(bytes);
      await writeFile(join(root, id), bytes, { mode: 0o600, flag: "wx" });
    }
    await writeFile(
      join(root, "snapshot.json"),
      JSON.stringify({
        version: 1,
        created: new Date().toISOString(),
        modules,
        files,
      }),
      { mode: 0o600, flag: "wx" },
    );
    console.log(
      "Backed up",
      rows.length,
      "modules and",
      ids.length,
      "media files",
    );
  } else {
    const snapshot = JSON.parse(
      await readFile(join(root, "snapshot.json"), "utf8"),
    );
    if (snapshot.version !== 1) throw Error("Unknown version");
    const ids = media(snapshot.modules);
    await db.query("BEGIN");
    await ensureSchema(db);
    await db.query("SELECT pg_advisory_xact_lock(hashtext('tofu-pilot'))");
    if (
      (await db.query("SELECT 1 FROM tofu_modules WHERE scope='pilot' LIMIT 1"))
        .rowCount
    )
      throw Error("Refusing to overwrite a populated pilot database");
    await absent(uploads);
    await mkdir(dir, { recursive: true, mode: 0o700 });
    temp = await mkdtemp(join(dir, ".restore-"));
    for (const id of ids) {
      const bytes = await readFile(join(root, id));
      if (digest(bytes) !== snapshot.files[id])
        throw Error("Invalid media checksum");
      await writeFile(join(temp, id), bytes, { mode: 0o600, flag: "wx" });
    }
    for (const [key, data] of Object.entries(snapshot.modules))
      await db.query(
        "INSERT INTO tofu_modules(scope,name,data) VALUES ('pilot',$1,$2::jsonb)",
        [key, JSON.stringify(data)],
      );
    await rename(temp, uploads);
    temp = null;
    await db.query("COMMIT");
    console.log("Restored 4 modules and", ids.length, "media files");
  }
} catch (e) {
  if (mode === "restore") await db.query("ROLLBACK");
  throw e;
} finally {
  await db.end();
  if (temp) await rm(temp, { recursive: true, force: true });
}
