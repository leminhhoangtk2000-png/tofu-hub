import {prompts} from "./wheel";
export type Program = {
  type: "walk" | "watch" | "hunt" | "ama" | "focus" | "jam" | "wheel";
  stops: string[];
};
export type Catalogue = {
  quests?: { id: string; name: string; starts: number; ends: number }[];
  hunt?: boolean;
  art: { id: string; name: string; image?: string; sample?: boolean }[];
  cups: { id: string; name: string }[];
};
export function visibleStops(p: Program, c: Catalogue) {
  if (p.type === "wheel") return p.stops.slice();
  if (p.type === "jam")
    return p.stops.map((id) =>
      c?.quests?.some((q) => q.id === id) ? id : null,
    );
  if (p.type === "focus") return ["sand"];
  if (p.type === "ama") return ["stage"];
  if (p.type === "hunt") return p.stops.map((id) => (c?.hunt ? id : null));
  const list = p.type === "walk" ? c?.art : c?.cups;
  return p.stops.map((id) => (list?.some((x) => x.id === id) ? id : null));
}
export function programFor(
  input: any,
  c: Catalogue | undefined,
  existing?: Program,
): Program | undefined {
  if (input.programType == null) return existing;
  if (input.programType === "standard") return;
  const type = input.programType;
  if (type === "wheel") return {type,stops:prompts(input)};
  if (type === "jam") {
    const quest = c?.quests?.find((q) => q.id === input.quest);
    if (!quest) throw Error("Choose an available creative Shell quest.");
    return { type, stops: [quest.id] };
  }
  if (type === "focus") return { type, stops: ["sand"] };
  if (type === "ama") return { type, stops: ["stage"] };
  if (type === "hunt") {
    if (!c?.hunt) throw Error("Open Quest House and Gallery to run a hunt.");
    return { type, stops: ["quest", "gallery", "plaza"] };
  }
  if (type !== "walk" && type !== "watch")
    throw Error("Choose an event format.");
  const stops =
    type === "watch"
      ? [input.cup]
      : Array.from({ length: 5 }, (_, i) => input["art" + i]);
  const p = { type, stops };
  if (
    new Set(stops).size !== stops.length ||
    !visibleStops(p, c).every(Boolean)
  )
    throw Error(
      type === "walk"
        ? "Choose five distinct published artworks."
        : "Choose an available cup.",
    );
  return p;
}
export function stopAt(start: number, end: number, now: number, count: number) {
  return Math.max(
    0,
    Math.min(count - 1, Math.floor(((now - start) * count) / (end - start))),
  );
}
