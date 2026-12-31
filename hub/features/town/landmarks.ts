import {trailLodge,bloomRoof,fairCrown,watchtowers} from "./rooftops";
import * as T from "three";
import {
  cream,
  gold,
  coral,
  wood,
  teal,
  violet,
  type workshop,
} from "./workshop";
type Kit = ReturnType<typeof workshop>;
const ink = "#39254c",
  honey = "#ffbb55",
  jade = "#134952";
function carve(shape: T.Shape, depth: number, edge = 0.035) {
  return new T.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: 3,
    curveSegments: 12,
  }).translate(0, 0, -depth / 2);
}
function compass(k: Kit, parent: T.Group) {
  const { group, part, ball, box, ring, cylinder } = k;
  const dial = group(parent, 0, 3.23, 0);
  dial.rotation.set(-0.78, -0.14, 0.2);
  const face = new T.CylinderGeometry(1, 1, 1, 64);
  part(dial, face, wood, 0, 0, -0.09, 0.92, 0.24, 0.92, Math.PI / 2);
  part(dial, face, jade, 0, 0, 0.035, 0.87, 0.06, 0.87, Math.PI / 2);
  part(dial, ring, gold, 0, 0, 0.06, 0.88, 0.88, 0.88);
  part(dial, ring, honey, 0, 0, 0.08, 0.58, 0.58, 0.16);
  part(dial, ring, gold, 0, 1.1, 0, 0.214, 0.214, 0.5);
  cylinder(dial, gold, 0, 0.97, 0, 0.097, 0.14);
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const major = i % 6 === 0;
    box(
      dial,
      major ? cream : honey,
      0.7 * Math.sin(a),
      0.7 * Math.cos(a),
      0.092,
      major ? 0.095 : 0.032,
      major ? 0.2 : 0.086,
      0.04,
      0,
      0,
      -a,
    );
  }
  const tip = new T.Shape();
  tip.moveTo(-0.15, 0);
  tip.lineTo(0, 0.62);
  tip.lineTo(0.15, 0);
  tip.closePath();
  const point = carve(tip, 0.05, 0.016);
  const hand = group(dial, 0, 0, 0.18);
  for (let i = 0; i < 4; i++) {
    const main = i % 2 === 0;
    part(
      main ? hand : dial,
      point,
      main ? (i === 0 ? coral : cream) : teal,
      0,
      0,
      main ? 0 : 0.109,
      main ? 1 : 0.58,
      main ? 1 : 0.83,
      0.75,
      0,
      0,
      (i * Math.PI) / 2,
    );
  }
  ball(dial, gold, 0, 0, 0.25, 0.14, 0.14, 0.09);
  return (t: number, p: number) => {
    hand.rotation.z =
      -0.78 + 0.18 * Math.sin(t * 1.6) + p * (0.58 + 0.1 * Math.sin(t * 8));
    dial.rotation.x = -0.78 + 0.16 * p;
  };
}
function palette(k: Kit, parent: T.Group) {
  const { group, part, ball, cylinder, cone } = k;
  const board = group(parent, 0, 2.96, 0);
  board.rotation.set(-0.98, -0.16, 0.18);
  const bean = new T.Shape();
  bean.moveTo(0.16, -0.55);
  bean.bezierCurveTo(-0.29, -1.26, -1.52, -0.48, -1.08, 0.33);
  bean.bezierCurveTo(-0.6, 1.2, 0.92, 1.04, 1.13, 0.24);
  bean.bezierCurveTo(1.36, -0.64, 0.41, -0.12, 0.16, -0.55);
  const hole = new T.Path();
  hole.absellipse(-0.48, -0.29, 0.206, 0.145, 0, Math.PI * 2, false, 0.35);
  bean.holes.push(hole);
  part(board, carve(bean, 0.16, 0.048), "#e79a4c", 0, 0, 0, 1);
  const paints = [coral, "#e64180", cream, "#ffcf29", teal, "#664fc9"];
  paints.forEach((color, i) => {
    const a = 2.97 - i * 0.569,
      x = 0.883 * Math.cos(a),
      y = 0.57 * Math.sin(a);
    ball(board, color, x, y, 0.14, 0.193, 0.167, 0.097);
    ball(board, cream, x - 0.055, y + 0.044, 0.222, 0.047, 0.029, 0.021);
  });
  const brush = group(board, 0.21, -0.25, 0.35);
  cylinder(brush, wood, 0, -0.35, 0, 0.084, 1.07);
  ball(brush, wood, 0, -0.87, 0, 0.085);
  cylinder(brush, gold, 0, 0.22, 0, 0.118, 0.34);
  cylinder(brush, ink, 0, 0.135, 0, 0.123, 0.047);
  ball(brush, teal, 0, 0.502, 0, 0.157, 0.247, 0.159);
  part(brush, cone, teal, 0.055, 0.68, 0, 0.105, 0.242, 0.106, 0, 0, -0.44);
  return (t: number, p: number) => {
    brush.rotation.z = -0.84 + p * (0.61 + 0.28 * Math.sin(5 * t));
    brush.position.z = 0.35 + 0.045 * Math.cos(t * 2) - 0.084 * p;
    board.rotation.z = 0.18 - 0.11 * p;
  };
}
function knight(k: Kit, parent: T.Group) {
  const { group, part, ball, box, cylinder } = k;
  for (let x = 0; x < 6; x++)
    for (let z = 0; z < 6; z++) {
      if ((x - 2.5) ** 2 + (z - 2.5) ** 2 < 12)
        box(
          parent,
          (x + z) % 2 ? ink : "#cc96a2",
          (x - 2.5) * 0.39,
          1.831,
          (z - 2.5) * 0.39,
          0.392,
          0.032,
          0.392,
        );
    }
  const piece = group(parent, 0, 1.86, 0);
  const base = new T.LatheGeometry(
    [
      [0, 0],
      [0.63, 0],
      [0.67, 0.08],
      [0.63, 0.16],
      [0.47, 0.21],
      [0.43, 0.31],
      [0.38, 0.41],
      [0, 0.41],
    ].map(([x, y]) => new T.Vector2(x, y)),
    48,
  );
  part(piece, base, cream, 0, 0, 0, 1);
  cylinder(piece, gold, 0, 0.17, 0, 0.622, 0.057);
  cylinder(piece, violet, 0, 0.338, 0, 0.479, 0.104);
  const head = group(piece, 0, 0.35, 0);
  head.rotation.x = -0.32;
  const profile = new T.Shape();
  profile.moveTo(-0.4, 0);
  profile.bezierCurveTo(-0.47, 0.28, 0.05, 0.52, -0.13, 0.74);
  profile.lineTo(-0.53, 0.57);
  profile.bezierCurveTo(-0.81, 0.51, -0.97, 0.82, -0.77, 0.98);
  profile.lineTo(-0.34, 1.41);
  profile.lineTo(-0.33, 1.68);
  profile.lineTo(-0.08, 1.5);
  profile.bezierCurveTo(0.61, 1.48, 0.64, 0.69, 0.39, 0);
  profile.closePath();
  part(head, carve(profile, 0.43, 0.068), cream, 0, 0, 0, 1);
  const mane = new T.Shape();
  mane.moveTo(-0.026, 1.5);
  mane.bezierCurveTo(0.68, 1.6, 0.71, 0.85, 0.633, 0.43);
  mane.bezierCurveTo(0.61, 0.14, 0.31, 0.13, 0.32, 0.36);
  mane.bezierCurveTo(0.53, 0.49, 0.29, 0.56, 0.38, 0.72);
  mane.bezierCurveTo(0.48, 1.05, 0.18, 1.31, -0.026, 1.5);
  part(head, carve(mane, 0.57, 0.041), "#624079", 0, 0, 0, 1);
  for (const s of [-1, 1]) {
    ball(head, ink, -0.275, 1.145, s * 0.294, 0.076, 0.094, 0.038);
    ball(head, cream, -0.298, 1.18, s * 0.328, 0.024);
    ball(head, "#9e5350", -0.719, 0.805, s * 0.294, 0.053, 0.04, 0.024);
    box(head, coral, -0.538, 0.895, s * 0.286, 0.082, 0.49, 0.05, 0, 0, 0.598);
    box(head, wood, -0.177, 0.89, s * 0.286, 0.68, 0.059, 0.047, 0, 0, 0.31);
    ball(head, gold, -0.505, 0.788, s * 0.32, 0.082);
  }
  return (t: number, p: number) => {
    piece.rotation.y = 0.17 + 0.13 * Math.sin(t * 1.23) - 0.56 * p;
    piece.position.y = 1.86 + 0.31 * Math.sin(Math.PI * p);
    head.rotation.z = 0.15 * p;
  };
}
// One curved canvas panel, with a scalloped hem and a raised centre seam.
function canvasPanel() {
  const points: number[] = [],
    indices: number[] = [];
  for (let row = 0; row <= 12; row++)
    for (let col = 0; col <= 10; col++) {
      const u = col / 10,
        v = row / 12,
        a = (u * Math.PI) / 6;
      const r =
        0.09 + 1.81 * (1 - v) ** 1.6 + 0.077 * Math.sin(Math.PI * u) * (1 - v);
      points.push(
        r * Math.sin(a),
        1.767 + v * 1.357 - 0.27 * Math.sin(Math.PI * u) * (1 - v) ** 7,
        r * Math.cos(a),
      );
      const i = row * 11 + col;
      if (row < 12 && col < 10)
        indices.push(i, i + 1, i + 11, i + 1, i + 12, i + 11);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function tent(k: Kit, parent: T.Group) {
  const { group, part, pane, ball, cylinder, box } = k;
  const panel = canvasPanel();
  const panels=group(parent),mast=group(parent);
  panels.name="Festival canvas";
  mast.name="Festival mast";
  // Bind the scalloped perimeter and sew a second row of golden stitches.
  const piping=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:11},(_,i)=>{
    const a=i*Math.PI/60,r=1.9+.077*Math.sin(i*Math.PI/10);
    return new T.Vector3(r*Math.sin(a),1.764-.27*Math.sin(i*Math.PI/10),r*Math.cos(a))
  })),14,.024,6);
  const seam = new T.TubeGeometry(
    new T.CatmullRomCurve3(
      Array.from(
        { length: 9 },
        (_, i) =>
          new T.Vector3(
            0,
            1.779 + (i * 1.357) / 8,
            0.09 + 1.81 * (1 - i / 8) ** 1.6,
          ),
      ),
    ),
    14,
    0.025,
    6,
  );
  const lights = group(parent);
  const cords = group(parent, 0, 1.76, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      x = 1.918 * Math.sin(a),
      z = 1.918 * Math.cos(a);
    part(parent,piping,honey,0,0,0,1,1,1,0,a);
    for(let j=1;j<10;j++){
      const theta=a+j*Math.PI/60,wave=Math.sin(j*Math.PI/10),r=1.818+.077*wave;
      part(parent,k.sphere,i%2?coral:cream,r*Math.sin(theta),1.824-.224*wave,r*Math.cos(theta),.031,.015,.025,0,theta)
    }
    part(i%2?parent:panels, panel, i % 2 ? cream : teal, 0, 0, 0, 1, 1, 1, 0, a);
    part(parent, seam, honey, 0, 0, 0, 1, 1, 1, 0, a);
    ball(parent, gold, x, 1.76, z, 0.09);
    cylinder(cords, gold, x, -0.085, z, 0.021, 0.17);
    part(
      lights,
      pane,
      i % 2 ? "#fff6b0" : "#ff8361",
      x,
      1.59,
      z,
      0.149,
      0.205,
      0.149,
      0,
      a,
    );
  }
  cylinder(mast, wood, 0, 3.37, 0, 0.049, 0.84);
  cylinder(parent, gold, 0, 3.099, 0, 0.2, 0.168);
  ball(mast, gold, 0, 3.86, 0, 0.126);
  const flag = group(mast, 0, 3.536, 0);
  const pennant = new T.Shape();
  pennant.moveTo(0, 0.18);
  pennant.bezierCurveTo(0.34, 0.34, 0.58, 0.09, 1, 0.22);
  pennant.lineTo(0.733, -0.034);
  pennant.lineTo(1, -0.286);
  pennant.bezierCurveTo(0.53, -0.38, 0.32, -0.14, 0, -0.23);
  pennant.closePath();
  part(flag, carve(pennant, 0.053, 0.013), coral, 0, 0, 0, 1);
  box(flag, cream, 0.376, 0, 0.049, 0.211, 0.211, 0.04, 0, 0, 0.785);
  return (t: number, p: number) => {
    flag.rotation.y =
      0.17 + 0.26 * Math.sin(t * 3) + p * 0.34 * Math.sin(t * 7);
    flag.rotation.z = 0.07 * Math.cos(t * 3) + p * 0.23;
    lights.position.y =
      -0.034 * (1 + Math.sin(t * 2)) - 0.117 * p * (1 + Math.sin(t * 6));
    cords.scale.y = 1 - lights.position.y / 0.17;
  };
}
export function landmarks(k: Kit, places: T.Group[]) {
  const animate = [compass, palette, tent, knight].map((make, i) =>
    make(k, places[i + 1]),
  );
  trailLodge(k,places[1]);
  const details=[undefined,bloomRoof(k,places[2]),fairCrown(k,places[3]),watchtowers(k,places[4])];
  const focus = animate.map(() => 0);
  return (t: number, selected: number, smooth: number, reduce: boolean) => {
    for (let i = 0; i < animate.length; i++) {
      focus[i] += ((selected === i + 1 ? 1 : 0) - focus[i]) * smooth;
      animate[i](reduce ? 1 : t, reduce ? 0 : focus[i]);
      details[i]?.(reduce ? 1 : t, reduce ? 0 : focus[i]);
    }
  };
}
