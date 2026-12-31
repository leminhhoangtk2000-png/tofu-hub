// Each path encodes three white choices. The corresponding black replies are fixed.
export const lines = [
  ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "Italian Game"],
  ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "Spanish Game"],
  ["e2e4", "e7e5", "b1c3", "g8f6", "f2f4", "d7d5", "Vienna Gambit"],
  ["e2e4", "e7e5", "b1c3", "g8f6", "f1c4", "b8c6", "Vienna Game"],
  ["d2d4", "d7d5", "c2c4", "e7e6", "b1c3", "g8f6", "Queen’s Gambit Declined"],
  ["d2d4", "d7d5", "c2c4", "e7e6", "g1f3", "g8f6", "Queen’s Gambit Declined"],
  ["d2d4", "d7d5", "g1f3", "g8f6", "c1f4", "e7e6", "London System"],
  ["d2d4", "d7d5", "g1f3", "g8f6", "g2g3", "g7g6", "Double fianchetto setup"],
];
export function opening(path: string) {
  const round = path.length,
    start = parseInt(path.padEnd(3, "0"), 2);
  const line = lines[start];
  return {
    path,
    history: line.slice(0, round * 2),
    title: round === 3 ? line[6] : "Choose a move for Pip",
    options:
      round === 3
        ? []
        : [line[round * 2], lines[start + 2 ** (2 - round)][round * 2]],
  };
}
export function squareIndex(s: string) {
  return s.charCodeAt(0) - 97 + 8 * (8 - Number(s[1]));
}
