import * as T from "three";
import { cream, gold, teal, coral, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;

// A pair of enamel lobes on a shared hinge. Each inlay sits ahead of the
// previous one so the edge stays gold even at the widest wing angle.
export function paintWings(k: Kit, cart: T.Group, compact: boolean) {
  const { box, group, ball, root, part, sphere } = k;
  const moth = group(root),
    home = group(cart, compact ? -0.38 : 0, 2.52, 0);
  // Keep the hit targets clear of the rocking cart and fluttering body.
  const handle = group(root),
    perch = group(root);
  cart.localToWorld(handle.position.set(0, 1.58, 0.05));
  const wings = [-1, 1].map((s) => {
    const pivot = group(moth);
    for (const upper of [true, false]) {
      const lobe = group(
        pivot,
        s * (upper ? 0.27 : 0.201),
        upper ? 0.19 : -0.128,
        0,
      );
      lobe.rotation.z = s * (upper ? -0.86 : 0.58);
      lobe.scale.setScalar(upper ? 1 : 0.74);
      for (const [c, z, r] of [
        ["#572745", 0, 1],
        [gold, 0.022, 0.94],
        [upper ? coral : teal, 0.041, 0.81],
      ] as const)
        ball(lobe, c, 0, 0, z, 0.216 * r, 0.352 * r, 0.055);
      ball(lobe, cream, 0, 0.13, 0.101, 0.086, 0.116, 0.015);
      for (const j of [-1, 1])
        ball(lobe, "#fff2a8", j * 0.104, -0.012, 0.102, 0.031);
      k.bakeStatic(lobe);
    }
    box(
      moth,
      "#512639",
      s * 0.078,
      0.242,
      0,
      0.02,
      0.23,
      0.025,
      0,
      0,
      -s * 0.53,
    );
    ball(moth, gold, s * 0.134, 0.349, 0, 0.045);
    return pivot;
  });
  ball(moth, "#512639", 0, 0, 0.081, 0.074, 0.303, 0.074);
  ball(moth, "#47213b", 0, 0.171, 0.092, 0.092);
  ball(moth, cream, -0.032, 0.209, 0.17, 0.026);
  const drops = Array.from({ length: 10 }, (_, j) => {
    const dot = group(root);
    part(
      dot,
      sphere,
      [gold, coral, cream, teal][j % 4],
      0,
      0,
      0,
      0.062,
      0.105,
      0.055,
      0,
      0,
      j * 0.52,
    );
    return dot;
  });
  const origin = new T.Vector3(),
    dest = new T.Vector3();
  let selected = "",
    launched = -10,
    hover = false,
    slot = -1,
    landed = false;
  function path(out: T.Vector3, p: number) {
    const lift = Math.sin(p * Math.PI);
    out.lerpVectors(origin, dest, T.MathUtils.smootherstep(p, 0, 1));
    out.y += lift * (1.55 + 0.45 * Math.sin(3 * Math.PI * p));
    out.x += lift * Math.cos(2 * Math.PI * p) * 0.73;
    out.z += lift * 0.89;
  }
  function reset() {
    selected = "";
    slot = -1;
    landed = false;
  }
  return {
    moth,
    handle,
    perch,
    restore(id: string) {
      selected = id;
      launched = -10;
    },
    get selected() {
      return selected;
    },
    get departure() {
      return selected ? launched : -Infinity;
    },
    get ready() {
      return landed ? slot : -1;
    },
    hover(on: boolean) {
      hover = on;
    },
    launch(ids: string[], t: number) {
      const available = ids.slice(0, 3);
      if (!available.length || !cart.visible) return;
      slot = (available.indexOf(selected) + 1) % available.length;
      selected = available[slot];
      origin.copy(moth.position);
      launched = t;
      landed = false;
    },
    update(
      t: number,
      still: boolean,
      active: boolean,
      ids: string[],
      places: T.Group[],
    ) {
      const show = active && cart.visible && ids.length > 0;
      moth.visible = show;
      slot = selected ? ids.indexOf(selected) : -1;
      if (!show || slot < 0 || slot >= 3 || !places[slot]?.visible) reset();
      if (!show) hover = false;
      if (slot < 0) home.getWorldPosition(origin);
      const p = still ? 1 : T.MathUtils.clamp((t - launched) / 1.54, 0, 1);
      if (slot >= 0) {
        const x=places[slot].position.x;
        dest.set(
          x===0 ? 1.21 : Math.sign(x)*.81,
          x===0 ? 3.62 : 3.21,
          0.36,
        );
        places[slot].localToWorld(dest);
        perch.position.copy(dest);
        path(moth.position, p);
      } else moth.position.copy(origin);
      landed = slot >= 0 && p === 1;
      const flying = slot >= 0 && !landed;
      const flap = still ? 0 : Math.sin(t * (flying ? 21 : hover ? 14 : 5));
      moth.position.y += still ? 0 : 0.048 * Math.sin(t * 3);
      moth.rotation.set(
        compact ? -0.42 : -0.28,
        0,
        still
          ? -0.13
          : 0.17 * Math.sin(4 * t) + (flying ? 0.32 * Math.sin(p * 6.28) : 0),
      );
      moth.scale.setScalar(
        (compact ? 0.84 : 0.77) * (hover || flying ? 1.19 : 1),
      );
      wings.forEach(
        (wing, i) => (wing.rotation.y = (i ? 1 : -1) * (0.46 + 0.43 * flap)),
      );
      drops.forEach((g, j) => {
        const q = p - 0.034 * (j + 1);
        g.visible = show && flying && q > 0;
        if (!g.visible) return;
        path(g.position, q);
        g.position.y -= j * j * 0.006;
        g.scale.setScalar((1 - j * 0.077) * Math.min(1, 6 * (1 - p)));
      });
      cart.rotation.z = still
        ? 0
        : (hover ? 0.025 * Math.sin(t * 9) : 0) +
          (flying ? 0.12 * Math.sin(p * 18) * Math.max(0, 1 - 3 * p) : 0);
    },
  };
}
