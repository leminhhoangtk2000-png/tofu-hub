import type { Frame } from "./rules";

export function moments(frames: Frame[], live: boolean, reason?: string) {
  if (live) return [];
  // Winners have two dialogue frames appended by fight(). Anchor the
  // ending to the last playable position, not either duplicate.
  const end = frames.length - 1;
  const final =
    reason &&
    end >= 2 &&
    frames[end].action === reason &&
    frames[end - 1].action === reason
      ? end - 2
      : end;
  let leader = 0;
  return frames.flatMap((f, index) => {
    if (index > final) return [];
    const next = f.hp ? Math.sign(f.hp[0] - f.hp[1]) : 0;
    const swing = next * leader < 0;
    if (next) leader = next;
    const label =
      index === final
        ? "Final turn"
        : f.fen
          ? f.action.includes("=")
            ? "Promotion"
            : f.action.includes("+")
              ? "Check"
              : f.action.includes("x")
                ? "Capture"
                : ""
          : swing
            ? "Lead change"
            : f.skill === "Burst" || f.action.startsWith("Burst")
              ? "Burst"
              : "";
    return label ? [{ index, label, start: Math.max(0, index - 2) }] : [];
  });
}
