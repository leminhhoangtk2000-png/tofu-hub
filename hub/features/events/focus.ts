export type SandClock = {
  phase: "ready" | "focus" | "rest" | "done";
  round: number;
  progress: number;
  seconds: number;
};
export function sandClock(
  start: number,
  end: number,
  now: number,
  preview = false,
): SandClock {
  const unit = preview ? 1000 : 60000;
  if (now < start) return { phase: "ready", round: 0, progress: 0, seconds: 0 };
  if (now >= end)
    return {
      phase: "done",
      round: Math.ceil((end - start) / (30 * unit)),
      progress: 1,
      seconds: 0,
    };
  const cycle = Math.floor((now - start) / (30 * unit));
  const anchor = start + cycle * 30 * unit;
  const rest = now >= anchor + 25 * unit;
  const from = anchor + (rest ? 25 : 0) * unit;
  const until = Math.min(end, anchor + (rest ? 30 : 25) * unit);
  return {
    phase: rest ? "rest" : "focus",
    round: cycle + 1,
    progress: (now - from) / (until - from),
    seconds: Math.ceil((until - now) / 1000),
  };
}
