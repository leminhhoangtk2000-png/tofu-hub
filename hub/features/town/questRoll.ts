import * as T from "three";
import { gold, cream, coral, type workshop } from "./workshop";
import type { KitCard } from "./questKit";
import { kitToys } from "./kitToys";

export function questFraming(w: number, h: number, u: number) {
  const aspect = w / h;
  return {
    width: T.MathUtils.lerp(
      Math.max(aspect < 0.68 ? 2.19 : 3.92, 4.24 * aspect),
      Math.max(aspect < 0.68 ? 2.125 : 3.48, 3.78 * aspect),
      u,
    ),
    offset: -0.012 * u,
  };
}

export function questRoll(k: ReturnType<typeof workshop>, page: T.Group) {
  const { group, part, box, ball, ring } = k;
  const root = group(page, 0, 0.926, 0.244),
    spindle = group(root),
    handle = group(spindle, -0.465, -0.121, 0.067);
  root.visible = false;
  const tube = group(spindle);
  part(
    tube,
    new T.CylinderGeometry(1, 1, 1, 26),
    "#17524c",
    0,
    0,
    0,
    0.053,
    1.294,
    0.053,
    0,
    0,
    Math.PI / 2,
  );
  for (const s of [-1, 1]) {
    ball(spindle, gold, s * 0.655, 0, 0, 0.052, 0.075, 0.075);
    part(
      tube,
      ring,
      gold,
      s * 0.583,
      0,
      0,
      0.056,
      0.056,
      0.056,
      0,
      Math.PI / 2,
    );
  }
  box(handle, coral, 0, 0.018, 0, 0.13, 0.197, 0.044);
  ball(handle, "#a9442b", 0, -0.07, 0.009, 0.144, 0.144, 0.046);
  part(handle, ring, gold, 0, -0.07, 0.048, 0.14, 0.14, 0.111);
  const arrow = group(handle, 0, -0.07, 0.057);
  for (const s of [-1, 1])
    box(arrow, cream, s * 0.035, 0, 0.009, 0.1, 0.033, 0.024, 0, 0, s * 0.74);
  const sheet = group(root, 0, 0, -0.066);
  const stock = group(sheet);
  box(stock, "#fff4d9", 0, -0.5, 0, 1.36, 1, 0.043);
  const paper = new T.Mesh(
    new T.PlaneGeometry(1.347, 1),
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  stock.add(paper);
  paper.position.set(0, -0.5, 0.026);
  const display = group(root, 0, -0.532, 0.22);
  const toy = kitToys(k, display);
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  if (canvas) {
    canvas.width = 768;
    canvas.height = 1060;
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    paper.material.map = tex;
  }
  function print(info: KitCard) {
    const c = canvas?.getContext("2d");
    if (!c) return;
    c.fillStyle = "#fff1ca";
    c.fillRect(0, 0, 768, 1060);
    c.strokeStyle = "#cd8745";
    c.lineWidth = 6;
    c.strokeRect(15, 12, 738, 1036);
    c.fillStyle = "#f6c174";
    c.beginPath();
    c.ellipse(384, 304, 264, 171, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#174e47";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "900 63px system-ui";
    c.fillText(info.heading, 384, 78, 684);
    c.fillStyle = "#743824";
    c.font = "750 49px system-ui";
    c.fillText(info.action, 384, 518, 680);
    c.fillStyle = "#3a2831";
    c.font = "800 60px system-ui";
    info.lines.forEach((line, i) => {
      const y = 792 + (i - (info.lines.length - 1) * 0.5) * 109;
      c.fillText(line, 384, y, 672);
      if (i) {
        c.fillStyle = "#e7bc7c";
        c.fillRect(94, y - 54, 580, 3);
        c.fillStyle = "#3a2831";
      }
    });
    paper.material.map.needsUpdate = true;
  }
  let amount = 0,
    from = 0,
    at = 0,
    lastKey = "",
    open = false,
    reduced = false,
    action = -Infinity,
    held = false,
    origin = 0,
    initial = 0,
    peek = false;
  const length = 1.866;
  function reset() {
    root.visible = false;
    amount = from = 0;
    open = held = peek = false;
    lastKey = "";
    action = -Infinity;
  }
  function update(
    key: string,
    info: KitCard | undefined,
    expanded: boolean,
    t: number,
    still: boolean,
  ) {
    reduced = still;
    if (!info) {
      reset();
      return;
    }
    root.visible = true;
    if (lastKey !== key) {
      reset();
      root.visible = true;
      lastKey = key;
      print(info);
    }
    if (open !== expanded) {
      open = expanded;
      held = false;
      from = amount;
      at = t;
      action = -Infinity;
    }
    if (!held)
      amount = still
        ? Number(open)
        : T.MathUtils.lerp(
            from,
            Number(open),
            T.MathUtils.smootherstep(t - at, 0, 0.52),
          );
    const u = amount;
    spindle.position.y = -length * u;
    tube.rotation.x = (u * length) / 0.053;
    arrow.rotation.z = Math.PI * u;
    handle.rotation.z = still
      ? 0
      : 0.067 * Math.sin(t * 2.86) + Math.sin(u * Math.PI) * 0.35;
    handle.scale.setScalar(peek || held ? 1.12 : 1);
    sheet.visible = u > 0.002;
    stock.scale.y = Math.max(0.001, length * u);
    const tex = paper.material.map;
    if (tex) {
      tex.repeat.y = u;
      tex.offset.y = 1 - u;
    }
    const pop = T.MathUtils.smootherstep(u, 0.42, 0.84);
    display.visible = pop > 0.005;
    display.scale.setScalar(0.83 * pop);
    toy.pose(info.tool, t - action, t, still);
  }
  function hit(ray: T.Raycaster) {
    if (!root.visible) return;
    if (ray.intersectObject(spindle, true).length) return "pull";
    if (
      amount > 0.94 &&
      ray.intersectObject(display, true).some((h) => {
        let node = h.object;
        while (node && node !== root) {
          if (!node.visible) return false;
          node = node.parent;
        }
        return true;
      })
    )
      return "toy";
  }
  function begin(ray: T.Raycaster, y: number) {
    if (hit(ray) !== "pull") return;
    held = true;
    origin = y;
    initial = amount;
  }
  function drag(y: number, pixels: number) {
    if (held)
      amount = T.MathUtils.clamp(
        initial + (y - origin) / Math.max(1, pixels),
        0,
        1,
      );
  }
  function cancel(t: number) {
    if (held) {
      held = false;
      from = amount;
      at = t;
    }
  }
  function release(t: number, tapped: boolean) {
    if (!held) return false;
    cancel(t);
    return tapped || (open ? amount < 0.68 : amount > 0.32);
  }
  return {
    root,
    display,
    handle,
    spindle,
    toy,
    paper,
    update,
    hit,
    begin,
    drag,
    cancel,
    release,
    reset,
    hover(value: boolean) {
      peek = value;
    },
    get amount() {
      return amount;
    },
    get held() {
      return held;
    },
    play(t: number) {
      if (root.visible && open && amount > 0.9)
        action = reduced && Number.isFinite(action) ? -Infinity : t;
    },
    dispose() {
      paper.material.map?.dispose();
      paper.material.dispose();
      paper.geometry.dispose();
    },
  };
}
