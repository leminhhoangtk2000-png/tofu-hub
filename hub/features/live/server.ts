import { randomUUID } from "node:crypto";
import type { NextApiResponse } from "next";
import { Client } from "pg";

// Only committed staff operations which change a member-facing view.
// No user IDs, configuration keys or actual content travel on the stream.
export function affectsPublicView(
  area: string,
  op: string,
  b: any,
  wasLive = false,
) {
  switch (area) {
    case "core":
      if (op === "configure")
        return (
          ["publish", "restore"].includes(b.action) &&
          ![
            "goals",
            "messages",
            "destinations",
            "cups",
            "campaigns",
            "eventTemplates",
          ].includes(b.key)
        );
      return [
        "access",
        "flags",
        "cms",
        "grant",
        "revoke",
        "trial",
        "pauseTrial",
        "ai",
      ].includes(op);
    case "gallery":
      if (op === "campaign") return !!b.live || wasLive;
      return [
        "exhibition",
        "cancelExhibition",
        "awards",
        "review",
        "invalidate",
      ].includes(op);
    case "events":
      return op === "save"
        ? !!b.published
        : ["cancel", "verify", "code"].includes(op);
    case "arena":
      return [
        "extend",
        "create",
        "start",
        "advance",
        "confirm",
        "cancel",
        "dynamic",
        "closeWeek",
      ].includes(op);
    default:
      return false;
  }
}

const shared = globalThis as typeof globalThis & {
  tofuLive?: ReturnType<typeof makeBus>;
};
function makeBus() {
  return {
    origin: randomUUID(),
    revision: randomUUID(),
    clients: new Set<NextApiResponse>(),
    heartbeat: undefined as ReturnType<typeof setInterval> | undefined,
    listener: undefined as Client | undefined,
    retry: undefined as ReturnType<typeof setTimeout> | undefined,
  };
}
const bus = (shared.tofuLive ??= makeBus());
export const currentRevision = () => bus.revision;
function send(res: NextApiResponse, frame: string) {
  if (res.destroyed || res.writableEnded) {
    bus.clients.delete(res);
    return;
  }
  try {
    if (res.write(frame) === false) res.destroy();
  } catch {
    res.destroy();
  }
}
function announce() {
  bus.revision = randomUUID();
  for (const res of bus.clients) send(res, "data: " + bus.revision + "\n\n");
}

// A single optional PostgreSQL listener per server, not per browser.
// Enable for multiple Next.js instances sharing a session-capable database.
const channel =
  process.env.HUB_DEMO === "1" ? "tofu_demo_changes" : "tofu_pilot_changes";
const relay = process.env.HUB_REALTIME_PG === "1" && !!process.env.DATABASE_URL;
function listen() {
  if (!relay || bus.listener || bus.retry || !bus.clients.size) return;
  const conn = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 8000,
    keepAlive: true,
  });
  bus.listener = conn;
  function retry() {
    if (bus.listener !== conn) return;
    bus.listener = undefined;
    void conn.end().catch(() => {});
    if (bus.clients.size)
      bus.retry = setTimeout(() => {
        bus.retry = undefined;
        listen();
      }, 5000);
  }
  conn.on("error", retry);
  conn.on("end", retry);
  conn.on("notification", (msg) => {
    if (msg.channel === channel && msg.payload !== bus.origin) announce();
  });
  void conn
    .connect()
    .then(() => conn.query("LISTEN " + channel))
    .then(() => {
      if (bus.listener === conn) announce(); // reconcile writes while disconnected
    })
    .catch(retry);
}
export async function signalPeers(tx: any) {
  if (relay) await tx.query("SELECT pg_notify($1,$2)", [channel, bus.origin]);
}
export function committedChange() {
  announce();
}
export function subscribe(res: NextApiResponse) {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.setHeader("Content-Encoding", "identity");
  res.flushHeaders();
  bus.clients.add(res);
  res.once("close", () => {
    bus.clients.delete(res);
    if (bus.clients.size) return;
    clearInterval(bus.heartbeat);
    bus.heartbeat = undefined;
    clearTimeout(bus.retry);
    bus.retry = undefined;
    const conn = bus.listener;
    bus.listener = undefined;
    if (conn) void conn.end().catch(() => {});
  });
  bus.heartbeat ??= setInterval(() => {
    for (const client of bus.clients) send(client, ": ping\n\n");
  }, 25000);
  send(res, "retry: 2500\ndata: " + bus.revision + "\n\n");
  listen();
}
