import * as T from "three";
import { costume } from "./cast";
import {
  cream,
  wood,
  teal,
  coral,
  gold,
  violet,
  type workshop,
} from "./workshop";

// The four music-box miniatures show places to explore, never invented mail.
export function mailToys(
  k: ReturnType<typeof workshop>,
  rack: T.Group,
  shell: string,
) {
  const { group, ball, box, part, ring, cylinder, cone } = k;
  const stage = group(rack, 0, 1.06, 0.19);
  const deck = group(stage);
  cylinder(deck, wood, 0, 0.06, 0, 0.85, 0.12, 0.44);
  cylinder(deck, gold, 0, 0.123, 0, 0.86, 0.039, 0.45);
  cylinder(deck, "#326d63", 0, 0.15, 0, 0.82, 0.04, 0.415);
  for (let i = 0; i <= 12; i++) {
    const a = (Math.PI * i) / 12;
    ball(
      deck,
      i % 2 ? cream : gold,
      0.848 * Math.cos(a),
      0.072,
      0.445 * Math.sin(a),
      0.022,
    );
  }
  const look = costume(shell);
  const clerk = k.companion(stage, look.color, 0.57, 1, look.shell);
  const toys = [0, 1, 2, 3].map(() => group(stage, 0.36, 0.17, 0.06));
  const [desk, art, show, cup] = toys;
  const page = group(desk, 0, 0.325, 0);
  page.rotation.z = 0.09;
  box(page, wood, 0, 0, 0, 0.448, 0.606, 0.061);
  box(page, cream, 0, 0, 0.036, 0.402, 0.547, 0.022);
  for (let j = 0; j < 3; j++) {
    const y = 0.13 - j * 0.12;
    box(page, teal, -0.133, y, 0.055, 0.052, 0.053, 0.018);
    box(page, "#bd774f", 0.05, y, 0.055, j === 2 ? 0.142 : 0.215, 0.021, 0.018);
  }
  box(page, gold, 0, 0.264, 0.057, 0.169, 0.094, 0.041);
  const pencil = group(desk, 0.21, 0.38, 0.145);
  cylinder(pencil, "#f89528", 0, 0, 0, 0.048, 0.399);
  cylinder(pencil, gold, 0, 0.181, 0, 0.053, 0.06);
  cylinder(pencil, coral, 0, 0.233, 0, 0.047, 0.052);
  part(pencil, cone, cream, 0, -0.241, 0, 0.05, 0.094, 0.05, Math.PI);
  ball(pencil, "#382336", 0, -0.292, 0, 0.013);
  for (const s of [-1, 1])
    box(art, wood, s * 0.133, 0.31, 0, 0.042, 0.63, 0.06, 0, 0, s * 0.26);
  const painting = group(art, 0, 0.33, 0.076);
  box(painting, gold, 0, 0, 0, 0.554, 0.46, 0.065);
  box(painting, cream, 0, 0, 0.032, 0.507, 0.417, 0.03);
  box(painting, "#77cfd5", 0, 0, 0.054, 0.441, 0.35, 0.012);
  ball(painting, "#ffdf62", 0.103, 0.072, 0.068, 0.061, 0.061, 0.014);
  ball(painting, "#50915f", -0.069, -0.081, 0.065, 0.144, 0.088, 0.02);
  ball(painting, "#a1c557", 0.083, -0.11, 0.081, 0.133, 0.06, 0.02);
  const brush = group(art, 0.243, 0.276, 0.185);
  cylinder(brush, teal, 0, 0, 0, 0.029, 0.38);
  cylinder(brush, gold, 0, 0.179, 0, 0.034, 0.082);
  ball(brush, coral, 0, 0.266, 0, 0.047, 0.087, 0.045);
  cylinder(show, violet, 0, 0.047, 0, 0.313, 0.09);
  cylinder(show, gold, 0, 0.092, 0, 0.32, 0.043);
  const carousel = group(show, 0, 0.12, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      x = 0.206 * Math.cos(a),
      z = 0.206 * Math.sin(a);
    cylinder(carousel, gold, x, 0.157, z, 0.013, 0.32);
    ball(carousel, i % 2 ? coral : cream, x, 0.302, z, 0.126, 0.081, 0.126);
    ball(carousel, i % 2 ? teal : gold, x, 0.124, z, 0.06, 0.034, 0.046);
  }
  part(carousel, cone, coral, 0, 0.409, 0, 0.326, 0.23, 0.326);
  ball(carousel, gold, 0, 0.555, 0, 0.047);
  cylinder(cup, wood, 0, 0.051, 0, 0.207, 0.097);
  cylinder(cup, gold, 0, 0.148, 0, 0.075, 0.161);
  part(cup, cone, gold, 0, 0.35, 0, 0.213, 0.366, 0.213, Math.PI);
  cylinder(cup, "#ce711e", 0, 0.535, 0, 0.187, 0.018);
  part(cup, ring, gold, 0, 0.539, 0, 0.196, 0.196, 0.145, Math.PI / 2);
  for (const s of [-1, 1])
    part(cup, ring, gold, s * 0.183, 0.415, 0, 0.104, 0.093, 0.156);
  ball(cup, coral, 0, 0.417, 0.166, 0.059, 0.059, 0.029);
  stage.visible = false;
  let previous = -1,
    start = 0;
  function update(index: number, t: number, still: boolean) {
    stage.visible = index >= 0;
    if (previous !== index) {
      previous = index;
      start = t;
    }
    if (!stage.visible) return;
    const age = t - start;
    const rise = still ? 1 : T.MathUtils.smootherstep(age, 0, 0.45);
    const hop = still ? 0 : Math.sin(Math.PI * rise);
    const wave = still ? 0 : Math.sin(2.55 * t);
    const size = 0.05 + 0.95 * rise;
    stage.scale.setScalar(size);
    toys.forEach((g, i) => (g.visible = i === index));
    const toy = toys[index];
    toy.position.y = 0.17 + 0.17 * hop;
    toy.rotation.y = wave * 0.19;
    pencil.rotation.z = -0.5 + wave * 0.21;
    pencil.position.y = 0.38 + wave * 0.064;
    brush.rotation.z = -0.37 + wave * 0.28;
    carousel.rotation.y = still ? 0 : t * 0.86;
    cup.rotation.z = 0.067 * wave;
    clerk.actor.position.set(-0.347, 0.17 + 0.08 * hop, 0.03);
    clerk.actor.rotation.y = 0.38 + 0.21 * wave;
    clerk.actor.rotation.z = 0.076 * wave;
    clerk.look(0.75, 0.06);
    clerk.emote(
      hop > 0.24 || index === 3 ? "happy" : index === 2 ? "sing" : "curious",
    );
    clerk.signal(1);
  }
  return { stage, clerk, toys, update };
}
