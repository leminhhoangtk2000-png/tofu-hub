const lineup = [
  ["wheel", "Challenge Wheel", "Pick a prompt for Boba", "wheel/preview"],
  ["jam", "Sketch Jam", "Draw a shell with the studio pencils", "jam/preview"],
  ["walk", "Gallery Walk", "Follow Mochi’s lantern", "walk/preview"],
  [
    "focus",
    "Focus Friday",
    "Turn the glass for a short focus break",
    "focus/preview",
  ],
  [
    "watch",
    "Cup Watch Party",
    "Feed a ticket to the projector",
    "projector/preview",
  ],
  ["hunt", "Treasure Hunt", "Find the three hidden stamps", "hunt/preview/0"],
  ["ama", "Founder AMA", "Try the microphone and mailbox", "ama/preview"],
  ["memory", "Memory Box", "Unpack a sample keepsake", "memory/preview"],
  ["lights", "Light the Stage", "Line up three spotlights for Lumi", "lights"],
] as const;
export type StopKey = (typeof lineup)[number][0];
export type TrainBookmark = {
  filter?: string;
  ticket?: string;
  car?: StopKey;
  returning?: boolean;
};
export type TrainFeed = {
  kind: "train";
  cars: StopKey[];
  index: number;
  leaving: boolean;
  select: (i: number) => void;
  enter: () => void;
};
export function playStops(
  data: { huntOpen?: boolean; memorySample?: unknown },
  plaza?: { previewArt?: boolean; previewArena?: boolean },
) {
  return lineup
    .filter(([key]) =>
      key === "walk"
        ? plaza?.previewArt
        : key === "watch"
          ? plaza?.previewArena
          : key === "hunt"
            ? data.huntOpen
            : key === "memory"
              ? data.memorySample
              : true,
    )
    .map(([key, name, hint, path]) => ({
      key,
      name,
      hint,
      path,
      page: key === "walk" ? "gallery" : "events",
    }));
}
export function fromTrain(page: string, id: string) {
  return page === "gallery"
    ? id === "walk/preview"
    : page === "events" &&
        (id === "lights" ||
          /^(wheel|jam|focus|projector|hunt|ama|memory)\/preview(?:\/\d+)?$/.test(
            id,
          ));
}
