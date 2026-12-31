import { usher } from "./walkTheatre";
import * as T from "three";
import { workshop, wood, cream, coral, gold, teal } from "./workshop";
import { costume } from "./cast";

export function lantern(parent: T.Group) {
  const k = workshop(),
    { root, group, cylinder, box, ball, ring, part, companion } = k;
  parent.add(root);
  const c = costume("Sprout");
  const guide = companion(root, c.color, 0.8, 2, c.shell);
  cylinder(root, wood, 0.14, -0.103, 0, 0.919, 0.135, 0.445);
  cylinder(root, gold, 0.14, -0.026, 0, 0.93, 0.043, 0.45);
  guide.actor.rotation.y = 0.29;
  const pole = group(root, 0.61, 0.38, 0);
  cylinder(pole, wood, 0, 0.64, 0, 0.037, 1.38);
  box(pole, gold, 0.201, 1.29, 0, 0.55, 0.064, 0.071);
  const cage = group(pole, 0.37, 1.27, 0);
  part(cage, ring, gold, 0, -0.119, 0, 0.107);
  cylinder(cage, coral, 0, -0.24, 0, 0.215, 0.078);
  cylinder(cage, coral, 0, -0.795, 0, 0.212, 0.085);
  for (const sign of [-1, 1])
    cylinder(cage, gold, sign * 0.205, -0.52, 0, 0.028, 0.517);
  ball(cage, teal, 0, -0.52, 0, 0.203, 0.284, 0.19);
  const glow = group(cage);
  ball(glow, cream, 0, -0.52, 0, 0.23, 0.289, 0.205);
  cylinder(cage, gold, 0, -0.969, 0, 0.048, 0.214);
  const motes = Array.from({ length: 4 }, () => {
    const p = group(cage);
    ball(p, cream, 0, 0, 0, 0.042);
    return p;
  });
  // Five brass bezels on the guide's plinth. The flower at the current
  // stop opens towards the reader, including during a solo detour.
  const garland = group(root, 0.14, -0.16, 0.4);
  const flowers = Array.from({ length: 5 }, (_, i) => {
    const bud = group(garland);
    ball(bud, wood, 0, 0, 0, 0.19, 0.19, 0.07);
    part(bud, ring, gold, 0, 0, 0.055, 0.158);
    const bloom = group(bud, 0, 0, 0.09);
    for (let j = 0; j < 5; j++) {
      const a = (2 * Math.PI * j) / 5;
      ball(
        bloom,
        cream,
        0.091 * Math.sin(a),
        0.091 * Math.cos(a),
        0,
        0.066,
        0.068,
        0.037,
      );
    }
    ball(bloom, coral, 0, 0, 0.036, 0.069);
    ball(bud, teal, 0, 0, 0.06, 0.107, 0.107, 0.036);
    return { bud, bloom };
  });
  k.finish();
  let last = "",
    since = 0;
  return {
    root,
    glow,
    flowers,
    guide,
    update(
      id: string,
      following: boolean,
      camera: T.OrthographicCamera,
      w: number,
      h: number,
      t: number,
      reduced: boolean,
      stop?: { pos: number; count: number },
      arrival = 2,
    ) {
      const px = (2 * camera.right) / w,
        size = Math.min(62, w * 0.126, h * 0.068, 0.302 / px);
      const portrait = w / h < 0.84;
      const short = portrait && h < 720;
      const x = portrait ? -w * 0.5 + size * 1.31 : -w * 0.409;
      const y = short
        ? 93 - h * 0.5
        : portrait
          ? -Math.min(h * 0.325, h * 0.5 - 161)
          : -h * 0.311;
      const { travel, step } = usher(arrival, reduced);
      const moving = travel < 1;
      const walkX = T.MathUtils.lerp(-size * 1.08, x, travel);
      const walkY = T.MathUtils.lerp(-h * 0.112 - size * 0.8, y, travel);
      root.position
        .set(walkX * px, walkY * px, moving ? -camera.near - 0.032 : -24.69)
        .applyMatrix4(camera.matrixWorld);
      root.quaternion.copy(camera.quaternion);
      root.scale.set(size * px, size * px, moving ? 0.03 : size * px);
      guide.walk(moving, travel * 5);
      guide.actor.rotation.y = 0.29 - step * 1.12;
      garland.visible = !moving;
      pole.position.y = 0.38 + step * 0.15;
      if (id !== last) {
        last = id;
        since = t;
      }
      const hop = reduced
        ? 0
        : Math.sin(Math.PI * T.MathUtils.smootherstep(t - since, 0, 0.62));
      flowers.forEach(({ bud, bloom }, i) => {
        bud.visible = !!stop && i < stop.count;
        if (!bud.visible) return;
        const focus = i === stop.pos;
        bud.position.x = (i - (stop.count - 1) / 2) * 0.411;
        bud.position.y =
          -0.035 * Math.cos(i * 1.57) + (focus ? 0.055 * hop : 0);
        bloom.visible = focus;
        bloom.rotation.z = hop * 0.8;
        bloom.scale.setScalar(1 + hop * 0.48);
      });
      guide.look(following ? 0.42 : -0.12, following ? 0.44 : 0);
      guide.signal(following && !moving ? 1 : 0);
      guide.actor.position.y = hop * 0.174;
      guide.emote(following ? "happy" : "curious");
      pole.rotation.z = -0.085 + hop * 0.13;
      cage.rotation.z = reduced ? 0 : 0.114 * Math.sin(t * 3) - hop * 0.31;
      glow.visible = following;
      motes.forEach((g, i) => {
        g.visible = following && !reduced;
        const a = t * 1.91 + i * 1.58;
        g.position.set(0.34 * Math.cos(a), -0.45 + 0.43 * Math.sin(a), 0.17);
      });
      k.moves.forEach((move) => move(reduced ? 0 : t));
    },
    dispose() {
      parent.remove(root);
      k.dispose();
    },
  };
}
