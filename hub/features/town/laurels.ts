import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gold, cream, coral, type workshop } from "./workshop";
import type { Podium } from "./feed";
type Kit = ReturnType<typeof workshop>;
type Row = Podium["lineup"][number];
const enamel = "#372240";

export function inscription(row: Row, weekly: boolean) {
  return [
    row.name,
    "#" +
      row.rank +
      "  ·  " +
      row.count +
      (weekly
        ? row.count === 1
          ? " pt"
          : " pts"
        : row.count === 1
          ? " win"
          : " wins"),
  ];
}

export function plaque(
  k: Kit,
  seat: T.Group,
  row: Row,
  weekly: boolean,
  metal: string,
) {
  const g = k.group(seat, 0, 0.458, 1.125);
  const rim = new RoundedBoxGeometry(1, 1, 1, 3, 0.115);
  k.part(g, rim, metal, 0, 0, 0, 1.62, 0.782, 0.16);
  k.part(g, rim, enamel, 0, 0, 0.061, 1.548, 0.71, 0.085);
  for (const s of [-1, 1]) k.ball(g, cream, s * 0.734, 0, 0.112, 0.022);
  let label: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 300;
    const c = canvas.getContext("2d");
    if (c) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      inscription(row, weekly).forEach((line, i) => {
        c.font = (i ? "800 92" : "900 108") + "px system-ui,sans-serif";
        const glyphs = Array.from(line);
        let text = line;
        while (glyphs.length && c.measureText(text).width > 758) {
          glyphs.pop();
          text = glyphs.join("") + "…";
        }
        c.fillStyle = i ? metal : cream;
        c.fillText(text, 320, i ? 215 : 86, 620);
      });
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      label = new T.Mesh(
        new T.PlaneGeometry(1.424, 0.667),
        new T.MeshBasicMaterial({
          map,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      label.position.z = 0.109;
      g.add(label);
    }
  }
  return {
    g,
    dispose() {
      label?.geometry.dispose();
      label?.material.map?.dispose();
      label?.material.dispose();
    },
  };
}

export function trophy(k: Kit, parent: T.Group) {
  const g = k.group(parent);
  const bowl = new T.LatheGeometry(
    [
      [0, 0.18],
      [0.07, 0.18],
      [0.148, 0.215],
      [0.192, 0.28],
      [0.209, 0.38],
      [0.223, 0.46],
      [0.2, 0.46],
      [0.186, 0.38],
      [0.14, 0.27],
      [0, 0.215],
    ].map(([x, y]) => new T.Vector2(x, y)),
    28,
  );
  k.part(g, bowl, gold, 0, 0, 0, 1);
  k.cylinder(g, enamel, 0, 0.03, 0, 0.154, 0.06);
  k.cylinder(g, gold, 0, 0.076, 0, 0.138, 0.033);
  k.cylinder(g, gold, 0, 0.14, 0, 0.044, 0.12);
  k.ball(g, coral, 0, 0.14, 0, 0.067, 0.045, 0.067);
  k.part(g, k.ring, cream, 0, 0.456, 0, 0.22, 0.22, 0.22, Math.PI / 2);
  for (const s of [-1, 1])
    k.part(g, k.ring, gold, s * 0.217, 0.35, 0, 0.092, 0.1, 0.12);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    k.box(
      g,
      cream,
      0.04 * Math.sin(a),
      0.358 + 0.04 * Math.cos(a),
      0.215,
      0.046,
      0.096,
      0.014,
      0,
      0,
      -a,
    );
  }
  return g;
}

