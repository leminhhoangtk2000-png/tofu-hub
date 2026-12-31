import * as T from "three";
import { workshop, cream, wood, gold, teal, coral } from "./workshop";
const ink = "#38263f";
export function checkRail(k: ReturnType<typeof workshop>, desk: T.Group) {
  const { group, ball, cylinder, part, cone, ring, box } = k;
  const root = group(desk, 0.86, 2.64, -0.92);
  const spacing = 0.586;
  for (const sign of [-1, 1]) {
    const x = sign * 1.184;
    cylinder(root, wood, x, -0.48, 0, 0.041, 1.63);
    cylinder(root, gold, x, -1.235, 0, 0.103, 0.074);
    ball(root, gold, x, 0.338, 0, 0.082);
  }
  const rack = group(root);
  rack.rotation.x = -0.51;
  box(rack, wood, 0, 0.318, 0.124, 2.47, 0.094, 0.09);
  box(rack, gold, 0, 0.34, 0.166, 2.47, 0.031, 0.031);
  const clips = Array.from({ length: 4 }, (_, i) => {
    const tab = group(rack, (i - 1.5) * spacing, 0, 0.16);
    box(
      tab,
      [teal, coral, "#8975c4", "#bd413d"][i],
      0,
      -0.032,
      0,
      0.536,
      0.648,
      0.073,
    );
    box(tab, cream, 0, -0.027, 0.047, 0.488, 0.583, 0.038);
    box(tab, gold, 0, 0.274, 0.069, 0.153, 0.165, 0.094);
    ball(tab, wood, 0, 0.28, 0.125, 0.039);
    if (i === 0) {
      const pen = group(tab, 0, -0.024, 0.105);
      pen.rotation.z = -0.65;
      cylinder(pen, gold, 0, 0, 0, 0.055, 0.262);
      cylinder(pen, coral, 0, 0.152, 0, 0.057, 0.06);
      part(pen, cone, ink, 0, -0.169, 0, 0.052, 0.093, 0.052, Math.PI);
    } else if (i === 1) {
      box(tab, teal, 0, -0.024, 0.099, 0.359, 0.257, 0.048);
      box(tab, ink, -0.073, 0.118, 0.094, 0.132, 0.066, 0.052);
      ball(tab, ink, 0, -0.025, 0.119, 0.111, 0.111, 0.047);
      ball(tab, cream, -0.018, 0.001, 0.162, 0.046);
    } else if (i === 2) {
      box(tab, ink, 0, -0.02, 0.084, 0.352, 0.264, 0.05);
      for (let j = 0; j < 3; j++)
        box(
          tab,
          cream,
          0,
          0.041 - j * 0.061,
          0.122,
          j === 2 ? 0.146 : 0.245,
          0.028,
          0.018,
        );
    } else {
      ball(tab, coral, 0, 0.032, 0.105, 0.107);
      box(tab, ink, 0, -0.104, 0.112, 0.296, 0.077, 0.08);
    }
    const tick = group(tab, 0.163, -0.236, 0.125);
    ball(tick, "#176c53", 0, 0, 0, 0.104, 0.104, 0.043);
    box(tick, cream, -0.032, -0.012, 0.051, 0.024, 0.071, 0.02, 0, 0, 0.71);
    box(tick, cream, 0.022, 0.002, 0.051, 0.024, 0.122, 0.02, 0, 0, -0.61);
    return { tab, tick };
  });
  const lamp = group(rack, 0, 0.38, 0.19);
  box(lamp, ink, 0, 0.018, 0, 0.292, 0.12, 0.16);
  ball(lamp, gold, 0, 0.107, 0, 0.088);
  part(lamp, cone, teal, 0, -0.069, 0.076, 0.206, 0.199, 0.197);
  cylinder(lamp, gold, 0, -0.168, 0.077, 0.213, 0.038);
  ball(lamp, cream, 0, -0.19, 0.08, 0.097);
  const glow = new T.Mesh(
    new T.ConeGeometry(0.327, 0.64, 24, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffe899,
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  glow.position.set(0, -0.487, 0.14);
  lamp.add(glow);
  const point = new T.Vector3(),
    normal = new T.Vector3(),
    plane = new T.Plane();
  let x = -1.5 * spacing,
    last = -1;
  return {
    root,
    lamp,
    clips,
    target(ray: T.Raycaster) {
      rack.getWorldPosition(point);
      normal.set(0, 0, 1).transformDirection(rack.matrixWorld);
      plane.setFromNormalAndCoplanarPoint(normal, point);
      if (!ray.ray.intersectPlane(plane, point)) return -1;
      rack.worldToLocal(point);
      return T.MathUtils.clamp(Math.round(point.x / spacing + 1.5), 0, 3);
    },
    update(
      page: number | undefined,
      complete: boolean[],
      t: number,
      reduced: boolean,
    ) {
      root.visible = page !== undefined;
      if (!root.visible) {
        last = -1;
        return;
      }
      const dt = t - last;
      const target = (page - 1.5) * spacing;
      x += (target - x) * (reduced || last < 0 ? 1 : 1 - Math.exp(-dt * 16));
      last = t;
      lamp.position.x = x;
      lamp.rotation.z = reduced
        ? 0
        : T.MathUtils.clamp((x - target) * 0.23, -0.2, 0.2);
      clips.forEach(({ tab, tick }, i) => {
        tick.visible = !!complete[i];
        const weight = Math.max(0, 1 - Math.abs(tab.position.x - x) / spacing);
        tab.position.y = -0.074 * weight;
        tab.position.z = 0.16 + 0.076 * weight;
        tab.rotation.z = (1 - weight) * (i % 2 ? 0.041 : -0.056);
      });
    },
    dispose() {
      glow.geometry.dispose();
      glow.material.dispose();
    },
  };
}
