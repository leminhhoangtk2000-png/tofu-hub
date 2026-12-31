import * as T from "three";
import { cream, coral, gold, type workshop } from "./workshop";

export function visitGift(k: ReturnType<typeof workshop>) {
  const { root, group, ball, part, box, ring } = k;
  const site = group(root);
  site.visible = false;
  const flower = group(site),
    bubble = group(site),
    star = group(site);
  for (let j = 0; j < 5; j++) {
    const a = j * Math.PI * 0.4,
      x = Math.cos(a),
      y = Math.sin(a);
    ball(flower, cream, 0.131 * x, 0.131 * y, 0, 0.091, 0.094, 0.058);
    box(star, gold, 0.096 * x, 0.096 * y, 0, 0.204, 0.109, 0.088, 0, 0, a);
  }
  ball(flower, "#ff9a28", 0, 0, 0.05, 0.087);
  ball(star, cream, 0, 0, 0.05, 0.058);
  part(bubble, ring, "#91ebff", 0, 0, 0, 0.204, 0.204, 0.181);
  part(bubble, ring, "#fdd5ef", 0, 0, -0.025, 0.184, 0.184, 0.14);
  ball(bubble, cream, -0.093, 0.117, 0.03, 0.05, 0.033, 0.032);
  ball(bubble, cream, -0.13, 0.049, 0.031, 0.024);
  const sparks = Array.from({ length: 6 }, (_, i) => {
    const g = group(root);
    ball(g, i % 2 ? cream : coral, 0, 0, 0, 0.038);
    g.visible = false;
    return g;
  });
  function update(
    pair: number,
    source: T.Group | undefined,
    dest: T.Group | undefined,
    age: number,
    still: boolean,
    compact: boolean,
  ) {
    const visible = source && dest && age >= 0 && (age < 1.43 || still);
    site.visible = !!visible;
    for (const spark of sparks) spark.visible = false;
    if (!visible) return;
    flower.visible = pair === 0;
    bubble.visible = pair === 1;
    star.visible = pair === 2;
    const bearing = compact || pair === 2 ? 0 : pair === 0 ? 0.325 : -0.325;
    const u = still ? 0.5 : T.MathUtils.smootherstep(age, 0.08, 0.86);
    const amount = still
      ? 1
      : T.MathUtils.smoothstep(age, 0, 0.19) -
        T.MathUtils.smoothstep(age, 0.77, 0.96);
    const arc = Math.sin(u * Math.PI);
    site.position.lerpVectors(source.position, dest.position, 0.22 + 0.56 * u);
    site.position.y +=
      (compact ? 0.67 : 0.79) + arc * (pair === 1 ? 0.74 : 0.57);
    site.position.z -= 0.16 * arc;
    site.rotation.set(
      compact || pair === 2 ? -0.76 : -1.01,
      bearing,
      u * (pair === 1 ? 0.58 : Math.PI * 2),
      "YXZ",
    );
    site.scale.setScalar(amount);
    const burst = still ? 0 : T.MathUtils.smoothstep(age, 0.77, 1.39);
    if (burst > 0 && burst < 1)
      sparks.forEach((g, i) => {
        const a = (i * Math.PI) / 3;
        g.visible = true;
        g.position.copy(site.position);
        g.position.x += Math.cos(a) * burst * 0.431;
        g.position.y += 0.34 * burst;
        g.position.z += Math.sin(a) * burst * 0.431;
        g.scale.setScalar(Math.sin(burst * Math.PI));
      });
  }
  return { site, sparks, update };
}
