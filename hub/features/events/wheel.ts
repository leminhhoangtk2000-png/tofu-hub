export const samples = [
  "Draw a tiny shell for a rainy day",
  "Give Boba a new greeting",
  "Tell a two-line bedtime story",
  "Sketch a treehouse for Mochi",
  "Invent a dance for Zig",
  "Name a constellation for Lumi",
];
export const slices = 6;
export function prompts(input: Record<string, unknown>) {
  const labels = Array.from({ length: slices }, (_, i) => {
    const raw = input["prompt" + i];
    if (typeof raw !== "string") throw Error("Fill all six prompts.");
    const label = raw.normalize("NFC").trim().replace(/\s+/g, " ");
    if (!label || label.length > 48)
      throw Error("Each prompt needs 1–48 characters.");
    return label;
  });
  if (new Set(labels.map((x) => x.toLowerCase())).size !== slices)
    throw Error("Use six different prompts.");
  return labels;
}
export function isSlice(x: unknown): x is number {
  return typeof x === "number" && Number.isInteger(x) && x >= 0 && x < slices;
}
export type WheelResult = { pick: number | null; counts: number[]; at: number };
export type ReelState = {
  key: string;
  from: number;
  to: number;
  at: number;
  span: number;
  finished: boolean;
};
export type WheelFeed = {
  reel?: { current: ReelState | null };
  kind: "wheel";
  id: string;
  index: number;
  choice?: number;
  decision?: WheelResult;
  prompt?: string;
  launch?: (i: number) => void;
  inspect?: () => void;
  enlarged?: boolean;
  choose: (i: number) => void;
};
export function leaders(counts: number[]) {
  const top = Math.max(...counts);
  return counts.flatMap((n, i) => (top > 0 && n === top ? [i] : []));
}
