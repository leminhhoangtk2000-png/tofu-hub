import EmbeddedPostgres from "embedded-postgres";
import { Client } from "pg";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import assert from "node:assert/strict";
const root = await mkdtemp(join(tmpdir(), "tofu-qa-")),
  password = randomUUID();
const cluster = new EmbeddedPostgres({
  databaseDir: root + "/pg",
  port: 55671,
  user: "postgres",
  password,
  persistent: true,
  authMethod: "scram-sha-256",
  autoRehydrateSymlinks: true,
  postgresFlags: ["-h", "127.0.0.1", "-k", root, "-c", "shared_buffers=16MB"],
  onLog: () => {},
});
const host = "http://127.0.0.1:3219",
  ids = Array.from({ length: 13 }, () => randomUUID());
const provider = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.url === "/auth/v1/user") {
    const i = Number(req.headers.authorization?.split(" ")[1]);
    if (!ids[i]) {
      res.writeHead(401);
      res.end("{}");
      return;
    }
    res.end(
      JSON.stringify({
        id: ids[i],
        email: "person" + i + "@example.test",
        email_confirmed_at: new Date().toISOString(),
        identities: [],
      }),
    );
  } else if (req.url === "/ai") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const plan = JSON.parse(JSON.parse(body).messages[1].content).current;
    plan.attack = 77;
    res.end(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify(plan) } }],
      }),
    );
  } else {
    res.writeHead(404);
    res.end("{}");
  }
});
const base = "postgresql://postgres:" + password + "@127.0.0.1:55671/";
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  NODE_ENV: "production",
  DATABASE_URL: base + "pilotqa",
  HUB_DATA_DIR: root + "/media",
  HUB_DEMO: "0",
  NEXT_TELEMETRY_DISABLED: "1",
  HUB_OWNER_ID: ids[0],
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:3221",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-test",
  HUB_AI_ENDPOINT: "http://127.0.0.1:3221/ai",
  HUB_AI_KEY: "fixture",
  HUB_AI_MODEL: "fixture",
  HUB_AI_ENABLE: "1",
  HUB_AI_MAX_REQUEST_USD: "0.01",
  HUB_AI_MONTHLY_USD: "0.01",
  HUB_DISCORD_SEND: "0",
  HUB_CRM_ENABLE: "0",
};
let server, worker;
const launch = (...args) =>
  spawn(process.execPath, args, { env, stdio: "inherit" });
const stop = async (c) => {
  if (c && c.exitCode === null && !c.signalCode) {
    const end = once(c, "exit");
    c.kill("SIGTERM");
    await end;
  }
};
const web = () =>
  launch(
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "3219",
  );
