import { randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
const dir = join(process.env.HUB_DATA_DIR || ".data", "uploads");
export async function put(bytes: Buffer) {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const id = randomUUID();
  await writeFile(join(dir, id), bytes, { mode: 0o600, flag: "wx" });
  return id;
}
export async function get(id: string) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id)) return null;
  try {
    return await readFile(join(dir, id));
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
