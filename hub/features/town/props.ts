import { workshop, gold, cream, coral, teal, violet } from "./workshop";

// A 4 x 3 writing surface with a dimensional rim. The camera frames its
// inner face in screen pixels so native text and controls stay sharp.
export function writingSurface(k: ReturnType<typeof workshop>) {
  const { group, box, ball, root } = k;
  const board = group(root),
    notes = group(board);
  const [rim, edge, paper] = ["#773e23", "#de893e", "#db9856"];
  box(board, rim, 0, 0, -0.16, 4.36, 3.36, 0.31);
  box(board, edge, 0, 0, 0.003, 4.24, 3.24, 0.1);
  box(board, rim, 0, 0, 0.05, 4.07, 3.07, 0.057);
  box(board, paper, 0, 0, 0.083, 4, 3, 0.055);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      ball(board, gold, s * 2.06, t * 1.55, 0.068, 0.052, 0.052, 0.037);
      box(board, rim, s * 2.06, t * 1.55, 0.106, 0.05, 0.012, 0.008, 0, 0, 0.6);
    }
  }
  {
    for (let i = -1; i <= 1; i++) {
      const note = group(notes, i * 1.23, i === 0 ? 0.09 : -0.03, 0.14);
      note.rotation.z = i * 0.082;
      box(note, cream, 0, 0, 0, 1.05, 1.72, 0.043);
      box(note, [teal, coral, violet][i + 1], 0, 0.35, 0.03, 0.86, 0.67, 0.018);
      ball(note, gold, 0, 0.78, 0.09, 0.087);
      for (let j = 0; j < 3; j++)
        box(
          note,
          "#aa653f",
          0,
          -0.18 - j * 0.18,
          0.043,
          0.75 - j * 0.11,
          0.06,
          0.018,
        );
    }
  }
  board.visible = true;
  return { board, notes };
}
export function surfaceSize(w: number, h: number) {
  const width = Math.max(1, Math.min(1120, w * 0.89, h * 1.62));
  const height = Math.max(1, Math.min(860, h * 0.78));
  return { width, height, offset: Math.min(15, h * 0.019) };
}
