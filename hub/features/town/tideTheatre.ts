import * as T from "three";
import { cream, gold, type workshop } from "./workshop";

// Hinged scenery travels with the proscenium. All tracks are sampled from
// the rehearsal clock, so restoring the scene never restarts a cue.
export function tideTheatre(k: ReturnType<typeof workshop>, deck: T.Group) {
  const { group, ball, box, part, sphere } = k;
  const root = group(deck, 0, 1.72, -0.9);
  root.rotation.x = -0.63;
  const sky = group(root);
  ball(sky, gold, 0, 0.04, 0, 1.5, 0.99, 0.09);
  ball(sky, "#422850", 0, 0.04, 0.035, 1.443, 0.934, 0.104);
  ball(sky, "#343873", 0, 0.04, 0.064, 1.397, 0.902, 0.103);
  for (let j = 0; j < 19; j++) {
    const a = 0.15 + (j * (Math.PI - 0.3)) / 18;
    ball(
      sky,
      cream,
      1.46 * Math.cos(a),
      0.04 + 0.958 * Math.sin(a),
      0.075,
      0.025,
    );
  }
  for (let j = 0; j < 13; j++) {
    const x = (j - 6) * 0.18,
      y =
        0.24 +
        0.47 * Math.abs(Math.sin(j * 7.2)) * Math.sqrt(1 - (x * x) / 1.5);
    if (j % 3) ball(sky, cream, x, y, 0.174, 0.017);
    else {
      box(sky, gold, x, y, 0.174, 0.022, 0.123, 0.016);
      box(sky, cream, x, y, 0.174, 0.084, 0.022, 0.016);
    }
  }
  const moon = group(root, 0.65, 0.51, 0.207);
  const path = new T.Shape();
  path.moveTo(0.078, 0.27);
  path.bezierCurveTo(-0.37, 0.36, -0.42, -0.328, 0.042, -0.276);
  path.quadraticCurveTo(0.211, -0.26, 0.269, -0.105);
  path.bezierCurveTo(0.034, -0.221, -0.19, 0.12, 0.078, 0.27);
  const shape = new T.ExtrudeGeometry(path, {
    depth: 0.042,
    bevelSize: 0.014,
    bevelThickness: 0.016,
    bevelSegments: 3,
  });
  part(moon, shape, "#ffcb49", 0, 0, 0, 1);
  ball(moon, "#52274b", -0.164, 0.01, 0.064, 0.021, 0.035, 0.013);
  ball(moon, "#ff8873", -0.193, -0.05, 0.062, 0.044, 0.021, 0.013);
  const sea = [0, 1].map((n) => {
    const row = group(root, 0, 0.08, 0.22 + n * 0.14);
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.239;
      ball(
        row,
        n ? "#186399" : "#73e3dc",
        x,
        0.035 * Math.cos(i * 2 + n * 3),
        0,
        0.189,
        0.126,
        0.04,
      );
      ball(
        row,
        n ? "#38afd4" : cream,
        x - 0.033,
        0.058 + 0.035 * Math.cos(i * 2 + n * 3),
        0.026,
        0.123,
        0.075,
        0.024,
      );
    }
    return row;
  });
  const puppet = group(root, -0.51, 0.39, 0.297);
  const fish = group(puppet);
  ball(fish, "#57d5ed", 0, 0, 0, 0.301, 0.212, 0.118);
  ball(fish, "#fff3ce", 0.014, -0.119, 0.03, 0.243, 0.093, 0.093);
  ball(fish, "#2666b2", -0.044, -0.078, 0.117, 0.113, 0.055, 0.039);
  ball(fish, "#231e41", 0.135, 0.02, 0.118, 0.035, 0.046, 0.02);
  ball(fish, cream, 0.142, 0.036, 0.138, 0.012);
  ball(fish, "#ff888e", 0.119, -0.051, 0.12, 0.053, 0.027, 0.012);
  const tail = group(fish, -0.228, 0, 0);
  for (const s of [-1, 1])
    part(
      tail,
      sphere,
      "#37a8dc",
      -0.093,
      0.07 * s,
      0,
      0.146,
      0.062,
      0.06,
      0,
      0,
      -s * 0.59,
    );
  const spray = Array.from({ length: 5 }, (_, i) => {
    const drop = group(puppet);
    ball(drop, i % 2 ? "#8beefe" : cream, 0, 0, 0, 0.033, 0.062, 0.03);
    return drop;
  });
  function play(
    open: number,
    step: number,
    u: number,
    age: number,
    bow: number,
    still: boolean,
  ) {
    root.visible = open > 0;
    if (!root.visible) return;
    root.scale.y = 0.001 + 0.999 * open;
    const phase = still ? 0 : age * 2.6;
    const pulse = step < 0 ? 0 : Math.sin(Math.PI * u);
    const leap = step === 0 ? pulse : 0;
    const turn = step === 1 ? T.MathUtils.smootherstep(u, 0, 1) : 0;
    const swell = step === 2 ? pulse : 0;
    moon.rotation.z = 0.11 * Math.sin(phase) + Math.PI * 2 * turn;
    moon.scale.setScalar(1 + 0.16 * pulse + 0.12 * bow);
    puppet.position.set(
      -0.52 + 0.17 * leap,
      0.398 + 0.027 * Math.sin(phase) + 0.22 * leap + 0.06 * bow,
      0.297,
    );
    fish.rotation.z =
      0.09 * Math.sin(phase) + 0.54 * leap * Math.cos(u * Math.PI) - 0.48 * bow;
    tail.rotation.z = 0.32 * Math.sin(phase * 2) + 0.49 * swell;
    sea.forEach((row, i) => {
      row.position.x = (i ? 1 : -1) * (0.047 + 0.116 * swell) * Math.sin(phase);
      row.rotation.z =
        (i ? 1 : -1) * (0.02 + 0.105 * swell) * Math.sin(phase * 1.4);
    });
    spray.forEach((drop, i) => {
      const f = (i - 2) / 2;
      drop.visible = swell > 0 || bow > 0.01;
      const r = swell || bow;
      drop.position.set(
        -0.07 + f * 0.29 * r,
        0.16 + 0.25 * r - 0.105 * f * f,
        0.08,
      );
      drop.rotation.z = -f * 0.96;
      drop.scale.setScalar(r);
    });
  }
  return { root, moon, puppet, sea, play };
}
