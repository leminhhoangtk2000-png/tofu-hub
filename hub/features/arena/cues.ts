import { SKILLS, type Frame, type Skill } from "./rules";

// Earlier match logs copied the last skill into both closing lines.
export function technique(frame?: Frame) {
  if (!frame || ["Knockout", "40-turn HP score"].includes(frame.action)) return;
  return frame.skill ?? SKILLS.find((s) => frame.action.split(" · ")[0] === s);
}

export type Charge = "Overdrive" | "Focus" | undefined;
// Rebuild from the visible prefix on every seek, including after a live reconnect.
export function chargesBefore(frames: Frame[], index: number) {
  const pending: Charge[] = [undefined, undefined];
  for (let j = 0; j < index; j++) {
    const f = frames[j],
      move = technique(f);
    if (move === "Focus" || move === "Overdrive") pending[f.actor] = move;
    else if (!supports(move)) pending[f.actor] = undefined;
  }
  return pending;
}
export function supports(move?: Skill) {
  return (
    move === "Shield" ||
    move === "Counter" ||
    move === "Recharge" ||
    move === "Focus" ||
    move === "Overdrive"
  );
}
export function change(
  f: Frame | undefined,
  prev: Frame | undefined,
  i: number,
) {
  const before = prev ? prev.hp?.[i] : 100;
  const after = f?.hp?.[i];
  return before == null || after == null ? 0 : after - before;
}
