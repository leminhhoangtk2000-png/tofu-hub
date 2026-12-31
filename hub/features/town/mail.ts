export const stamps = ["Revisions", "Entries", "Tickets", "Results"];
export type MailBookmark = { pick?: number; selected?: string; room?: string };
export function mailStep(pick: number, count: number, step: number) {
  return count > 1
    ? '[data-mail-step="' + step + '"]'
    : '[data-seal="' + ((pick + step + 4) % 4) + '"]';
}
export type Letter = {
  id: string;
  page: string;
  stamp: number;
  title: string;
  label: string;
  at: number;
};
type Contents = {
  me?: { id: string };
  flags: Record<string, boolean>;
  gallery?: {
    entries: {
      id: string;
      mine: boolean;
      title: string;
      status: string;
      created?: number;
      campaign?: string;
    }[];
  };
  events?: {
    items: {
      id: string;
      mine: unknown;
      published: boolean;
      title: string;
      start: number;
      end: number;
      cancelled?: boolean;
    }[];
  };
  arena?: {
    matches: {
      id: string;
      live: boolean;
      mode: string;
      at: number;
      game: string;
      winner: number;
      pair: { name: string; mine: boolean }[];
    }[];
  };
};
export function letters(data: Contents, now: number) {
  const out: Letter[] = [];
  if (!data.me) return out;
  if (data.flags.gallery)
    for (const e of data.gallery?.entries || []) {
      if (!e.mine) continue;
      out.push({
        id: e.campaign && e.status === "changes" ? "revise/" + e.id : e.id,
        page: e.campaign && e.status === "changes" ? "challenges" : "gallery",
        title: e.title,
        stamp: e.status === "changes" ? 0 : 1,
        label:
          {
            changes: "Revision requested",
            pending: "In review",
            published: "Published",
            rejected: "Rejected",
          }[e.status] || "My entry",
        at: e.created || 0,
      });
    }
  if (data.flags.events)
    for (const e of data.events?.items || []) {
      if (!e.mine || !e.published || e.end <= now) continue;
      out.push({
        id: e.id,
        page: "events",
        title: e.title,
        stamp: 2,
        at: -e.start,
        label: e.cancelled
          ? "Cancelled"
          : e.start <= now
            ? "Happening now"
            : new Date(e.start).toLocaleString("en", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              }),
      });
    }
  if (data.flags.arena)
    for (const m of data.arena?.matches || []) {
      const me = m.pair.findIndex((p) => p.mine);
      if (me < 0 || m.live || m.winner === -2 || m.mode === "practice")
        continue;
      out.push({
        id: m.id,
        page: "arena",
        title: m.game + " · " + m.pair.map((p) => p.name).join(" vs "),
        stamp: 3,
        at: m.at,
        label:
          m.winner === me
            ? "Victory"
            : m.winner === -1
              ? "Draw"
              : "Match complete",
      });
    }
  return out.sort((a, b) => a.stamp - b.stamp || b.at - a.at);
}

// Revision links and gallery receipts refer to the same submission. Restore
// only from the latest account snapshot, never a cached title or destination.
export function mailStack(
  all: Letter[],
  requested: number,
  selected: string,
  enabled: boolean[],
) {
  const entryKey = (id: string) => id.replace(/^revise\//, "");
  const current =
    selected &&
    all.find((letter) =>
      requested < 2
        ? letter.stamp < 2 && entryKey(letter.id) === entryKey(selected)
        : letter.stamp === requested && letter.id === selected,
    );
  const pick = current ? current.stamp : requested;
  const stack = all.filter((letter) => letter.stamp === pick);
  const index = current ? stack.indexOf(current) : 0;
  return {
    pick,
    stack,
    index,
    item: stack[index],
    explore: stack.length === 0 && !!enabled[pick],
  };
}
