import * as T from "three";
import { costume, seats } from "./cast";
import { cream, gold, coral, wood, type workshop } from "./workshop";

// Keep the selected bench and its neighbours in view. The board remains
// untouched, including the running replay and the public cheer count.
export function fanLens(index: number, chess: boolean, aspect: number) {
  const side = T.MathUtils.clamp(index - 2, -2, 2);
  return {
    angle: -side * 0.092,
    pitch: 0.285,
    x: side * 0.707,
    y: 2.075,
    z: chess ? -2.76 : -2.43,
    width: Math.max(2.28, 3.19 * aspect),
  };
}

export function fanSouvenir(
  k: ReturnType<typeof workshop>,
  crowd: T.Group,
  audience: readonly string[] = seats,
) {
  const { ball, box, group, part, ring } = k;
  const root = group(crowd);
  root.visible = false;
  const plate = group(root, 0, 1.452, 0.29);
  box(plate, wood, 0, 0, 0, 0.762, 0.25, 0.086);
  box(plate, gold, 0, 0, 0.043, 0.738, 0.229, 0.039);
  box(plate, "#21524c", 0, 0, 0.067, 0.709, 0.196, 0.044);
  for (const s of [-1, 1]) {
    k.cylinder(plate, wood, 0.26 * s, 1.17, 0, 0.009, 2);
    k.cylinder(plate, gold, 0.26 * s, 0.222, 0, 0.015, 0.113);
    part(plate, ring, gold, 0.26 * s, 0.134, 0, 0.032, 0.067, 0.047);
    ball(plate, cream, 0.311 * s, 0, 0.091, 0.017);
  }
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  if (canvas) {
    canvas.width = 512;
    canvas.height = 144;
  }
  const ctx = canvas?.getContext("2d");
  const tex = ctx ? new T.CanvasTexture(canvas!) : null;
  if (tex) tex.colorSpace = T.SRGBColorSpace;
  const label = new T.Mesh(
    new T.PlaneGeometry(0.558, 0.157),
    new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  plate.add(label);
  label.position.z = 0.097;
  label.visible = !!tex;
  const tokens = audience.map((shell) => {
    const badge = group(root);
    if (shell === "Sprout") {
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        ball(
          badge,
          cream,
          0.075 * Math.sin(a),
          0.075 * Math.cos(a),
          0,
          0.055,
          0.055,
          0.029,
        );
      }
      ball(badge, gold, 0, 0, 0.029, 0.067);
    } else if (shell === "Ember") {
      ball(badge, coral, 0, 0, 0, 0.101);
      for (let j = 0; j < 2; j++)
        box(
          badge,
          cream,
          0,
          0,
          0.097,
          0.028,
          0.164,
          0.024,
          0,
          0,
          (j * Math.PI) / 2,
        );
    } else if (shell === "Lunar") {
      ball(badge, "#ffbe43", -0.065, -0.062, 0, 0.063, 0.047, 0.031);
      box(badge, gold, -0.017, 0.02, 0, 0.029, 0.178, 0.029);
      box(badge, gold, 0.026, 0.088, 0, 0.117, 0.046, 0.039, 0, 0, -0.38);
    } else if (shell === "Bubble") {
      for (const [x, y, size] of [
        [-0.043, -0.03, 0.074],
        [0.051, 0.067, 0.045],
        [0.068, -0.056, 0.029],
      ]) {
        part(badge, ring, "#78edff", x, y, 0, size, size, 0.087);
        ball(badge, cream, x - size * 0.61, y + size * 0.65, 0.013, 0.015);
      }
    } else if (shell === "Volt") {
      for (const s of [-1, 1])
        ball(badge, cream, s * 0.078, 0.045, 0, 0.06, 0.074, 0.025);
      ball(badge, gold, 0, 0, 0.028, 0.066, 0.093, 0.052);
      box(badge, wood, 0, -0.01, 0.08, 0.112, 0.031, 0.018);
    } else if (shell === "Original") {
      box(badge, cream, 0, 0, 0, 0.22, 0.19, 0.1);
      box(badge, coral, 0, 0, 0.057, 0.176, 0.14, 0.037);
      for (const s of [-1, 1])
        ball(badge, cream, s * 0.035, 0, 0.081, 0.014, 0.028, 0.01);
    } else {
      for (let i = 0; i < 3; i++) {
        const arm = group(badge);
        arm.rotation.z = (i * Math.PI) / 3;
        box(arm, cream, 0, 0, 0, 0.026, 0.219, 0.028);
        for (const s of [-1, 1]) ball(arm, "#83d9ff", 0, 0.106 * s, 0, 0.025);
      }
    }
    return badge;
  });
  const sparks = Array.from({ length: 11 }, (_, i) => {
    const g = group(root);
    for (const dir of [0, Math.PI / 2])
      box(g, i % 2 ? cream : gold, 0, 0, 0, 0.017, 0.076, 0.021, 0, 0, dir);
    return g;
  });
  let greeting = 0,
    started = -Infinity;
  let seat = -1,
    at = 0;
  function update(selected: number, t: number, still: boolean, count: number) {
    root.visible = selected >= 0 && selected < audience.length;
    if (!root.visible) {
      seat = -1;
      started = -Infinity;
      return;
    }
    if (selected !== seat) {
      greeting = count;
      started = -Infinity;
      seat = selected;
      at = t;
      root.position.x = (seat - 2) * 0.79;
      tokens.forEach((g, i) => (g.visible = i === seat));
      if (ctx && tex) {
        ctx.clearRect(0, 0, 512, 144);
        ctx.font = "900 111px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = cream;
        ctx.fillText(costume(audience[seat]).name, 256, 70, 497);
        tex.needsUpdate = true;
      }
    }
    if (greeting !== count) {
      greeting = count;
      started = still && Number.isFinite(started) ? -Infinity : t;
    }
    const elapsed = still && Number.isFinite(started) ? 0.52 : t - started;
    const beat = T.MathUtils.clamp(elapsed / 1.24, 0, 1);
    const pulse = beat >= 1 ? 0 : Math.sin(Math.PI * beat);
    sparks.forEach((g, i) => {
      const a = (i * Math.PI) / 10;
      g.visible = pulse > 0;
      if (!g.visible) return;
      const r = 0.22 + 0.39 * beat;
      g.position.set(r * Math.cos(a), 0.706 + r * Math.sin(a), 0.385);
      g.rotation.z = a + beat * 3;
      g.scale.setScalar(pulse);
    });
    const age = t - at,
      u = still ? 1 : T.MathUtils.smootherstep(age, 0, 0.52);
    const pop = Math.sin(u * Math.PI);
    plate.rotation.x = still
      ? 0
      : -0.96 * (1 - u) + 0.215 * Math.sin(age * 16) * Math.exp(-age * 3.7);
    plate.scale.setScalar(0.01 + 0.99 * u + 0.13 * pop);
    const badge = tokens[seat];
    badge.position.set(
      -0.407,
      1.445 + 0.12 * pop + (still ? 0 : 0.033 * Math.sin(3 * age)),
      0.438,
    );
    badge.rotation.set(
      -0.19,
      0,
      still ? 0 : 0.23 * Math.sin(3.5 * age) + pop * 0.49,
    );
    badge.scale.setScalar(u + 0.3 * pop + 0.36 * pulse);
    return pulse ? beat : undefined;
  }
  return {
    root,
    plate,
    tokens,
    hit(ray: T.Raycaster) {
      return (
        root.visible &&
        plate.scale.x > 0.5 &&
        (ray.intersectObject(plate, true).length > 0 ||
          ray.intersectObject(tokens[seat], true).length > 0)
      );
    },
    update,
    dispose() {
      label.material.dispose();
      label.geometry.dispose();
      tex?.dispose();
    },
  };
}