const startWorker = () => launch("--import", "tsx", "worker.ts");
async function until(fn, n = 80) {
  for (let i = 0; i < n; i++) {
    if (await fn()) return;
    await pause(500);
  }
  throw Error("Timed out waiting for pilot");
}
async function ready() {
  await until(async () => {
    if (server.exitCode !== null) throw Error("Web exited");
    try {
      return (await fetch(host + "/")).ok;
    } catch {
      return false;
    }
  });
}
async function api(i, area, op, body = {}, status = 200) {
  const r = await fetch(host + "/api/hub", {
    method: op ? "POST" : "GET",
    headers: {
      "content-type": "application/json",
      ...(i == null ? {} : { authorization: "Bearer " + i }),
    },
    body: op ? JSON.stringify({ area, op, ...body }) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  const data = await r.json();
  if (status)
    assert.equal(r.status, status, op + " " + r.status + " " + data.error);
  return status ? (op ? data.result : data) : r.status;
}
const snapshot = (mode, ok = true) => {
  const proc = spawnSync(
    process.execPath,
    ["ops/snapshot.mjs", mode, root + "/backup"],
    { env, encoding: "utf8" },
  );
  if (ok) {
    assert.equal(proc.status, 0, proc.stderr);
    console.log(proc.stdout.trim());
  } else {
    assert.notEqual(proc.status, 0);
    assert.match(proc.stderr, /Refusing to overwrite/);
  }
};
try {
  provider.listen(3221, "127.0.0.1");
  await once(provider, "listening");
  await cluster.initialise();
  await cluster.start();
  const db = new Client({ connectionString: base + "postgres" });
  await db.connect();
  try {
    console.log(
      "Database",
      (await db.query("SHOW server_version")).rows[0].server_version,
    );
    for (const name of ["pilotqa", "restoredqa"])
      await db.query("CREATE DATABASE " + name);
  } finally {
    await db.end();
  }
  await mkdir(env.HUB_DATA_DIR,{recursive:true});
  server = web();
  await ready();
  const health=async()=>await fetch(host+"/api/ready");
  assert.equal((await health()).status,503);
  worker = startWorker();
  await until(async()=>(await health()).ok);
  assert.deepEqual(await (await health()).json(),{ready:true});
  console.log("PASS readiness waits for real Postgres workspace, media directory and worker");
  const first = await api(null);
  assert.equal(first.demo, false);
  assert.equal(first.gallery.entries.length, 0);
  assert.equal(first.events.items.length, 0);
  await api(null, "core", "profile", { name: "guest" }, 401);
  await Promise.all(
    ids.map((id, i) =>
      api(i, "core", "profile", { name: "Pilot " + i, localAdmin: true }),
    ),
  );
  assert.equal((await api(0)).admin.stats.profiles, ids.length);
  assert.equal((await api(1)).admin, null);
  console.log(
    "PASS cold boot, no sample content, concurrent profiles and owner isolation",
  );
  const { id } = await api(0, "events", "save", {
    title: "QA meetup",
    place: "Discord",
    url: "https://example.test/room",
    start: Date.now() - 1000,
    end: Date.now() + 3600000,
    capacity: 1,
    published: true,
    remind: 60,
    checkIn: true,
    description: "Test event",
  });
  const seats = await Promise.all(
    ids.slice(1).map((_, i) => api(i + 1, "events", "rsvp", { id }, 0)),
  );
  assert.equal(seats.filter((n) => n === 200).length, 1);
  assert.equal(seats.filter((n) => n === 400).length, 11);
  assert.equal((await api(0)).events.items[0].going, 1);
  await api(0, "core", "flags", { key: "collection", value: "public" });
  const [code] = await api(0, "core", "codes", { count: 1, shell: "Bubble" });
  const claims = await Promise.all(
    [1, 2].map((i) => api(i, "core", "redeem", { code }, 0)),
  );
  assert.deepEqual(claims.sort(), [200, 400]);
  console.log("PASS 12 competing RSVPs, one seat, concurrent single-use code");
  const image =
    "data:image/webp;base64," +
    (await readFile("public/a.webp")).toString("base64");
  const item = await api(1, "gallery", "submit", {
    category: "Desk",
    consent: true,
    title: "Archive check",
    image,
  });
  const url = (await api(1)).gallery.entries[0].image;
  assert.equal((await fetch(host + url)).status, 404);
  await api(0, "gallery", "review", { id: item.id, status: "published" });
  const media = async () => {
    const r = await fetch(host + url);
    assert.equal(r.status, 200);
    return Buffer.from(await r.arrayBuffer());
  };
  const photo = await media();
  assert.ok(photo.length > 500);
  await api(1, "core", "lead", {
    consent: true,
    email: "ignored@example.test",
  });
  assert.equal((await api(0, "core", "export"))[0][0], "person1@example.test");
  assert.equal((await api(0)).admin.health.crm.waiting,1);
  await api(1,"core","unsubscribe");
  assert.equal((await api(0)).admin.health.crm.withdrawals,1);
  assert.equal((await api(1)).lead,"unsubscribed");
  await api(1,"core","lead",{consent:true,signupSource:JSON.stringify(["discord","winter","post","town"])});
  const after=await api(0);
  assert.equal(after.admin.health.crm.withdrawals,0);
  assert.equal(after.admin.report.sources[0].label,"discord · winter · post · town");
  assert.equal((await api(0,"core","export")).length,1);
  console.log("PASS media privacy, publish, authenticated email, withdrawal, UTM rejoin and export");
  await api(0, "core", "flags", { key: "arena", value: "public" });
  await api(0, "core", "ai", {
    active: true,
    training: true,
    daily: 2,
    monthly: 5,
  });
  const game = "Shell Battle";
  await api(1, "arena", "train", { game, prompt: "Attack first" });
  assert.equal((await api(1)).arena.coaches[game].offer.attack, 77);
  await api(1, "arena", "apply", { game });
  await api(1, "arena", "train", { game, prompt: "Try again" });
  assert.equal((await api(0)).admin.stats.ai, 1);
  console.log("PASS simulated AI response, approval and budget cutoff");
  await api(0, "arena", "create", {
    game,
    name: "Worker cup",
    minutes: 0,
    limit: 2,
    automatic: ["Final"],
  });
  const cup = { id: (await api(0)).arena.cups[0].id };
  for (const i of [1, 2]) await api(i, "arena", "join", cup);
  await api(0, "arena", "start", cup);
  await stop(worker);
  worker = startWorker();
  await until(async () => {
    assert.equal(worker.exitCode, null);
    return (await api(0)).arena.cups[0].round === "Under review";
  }, 170);
  await api(0, "arena", "confirm", cup);
  console.log("PASS worker restart, unattended final and host approval");
  await stop(worker);
  await stop(server);
  snapshot("backup");
  snapshot("restore", false);
  env.DATABASE_URL = base + "restoredqa";
  env.HUB_DATA_DIR = root + "/restored";
  snapshot("restore");
  server = web();
  await ready();
  assert.deepEqual(await media(), photo);
  const restored = await api(0);
  assert.equal(restored.arena.cups[0].round, "Published");
  assert.equal(restored.admin.stats.profiles, 13);
  assert.equal(restored.events.items[0].going, 1);
  assert.equal((await api(1)).lead, "submitted");
  console.log(
    "PASS clean restore, web restart, database and byte-identical media",
  );
} finally {
  await stop(worker);
  await stop(server);
  provider.close();
  await cluster.stop();
  await rm(root, { recursive: true, force: true });
}