export function salute(
  pet: ReturnType<Kit["companion"]>,
  cup: T.Group | undefined,
  rank: number,
  age: number,
  still: boolean,
) {
  const pose = still ? 1 : T.MathUtils.smootherstep(age, 0, 0.46);
  const beat = still ? 0 : Math.sin(Math.max(age, 0) * 9);
  const phase = still ? 1 : T.MathUtils.clamp(age / 0.86, 0, 1);
  const arc = Math.sin(Math.PI * phase);
  const shell = pet.actor.userData.shell;
  if (shell === "Frost")
    pet.actor.position.y += 0.17 * Math.abs(Math.sin(phase * Math.PI * 2));
  if (shell === "Volt")
    pet.actor.rotation.y += 0.46 * Math.sin(phase * 4 * Math.PI) * arc;
  if (shell === "Ember") pet.actor.position.y += 0.22 * arc;
  if (shell === "Bubble")
    pet.actor.rotation.z = 0.18 * Math.sin(phase * 2 * Math.PI);
  if (shell === "Lunar") pet.actor.rotation.z = -0.24 * arc;
  if (shell === "Sprout") pet.actor.rotation.x += 0.14 * arc;
  if (cup) {
    cup.position.set(0.54 + 0.092 * pose, 0.04 + 0.24 * pose, 0.34);
    cup.rotation.z = -0.15 * pose + 0.06 * beat;
    cup.scale.setScalar(0.001 + pose);
    pet.paws.rotation.z = 0.52 * pose + 0.045 * beat;
  } else if (rank === 2) {
    pet.paws.rotation.z = -(0.63 + 0.29 * beat) * pose;
    pet.body.rotation.z = 0.13 * pose;
  } else {
    const bow = still
      ? 0.23
      : 0.67 * Math.sin(Math.PI * T.MathUtils.smootherstep(age, 0, 1.32));
    pet.body.rotation.x = bow;
    pet.body.position.y -= 0.19 * bow;
  }
}

// Cloth anchored along the pole, with a notched hem and a stitched emblem.
export function pennant(k: Kit, pole: T.Group, side: number, battle: boolean) {
  const flag = k.group(pole, 0, 3.89, 0);
  flag.scale.x = -side;
  const cloth = new T.PlaneGeometry(0.86, 1.34, 16, 14);
  const pos = cloth.getAttribute("position");
  for (let n = 0; n < pos.count; n++) {
    const x = pos.getX(n) + 0.43;
    const v = (0.67 - pos.getY(n)) / 1.34;
    pos.setXYZ(
      n,
      x,
      -v * (1.34 - 0.26 * (1 - Math.abs(x / 0.43 - 1))) - 0.14 * x,
      0,
    );
  }
  const mat = new T.MeshStandardMaterial({
    color: battle ? "#146d71" : "#ac2e53",
    side: T.DoubleSide,
    roughness: 0.88,
  });
  const surface = new T.Mesh(cloth, mat);
  flag.add(surface);
  const crest = k.group(flag, 0.43, -0.58, 0.052);
  k.ball(crest, gold, 0, 0, 0, 0.319, 0.319, 0.035);
  k.ball(
    crest,
    battle ? "#204451" : "#5b2546",
    0,
    0,
    0.024,
    0.287,
    0.287,
    0.033,
  );
  if (battle) {
    k.ball(crest, coral, 0, 0.036, 0.062, 0.158, 0.147, 0.052);
    k.ball(crest, cream, 0, 0.018, 0.097, 0.122, 0.086, 0.029);
    for (const s of [-1, 1])
      k.ball(crest, enamel, s * 0.046, 0.016, 0.123, 0.015, 0.035, 0.009);
    k.box(crest, gold, 0, -0.127, 0.074, 0.208, 0.055, 0.033);
  } else {
    k.box(crest, cream, 0, -0.128, 0.072, 0.27, 0.051, 0.038);
    k.box(crest, cream, -0.048, 0.002, 0.073, 0.122, 0.223, 0.029, 0, 0, -0.27);
    k.ball(crest, cream, 0.029, 0.077, 0.075, 0.128, 0.08, 0.036);
    k.ball(crest, cream, 0.117, 0.033, 0.074, 0.062, 0.067, 0.028);
    k.box(crest, cream, -0.044, 0.153, 0.076, 0.056, 0.081, 0.018, 0, 0, 0.27);
    k.ball(crest, enamel, 0.06, 0.083, 0.11, 0.019);
  }
  for (const y of [-0.1, -1.23])
    k.ball(flag, gold, 0, y, 0.013, 0.083, 0.051, 0.075);
  function update(t: number) {
    const wave = (x: number) => x * 0.105 * Math.sin(t * 2.64 + side + x * 6.5);
    for (let n = 0; n < pos.count; n++) pos.setZ(n, wave(pos.getX(n)));
    pos.needsUpdate = true;
    cloth.computeVertexNormals();
    crest.position.z = 0.079 + wave(0.43);
    crest.rotation.y = -0.28 * Math.cos(t * 2.64 + side + 0.43 * 6.5);
  }
  return {
    flag,
    update,
    dispose() {
      cloth.dispose();
      mat.dispose();
    },
  };
}
