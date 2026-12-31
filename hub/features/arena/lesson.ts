import type { Frame } from "./rules";
import { Chess, type Square } from "chess.js";
export function tile(square: string) {
  return (8 - Number(square[1])) * 8 + square.charCodeAt(0) - 97;
}
export function knightOptions(fen: string, from: Square = "g1") {
  return new Chess(fen)
    .moves({ square: from, verbose: true })
    .filter((m) => m.piece === "n")
    .map((m) => ({ tile: tile(m.to), name: m.to, san: m.san }));
}

// Only the built-in exhibition is passed in. Verify both ends of the move
// before offering a position, so changes to the recording cannot desync it.
export function knightLessons(
  frames: Array<{ fen?: string; action?: string }>,
) {
  return frames.flatMap((frame, answer) => {
    const fen = frames[answer - 1]?.fen;
    if (!fen || !frame.action?.startsWith("N")) return [];
    const board = new Chess(fen);
    if (board.turn() !== "w") return [];
    const moves = board.moves({ verbose: true }).filter((m) => m.piece === "n");
    const recorded = moves.find((m) => m.san === frame.action);
    if (!recorded || recorded.after !== frame.fen) return [];
    const knights = [...new Set(moves.map((m) => m.from))]
      .sort()
      .reverse()
      .map((from) => ({
        from,
        source: tile(from),
        choices: knightOptions(fen, from),
      }));
    return [{ before: answer - 1, answer, knights }];
  });
}

export function practiceFrames() {
  const chess = new Chess();
  const frames: Frame[] = [];
  for (const action of "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#".split(
    " ",
  )) {
    const move = chess.move(action);
    frames.push({
      fen: chess.fen(),
      action: move.san,
      actor: move.color === "w" ? 0 : 1,
    });
  }
  return frames;
}
