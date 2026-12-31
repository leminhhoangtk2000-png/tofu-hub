import * as T from "three";
import { cream, gold, coral, teal, type workshop } from "./workshop";

// The paper hinges alternate. Only the middle leaf is fixed to the spine.
export function galleryGuide(
  k: ReturnType<typeof workshop>,
  parent: T.Group,
  z: number,
) {
  const { group, box, ball } = k;
  const guide = group(parent, 0, 0.46, z + 0.68);
  guide.visible = false;
  const leaves = [-1, 0, 1].map((side, i) => {
    const hinge = group(guide, 0.208 * side);
    const leaf = group(hinge, 0.208 * side);
    box(leaf, "#25594c", 0, 0, 0, 0.416, 0.68, 0.058);
    box(leaf, cream, 0, 0, 0.036, 0.39, 0.615, 0.034);
    box(leaf, [coral, teal, "#b8795d"][i], 0, 0.064, 0.057, 0.32, 0.344, 0.021);
    ball(leaf, gold, -0.069, 0.139, 0.078, 0.057, 0.057, 0.021);
    for (const j of [-1, 1]) {
      box(
        leaf,
        j === 1 ? "#80bc81" : "#488e74",
        0.054 * j,
        -0.001,
        0.081,
        0.127,
        0.128,
        0.018,
        0,
        0,
        0.785,
      );
      box(leaf, gold, 0.163 * j, -0.249, 0.064, 0.026, 0.035, 0.016);
    }
    box(leaf, "#6d4c31", 0, -0.187, 0.067, 0.229, 0.026, 0.02);
    return hinge;
  });
  const bookmark = group(guide, 0.115, -0.331, 0.08);
  box(bookmark, coral, 0, 0, 0, 0.114, 0.186, 0.029);
  ball(bookmark, gold, 0, -0.014, 0.019, 0.029);
  let hover = false,
    lift = 0,
    last = 0;
  function update(
    t: number,
    still: boolean,
    available: boolean,
    depart: number,
  ) {
    const g = available && depart < 0.78;
    guide.visible = g;
    if (!g) {
      hover = false;
      lift = 0;
      return 0;
    }
    const dt = Math.max(0, t - last);
    last = t;
    lift += ((hover ? 1 : 0) - lift) * (still ? 1 : 1 - Math.exp(-dt * 12));
    const close = T.MathUtils.smootherstep(depart, 0.04, 0.77);
    const open = lift * (1 - close);
    const bob = still ? 0 : Math.sin(t * 2.31) * 0.023;
    guide.position.y =
      0.46 + 0.32 * open + 0.28 * Math.sin(close * Math.PI) + bob;
    guide.rotation.set(
      -0.59 + 0.31 * open - 0.87 * close,
      0,
      bob - 0.08 * close,
    );
    guide.scale.setScalar((1 + 0.07 * open) * (1 - close));
    leaves[0].rotation.y = 0.56 - 0.39 * open + 2.42 * close;
    leaves[2].rotation.y = -0.56 + 0.39 * open - 2.42 * close;
    bookmark.rotation.x = 0.36 + bob * 4;
    return open;
  }
  return {
    guide,
    leaves,
    update,
    hover(on: boolean) {
      hover = on;
    },
    hit(ray: T.Raycaster) {
      return (
        guide.visible &&
        guide.scale.x > 0.54 &&
        ray.intersectObject(guide, true).length > 0
      );
    },
  };
}
