import { matchesAudience, gates } from "./schema";
export function trialAvailable(t: any, c: any, now = Date.now()) {
  const look = c.config.catalog.find((x) => x.id === t.shell);
  return (
    !!look?.trial &&
    look.status === "Available" &&
    look.start <= now &&
    !t.paused &&
    (!t.start || t.start <= now) &&
    t.until > now &&
    (!t.cap || (t.claimed || 0) < t.cap) &&
    matchesAudience(t.audience, c.me, c.config.groups) &&
    gates(c.config, c.me).claim
  );
}
export function batches(s: any) {
  const map = new Map<string, any>();
  for (const item of s.codes) {
    const key = item.batch || "legacy-" + item.shell;
    if (!map.has(key))
      map.set(key, {
        id: key,
        name: item.name || item.shell,
        shell: item.shell,
        source: item.source,
        deadline: item.deadline,
        days: item.days,
        disabled: item.disabled,
        total: 0,
        used: 0,
        history: [],
      });
    const row = map.get(key);
    row.total++;
    if (item.disabled) row.disabled = true;
    if (item.used) {
      row.used++;
      row.history.push({ at: item.at, user: s.users[item.used]?.name || "—" });
    }
  }
  return [...map.values()].reverse();
}
