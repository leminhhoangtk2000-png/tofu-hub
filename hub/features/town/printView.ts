import * as T from "three";

export type PrintMesh = T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;

// Store the focus as an offset from the centre in print UVs, including on
// tilted easels. The mount can still be travelling when a visitor taps.
export function printView(mesh: PrintMesh, width: number, height: number) {
  const { width: mw, height: mh } = mesh.geometry.parameters;
  const scale = mesh.getWorldScale(new T.Vector3());
  const x = mw * scale.x,
    y = mh * scale.y;
  const span = Math.max(x / 0.9, (y * width) / (height * 0.54)) / 2.25;
  const pixel = span / width;
  const limitX = Math.max(0, 0.5 - (0.46 * span) / x);
  const limitY = Math.max(0, 0.5 - (0.27 * height * pixel) / y);
  function focus(u: number, v: number) {
    return {
      u: T.MathUtils.clamp(u, -limitX, limitX),
      v: T.MathUtils.clamp(v, -limitY, limitY),
    };
  }
  function aim(out: T.Vector3, u: number, v: number) {
    const p = focus(u, v);
    return mesh.localToWorld(
      out.set(mw * p.u, mh * p.v - (0.09 * height * pixel) / scale.y, 0),
    );
  }
  return { span, focus, aim, du: pixel / x, dv: pixel / y };
}

export function lensPlacement(
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const radius = Math.min(92, width * 0.153, height * 0.106);
  const edge = radius * 1.22;
  const left = edge + 4,
    right = width - left;
  const top = Math.min(110, height * 0.18) + edge,
    bottom = height * 0.735 - edge;
  const dx = T.MathUtils.clamp(x, left, right) - x;
  const dy = T.MathUtils.clamp(y - radius * 1.65, top, bottom) - y;
  // Roll to the inside as the pointer nears the upper rail.
  const side = Math.sqrt(Math.max(0, (radius * 1.54) ** 2 - dy ** 2));
  const offset = Math.abs(dx) >= side ? dx : x > width / 2 ? -side : side;
  return { x: T.MathUtils.clamp(x + offset, left, right), y: y + dy, radius };
}
