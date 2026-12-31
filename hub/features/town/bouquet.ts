import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = T.MathUtils.smootherstep;
const tau = 2 * Math.PI;

export function gardenGift(k: Kit, scene: T.Group, beds: T.Group, pets: Pet[]) {
  const { group, ball, cylinder, part, ring } = k;
  const root = group(scene),
    bunch = group(root);
  root.visible = false;
  const flowers = ["#ff637c", cream, "#ffab32", "#cd99ff", "#fff5de"].map(
    (color, i) => {
      const stem = group(bunch);
      stem.rotation.z = [0, 0.64, -0.68, 0.34, -0.31][i];
      stem.rotation.x = [-0.24, 0.16, 0.12, 0.57, 0.6][i];
      const h = [0.54, 0.4, 0.43, 0.34, 0.33][i];
      cylinder(stem, "#407b42", 0, h / 2 - 0.13, 0, 0.017, h + 0.26);
      const head = group(stem, 0, h, 0);
      head.rotation.x = -0.53;
      for (let p = 0; p < 7; p++) {
        const a = (tau * p) / 7;
        ball(
          head,
          color,
          0.099 * Math.sin(a),
          0.099 * Math.cos(a),
          0,
          0.068,
          0.068,
          0.049,
        );
      }
      ball(head, gold, 0, 0, 0.042, 0.078);
      ball(head, cream, -0.022, 0.027, 0.11, 0.023);
      return head;
    },
  );
  for (const s of [-1, 1]) {
    const leaf = group(bunch, s * 0.16, 0.13, -0.04);
    leaf.rotation.z = -s * 1.08;
    ball(leaf, "#519356", 0, 0.06, 0, 0.078, 0.205, 0.046);
    part(
      bunch,
      ring,
      "#c03649",
      s * 0.118,
      0.01,
      0.105,
      0.094,
      0.069,
      0.055,
      0,
      0,
      s * 0.4,
    );
    const ribbon = group(bunch, s * 0.073, -0.08, 0.11);
    ribbon.rotation.z = s * 0.44;
    ball(ribbon, "#eb4d59", 0, -0.04, 0, 0.038, 0.127, 0.022);
  }
  ball(bunch, "#f66465", 0, 0, 0.121, 0.061);
  const petals = Array.from({ length: 12 }, (_, i) => {
    const g = group(root);
    ball(g, [cream, "#ff7095", "#ffbd3d"][i % 3], 0, 0, 0, 0.053, 0.082, 0.023);
    return g;
  });
  let at = -Infinity,
    direction = 1;
  const point = new T.Vector3();
  function stop() {
    root.visible = false;
    at = -Infinity;
  }
  return {
    root,
    bunch,
    stop,
    reset() {
      stop();
      direction = 1;
    },
    snapshot: () => ({ at, direction }),
    restore(s: { at: number; direction: number }) {
      ({ at, direction } = s);
    },
    give(t: number, still: boolean, side = 0) {
      if (!still && t - at < 2.1) return false;
      direction = side || -direction;
      at = t;
      return true;
    },
    pick(ray: T.Raycaster) {
      if (!scene.visible) return 0;
      if (root.visible && bunch.scale.x > 0.35) {
        bunch.localToWorld(point.set(0, 0.23, 0));
        if (ray.ray.distanceSqToPoint(point) < 0.16) return -direction;
      }
      if (beds.scale.x < 0.68) return 0;
      for (const s of [-1, 1]) {
        beds.localToWorld(point.set(s * 1.32, 0.32, 0.18));
        if (ray.ray.distanceSqToPoint(point) < 0.115) return s;
      }
      return 0;
    },
    animate(
      t: number,
      focus: boolean,
      still: boolean,
      ambientAge: number,
      prop: T.Group,
      amount: number,
    ) {
      const age = focus
        ? still && Number.isFinite(at)
          ? 2.55
          : t - at
        : ambientAge;
      root.visible = age >= 0 && age < 5.6;
      if (!root.visible) return;
      const s = focus ? direction : -1;
      const gather = ease(age, 0, 0.97),
        pass = ease(age, 1.25, 2.18);
      const fade = 1 - ease(age, 4.62, 5.6);
      const arc = Math.sin(Math.PI * pass);
      const hop = still ? 0 : Math.abs(Math.sin(tau * ease(age, 2.13, 3.22)));
      const x = s * (1.28 - 1.13 * gather - 0.3 * pass);
      const y = 0.22 + 0.435 * gather + 0.29 * arc + (s < 0 ? 0.18 * hop : 0);
      bunch.position.set(x, y, 0.49);
      bunch.rotation.set(
        -0.18,
        0.24 * Math.sin(age * 3),
        s * (0.62 * (1 - gather) - 0.19 * arc + 0.17 * pass),
      );
      bunch.scale.setScalar(amount * fade * ease(age, 0, 0.48));
      flowers.forEach((h, i) =>
        h.scale.setScalar(
          0.05 + 0.95 * ease(age, 0.1 + i * 0.115, 0.52 + i * 0.115),
        ),
      );
      const land = ease(age, 0.24, 1.33) * fade;
      prop.position.lerp(point.set(x, y + 1.14 + 0.16 * arc, 0.49), land);
      prop.rotation.z *= 1 - land;
      for (const wing of prop.children) wing.rotation.y *= 1 - 0.56 * land;
      for (let n = 0; n < 2; n++) {
        const pet = pets[n],
          a = pet.actor,
          d = n ? 1 : -1,
          giver = d === s;
        const lean = giver ? Math.sin(Math.PI * gather) : 0;
        a.position.x += d * (0.16 * lean + 0.182 * gather) * fade;
        a.position.y += fade * (n ? 0.214 * hop : 0.065 * arc - 0.046 * lean);
        a.rotation.y = T.MathUtils.lerp(
          a.rotation.y,
          d * (1.1 * lean - 0.51),
          fade,
        );
        pet.signal(lean > 0.54 ? d : -d);
        pet.look((x - d * 0.76) * 0.4, -0.12 + 0.18 * arc);
        pet.emote(age > 1.79 ? "happy" : "curious");
        a.userData.action = giver ? "pick-flowers" : "receive-flowers";
      }
      petals.forEach((g, i) => {
        const u = (age - 2.04 - 0.041 * i) / 1.92,
          a = (tau * i) / 12;
        g.visible = !still && u > 0 && u < 1;
        if (!g.visible) return;
        const r = 0.15 + u * 1.37;
        g.position.set(
          -s * 0.15 + Math.cos(a) * r,
          0.92 + u * (3.86 + 0.62 * Math.sin(a)) - 4.53 * u * u,
          0.52 + 0.38 * Math.sin(a) * u,
        );
        g.rotation.set(u * 8 + a, u * 6, a + u * 5);
        g.scale.setScalar(Math.sin(Math.PI * u));
      });
    },
  };
}
