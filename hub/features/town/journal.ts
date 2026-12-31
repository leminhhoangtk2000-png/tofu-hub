import * as T from "three";
import { workshop, cream, gold } from "./workshop";
export function pageBounds(w: number, h: number) {
  const side = w / h > 1.12;
  const width = side ? Math.min(w * 0.375, h * 0.75) : Math.min(w * 0.89, 550);
  const height = side ? Math.min(h * 0.737, 740) : h * 0.41;
  return {
    width,
    height,
    left: side ? w * 0.79 - width / 2 : (w - width) / 2,
    top: side ? h * 0.535 - height / 2 : h * 0.535,
  };
}
// World-space leather folio with stitched binding and replaceable stationery.
// CSS uses the same projected page rectangle for selectable, accessible type.
export function journal(k: ReturnType<typeof workshop>) {
  const { box, part, ring, ball, group, root } = k;
  const book = group(root);
  book.visible = false;
  box(book, "#273c38", 0, 0, -0.056, 1.07, 1.084, 0.064);
  box(book, "#40786b", 0, 0.006, -0.037, 1.065, 1.077, 0.034);
  box(book, "#cf9557", 0.005, 0, -0.019, 1.014, 1.012, 0.037);
  box(book, cream, 0, 0, 0.005, 1, 1, 0.026);
  for (let i = 0; i < 5; i++) {
    const y = -0.364 + i * 0.182;
    ball(book, "#765033", -0.443, y, 0.02, 0.019, 0.015, 0.004);
    part(book, ring, gold, -0.49, y, 0.016, 0.054, 0.055, 0.085, Math.PI / 2);
  }
  for (let i = 0; i < 26; i++)
    box(
      book,
      "#c9ce99",
      -0.475 + i * 0.038,
      -0.519,
      -0.014,
      0.022,
      0.003,
      0.006,
    );
  box(book, "#b8393f", 0.377, -0.493, 0.023, 0.087, 0.136, 0.013);
  for (const s of [-1, 1])
    box(
      book,
      "#b8393f",
      0.377 + s * 0.022,
      -0.558,
      0.023,
      0.048,
      0.041,
      0.012,
      0,
      0,
      s * 0.46,
    );
  box(book, gold, 0.025, 0.492, 0.036, 0.24, 0.048, 0.024);
  ball(book, "#aa5e22", 0.025, 0.52, 0.031, 0.044, 0.028, 0.021);
  let born = -1;
  return (
    on: boolean,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    reduced: boolean,
  ) => {
    if (on && born === -1)
      book.traverse((obj) => {
        obj.castShadow = false;
        obj.receiveShadow = false;
      });
    book.visible = on;
    if (!on) {
      born = -1;
      return;
    }
    if (born === -1) born = t;
    const u = reduced ? 1 : T.MathUtils.smootherstep(t - born, 0.17, 0.8);
    const { left, top, width, height } = pageBounds(w, h);
    const m = (2 * camera.right) / w;
    book.quaternion.copy(camera.quaternion);
    book.position.set(
      (left + width / 2 - w / 2) * m,
      (h / 2 - top - height / 2 - (1 - u) * h * 0.63) * m,
      -12,
    );
    book.position.applyQuaternion(camera.quaternion).add(camera.position);
    book.scale.set(width * m, height * m, width * m);
    book.rotateZ((1 - u) * -0.29);
  };
}
