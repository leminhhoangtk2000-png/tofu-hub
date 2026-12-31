import { crmReady } from "../crm";
import { discordReady } from "../events/server";
import { provider } from "../ai";
import type { Context } from "../contract";
export function tags(raw: string) {
  try {
    const v = JSON.parse(raw);
    if (Array.isArray(v)) return v.map((x) => (typeof x === "string" ? x : ""));
  } catch {}
  return [];
}
export function metrics(s: any, c: Context, now = Date.now()) {
  const g = c.config.goals,
    core = s.core;
  const day = 86400000,
    midnight = Math.floor(now / day) * day;
  const from =
    g.period === "Custom"
      ? g.start
      : g.period === "Today"
        ? midnight
        : g.period === "7 days"
          ? midnight - 6 * day
          : g.period === "30 days"
            ? midnight - 29 * day
            : 0;
  const to = g.period === "Custom" ? g.end : now + 1;
  const date = (at: number) => g.period === "All" || (at >= from && at < to);
  const valid = (id: string) =>
    core.users[id] &&
    (!g.excludeStaff || core.users[id].role === "member") &&
    !g.exclude.includes(id);
  const matches = (raw: string, defaultCampaign = "") => {
    const [source, campaign] = tags(raw);
    return (
      (!g.source || g.source === source) &&
      (!g.campaign || g.campaign === (campaign || defaultCampaign))
    );
  };
  const user = (id: string) => valid(id) && matches(core.users[id].source);
  const leads = core.leads.filter(
    (l) => valid(l.user) && matches(l.signupSource, l.campaign),
  );
  const inPeriod = leads.filter((l) =>
    date(
      l.status === "confirmed"
        ? l.confirmedAt
        : l.status === "unsubscribed"
          ? l.withdrawnAt
          : l.consent,
    ),
  );
  const status = (k: string) => inPeriod.filter((l) => l.status === k).length;
  const bySource = new Map<string, any>();
  // Source breakdown is a signup cohort. KPI dates refer to each status change.
  for (const l of leads) {
    if (!date(l.consent)) continue;
    const [src, camp, medium, content] = tags(l.signupSource);
    const fields = [src, camp || l.campaign, medium, content].map(
      (x) => x || "",
    );
    const k = JSON.stringify(fields);
    const row = bySource.get(k) || {
      key: k,
      label: fields.map((x) => x || "—").join(" · "),
      submitted: 0,
      confirmed: 0,
      unsubscribed: 0,
    };
    row[l.status]++;
    bySource.set(k, row);
  }
  // Intersections of one signup cohort, not a sum of actions or a claim
  // about their order. Keep signup attribution separate from profile source.
  const cohort = new Set(
    Object.keys(core.users).filter(
      (id) => user(id) && date(core.users[id].created),
    ),
  );
  const members = new Set(
    [...cohort].filter((id) => core.users[id].discordMember),
  );
  const active = new Set<string>();
  for (const e of s.gallery.entries) {
    if (
      !e.sample &&
      (!g.quest || e.campaign === g.quest) &&
      members.has(e.author) &&
      date(e.created)
    )
      active.add(e.author);
  }
  for (const e of s.events.items) {
    if (
      e.cancelled ||
      (g.excludeSamples && e.sample) ||
      (g.event && g.event !== e.id)
    )
      continue;
    for (const p of e.people)
      if (p.checked && members.has(p.id) && date(p.checked)) active.add(p.id);
  }
  for (const cup of s.arena.cups) {
    if (cup.round === "Cancelled" || (g.cup && g.cup !== cup.id)) continue;
    for (const p of cup.seats)
      if (members.has(p.id) && date(p.joinedAt)) active.add(p.id);
  }
  const joined = new Set<string>(),
    confirmed = new Set<string>();
  for (const lead of core.leads) {
    if (
      active.has(lead.user) &&
      date(lead.consent) &&
      lead.status !== "unsubscribed"
    ) {
      joined.add(lead.user);
      if (lead.status === "confirmed") confirmed.add(lead.user);
    }
  }
  const cohortCounts = {
    profiles: cohort.size,
    discord: members.size,
    active: active.size,
    joined: joined.size,
    confirmed: confirmed.size,
  };
  const totals = {
    profiles: Object.keys(core.users).filter(
      (id) => user(id) && date(core.users[id].created),
    ).length,
    submitted: status("submitted"),
    confirmed: status("confirmed"),
    unsubscribed: status("unsubscribed"),
    guild: g.guildActual,
    entries: s.gallery.entries.filter(
      (e) =>
        (!g.quest || e.campaign === g.quest) &&
        (e.sample
          ? !g.excludeSamples && !g.source && !g.campaign
          : user(e.author)) &&
        date(e.created),
    ).length,
    attendance: s.events.items
      .filter(
        (e) =>
          (!g.event || e.id === g.event) &&
          !e.cancelled &&
          !(g.excludeSamples && e.sample),
      )
      .flatMap((e) => e.people)
      .filter((p) => p.checked && user(p.id) && date(p.checked)).length,
    seats: s.arena.cups
      .filter((x) => (!g.cup || x.id === g.cup) && x.round !== "Cancelled")
      .flatMap((x) => x.seats)
      .filter((p) => user(p.id) && date(p.joinedAt)).length,
  };
  return {
    cohort: cohortCounts,
    period: g.period,
    totals,
    sources: [...bySource.values()],
    targets: Object.fromEntries(Object.keys(totals).map((k) => [k, g[k] || 0])),
  };
}
export function diagnostics(s: any, c: Context) {
  const core = s.core,
    env = process.env,
    ai = core.ai;
  const month = new Date().toISOString().slice(0, 7);
  const logs = core.usage.filter((x) => x.day.startsWith(month));
  const cost = Number(env.HUB_AI_MAX_REQUEST_USD),
    cap = Number(env.HUB_AI_MONTHLY_USD);
  const budget =
    Number.isFinite(cost) &&
    Number.isFinite(cap) &&
    cost > 0 &&
    cap > 0 &&
    logs.reduce((sum, x) => sum + (x.cost ?? cost), cost) <= cap;
  const jobs = s.events.items.flatMap((e) => e.jobs);
  const waiting = core.leads.filter((l) => l.synced !== (l.revision || 0));
  return {
    workerFresh: !!core.heartbeat && Date.now() - core.heartbeat < 180000,
    worker: core.heartbeat || 0,
    crm: {
      configured: !c.demo && crmReady(env),
      waiting: waiting.length,
      failed: waiting.filter((l) => l.failure).length,
      optIn: waiting.filter((l) => l.awaitingOptIn).length,
      withdrawals: waiting.filter((l) => l.status === "unsubscribed").length,
      success: core.lastSync || 0,
    },
    discord: {
      configured: !c.demo && discordReady(),
      paused: core.flags.events === "off",
      waiting: jobs.filter((j) => j.status === "waiting").length,
      failed: jobs.filter((j) => ["failed", "unknown"].includes(j.status))
        .length,
      success: jobs.reduce((n, j) => Math.max(j.sentAt || 0, n), 0),
    },
    ai: c.can("ai")
      ? ["training", "analysis", "banter"].map((k) => {
          const used = logs.filter((x) => x.purpose === k).length,
            limit = c.config.coaching[k];
          const reasons = [
            !provider() && "Provider offline",
            !ai.active && "AI off",
            !ai[k] && "Feature off",
            k === "banter" && !s.arena.dynamic && "Arena banter off",
            !ai.daily && "Daily limit 0",
            logs.length >= ai.monthly && "Monthly limit",
            !!limit && used >= limit && "Feature limit",
            !budget && "Budget unavailable",
          ].filter(Boolean);
          return {
            key: k,
            used,
            limit,
            reasons,
            success:
              logs.filter((x) => x.ok && x.purpose === k).at(-1)?.at || 0,
          };
        })
      : undefined,
  };
}
