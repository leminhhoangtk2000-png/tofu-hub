export const trail = [
  {
    room: "Quest House",
    clue: "Find the one that grows into a tree.",
    objects: ["Bell", "Acorn", "Toadstool"],
    answer: 1,
    hint: "Look for a little brown cap.",
  },
  {
    room: "Gallery",
    clue: "Which tool drinks colour and leaves a trail?",
    objects: ["Pencil", "Eraser", "Brush"],
    answer: 2,
    hint: "Find the blue bristles.",
  },
  {
    room: "Event Plaza",
    clue: "Find the light that floats on a summer night.",
    objects: ["Lantern", "Drum", "Gift"],
    answer: 0,
    hint: "Look for the gold handle.",
  },
];
export function stamp(count: number, step: number, pick: number) {
  if (!Number.isInteger(step) || !trail[step] || step > count)
    throw Error("Follow your ticket in order.");
  if (trail[step].answer !== pick) throw Error("Try another keepsake.");
  return Math.max(count, step + 1);
}
