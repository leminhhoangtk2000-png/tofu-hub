import { mailToys } from "./mailToys";
import * as T from "three";
import { workshop, gold, cream, teal, coral, wood, violet } from "./workshop";
export function mailbox(
  k: ReturnType<typeof workshop>,
  parent: T.Group,
  shell = "Original",
) {
  const { group, box, ball, cylinder } = k;
  function coin(
    parent: T.Group,
    color: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    const g = group(parent, x, y, z);
    g.rotation.x = Math.PI / 2;
    cylinder(g, color, 0, 0, 0, r, h);
  }
  const rack = group(parent, 0, 1.08, 0.23);
  box(rack, wood, 0, 0.46, 0, 1.84, 0.95, 0.73);
  box(rack, "#27534f", 0, 0.53, 0.35, 1.69, 0.88, 0.09);
  box(rack, teal, 0, 1, 0, 1.95, 0.11, 0.85);
  box(rack, gold, 0, 0.08, 0.1, 1.94, 0.065, 0.79);
  for (const s of [-1, 1]) {
    box(rack, wood, 0.86 * s, 0.53, 0.4, 0.1, 0.93, 0.12);
    ball(rack, gold, 0.86 * s, 1.1, 0.2, 0.085);
  }
  const colors = [coral, "#4c997d", violet, "#d38d28"];
  const folders = colors.map((color, i) => {
    const env = group(rack);
    box(env, cream, 0, 0, 0, 1.37, 0.86, 0.07);
    for (const s of [-1, 1]) {
      box(
        env,
        "#cf995d",
        s * 0.32,
        0.19,
        0.04,
        0.76,
        0.022,
        0.022,
        0,
        0,
        s * 0.56,
      );
      box(env, color, s * 0.59, -0.31, 0.04, 0.09, 0.13, 0.02, 0, 0, -0.37);
    }
    coin(env, color, 0, 0.018, 0.07, 0.169, 0.065);
    coin(env, gold, 0, 0.018, 0.111, 0.108, 0.028);
    ball(env, cream, 0, 0.02, 0.14, 0.045, 0.062, 0.013);
    return env;
  });
  const seals = colors.map((color, i) => {
    const seal = group(rack, (i - 1.5) * 0.408, 0.15, 0.54);
    coin(seal, gold, 0, 0, 0, 0.178, 0.08);
    coin(seal, color, 0, 0, 0.06, 0.147, 0.08);
    const line = (x: number, y: number, w: number, h: number, angle = 0) =>
      box(seal, cream, x, y, 0.113, w, h, 0.021, 0, 0, angle);
    if (i === 0) {
      line(0, 0, 0.058, 0.17, -0.68);
      line(-0.071, -0.086, 0.03, 0.034, -0.68);
    } else if (i === 1) {
      for (const sign of [-1, 1]) {
        line(0, sign * 0.067, 0.184, 0.019);
        line(sign * 0.09, 0, 0.019, 0.14);
        line(sign * 0.045, 0.027, 0.105, 0.021, sign * 0.58);
      }
    } else if (i === 2) {
      line(-0.029, 0, 0.128, 0.121, 0.22);
      line(0.075, 0.024, 0.043, 0.121, 0.22);
    } else {
      line(0, 0.047, 0.126, 0.073);
      ball(seal, cream, 0, 0.018, 0.112, 0.062, 0.05, 0.011);
      line(0, -0.047, 0.028, 0.071);
      line(0, -0.084, 0.111, 0.022);
      for (const sign of [-1, 1])
        line(sign * 0.083, 0.046, 0.025, 0.068, -sign * 0.44);
    }
    return seal;
  });
  const panel = group(rack, 0, 0.67, 0.429);
  box(panel, wood, 0, 0, 0, 1.59, 0.474, 0.077);
  box(panel, gold, -0.202, 0, 0.05, 0.99, 0.215, 0.045);
  box(panel, "#402338", -0.202, 0, 0.081, 0.91, 0.129, 0.036);
  for (const s of [-1, 1]) {
    ball(panel, cream, -0.202 + s * 0.466, 0, 0.082, 0.019);
    box(panel, gold, -0.202, s * 0.167, 0.049, 0.63, 0.018, 0.015);
  }
  const crank = group(panel, 0.54, 0, 0.073);
  coin(crank, gold, 0, 0, 0, 0.189, 0.042);
  coin(crank, "#375665", 0, 0, 0.04, 0.147, 0.056);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ball(crank, cream, 0.118 * Math.sin(a), 0.118 * Math.cos(a), 0.072, 0.014);
  }
  box(crank, gold, 0, 0.084, 0.105, 0.065, 0.22, 0.046);
  ball(crank, coral, 0, 0.163, 0.17, 0.072);
  ball(crank, cream, -0.022, 0.187, 0.226, 0.017);
  const tab = group(panel, -0.202, 0, 0.08);
  box(tab, cream, 0, 0, 0, 0.65, 0.069, 0.36);
  for (let i = 0; i < 6; i++)
    box(
      tab,
      i % 2 ? coral : teal,
      (i - 2.5) * 0.099,
      0,
      0.175,
      0.051,
      0.046,
      0.022,
    );
  const toys = mailToys(k, rack, shell);
  let key = "",
    began = 0;
  return {
    toys,
    crank,
    tab,
    panel,
    folders,
    hit(ray: T.Raycaster) {
      if (!toys.stage.visible) return false;
      return ray.intersectObject(toys.stage, true).some(({ object }) => {
        for (
          let n: T.Object3D | null = object;
          n && n !== toys.stage;
          n = n.parent
        )
          if (!n.visible) return false;
        return true;
      });
    },
    seals,
    update(
      open: boolean,
      id: string,
      pick: number,
      t: number,
      still: boolean,
      explore = false,
    ) {
      toys.update(open && !id && explore ? pick : -1, t, still);
      panel.visible = open;
      const sequence = open ? pick + "-" + id : "";
      if (sequence !== key) {
        began = t;
        key = sequence;
      }
      const u = still ? 1 : T.MathUtils.smootherstep(t - began, 0, 0.54);
      crank.rotation.z = (1 - u) * Math.PI * 2;
      tab.visible = !!id;
      tab.scale.z = 0.23 + 0.77 * Math.sin(Math.PI * u);
      folders.forEach((env, i) => {
        const active = open && pick === i;
        env.visible = !open || (active && !!id);
        env.position.set(
          active ? 0.14 * Math.sin(u * Math.PI) : (i - 1.5) * 0.045,
          active
            ? 0.58 + u * 0.97 + 0.27 * Math.sin(u * Math.PI)
            : 0.56 + i * 0.036,
          active ? 0.57 + u * 0.28 : 0.405 + i * 0.023,
        );
        env.rotation.set(
          active ? -0.17 * u : 0,
          0,
          active ? 0.08 + 0.26 * (1 - u) : 0.12 - i * 0.07,
        );
        env.scale.setScalar(active ? 1 + 0.18 * u : 0.83);
        seals[i].scale.setScalar(active ? 1.14 : 1);
        seals[i].rotation.z = active && !still ? 0.065 * Math.sin(t * 2.6) : 0;
        seals[i].position.z = active ? 0.64 : 0.54;
      });
    },
  };
}
