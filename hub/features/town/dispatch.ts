import { phase, type Campaign, type Status } from "../gallery/types";
export type Dispatch = {
  id: string;
  title: string;
  pinned: boolean;
  deadline: string;
  progress: string;
};
export function dispatch(
  allowed: boolean,
  now: number,
  pin: Campaign | undefined,
  featured: Campaign | undefined,
  entries: readonly {
    campaign: string;
    mine?: boolean;
    status: Status;
    sample?: boolean;
  }[],
): Dispatch | undefined {
  if (!allowed) return;
  const quest = [pin, featured].find((q) => q && phase(q, now) === "Open");
  if (!quest) return;
  const remaining = quest.ends - now;
  const own = entries.filter(
    (e) => e.mine && !e.sample && e.campaign === quest.id,
  );
  const status = own.some((e) => e.status === "changes")
    ? "Revision requested"
    : own.some((e) => e.status === "pending")
      ? "In review"
      : own.some((e) => e.status === "published")
        ? "Published"
        : own.some((e) => e.status === "rejected")
          ? "Not accepted"
          : "Open for entries";
  return {
    id: quest.id,
    title: quest.title,
    pinned: quest.id === pin?.id,
    deadline:
      remaining >= 86400000
        ? Math.floor(remaining / 86400000) + "d left"
        : remaining >= 3600000
          ? Math.floor(remaining / 3600000) + "h left"
          : remaining < 60000
            ? "<1m left"
            : Math.floor(remaining / 60000) + "m left",
    progress: status,
  };
}
