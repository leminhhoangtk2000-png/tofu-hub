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
type Drive = (open: number) => void;
const cocoa = "#68382e",
  ink = "#302444",
  rose = "#c63d60",
  blue = "#7ad3eb";

function arch() {
  const s = new T.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(-0.5, 0.62);
  s.bezierCurveTo(-0.5, 1.13, 0.5, 1.13, 0.5, 0.62);
  s.lineTo(0.5, 0);
  s.closePath();
  return new T.ExtrudeGeometry(s, {
    depth: 0.08,
    bevelSize: 0.018,
    bevelThickness: 0.022,
    bevelSegments: 2,
  });
}
function lodge(k: Kit, g: T.Group, shape: T.BufferGeometry) {
  const { box, part, cylinder, ball, ring, group, pane } = k;
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    const wall = group(g, 1.39 * Math.sin(a), 0, 1.39 * Math.cos(a));
    wall.rotation.y = a;
    if (j)
      for (let n = 0; n < 6; n++)
        box(
          wall,
          n % 2 ? "#dc8d4c" : "#eea769",
          0,
          0.395 + n * 0.21,
          0,
          1.24,
          0.227,
          0.19,
        );
    cylinder(wall, cocoa, -0.593, 0.95, 0.033, 0.087, 1.38);
    if (!j) {k.bakeStatic(wall);continue;}
    part(wall, ring, wood, 0, 0.973, 0.152, 0.373, 0.373, 0.65);
    ball(wall, "#663128", 0, 0.973, 0.143, 0.36, 0.36, 0.069);
    ball(wall, "#ffdf89", 0, 0.973, 0.165, 0.315, 0.315, 0.069);
    for (const r of [0, Math.PI / 2])
      box(wall, cream, 0, 0.973, 0.23, 0.627, 0.051, 0.035, 0, 0, r);
    box(wall, wood, 0, 0.55, 0.167, 0.87, 0.149, 0.26);
    k.bakeStatic(wall);
  }
  for (const s of [-1, 1]) {
    cylinder(g, wood, s * 0.632, 0.92, 1.69, 0.104, 1.5);
    cylinder(g, gold, s * 0.632, 0.501, 1.69, 0.121, 0.093);
    box(g, cocoa, s * 0.569, 1.34, 1.71, 0.135, 0.574, 0.137, 0, 0, -s * 0.74);
  }
  box(g, wood, 0, 1.535, 1.676, 1.62, 0.19, 0.61);
  // A lit alcove behind the hinge. The notes are carved scenery.
  box(g, cocoa, 0, 0.903, 0.42, 1.57, 1.45, 0.136);
  box(g, wood, 0, 0.852, 0.537, 1.363, 0.95, 0.126);
  box(g, "#ec9751", 0, 0.854, 0.623, 1.19, 0.798, 0.065);
  for (const side of [-1, 1]) {
    box(g, wood, side * 0.58, 0.864, 1.05, 0.151, 1.31, 1.26);
    box(
      g,
      gold,
      side * 0.471,
      1.29,
      1.59,
      0.145,
      0.469,
      0.124,
      0,
      0,
      side * 0.609,
    );
  }
  for (let n = -1; n <= 1; n++) {
    box(
      g,
      n === 0 ? cream : "#ffcb74",
      n * 0.349,
      0.838,
      0.695,
      0.283,
      0.436,
      0.038,
      0,
      0,
      0.155 * n,
    );
    ball(g, coral, n * 0.349, 0.993, 0.739, 0.046);
    for (const h of [0.786, 0.841])
      box(g, wood, n * 0.349, h, 0.723, 0.174, 0.018, 0.018);
  }
  box(g, wood, 0, 0.234, 1.057, 1.145, 0.101, 1.37);
  const door = group(g, -0.5, 0.21, 1.69);
  part(door, shape, wood, 0.5, 0, 0, 1, 1.26, 1);
  for (let j = 0; j < 5; j++)
    box(door, "#c97a46", 0.11 + 0.195 * j, 0.348, 0.089, 0.176, 0.675, 0.047);
  for (const y of [0.142, 0.576]) {
    box(door, cocoa, 0.186, y, 0.136, 0.376, 0.082, 0.055);
    ball(door, gold, 0.327, y, 0.166, 0.033);
  }
  part(door, ring, gold, 0.5, 0.904, 0.105, 0.218, 0.218, 0.39);
  part(
    door,
    pane,
    "#ffdf96",
    0.5,
    0.905,
    0.09,
    0.266,
    0.266,
    0.046,
    0,
    0,
    0.785,
  );
  ball(door, gold, 0.839, 0.445, 0.178, 0.081);
  for (let j = 0; j < 3; j++)
    box(
      g,
      wood,
      0,
      0.182 - 0.046 * j,
      1.79 + j * 0.205,
      1.41 + j * 0.15,
      0.154,
      0.225,
    );
  return {
    door,
    drive: (p: number) => {
      door.rotation.y = -1.47 * p;
    },
  };
}
function atelier(k: Kit, g: T.Group) {
  const { box, group, ball, part, pane, cylinder } = k;

  for (let j = 1; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    const bay = group(g, 1.425 * Math.sin(a), 0, 1.425 * Math.cos(a));
    bay.rotation.y = a;
    box(bay, cream, 0, 0.937, 0, 1.285, 1.376, 0.168);
    part(bay, pane, blue, 0, 0.988, 0.087, 1.095, 1.019, 0.091);
    for (const x of [-0.352, 0.352])
      box(bay, cream, x, 0.963, 0.161, 0.043, 1.067, 0.043);
    box(bay, cream, 0, 1.289, 0.172, 1.126, 0.052, 0.046);
    box(bay, rose, 0, 0.434, 0.173, 1.26, 0.132, 0.283);
    if (j === 1 || j === 7) {
      box(bay, wood, 0, 0.534, 0.283, 1, 0.177, 0.276);
      for (let n = -2; n <= 2; n++) {
        ball(bay, "#438557", n * 0.198, 0.678, 0.284, 0.151, 0.115, 0.136);
        ball(bay, n % 2 ? "#ffbc28" : "#ff7299", n * 0.192, 0.747, 0.36, 0.088);
      }
    }
    k.bakeStatic(bay);
  }
  // A tiny framed landscape recessed behind the two glass doors.
  box(g, "#9e4f58", 0, 0.948, 0.34, 1.55, 1.421, 0.127);
  box(g, gold, 0, 0.873, 0.49, 1.148, 0.91, 0.136);
  part(g, pane, blue, 0, 0.883, 0.574, 0.99, 0.76, 0.054);
  ball(g, honey, 0.224, 1.025, 0.64, 0.116, 0.116, 0.039);
  for (const side of [-1, 1]) {
    ball(
      g,
      side < 0 ? "#3fa98b" : "#8cc84b",
      side * 0.179,
      0.687,
      0.658 + side * 0.023,
      0.311,
      0.186,
      0.034,
    );
    box(g, rose, 0.723 * side, 0.949, 0.961, 0.166, 1.41, 1.29);
  }
  box(g, "#f9b868", 0, 0.239, 1.01, 1.32, 0.12, 1.55);
  box(g, cream, 0, 0.167, 1.77, 1.68, 0.208, 0.638);
  const wings = [-1, 1].map((s) => {
    const leaf = group(g, s * 0.635, 0.264, 1.662);
    box(leaf, cream, -s * 0.31, 0.595, 0, 0.627, 1.189, 0.094);
    part(leaf, pane, "#80d8df", -s * 0.31, 0.703, 0.053, 0.507, 0.852, 0.062);
    box(leaf, cream, -s * 0.31, 0.795, 0.097, 0.507, 0.041, 0.031);
    box(leaf, rose, -s * 0.31, 0.144, 0.063, 0.515, 0.171, 0.032);
    cylinder(leaf, gold, -s * 0.535, 0.55, 0.145, 0.035, 0.289);
    return leaf;
  });
  const shade = group(g, 0, 1.578, 1.55);
  for (let n = -4; n <= 4; n++) {
    const c = n % 2 ? cream : "#e24c73";
    box(shade, c, 0.203 * n, 0, 0.323, 0.209, 0.083, 0.662);
    ball(shade, c, 0.203 * n, -0.041, 0.653, 0.105, 0.117, 0.057);
  }
  return {
    door: wings[0],
    drive: (p: number) => {
      wings[0].rotation.y = -1.33 * p;
      wings[1].rotation.y = 1.33 * p;
      shade.rotation.x = 0.287 - 0.257 * p;
    },
  };
}
function festival(k: Kit, g: T.Group) {
  const { group, box, cylinder, part, pane, ball } = k;
  cylinder(g, wood, 0, 0.198, 0, 1.884, 0.206);
  cylinder(g, "#faaf58", 0, 0.318, 0, 1.82, 0.075);
  for (let j = 0; j < 10; j++) {
    const a = ((j + 0.5) * Math.PI) / 5,
      x = 1.65 * Math.sin(a),
      z = 1.65 * Math.cos(a);
    cylinder(g, wood, x, 0.957, z, 0.066, 1.363);
    for (const y of [0.46, 1.369]) cylinder(g, gold, x, y, z, 0.089, 0.132);
    if (j > 0 && j < 9)
      box(
        g,
        j % 2 ? cream : teal,
        x,
        0.498,
        z,
        1.034,
        0.325,
        0.073,
        0,
        a + 0.314,
      );
  }
  // The back half of the tent is a lined half-circle, leaving the sides open.
  part(
    g,
    new T.CylinderGeometry(1, 1, 1, 32, 1, true, Math.PI / 2, Math.PI),
    teal,
    0,
    0.941,
    0,
    1.655,
    1.244,
    1.655,
  );
  for (let i = -2; i <= 2; i++) {
    box(g, rose, i * 0.611, 1, -0.97, 0.648, 1.309, 0.218);
    part(
      g,
      pane,
      "#fff2ac",
      i * 0.603,
      1.279,
      -0.816,
      0.164,
      0.164,
      0.094,
      0,
      0,
      0.785,
    );
  }
  // A little brass microphone under the marquee.
  cylinder(g, ink, 0, 0.449, 0.903, 0.21, 0.071);
  cylinder(g, gold, 0, 0.765, 0.903, 0.033, 0.628);
  ball(g, gold, 0, 1.084, 0.903, 0.137, 0.182, 0.124);
  for (let i = -1; i <= 1; i++)
    box(g, cocoa, 0, 1.084 + i * 0.058, 1.023, 0.143, 0.021, 0.025);
  cylinder(g, "#ad355a", 0, 0.379, 0, 1.417, 0.09);
  box(g, coral, 0, 0.195, 1.784, 1.27, 0.153, 1.45);
  for (const s of [-1, 1])
    box(g, honey, s * 0.539, 0.274, 1.784, 0.06, 0.026, 1.452);
  const curtains = [-1, 1].map((s) => {
    const cloth = group(g, s * 0.69, 0.946, 1.58);
    for (let j = 0; j < 6; j++) {
      const x = -s * (0.056 + 0.116 * j);
      ball(
        cloth,
        j % 2 ? "#ae234a" : "#dc3b52",
        x,
        0,
        j % 2 ? 0.025 : 0.087,
        0.092,
        0.646,
        0.097,
      );
    }
    box(cloth, gold, -s * 0.339, -0.486, 0.186, 0.719, 0.061, 0.045);
    return cloth;
  });
  return {
    door: curtains[0],
    drive: (p: number) => {
      for (const cloth of curtains) cloth.scale.x = 1 - 0.828 * p;
    },
  };
}
const honey = "#ffe394";
function keep(k: Kit, g: T.Group, shape: T.BufferGeometry) {
  const { group, box, part, ball, cylinder } = k;
  cylinder(g, "#5c487a", 0, 0.877, 0, 1.457, 1.405);
  for (let j = 0; j < 14; j++) {
    const a = (j * Math.PI) / 7;
    for (let row = 0; row < 4; row++) {
      const r = a + ((row % 2) * Math.PI) / 14;
      box(
        g,
        ["#b7a3ce", "#dfcce4", "#ab9bc7"][(row + j) % 3],
        1.476 * Math.sin(r),
        0.413 + row * 0.316,
        1.476 * Math.cos(r),
        0.657,
        0.307,
        0.155,
        0,
        r,
      );
    }
    if (j % 2 === 0 && j !== 0)
      part(
        g,
        shape,
        ink,
        1.569 * Math.sin(a),
        0.711,
        1.569 * Math.cos(a),
        0.243,
        0.574,
        0.453,
        0,
        a,
      );
  }
  part(g, shape, violet, 0, 0.215, 1.51, 1.524, 1.413, 1);
  part(g, shape, ink, 0, 0.215, 1.62, 1.234, 1.252, 0.6);
  for (let j = 0; j < 4; j++)
    for (let row = 0; row < 3; row++) {
      const size = 0.242 - row * 0.042;
      box(
        g,
        (j + row) % 2 ? "#9562ae" : "#f5c395",
        (j - 1.5) * size,
        0.344 + row * 0.093,
        1.692,
        size,
        0.093,
        0.021,
      );
    }
  for (const side of [-1, 1]) {
    box(
      g,
      side < 0 ? coral : teal,
      side * 0.392,
      0.789,
      1.694,
      0.153,
      0.415,
      0.03,
    );
    box(g, honey, side * 0.392, 0.723, 1.717, 0.095, 0.095, 0.021, 0, 0, 0.785);
  }
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.452;
    box(
      g,
      cream,
      0.69 * Math.sin(a),
      0.937 + 0.558 * Math.cos(a),
      1.739,
      0.252,
      j ? 0.229 : 0.316,
      0.216,
      0,
      0,
      -a,
    );
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++)
      box(g, cream, 0.691 * s, 0.359 + j * 0.254, 1.739, 0.203, 0.245, 0.218);
  const gate = group(g, 0, 0.226, 1.748);
  for (let j = -2; j <= 2; j++) {
    const h = 1.107 - 0.059 * j * j;
    box(gate, wood, j * 0.231, h / 2, 0, 0.094, h, 0.109);
    ball(gate, gold, j * 0.231, 0.289, 0.077, 0.047);
  }
  for (const y of [0.293, 0.767])
    box(gate, wood, 0, y, 0.073, 1.126, 0.095, 0.094);
  box(g, violet, 0, 0.168, 1.833, 1.72, 0.21, 0.805);
  box(g, "#ce4a5b", 0, 0.286, 1.833, 1.037, 0.041, 0.805);
  return {
    door: gate,
    drive: (p: number) => {
      gate.scale.y = 1 - 0.84 * p;
      gate.position.y = 0.226 + 0.77 * p;
    },
  };
}
export function entrances(k: Kit, places: T.Group[]) {
  const shape = arch();
  const builds = [
    lodge(k, places[1], shape),
    atelier(k, places[2]),
    festival(k, places[3]),
    keep(k, places[4], shape),
  ];
  const doors: T.Group[] = [];
  const progress = builds.map(({ door }, i) => {
    doors[i + 1] = door;
    return 0;
  });
  function openDoors(
    active: number,
    arrived: number,
    hover: number,
    smooth: number,
  ) {
    builds.forEach(({ drive }, j) => {
      const i = j + 1,
        target =
          active === i ? 1 : arrived === i ? 0.79 : hover === i ? 0.31 : 0;
      progress[j] += (target - progress[j]) * smooth;
      drive(progress[j]);
    });
  }
  openDoors(-1, -1, -1, 1);
  return { doors, openDoors };
}
