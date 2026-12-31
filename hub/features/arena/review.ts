// Index zero is a8, the same ordering used by the chess scene.
function cells(fen: string) {
  return fen
    .split(" ")[0]
    .replaceAll("/", "")
    .replace(/[1-8]/g, (n) => " ".repeat(+n))
    .split("");
}
export function review(before: string, after: string) {
  const a = cells(before),
    b = cells(after);
  // A destination always contains the mover's color, even for a capture
  // or promotion. Looking for an empty origin first breaks en passant.
  const target = b.find((piece, j) => piece !== " " && piece !== a[j]);
  if (!target) return;
  const white = target === target.toUpperCase();
  const lost = a.findIndex(
    (p, j) => p !== " " && p !== b[j] && (p === p.toUpperCase()) !== white,
  );
  const square = (j: number) => "abcdefgh"[j % 8] + (8 - Math.floor(j / 8));
  const role = (s: string) =>
    ({ p: "pawn", n: "knight", b: "bishop", q: "queen", r: "rook", k: "king" })[
      s.toLowerCase()
    ];
  const path = a.flatMap((piece, j) => {
    if (piece === " " || piece === b[j] || j === lost) return [];
    const target = b.findIndex(
      (p, k) =>
        p !== " " &&
        p !== a[k] &&
        (p === piece ||
          (piece.toLowerCase() === "p" &&
            (k < 8 || k >= 56) &&
            (p === p.toUpperCase()) === white)),
    );
    return target < 0
      ? []
      : [
          square(j) +
            " → " +
            square(target) +
            (piece !== b[target] ? " · " + role(b[target]) : ""),
        ];
  });
  return {
    caption:
      path.join(" · ") +
      (lost < 0 ? "" : " · " + role(a[lost]) + " taken on " + square(lost)),
    lost,
    token: lost >= 0 ? a[lost] : undefined,
  };
}
