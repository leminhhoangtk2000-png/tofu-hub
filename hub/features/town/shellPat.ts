import * as T from "three";
import { cream, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;

// Latch the first deliberate motion so rubbing back across the origin
// doesn't also turn the mannequin or fire its tap performance.
export function closetGesture(onPet: boolean, dx: number, dy: number) {
  if (Math.hypot(dx, dy) <= 6) return;
  if (onPet && Math.abs(dy) > Math.abs(dx)) return "pat";
  if (Math.abs(dx) > 6) return "spin";
}

export function shellPat(k: Kit, pet: Pet) {
  const { actor, body, face, paws, hinges, eyes, smiles, pupils } = pet;
  const shell = actor.userData.shell;
  const outline = new T.Shape();
  outline.moveTo(0, -0.096);
  outline.bezierCurveTo(-0.184, 0.025, -0.061, 0.134, 0, 0.054);
  outline.bezierCurveTo(0.061, 0.134, 0.184, 0.025, 0, -0.096);
  const heart = new T.ExtrudeGeometry(outline, {
    depth: 0.014,
    bevelSize: 0.009,
    bevelThickness: 0.009,
    bevelSegments: 3,
    curveSegments: 10,
  });
  const love = k.group(eyes);
  const notes = k.group(actor);
  const candy =
    (
      {
        Ember: "#ff9566",
        Lunar: "#dcb6ff",
        Sprout: "#ffbb66",
        Bubble: "#89efff",
        Volt: "#ffe471",
        Frost: "#ffb4cb",
      } as Record<string, string>
    )[shell] ?? "#ff816e";
  for (const side of [-1, 1]) {
    k.part(love, heart, "#ff7996", side * 0.18, 0, 0.006, 1.12);
    k.ball(love, cream, side * 0.18 - 0.054, 0.05, 0.034, 0.018);
  }
  const puffs = [0, 1, 2].map((i) => {
    const puff = k.group(notes);
    k.part(puff, heart, i === 1 ? "#ff7897" : candy, 0, 0, 0, 1);
    k.ball(puff, cream, -0.046, 0.044, 0.027, 0.014);
    return puff;
  });
  love.visible = notes.visible = false;
  function apply(t: number, side: number) {
    love.visible = notes.visible = false;
    if (t < 0 || t >= 1.85) return;
    const rise = (a: number, b: number) => T.MathUtils.smootherstep(t, a, b);
    const press = rise(0, 0.18) - rise(0.18, 0.45);
    const relax = rise(0.12, 0.43) - rise(1.04, 1.85);
    const flutter = relax * Math.sin(13 * t);
    const lean = side * relax;
    body.position.y += -0.092 * press + 0.035 * relax;
    face.rotation.z -= 0.19 * lean;
    face.rotation.x -= 0.13 * relax;
    paws.position.y += 0.16 * relax;
    if (t > 0.08 && t < 1.48) {
      smiles.visible = t < 0.29 || t > 1.22;
      pupils.visible = false;
      love.visible = !smiles.visible;
      eyes.scale.y = 1;
      love.scale.setScalar(0.83 + 0.23 * relax + 0.09 * flutter);
    }
    notes.visible = true;
    // Keep the trail beside the silhouette even when inspecting the back seam.
    notes.rotation.y = -actor.rotation.y;
    puffs.forEach((p, i) => {
      const f = rise(0.18 + 0.18 * i, 1.45 + 0.18 * i);
      const s = i === 1 ? -side : side;
      p.position.set(
        s * (0.66 + 0.22 * f + 0.07 * Math.sin(f * 6 + i)),
        0.8 + 0.69 * f,
        0.2,
      );
      p.rotation.z = s * (0.45 - 0.78 * f);
      p.scale.setScalar(Math.sin(Math.PI * f) * (1.3 - 0.22 * i));
      p.visible = f > 0 && f < 1;
    });
    switch (shell) {
      case "Ember":
        hinges[2].rotation.y += 0.86 * flutter;
        hinges[2].rotation.z += 0.32 * relax;
        break;
      case "Frost":
        hinges[side > 0 ? 1 : 0].rotation.x += 0.84 * relax;
        hinges[side > 0 ? 0 : 1].rotation.z += 0.31 * flutter;
        break;
      case "Sprout":
        hinges[0].rotation.z += 0.57 * flutter;
        hinges[0].scale.setScalar(1 + 0.36 * relax);
        break;
      case "Lunar":
        hinges[2].rotation.z += 0.53 * lean;
        face.rotation.y += 0.21 * lean;
        break;
      case "Bubble":
        hinges[0].rotation.z -= 0.63 * flutter;
        hinges[1].rotation.z += 0.63 * flutter;
        body.rotation.z += 0.12 * flutter;
        break;
      case "Volt":
        body.position.y += relax * (0.119 + 0.023 * Math.sin(25 * t));
        hinges[0].rotation.y -= 0.75 * flutter;
        hinges[1].rotation.y += 0.75 * flutter;
        break;
      default:
        paws.rotation.z += 0.39 * lean;
        hinges[0].rotation.z -= 0.42 * flutter;
        hinges[1].rotation.z += 0.42 * flutter;
    }
  }
  return { apply, love, notes };
}
