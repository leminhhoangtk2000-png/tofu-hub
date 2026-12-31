import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;

// Close-up sewing stays on the moving part, including in the photo booth.
export function embellish(k: Kit, pet: Pet) {
  const { face, hinges } = pet,
    shell = pet.actor.userData.shell;
  const { group, part, sphere, ball, ring } = k;
  const trim = group(face);
  trim.name = "shell-trim";
  const sky = "#70cdec",
    mint = "#82eed2";
  function stitch(
    parent: T.Group,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
  ) {
    part(parent, sphere, color, x, y, z, w, h, w * 0.86, 0, 0, angle);
  }
  function jewel(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    color = gold,
  ) {
    stitch(parent, color, x, y, z, r * 0.32, r);
    stitch(parent, color, x, y, z, r * 0.28, r * 0.84, Math.PI / 2);
    ball(parent, cream, x, y, z + r * 0.23, r * 0.19);
  }
  for (const s of [-1, 1]) {
    const pivot = hinges[s === -1 ? 0 : 1];
    if (!pivot) continue;
    const a = group(
      pivot,
      -pivot.position.x,
      -pivot.position.y,
      -pivot.position.z,
    );
    switch (shell) {
      case "Frost": {
        const ear = group(a, s * 0.292, 0.83, 0.109);
        ear.rotation.z = -s * 0.17;
        for (let i = 0; i < 22; i++) {
          const t = (i * Math.PI) / 11;
          stitch(
            ear,
            cream,
            0.074 * Math.sin(t),
            0.269 * Math.cos(t),
            0.031,
            0.007,
            0.016,
            Math.atan2(0.074 * Math.cos(t), 0.269 * Math.sin(t)),
          );
        }
        if (s === 1) {
          const bow = group(ear, -0.02, -0.249, 0.085);
          bow.rotation.z = -0.22;
          for (const d of [-1, 1]) {
            stitch(
              bow,
              "#448ec4",
              d * 0.076,
              -0.074,
              0,
              0.035,
              0.104,
              d * 0.58,
            );
            stitch(bow, sky, d * 0.083, 0.023, 0.026, 0.059, 0.1, -d * 1.26);
            stitch(
              bow,
              "#cdf6fe",
              d * 0.065,
              0.03,
              0.069,
              0.011,
              0.045,
              -d * 1.26,
            );
          }
          ball(bow, gold, 0, 0, 0.08, 0.049);
          jewel(bow, 0, 0, 0.126, 0.031, cream);
        }
        for (let i = 0; i < 10; i++) {
          const t = (i * Math.PI) / 5;
          ball(
            trim,
            cream,
            s * 0.655,
            0.153 * Math.sin(t) - 0.018,
            0.159 * Math.cos(t),
            0.051,
          );
        }
        break;
      }
      case "Lunar":
        jewel(a, s * 0.399, 0.566, 0.198, 0.048, cream);
        if (s === 1) {
          const chain = group(hinges[2], 0.466, 0, 0.003);
          for (let i = 0; i < 5; i++)
            ball(chain, gold, 0, -0.038 * i, 0, 0.017);
          jewel(chain, 0, -0.22, 0, 0.099, mint);
          k.moves.push((t) => {
            chain.rotation.z = 0.3 + 0.25 * Math.sin(2.8 * t);
          });
          for (let i = 0; i < 8; i++) {
            const t = (i * Math.PI) / 4;
            ball(
              hinges[2],
              i % 2 ? cream : mint,
              0.478 * Math.sin(t),
              -0.081 * Math.cos(t),
              0.47 * Math.cos(t),
              0.055,
            );
          }
        }
        break;
      case "Ember": {
        for (let i = 0; i < 4; i++)
          ball(
            a,
            gold,
            s * (0.275 + 0.043 * i),
            0.498 + 0.019 * i,
            0.223 - i * 0.007,
            0.014,
          );
        if (s < 0) {
          part(a, ring, gold, -0.517, 0.536, 0.181, 0.068, 0.084, 0.114);
          ball(a, gold, -0.545, 0.422, 0.209, 0.063);
          ball(a, "#934132", -0.545, 0.401, 0.268, 0.013);
        }
        break;
      }
      case "Volt": {
        const wing = group(a, s * 0.531, 0.291, -0.36);
        wing.rotation.z = -s * 0.83;
        for (const d of [-1, 1]) {
          part(wing, ring, sky, 0, 0, d * 0.041, 0.183, 0.327, 0.085);
          stitch(wing, "#88cfe5", 0, 0, d * 0.084, 0.011, 0.29);
          for (const r of [-1, 1])
            stitch(
              wing,
              "#88cfe5",
              r * 0.079,
              0.099,
              d * 0.075,
              0.01,
              0.129,
              -r * 0.69,
            );
        }
        ball(trim, gold, s * 0.286, 0.813, 0.069, 0.054);
        ball(trim, cream, s * 0.278, 0.831, 0.111, 0.016);
        break;
      }
      case "Sprout":
        for (const d of [-1, 1]) {
          const leaf = group(a, -0.483, 0.622, 0.208);
          leaf.rotation.z = d * 0.69;
          stitch(leaf, "#268963", 0, 0.189, -0.067, 0.07, 0.136);
          stitch(leaf, "#c7ed68", 0, 0.212, -0.009, 0.009, 0.086);
        }
        for (let i = 0; i < 6; i++) {
          const t = (i * Math.PI) / 3;
          ball(
            a,
            "#ffad83",
            -0.483 + 0.112 * Math.sin(t),
            0.622 + 0.107 * Math.cos(t),
            0.254,
            0.018,
          );
        }
        break;
      case "Bubble": {
        const fin = group(a, s * 0.637, -0.112, 0);
        fin.rotation.z = s * 0.48;
        for (let i = 0; i < 3; i++)
          stitch(
            fin,
            "#b3f7ff",
            s * (0.056 + i * 0.054),
            0,
            0.183 - 0.016 * i,
            0.015,
            0.071 - 0.012 * i,
            -s * 0.18,
          );
        part(trim, ring, cream, s * 0.337, 0.834, -0.183, 0.059, 0.059, 0.112);
        ball(trim, cream, s * 0.389, 0.937, -0.162, 0.03);
        break;
      }
      default:
        jewel(a, s * 0.263, 0.561, 0.109, 0.047, cream);
        if (s === 1) {
          const brooch = group(trim, 0.354, 0.347, 0.35);
          brooch.rotation.y = 0.51;
          brooch.rotation.x = -0.49;
          for (let j = 0; j < 5; j++)
            ball(
              brooch,
              cream,
              0.059 * Math.cos(j * 1.257),
              0.059 * Math.sin(j * 1.257),
              0.011,
              0.043,
            );
          ball(brooch, gold, 0, 0, 0.042, 0.047);
        }
    }
  }
  if (shell === "Lunar") moonTail(k, face);
  return trim;
}

