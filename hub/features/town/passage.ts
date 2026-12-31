// Advance on rendered frames so a slow room load cannot skip the covered cut.
const ease = (fraction: number) => {
  const t = Math.min(1, Math.max(0, fraction));
  return t * t * (3 - 2 * t);
};

export function passage(
  from: number,
  to: number,
  start: number,
  instant: boolean,
) {
  if (instant || from < 0 === to < 0) return;
  const leaving = to < 0;
  const place = leaving ? from : to;
  const closeAt = leaving ? 210 : place === 0 ? 360 : 760;
  let covered = false;
  let revealedAt: number | undefined;
  return {
    place,
    leaving,
    get waiting() {
      return !leaving && revealedAt === undefined;
    },
    frame(now: number) {
      const elapsed = now - start;
      if (!covered) {
        covered = elapsed >= closeAt;
        return {
          mask: ease(
            (elapsed - closeAt + Math.min(closeAt, 255)) /
              Math.min(closeAt, 255),
          ),
          step: leaving || !place ? 0 : ease((elapsed - 360) / 395),
          hold: leaving,
          swap: false,
          done: false,
        };
      }
      // Keep the first reveal explicit. The production minifier can move a
      // deferred undefined check past the timestamp assignment.
      if (revealedAt === undefined) {
        revealedAt = now;
        return { mask: 1, step: leaving && place ? 1 : 0, hold: false, swap: !leaving, done: false };
      }
      const age = now - revealedAt;
      return {
        mask: 1 - ease(age / 380),
        step: leaving && place ? 1 - ease(age / 455) : 0,
        hold: false,
        swap: false,
        done: age >= (leaving && place ? 455 : 380),
      };
    },
  };
}
