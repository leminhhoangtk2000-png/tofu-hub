import * as T from "three";
import { gold, cream, teal, coral, type workshop } from "./workshop";
import type { Paper } from "./feed";
type Compare = NonNullable<Paper["bench"]>["compare"];

// Lift the whole frame clear of the felt before its far edge swings down.
// Swap faces edge-on so neither picture is ever displayed mirrored.
export function revisionFlip(
  k: ReturnType<typeof workshop>,
  holder: T.Group,
  geometry: T.PlaneGeometry,
  load = (src: string, fail: () => void) =>
    new T.TextureLoader().load(src, undefined, undefined, fail),
) {
  const { group, ball, box, part } = k;
  const original = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  holder.add(original);
  const tab = group(holder);
  const shade = group(holder.parent as T.Group);
  shade.rotation.x = Math.PI / 2;
  k.shade(shade, 0, 0, 0, 1, 1);
  const faces = [teal, coral].map((c, i) => {
    const g = group(tab);
    box(g, c, 0, 0.025, 0, 0.39, 0.26, 0.048);
    ball(g, gold, 0, 0.114, 0.016, 0.186, 0.177, 0.037);
    ball(g, c, 0, 0.114, 0.029, 0.154, 0.145, 0.042);
    part(g, k.ring, cream, 0, 0.114, 0.078, 0.083, 0.076, 0.055);
    for (const s of [-1, 1])
      box(
        g,
        cream,
        0.083 * s,
        0.12 + s * 0.042,
        0.079,
        0.059,
        0.058,
        0.014,
        0,
        0,
        0.74,
      );
    for (let j = 0; j <= i; j++)
      ball(g, gold, (j - i * 0.5) * 0.065, -0.045, 0.035, 0.022);
    return g;
  });
  let source = "",
    from = 0,
    goal = 0,
    at = 0,
    amount = 0;
  function reset() {
    shade.visible = original.visible = tab.visible = false;
    original.material.map?.dispose();
    original.material.map = null;
    source = "";
    from = goal = amount = at = 0;
  }
  reset();
  function sample(compare: Compare, t: number, still: boolean) {
    if (!compare) {
      if (source) reset();
      return false;
    }
    if (source !== compare.source) {
      reset();
      source = compare.source;
      const tex = load(source, () => {
        if (original.material.map === tex) compare.failed();
      });
      tex.colorSpace = T.SRGBColorSpace;
      original.material.map = tex;
      original.material.needsUpdate = true;
    }
    const loaded = !!original.material.map?.image?.width;
    const next = compare.before && loaded ? 1 : 0;
    if (next !== goal) {
      from = amount;
      goal = next;
      at = t;
    }
    amount = still
      ? goal
      : T.MathUtils.lerp(
          from,
          goal,
          T.MathUtils.smootherstep(
            t - at,
            0,
            0.62 * Math.max(0.2, Math.abs(goal - from)),
          ),
        );
    const back = amount >= 0.5;
    const angle = (amount - (back ? 1 : 0)) * Math.PI;
    const lift = Math.sin(amount * Math.PI);
    holder.position.z += lift * 1.69;
    holder.rotation.y = angle;
    holder.rotation.z -= 0.085 * lift;
    tab.visible = loaded;
    shade.visible = lift > 0.01;
    shade.position.set(0.16 * lift, 0.04 - 0.18 * lift, 0.063);
    shade.scale.set(
      2.85 * Math.abs(Math.cos(angle)) + 0.45,
      1,
      2.38 + 0.27 * lift,
    );
    original.visible = back;
    faces[0].visible = back;
    faces[1].visible = !back;
    return back;
  }
  function fit(w: number, h: number) {
    original.scale.set(w, h, 1);
    tab.position.set(Math.min(0.69, w * 0.34), h / 2 + 0.125, 0.147);
  }
  return {
    get lift() {
      return Math.sin(Math.PI * amount);
    },
    sample,
    fit,
    reset,
    tab,
    original,
    dispose() {
      reset();
      original.material.dispose();
    },
  };
}
