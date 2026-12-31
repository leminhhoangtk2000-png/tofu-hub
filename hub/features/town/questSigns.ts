import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";

// Keep the lettering sharp at close range and redraw only when the selection changes.
function lettering(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
) {
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  if (canvas) {
    canvas.width = 640;
    canvas.height = Math.round((640 * h) / w);
  }
  const ctx = canvas?.getContext("2d");
  const texture = canvas && ctx ? new T.CanvasTexture(canvas) : null;
  if (texture) {
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
  }
  const face = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: texture,
      toneMapped: false,
      transparent: true,
      depthWrite: false,
    }),
  );
  face.position.set(x, y, z);
  parent.add(face);
  let previous = "";
  return {
    set(value: string) {
      if (previous === value || !texture || !ctx || !canvas) return;
      previous = value;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      ctx.font =
        "850 " + Math.round(height * 0.84) + "px system-ui, sans-serif";
      ctx.fillStyle = "#fff3cc";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillText(value, width / 2, height * 0.49, width * 0.98);
      texture.needsUpdate = true;
    },
    dispose() {
      texture?.dispose();
      face.material.dispose();
      face.geometry.dispose();
    },
  };
}

export function questSigns(
  k: ReturnType<typeof workshop>,
  board: T.Group,
  spindle: T.Group,
) {
  const { group, box, ball, part, ring } = k;
  const root = group(board, 0, 0, 0.47);
  root.visible = false;
  function plaque(
    parent: T.Group,
    width: number,
    height: number,
    paint: string,
  ) {
    box(parent, wood, 0, 0, 0, width, height, 0.097);
    box(parent, gold, 0, 0, 0.045, width - 0.028, height - 0.031, 0.041);
    box(parent, paint, 0, 0, 0.073, width - 0.067, height - 0.066, 0.042);
    for (const s of [-1, 1])
      ball(parent, gold, s * (width / 2 - 0.068), 0, 0.105, 0.018);
  }
  const counter = group(root, 0, 1.386);
  plaque(counter, 1.138, 0.34, "#553428");
  const page = lettering(counter, 0, 0, 0.106, 0.896, 0.192);
  const gallery = group(root, 0.589, 1.386);
  plaque(gallery, 1.112, 0.34, "#145447");
  const title = lettering(gallery, 0.116, 0, 0.106, 0.641, 0.191);
  title.set("Gallery");
  // A little framed sunset swings out from the sign as the pointer approaches.
  const painting = group(gallery, -0.324, 0, 0.13);
  box(painting, cream, 0, 0, 0, 0.291, 0.243, 0.042);
  box(painting, "#ff9973", 0, 0, 0.021, 0.25, 0.204, 0.017);
  ball(painting, "#ffec78", 0.049, 0.038, 0.04, 0.044, 0.044, 0.012);
  ball(painting, "#30665e", -0.056, -0.04, 0.048, 0.071, 0.068, 0.015);
  ball(painting, "#7ab675", 0.033, -0.063, 0.055, 0.087, 0.042, 0.017);
  const read = group(root, 0, -1.373);
  for (const s of [-1, 1]) {
    part(read, ring, gold, s * 0.427, 0.152, 0, 0.037, 0.109, 0.062);
    ball(read, gold, s * 0.427, 0.222, 0.008, 0.032);
  }
  const tab = group(read);
  plaque(tab, 1.228, 0.32, "#983e29");
  const instruction = lettering(tab, -0.056, 0, 0.106, 0.864, 0.187);
  for (const d of [-1, 1])
    box(
      tab,
      cream,
      0.434,
      d * 0.034,
      0.116,
      0.099,
      0.031,
      0.019,
      0,
      0,
      -d * 0.77,
    );
  // The label travels on the spindle so the whole tag is a drag target.
  const tag = group(spindle, -0.028, 0.004, 0.083);
  box(tag, "#185047", 0, 0, 0, 0.741, 0.171, 0.048);
  const kit = lettering(tag, 0, 0, 0.031, 0.64, 0.144);
  kit.set("Quest kit");
  let hot = "",
    last = 0;
  function hit(ray: T.Raycaster) {
    if (!root.visible) return;
    for (const [id, obj] of [
      ["gallery", gallery],
      ["read", read],
    ] as const) {
      if (obj.visible && ray.intersectObject(obj, true).length) return id;
    }
  }
  return {
    root,
    read,
    gallery,
    tag,
    hit,
    aim(ray?: T.Raycaster) {
      hot = ray ? hit(ray) || "" : "";
      return hot;
    },
    update(
      count: number,
      index: number,
      canBrowse: boolean,
      pinned: boolean,
      amount: number,
      t: number,
      still: boolean,
    ) {
      root.visible = count > 0;
      // Leave the lower left corner free for the rolled-down handle.
      read.position.x = 0.24 * amount;
      read.scale.setScalar(1 - 0.15 * amount);
      tag.visible = count > 0;
      if (!root.visible) hot = "";
      gallery.visible = canBrowse;
      counter.position.x = canBrowse ? -0.58 : 0;
      page.set("Quest " + (index + 1) + " / " + count);
      instruction.set(pinned ? "Read pinned" : "Read quest");
      kit.set(amount > 0.5 ? "Roll up" : "Quest kit");
      const ease = still ? 1 : 1 - Math.exp(-Math.max(0, t - last) * 17);
      last = t;
      painting.rotation.z = T.MathUtils.lerp(
        painting.rotation.z,
        hot === "gallery" ? 0.124 : -0.108,
        ease,
      );
      painting.scale.setScalar(
        T.MathUtils.lerp(painting.scale.x, hot === "gallery" ? 1.21 : 1, ease),
      );
      tab.rotation.x = still ? 0 : 0.046 * Math.sin(t * 2);
      tab.position.y = T.MathUtils.lerp(
        tab.position.y,
        hot === "read" ? -0.061 : 0,
        ease,
      );
      tab.position.z = hot === "read" ? 0.085 : 0;
    },
    dispose() {
      for (const label of [page, title, instruction, kit]) label.dispose();
    },
  };
}
