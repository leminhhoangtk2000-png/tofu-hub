import * as T from "three";
import { cream, gold, coral, wood, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;

// A brass J-hook and an untethered exhibition ribbon. No image maps,
// titles or signatures survive on this mount.
export function vacantHook(k: Kit) {
  const { group, part, box, ball } = k;
  const root = group(k.root, 0, 2.52, 3.16);
  root.visible = false;
  const teal = "#206263",
    dark = "#754037";
  part(root, k.plank, wood, 0, -0.991, 0.048, 2.48, 0.118, 0.227);
  // Expose the wall through the empty stand. The support legs run down
  // to the parquet, with the hook screwed into the top stretcher.
  for (const s of [-1, 1]) {
    part(
      root,
      k.plank,
      wood,
      s * 0.84,
      -0.742,
      -0.135,
      0.163,
      3.62,
      0.2,
      0,
      0,
      s * 0.21,
    );
    part(
      root,
      k.plank,
      dark,
      s * 0.84,
      -0.742,
      -0.03,
      0.046,
      3.61,
      0.037,
      0,
      0,
      s * 0.21,
    );
    box(root, teal, s * 1.19, -2.39, -0.05, 0.233, 0.232, 0.31);
    box(root, gold, s * 1.17, -2.3, 0.02, 0.226, 0.033, 0.263);
    part(
      root,
      k.plank,
      wood,
      s * 0.5,
      -1.53,
      -0.23,
      0.089,
      1.36,
      0.077,
      0,
      0,
      -s * 0.8,
    );
  }
  part(root, k.plank, dark, 0, 0.502, 0, 2.88, 0.534, 0.187);
  box(root, teal, 0, 0.514, 0.073, 2.84, 0.448, 0.129);
  for (const s of [-1, 1]) {
    box(root, gold, 0, 0.515 + 0.178 * s, 0.138, 2.75, 0.022, 0.015);
    box(root, wood, s * 1.296, 0.52, 0.128, 0.19, 0.53, 0.128);
    ball(root, gold, s * 1.296, 0.52, 0.196, 0.048);

    box(root, gold, s * 1.16, -0.985, 0.155, 0.082, 0.14, 0.03);
    const bunch = group(root, s * 0.85, 0.68, 0.205);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.399;
      const sprig = group(
        bunch,
        0.235 * Math.cos(a),
        0.138 * Math.sin(a),
        0.02 * Math.sin(a),
      );
      sprig.rotation.z = a;
      ball(
        sprig,
        ["#346d56", "#80af4c", "#559263"][i % 3],
        0,
        0.085,
        0,
        0.075,
        0.185,
        0.041,
      );
      k.bakeStatic(sprig);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      ball(
        bunch,
        s < 0 ? cream : "#ffa28f",
        0.092 * Math.cos(a),
        0.092 * Math.sin(a),
        0.095,
        0.079,
        0.078,
        0.053,
      );
    }
    ball(bunch, gold, 0, 0, 0.155, 0.073);
    k.bakeStatic(bunch);
  }
  ball(root, dark, 0, 0.49, 0.192, 0.309, 0.357, 0.058);
  ball(root, wood, 0, 0.49, 0.217, 0.286, 0.334, 0.055);
  for (const d of [-1, 1]) {
    ball(root, gold, 0, 0.49 + d * 0.24, 0.27, 0.04);
    box(
      root,
      dark,
      0,
      0.49 + d * 0.24,
      0.309,
      0.046,
      0.009,
      0.006,
      0,
      0,
      d * 0.51,
    );
  }
  box(root, gold, 0, 0.42, 0.34, 0.079, 0.32, 0.102);
  for (let n = 0; n <= 12; n++) {
    const a = (n * Math.PI) / 12;
    ball(
      root,
      gold,
      0.136 * (1 - Math.cos(a)),
      0.295 - 0.136 * Math.sin(a),
      0.35,
      0.044,
    );
  }
  ball(root, gold, 0.272, 0.307, 0.35, 0.065);
  const tag = group(root, 0.135, 0.16, 0.41);
  part(tag, k.ring, gold, 0, -0.093, 0, 0.12, 0.15, 0.087);
  for (const s of [-1, 1]) {
    box(
      tag,
      "#b83339",
      s * 0.102,
      -0.681,
      0,
      0.153,
      0.78,
      0.036,
      0,
      0,
      s * 0.142,
    );
    box(
      tag,
      gold,
      s * 0.14,
      -0.955,
      0.023,
      0.157,
      0.032,
      0.014,
      0,
      0,
      s * 0.142,
    );
  }
  box(tag, coral, 0, -0.376, 0.015, 0.24, 0.36, 0.042);
  ball(tag, gold, 0, -0.589, 0.048, 0.338, 0.338, 0.048);
  ball(tag, teal, 0, -0.589, 0.08, 0.304, 0.304, 0.043);
  box(tag, cream, -0.01, -0.59, 0.133, 0.316, 0.061, 0.041);
  for (const s of [-1, 1])
    box(
      tag,
      cream,
      0.096,
      -0.59 + s * 0.064,
      0.133,
      0.213,
      0.065,
      0.044,
      0,
      0,
      -s * 0.74,
    );
  let since = -1,
    hover = 0,
    last = 0;
  function pose(open: boolean, t: number, still: boolean, touch = false) {
    root.visible = open;
    if (!open) {
      since = -1;
      hover = 0;
      return;
    }
    if (since < 0) since = last = t;
    const age = t - since;
    hover +=
      ((touch ? 1 : 0) - hover) *
      (still ? 1 : 1 - Math.exp(-14 * Math.max(0, t - last)));
    last = t;
    tag.rotation.z = still
      ? 0
      : Math.exp(-age * 2.1) * Math.cos(age * 6.8) * 0.65 +
        0.045 * Math.sin(age * 2.6);
    tag.scale.y = 1 + hover * 0.105;
    tag.rotation.x = still ? 0 : -0.22 * hover;
  }
  return { root, tag, pose };
}
