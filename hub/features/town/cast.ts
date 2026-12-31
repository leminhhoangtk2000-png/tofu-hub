// Digital costumes. Only the existing collection flow changes equipped shells.
export const cast = [
  {
    shell: "Original",
    color: "#ff731d",
    name: "Tofu",
    look: "Classic",
    trait: "Always ready for a little adventure.",
  },
  {
    shell: "Ember",
    color: "#f85532",
    name: "Pip",
    look: "Red fox",
    trait: "Starts every game of catch.",
  },
  {
    shell: "Bubble",
    color: "#58caef",
    name: "Boba",
    look: "Whale",
    trait: "Loves to splash and sing along.",
  },
  {
    shell: "Sprout",
    color: "#81c954",
    name: "Mochi",
    look: "Garden frog",
    trait: "Picks flowers for friends.",
  },
  {
    shell: "Volt",
    color: "#ffb817",
    name: "Zig",
    look: "Honeybee",
    trait: "Can't resist a dance break.",
  },
  {
    shell: "Frost",
    color: "#f8eee0",
    name: "Yuki",
    look: "Snow bunny",
    trait: "Bounces twice to say hello.",
  },
  {
    shell: "Lunar",
    color: "#8261bc",
    name: "Lumi",
    look: "Moon cat",
    trait: "Sleeps by day, sings by moonlight.",
  },
] as const;
export const costume = (key: string) =>
  cast.find((c) => c.shell === key || c.color === key) ?? cast[0];

export const routesByShell: Record<string, number> = {
  Sprout: 2,
  Frost: 1,
  Bubble: 3,
  Lunar: 4,
  Ember: 4,
  Volt: 1,
};
// Pair order is shared by the actor rigs, prop hit targets and the Town controls.
export const pairs = [
  {
    shells: ["Sprout", "Frost"],
    title: "Butterfly garden",
    hint: "Tap the butterfly or pick flowers",
    action: "Flutter over",
  },
  {
    shells: ["Bubble", "Lunar"],
    title: "Bubble break",
    hint: "Tap the bubble to pop it",
    action: "Pop bubble",
  },
  {
    shells: ["Ember", "Volt"],
    title: "Kite flight",
    hint: "Drag the kite or tap to catch a breeze",
    action: "Send a gust",
  },
] as const;
export const walkers = Object.keys(routesByShell);
export type Outing =
  | "visit"
  | "guide"
  | "catch"
  | "chess"
  | "paint"
  | "rehearse"
  | "rain"
  | "hang"
  | "play";

export const seats = ["Sprout", "Ember", "Lunar", "Bubble", "Frost"] as const;

// Keep the same neighbours in their usual seats whenever possible.
export function arenaSeats(
  game: string,
  shells: readonly string[],
): readonly string[] {
  if (game !== "Shell Battle") return seats;
  const playing = new Set(shells.map((name) => costume(name).shell));
  const extras = (["Volt", "Original"] as const).filter(
    (shell) => !playing.has(shell),
  );
  return seats.map((shell) => (playing.has(shell) ? extras.shift()! : shell));
}
