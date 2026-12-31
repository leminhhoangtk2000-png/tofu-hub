import * as T from "three";
import { cream, gold, coral, type workshop } from "./workshop";
import type { Podium } from "./feed";

// The rehearsal bell belongs to the room so it can finish swinging across
// the switch from an empty leaderboard to an explicitly marked exhibition.
export function ceremonyBell(k: ReturnType<typeof workshop>) {
  const { group, root, part, ring, ball, cylinder, cone } = k;
  const mount = group(root, 0, 2.67, 1.46);
  mount.visible = false;
  const bell = group(mount);
  const lip = new T.LatheGeometry(
    [
      [0.016, -0.119],
      [0.203, -0.163],
      [0.36, -0.242],
      [0.474, -0.42],
      [0.49, -0.613],
      [0.55, -0.778],
      [0.67, -0.918],
      [0.67, -0.974],
      [0.596, -0.974],
      [0.477, -0.797],
      [0.402, -0.516],
      [0.016, -0.46],
    ].map(([x, y]) => new T.Vector2(x, y)),
    40,
  );
  part(bell, lip, "#f7ac36", 0, 0, 0, 1);
  part(bell, ring, gold, 0, -0.945, 0, 0.66, 0.66, 0.66, Math.PI / 2);
  part(bell, ring, gold, 0, -0.758, 0, 0.55, 0.55, 0.55, Math.PI / 2);
  part(bell, ring, coral, 0, 0, 0, 0.148);
  ball(bell, "#49273e", 0, -0.54, 0.422, 0.377, 0.234, 0.109);
  for (const s of [-1, 1]) {
    part(
      bell,
      cone,
      gold,
      s * 0.333,
      -0.236,
      0,
      0.181,
      0.39,
      0.175,
      0,
      0,
      -s * 0.23,
    );
    ball(bell, cream, s * 0.13, -0.53, 0.528, 0.041, 0.071, 0.024);
    ball(bell, coral, s * 0.233, -0.596, 0.5, 0.048, 0.023, 0.024);
  }
  const tassel = group(bell, 0, -0.68, 0);
  cylinder(tassel, coral, 0, -0.285, 0, 0.045, 0.56);
  ball(tassel, "#d0383c", 0, -0.532, 0, 0.15);
  cylinder(tassel, gold, 0, -0.663, 0, 0.103, 0.075);
  for (let i = -2; i <= 2; i++)
    part(
      tassel,
      cone,
      coral,
      i * 0.046,
      -0.754,
      0,
      0.057,
      0.23,
      0.06,
      0,
      0,
      i * 0.098,
    );
  const rays = [-1, 1].flatMap((side) =>
    [0.24, 0.76].map((a) => {
      const ray = group(mount, side * 0.72, -0.495, 0);
      ray.rotation.z = -side * (Math.PI / 2 - a);
      ball(ray, cream, 0, 0.185, 0, 0.034, 0.134, 0.034);
      return ray;
    }),
  );
  let ringing = -Infinity,
    ready = false;
  function update(d: Podium | null, t: number, still: boolean, rise: number) {
    const available = !!d?.previewBell && !d.lineup.length;
    if (ready && d?.lineup[0]?.credit?.sample) ringing = t;
    if (!d?.lineup[0]?.credit?.sample || still) ringing = -Infinity;
    ready = available;
    const age = t - ringing;
    mount.visible = rise > 0 && (ready || age < 0.56);
    if (!mount.visible) return;
    const exit = ready ? 0 : T.MathUtils.smootherstep(age, 0.16, 0.56);
    const sway = still
      ? 0
      : ready
        ? 0.128 * Math.sin(2.4 * t)
        : 0.58 * Math.sin(age * 20) * Math.exp(-age * 2);
    bell.rotation.z = sway;
    tassel.rotation.z = still
      ? 0
      : ready
        ? 0.115 * Math.sin(2.4 * t - 0.7)
        : -0.66 * Math.sin(age * 20);
    const pulse = still ? 1 : ready ? Math.max(0, Math.sin(t * 2.4)) ** 5 : 1;
    for (const ray of rays) ray.scale.setScalar(0.001 + pulse);
    mount.position.y =
      2.67 + 0.94 * exit + (still ? 0 : 0.066 * Math.sin(2.4 * t));
    mount.scale.setScalar((1 - exit) * rise);
  }
  return {
    mount,
    bell,
    tassel,
    update,
    hit(ray: T.Raycaster) {
      return (
        ready && mount.visible && ray.intersectObject(mount, true).length > 0
      );
    },
  };
}
