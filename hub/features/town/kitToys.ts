import * as T from "three";
import { gold, cream, coral, teal, wood, type workshop } from "./workshop";
import type { KitTool } from "./questKit";

// Tiny kinetic models, local only. The bellows camera uses an illustrated
// landscape tile. It never opens a device or emits a submission.
export function kitToys(k: ReturnType<typeof workshop>, parent: T.Group) {
  const { box, ball, part, ring, group, cylinder } = k;
  const green = "#17504b",
    ink = "#27203c",
    rose = "#ac3241";
  const camera = group(parent),
    plane = group(parent),
    letter = group(parent),
    ballot = group(parent),
    clock = group(parent),
    cup = group(parent);
  const models = { camera, plane, letter, ballot, clock, cup };
  const lens = group(camera, 0, 0.015, 0.175);
  box(camera, green, 0, 0, 0, 0.73, 0.424, 0.231);
  box(camera, teal, 0, 0.056, 0.049, 0.736, 0.246, 0.165);
  box(camera, cream, -0.133, 0.206, 0, 0.223, 0.113, 0.129);
  box(camera, ink, -0.133, 0.225, 0.066, 0.13, 0.063, 0.018);
  box(camera, coral, 0.23, 0.235, 0, 0.112, 0.068, 0.12);
  ball(camera, cream, 0.266, 0.121, 0.145, 0.032);
  for (const [r, z, c] of [
    [0.197, 0.0, gold],
    [0.167, 0.035, ink],
    [0.118, 0.065, "#375982"],
    [0.084, 0.08, ink],
  ] as const)
    ball(lens, c, 0, 0, z, r, r, 0.045);
  ball(lens, cream, -0.039, 0.058, 0.118, 0.032, 0.032, 0.011);
  const photo = group(camera, 0, 0.14, -0.148);
  box(photo, cream, 0, 0, 0, 0.379, 0.34, 0.035);
  box(photo, "#80d5cc", 0, 0.027, 0.022, 0.338, 0.223, 0.019);
  ball(photo, gold, -0.084, 0.065, 0.041, 0.042, 0.042, 0.009);
  for (const s of [-1, 1])
    ball(
      photo,
      s === 1 ? green : teal,
      s * 0.056,
      -0.039,
      0.048 + s * 0.01,
      0.105,
      0.046,
      0.009,
    );
  for (const s of [-1, 1]) {
    const wing = group(plane);
    const shape = new T.Shape();
    shape.moveTo(-0.39, s * 0.24);
    shape.lineTo(0.435, 0);
    shape.lineTo(-0.216, s * 0.019);
    shape.closePath();
    part(
      wing,
      new T.ExtrudeGeometry(shape, {
        depth: 0.03,
        bevelSegments: 2,
        bevelThickness: 0.008,
        bevelSize: 0.009,
      }),
      s === 1 ? cream : "#f1ae53",
      0,
      0,
      0,
      1,
    );
  }
  plane.rotation.z = 0.275;
  box(letter, "#eeb360", 0, 0, 0, 0.756, 0.433, 0.09);
  const flap = group(letter, 0, 0.189, 0.06);
  box(flap, cream, 0, -0.114, 0, 0.704, 0.246, 0.043);
  for (const side of [-1, 1])
    box(
      flap,
      wood,
      side * 0.167,
      -0.148,
      0.029,
      0.392,
      0.02,
      0.019,
      0,
      0,
      side * 0.45,
    );
  ball(flap, rose, 0, -0.221, 0.08, 0.105, 0.105, 0.046);
  ball(flap, gold, 0, -0.221, 0.125, 0.064, 0.064, 0.018);
  box(ballot, green, 0, -0.1, 0, 0.674, 0.317, 0.34);
  box(ballot, gold, 0, 0.063, 0, 0.72, 0.068, 0.4);
  box(ballot, ink, 0, 0.104, 0.063, 0.449, 0.02, 0.156);
  const slip = group(ballot, 0, 0.197, 0.052);
  box(slip, cream, 0, 0, 0, 0.331, 0.286, 0.026);
  box(slip, teal, -0.027, 0.043, 0.024, 0.172, 0.034, 0.011);
  ball(slip, coral, 0.071, -0.02, 0.021, 0.044, 0.044, 0.012);
  ball(clock, gold, 0, 0, 0, 0.293, 0.293, 0.083);
  ball(clock, cream, 0, 0, 0.05, 0.249, 0.249, 0.054);
  for (let i = 0; i < 12; i++)
    ball(
      clock,
      wood,
      0.205 * Math.cos((i * Math.PI) / 6),
      0.205 * Math.sin((i * Math.PI) / 6),
      0.106,
      0.013,
    );
  const needle = group(clock, 0, 0, 0.111);
  box(needle, rose, 0, 0.09, 0, 0.024, 0.191, 0.023);
  box(clock, green, -0.055, 0.024, 0.115, 0.135, 0.035, 0.024, 0, 0, -0.45);
  ball(clock, gold, 0, 0, 0.141, 0.034);
  for (const s of [-1, 1])
    part(cup, ring, gold, s * 0.174, 0.111, 0, 0.122, 0.111, 0.12);
  part(cup, k.cone, gold, 0, 0.05, 0, 0.218, 0.29, 0.218, Math.PI);
  cylinder(cup, gold, 0, -0.118, 0, 0.044, 0.155);
  cylinder(cup, gold, 0, -0.19, 0, 0.117, 0.046);
  box(cup, rose, 0, -0.239, 0, 0.359, 0.095, 0.235);
  const sparks = Array.from({ length: 6 }, (_, i) => {
    const star = group(parent);
    box(star, i % 2 ? gold : cream, 0, 0, 0, 0.025, 0.11, 0.024);
    box(star, i % 2 ? gold : cream, 0, 0, 0, 0.095, 0.026, 0.022);
    return star;
  });
  function pose(tool: KitTool, age: number, t: number, still: boolean) {
    for (const name in models) models[name].visible = name === tool;
    const u = still
      ? Number.isFinite(age)
        ? 0.5
        : 1
      : T.MathUtils.smootherstep(age, 0, 1.26);
    const arc = Math.sin(Math.PI * u);
    const wave = still ? 0 : Math.sin(2.21 * t);
    parent.rotation.y = 0.11 * wave;
    parent.rotation.x = -0.114;
    camera.rotation.z = 0.043 * wave - 0.065 * arc;
    lens.position.z = 0.175 + 0.091 * arc;
    camera.position.x = -0.206 * arc;
    photo.position.x = 0.55 * arc;
    photo.position.y = 0.02 + 0.17 * arc;
    photo.rotation.z = -0.23 * arc;
    plane.position.set(
      0.33 * Math.sin(2 * Math.PI * u),
      0.132 * arc + 0.024 * wave,
      arc * 0.25,
    );
    plane.rotation.y = Math.PI * 2 * u;
    flap.rotation.x = -1.72 * arc;
    slip.position.y = 0.197 - 0.249 * arc;
    needle.rotation.z = -0.53 - 2 * Math.PI * u;
    cup.position.y = 0.14 * arc;
    cup.rotation.y = Math.PI * 2 * u;
    sparks.forEach((star, i) => {
      const a = i * 1.047;
      star.visible = arc > 0.03;
      star.scale.setScalar(arc);
      star.position.set(0.49 * Math.cos(a), 0.31 * Math.sin(a), 0.19);
      star.rotation.z = u * 2;
    });
  }
  return { models, pose, photo, lens, flap, slip, needle };
}