export function moonTail(k: Kit, face: T.Group) {
  const { group, ball, part } = k;
  const tail = group(face, 0.22, -0.24, -0.416);
  tail.name = "moon-tail";
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(),
    new T.Vector3(0.2, -0.057, -0.119),
    new T.Vector3(0.487, 0.015, -0.11),
    new T.Vector3(0.606, 0.211, -0.07),
    new T.Vector3(0.565, 0.337, -0.05),
    new T.Vector3(0.467, 0.323, -0.054),
  ]);
  part(
    tail,
    new T.TubeGeometry(curve, 32, 0.066, 12, false),
    "#694aa6",
    0,
    0,
    0,
    1,
  );
  for (const t of [0.56, 0.65]) {
    const pos = curve.getPointAt(t);
    ball(tail, gold, pos.x, pos.y, pos.z, 0.075);
  }
  ball(tail, cream, 0.467, 0.323, -0.054, 0.077);
  k.moves.push((t) => {
    tail.rotation.z = 0.125 * Math.sin(t * 2.2) + 0.032 * Math.sin(t * 4.4);
    tail.rotation.y = 0.142 * Math.cos(t * 2.2);
  });
}

export function shellCraft(k: Kit, pet: Pet) {
  const trim = embellish(k, pet),
    { face, hinges, actor } = pet,
    shell = actor.userData.shell;
  const fx = k.group(face);
  fx.visible = false;
  const motes = Array.from({ length: 6 }, (_, i) => {
    const m = k.group(fx);
    if (shell === "Bubble") {
      k.part(m, k.ring, "#a9ffff", 0, 0, 0, 0.067, 0.067, 0.09);
      k.ball(m, cream, -0.03, 0.036, 0, 0.015);
    } else if (shell === "Sprout" || shell === "Ember") {
      k.ball(
        m,
        i % 2 ? "#ffd37e" : shell === "Sprout" ? "#ff92ac" : "#fb6139",
        0,
        0,
        0,
        0.035,
        0.071,
        0.018,
      );
    } else {
      for (const d of [0, Math.PI / 2])
        k.part(
          m,
          k.sphere,
          i % 2 ? gold : cream,
          0,
          0,
          0,
          0.017,
          0.071,
          0.017,
          0,
          0,
          d,
        );
    }
    return m;
  });
  let at = -Infinity,
    index = 0;
  function joint(object: T.Object3D) {
    for (
      let node: T.Object3D | null = object;
      node && node !== face;
      node = node.parent
    ) {
      if (node === trim || node.name === "moon-tail") return primary;
      const i = hinges.indexOf(node as T.Group);
      if (i >= 0) return i;
    }
    return -1;
  }
  const tail = face.getObjectByName("moon-tail");
  const primary = shell === "Lunar" ? 2 : 0;
  function touch(now: number, i = primary) {
    if (!hinges[i]) return;
    at = now;
    index = i;
  }
  function apply(now: number, still: boolean, enabled = true) {
    if (!enabled) at = -Infinity;
    const elapsed = (now - at) / 1000;
    fx.visible = elapsed >= 0 && elapsed < 1.64;
    if (!fx.visible) return false;
    const t = still ? 0.51 : elapsed;
    const h = hinges[index],
      s = h.position.x < 0 ? -1 : 1;
    const wave = Math.sin(t * 12) * Math.exp(-3 * t);
    const lift =
      T.MathUtils.smootherstep(t, 0, 0.23) -
      T.MathUtils.smootherstep(t, 0.39, 1.45);
    face.rotation.z += s * 0.138 * lift;
    face.rotation.x -= 0.124 * lift;
    if (shell === "Sprout")
      h.rotation.z += Math.PI * 2 * T.MathUtils.smootherstep(t, 0, 1.62);
    else if (shell === "Lunar" && index === 2) {
      h.rotation.z += 0.4 * wave;
      h.scale.setScalar(1 + 0.21 * lift);
      if (tail) tail.rotation.z += 0.32 * lift * Math.sin(t * 9);
    } else if (shell === "Volt")
      hinges.forEach((wing, i) => {
        wing.rotation.y +=
          (i ? 1 : -1) * (0.62 * Math.sin(32 * t) - 0.42) * lift;
      });
    else if (shell === "Bubble")
      h.rotation.z += s * 0.86 * lift * Math.sin(t * 16);
    else {
      h.rotation.x += 0.59 * lift;
      h.rotation.z -= s * 0.65 * wave;
      if (shell === "Ember")
        hinges[2].rotation.y += 0.74 * Math.sin(15 * t) * lift;
    }
    const falling = shell === "Sprout" || shell === "Ember";
    motes.forEach((m, i) => {
      const p = Math.max(0, Math.min(1, (t - i * 0.065) / 1.31));
      const dir = index === 2 && shell === "Lunar" ? (i % 2 ? 1 : -1) : s;
      m.position.set(
        dir * (0.49 + 0.205 * Math.sin(i * 7.4) + 0.59 * p),
        shell === "Frost" || shell === "Lunar"
          ? 0.76 + 0.145 * Math.sin(i * 2.4) - 0.27 * p
          : (shell === "Bubble" ? 0.02 : 0.64) +
              0.34 * Math.sin(p * Math.PI) +
              (falling ? -1.08 : 0.34) * p,
        0.29 + 0.14 * Math.cos(i * 4),
      );
      m.scale.setScalar(Math.sin(p * Math.PI) * (i % 2 ? 0.7 : 1));
      m.rotation.z = p * 4 + i;
    });
    return true;
  }
  // Fill the negative space of the thin, bobbing halo only on a mesh miss.
  function haloHit(ray: T.Raycaster) {
    if (shell !== "Lunar") return false;
    const local = new T.Matrix4().copy(hinges[2].matrixWorld).invert();
    const stretch = new T.Matrix4().makeScale(1, 2.5, 1);
    return ray.ray
      .clone()
      .applyMatrix4(stretch.multiply(local))
      .intersectsSphere(new T.Sphere(new T.Vector3(), 0.525));
  }
  return { touch, joint, fx, apply, haloHit };
}
