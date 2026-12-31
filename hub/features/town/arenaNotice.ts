import { crowned, type CupView } from "../arena/bracket";

export type ArenaNotice = {
  kind: "live" | "gold" | "ranks";
  path: string;
  label: string;
  caption: string;
};
type Broadcast = {
  id: string;
  live: boolean;
  mode: string;
  at: number;
  game: string;
  pair: { name: string }[];
};
export function arenaNotice(
  allowed: boolean,
  now: number,
  matches: Broadcast[],
  cups: CupView[],
  preferred?: string,
): ArenaNotice | undefined {
  if (!allowed) return;
  const eligible = matches.filter(
    (m) =>
      m.live && m.at <= now && m.mode !== "practice" && m.pair.length === 2,
  );
  const live = eligible.find((m) => m.id === preferred) ?? eligible[0];
  if (live) {
    const caption = live.pair.map((p) => p.name).join(" vs ");
    return {
      kind: "live",
      path: live.id,
      label: "Watch live · " + live.game + " · " + caption,
      caption,
    };
  }
  for (const cup of cups) {
    const champ = crowned(cup);
    if (cup.id !== "exhibition" && champ?.name)
      return {
        kind: "gold",
        path: "cups/" + cup.id + "/award",
        caption: champ.name,
        label: "Champion · " + champ.name + " · " + cup.name,
      };
  }
  return {
    kind: "ranks",
    path: "podium",
    label: "View Arena rankings",
    caption: "Podium",
  };
}
