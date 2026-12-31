import * as T from "three";
import { cream, type workshop } from "./workshop";
import { moonTail } from "./shellCraft";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;

// Readable at town scale. Use the existing moving batches for cloth appliqués.
export function townOutfit(k: Kit, pet: Pet) {
  const { face, hinges, actor } = pet,
    { ball, part, sphere } = k;
  const shell = actor.userData.shell;
  const honey = "#ffb329";
  if (shell === "Lunar") moonTail(k, face);
  hinges.forEach((h, i) => {
    const mount = h.getObjectByName("shell-mount") as T.Group;
    if (!mount) return;
    const s = i === 0 ? -1 : 1;
    function oval(
      x: number,
      y: number,
      z: number,
      w: number,
      l: number,
      a: number,
      c: string,
    ) {
      part(mount, sphere, c, x, y, z, w, l, w, 0, 0, a);
    }
    switch (shell) {
      case "Frost":
        if (i === 1) {
          for (const d of [-1, 1]) {
            oval(
              0.25 + d * 0.052,
              0.513,
              0.179,
              0.04,
              0.099,
              d * 0.61,
              "#328ac3",
            );
            oval(
              0.25 + d * 0.084,
              0.6,
              0.189,
              0.068,
              0.108,
              -d * 1.32,
              "#70d6fa",
            );
          }
          ball(mount, honey, 0.25, 0.58, 0.246, 0.053);
        }
        break;
      case "Lunar":
        if (i === 2) {
          for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 3;
            ball(
              mount,
              j % 2 ? cream : "#82eed2",
              0.478 * Math.sin(a),
              0.95 - 0.081 * Math.cos(a),
              -0.12 + 0.47 * Math.cos(a),
              0.062,
            );
          }
          oval(0.464, 0.844, -0.12, 0.015, 0.11, 0, honey);
          for (const a of [0, Math.PI / 2])
            oval(0.464, 0.738, -0.12, 0.032, 0.097, a, "#84f3db");
        } else ball(mount, cream, s * 0.399, 0.566, 0.198, 0.036);
        break;
      case "Bubble":
        for (let j = 0; j < 3; j++)
          oval(
            s * (0.692 + j * 0.046),
            -0.087 + j * 0.024,
            0.178 - 0.016 * j,
            0.019,
            0.073 - j * 0.012,
            s * 0.31,
            "#bdffff",
          );
        ball(face, cream, s * 0.35, 0.864, -0.158, 0.047);
        break;
      case "Ember":
        if (i === 0) {
          oval(-0.53, 0.502, 0.184, 0.021, 0.078, -0.22, honey);
          ball(mount, honey, -0.55, 0.42, 0.209, 0.074);
          ball(mount, cream, -0.569, 0.449, 0.271, 0.021);
        }
        break;
      case "Volt":
        for (const z of [-0.444, -0.276]) {
          oval(s * 0.531, 0.291, z, 0.017, 0.297, -s * 0.83, "#78c7dc");
          oval(s * 0.652, 0.31, z, 0.014, 0.115, -s * 1.47, "#78c7dc");
        }
        ball(face, honey, s * 0.286, 0.813, 0.069, 0.063);
        break;
      case "Sprout":
        for (const d of [-1, 1])
          oval(
            -0.483 + d * 0.131,
            0.768,
            0.123,
            0.074,
            0.15,
            -d * 0.72,
            "#288c58",
          );
        break;
      case "Original":
        if (i === 1) {
          for (let j = 0; j < 5; j++)
            ball(
              face,
              cream,
              0.354 + 0.052 * Math.cos(j * 1.257),
              0.351 + 0.052 * Math.sin(j * 1.257),
              0.36,
              0.045,
            );
          ball(face, honey, 0.354, 0.351, 0.402, 0.049);
        }
    }
  });
}
