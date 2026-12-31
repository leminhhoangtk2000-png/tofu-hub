import * as T from "three";
import { cream, gold, coral, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;

// The flecks live in the quilt's coordinates. Spinning the wearer cannot
// sweep the trail across the face or change the angle of the next preview.
export function tryOn(k: Kit, pet: Pet) {
  const shell = pet.actor.userData.shell;
  const { group, part, ball, box } = k;
  const burst = group(k.root, 0, 1.32, 0);
  burst.visible = false;
  const cut = new T.Shape();
  if (shell === "Original") {
    cut.moveTo(0, -0.88);
    cut.bezierCurveTo(-1.93, 0.29, -0.58, 1.46, 0, 0.58);
    cut.bezierCurveTo(0.58, 1.46, 1.93, 0.29, 0, -0.88);
  } else if (shell === "Ember") {
    cut.moveTo(0, -1);
    cut.bezierCurveTo(-1.18, -0.08, -0.43, 0.7, 0, 1.22);
    cut.bezierCurveTo(0.41, 0.66, 1.13, -0.05, 0, -1);
  } else if (shell === "Lunar") {
    cut.moveTo(0, 1.1);
    for (const [x, y, u, v] of [
      [0.09, 0.12, 0.78, 0],
      [0.09, -0.12, 0, -1.1],
      [-0.09, -0.12, -0.78, 0],
      [-0.09, 0.12, 0, 1.1],
    ])
      cut.quadraticCurveTo(x, y, u, v);
  } else if (shell === "Volt") {
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      if (!j) cut.moveTo(0, 1);
      else cut.lineTo(Math.sin(a), Math.cos(a));
    }
  }
  if(cut.curves.length)cut.closePath();
  const token = cut.curves.length
    ? new T.ExtrudeGeometry(cut, {
        depth: 0.135,
        bevelSize: 0.04,
        bevelThickness: 0.05,
        curveSegments: 6,
        bevelSegments: 2,
      })
    : undefined;
  const pieces = Array.from({ length: 10 }, (_, i) => {
    const g = group(burst);
    if (shell === "Sprout") {
      for (let n = 0; n < 5; n++)
        ball(
          g,
          i % 2 ? "#f76984" : cream,
          0.6 * Math.sin(n * 1.257),
          0.6 * Math.cos(n * 1.257),
          0,
          0.43,
          0.43,
          0.23,
        );
      ball(g, gold, 0, 0, 0.176, 0.42);
    } else if (shell === "Bubble") {
      part(g, k.ring, i % 2 ? "#82ebfa" : cream, 0, 0, 0, 0.858, 0.858, 0.664);
      ball(g, cream, -0.39, 0.56, 0.062, 0.187);
      ball(g, "#ffa9cf", 0.56, -0.52, 0.063, 0.105);
    } else if (shell === "Frost") {
      for (let n = 0; n < 3; n++)
        box(
          g,
          i % 2 ? "#99ddff" : cream,
          0,
          0,
          0,
          0.182,
          1.87,
          0.184,
          0,
          0,
          (n * Math.PI) / 3,
        );
      ball(g, cream, 0, 0, 0.06, 0.245);
    } else if (token) {
      const color =
        shell === "Original"
          ? i % 2
            ? "#ff6691"
            : coral
          : shell === "Ember"
            ? i % 2
              ? coral
              : gold
            : i % 2
              ? gold
              : cream;
      part(g, token, color, 0, 0, 0, 1);
      if (shell === "Ember") box(g, cream, 0, -0.11, 0.21, 0.092, 1.39, 0.068);
      if (shell === "Volt")
        part(g, k.ring, coral, 0, 0, 0.209, 0.54, 0.54, 0.45);
    }
    return g;
  });
  function play(age: number) {
    burst.visible = age >= 0.48 && age < 1.58;
    if (!burst.visible) return;
    const bounce =
      Math.sin(Math.PI * T.MathUtils.clamp((age - 0.68) / 0.85, 0, 1)) ** 2;
    const { body, face, hinges, paws, feet } = pet;
    if (bounce > 0.06) {
      pet.smiles.visible = true;
      pet.pupils.visible = false;
      pet.eyes.scale.y = 1;
    }
    switch (shell) {
      case "Ember":
        hinges[2].rotation.y += bounce * 1.35;
        face.rotation.z -= 0.17 * bounce;
        hinges[0].rotation.x -= 0.42 * bounce;
        break;
      case "Sprout":
        face.rotation.x += 0.38 * bounce;
        body.position.y -= 0.092 * bounce;
        paws.position.y += 0.17 * bounce;
        hinges[0].scale.setScalar(1 + 0.19 * bounce);
        break;
      case "Bubble":
        hinges.forEach(
          (h, i) =>
            (h.rotation.z += (i ? 1 : -1) * bounce * Math.sin(16 * age) * 0.74),
        );
        face.rotation.x -= 0.129 * bounce;
        break;
      case "Frost":
        hinges.forEach(
          (h, i) =>
            (h.rotation.z +=
              (i ? 1 : -1) * bounce * 0.43 * Math.cos(age * 9 - i * 0.9)),
        );
        paws.position.y += bounce * 0.16;
        break;
      case "Volt":
        body.position.y += bounce * 0.143;
        body.rotation.z += bounce * 0.2 * Math.sin(age * 11);
        feet.forEach((foot) => (foot.position.y += 0.132 * bounce));
        break;
      case "Lunar":
        face.rotation.z += 0.19 * bounce;
        hinges[2].rotation.z += bounce * 0.36;
        paws.rotation.z -= 0.41 * bounce;
        break;
      default:
        paws.rotation.z += 0.47 * bounce;
        face.rotation.z -= 0.23 * bounce;
    }
    for (const [i, g] of pieces.entries()) {
      const side = i % 2 ? 1 : -1,
        n = Math.floor(i / 2);
      const u = T.MathUtils.clamp(
        (age - 0.48 - 0.042 * n - 0.036 * (i % 2)) / 0.89,
        0,
        1,
      );
      const phase = n * 1.65 + side;
      const rise =
        shell === "Bubble"
          ? 2 * u
          : shell === "Frost"
            ? 1.74 - 1.47 * u
            : (1.34 + n * 0.18) * 4 * u * (1 - u);
      g.position.set(
        side *
          (0.65 +
            0.58 * Math.sin(Math.PI * u) +
            0.135 * Math.sin(phase + u * 4)),
        0.24 + 0.144 * n + rise,
        0.32 + 0.33 * Math.cos(phase + u * 3),
      );
      g.rotation.set(
        -0.32,
        0.42 * Math.sin(u * 7 + phase),
        side * (u * (shell === "Ember" ? 5 : 2) - 1),
      );
      g.scale.setScalar(
        (0.083 + 0.031 * (i % 3)) * Math.sin(u * Math.PI) ** 0.65,
      );
      g.visible = u > 0 && u < 1;
    }
  }
  return { play, burst };
}
