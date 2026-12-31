import { syncLead } from "./features/crm";
import { transaction } from "./features/store";
import { parts, seed, demo } from "./features/workspace";
import { context } from "./features/core";
if (demo || !process.env.DATABASE_URL)
  throw Error("Use shared PostgreSQL only");
async function task(name: string, fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (e) {
    console.error(
      "Worker task failed",
      name,
      e instanceof Error ? e.name : "Error",
    );
  }
}
async function loop() {
  await task("heartbeat", () =>
    transaction(seed, true, async (s) => {
      if (!s.core.heartbeat || Date.now() - s.core.heartbeat > 60000)
        s.core.heartbeat = Date.now();
    }),
  );
  await task("arena", () =>
    transaction(seed, true, async (s) => {
      if (s.core.flags.arena !== "off")
        parts.arena.tick(s.arena, context(s.core, "", false));
    }),
  );
  // One external failure must not prevent withdrawals or event reminders.
  await Promise.all([
    task("discord", () =>
      parts.events.tick((fn) =>
        transaction(seed, true, async (s) =>
          s.core.flags.events === "off" ? null : fn(s.events),
        ),
      ),
    ),
    task("crm", () =>
      syncLead((fn) => transaction(seed, true, async (s) => fn(s.core))),
    ),
  ]);
  setTimeout(loop, 15000);
}
void loop();
