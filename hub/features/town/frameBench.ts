import {revisionFlip} from "./revisionFlip";
import { joinery } from "./joinery";
import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
import { matColors, type Paper } from "./feed";
import { cardPaper } from "./postcard";

export function photoSize(width: number, height: number) {
  const fit = Math.min(2.53 / width, 1.83 / height);
  return { w: width * fit, h: height * fit };
}
export function benchLayout(w: number, h: number) {
  const wide = h < 510 && w > h;
  const top = wide ? 52 : 78,
    bottom = wide ? 59 : 94;
  return {
    wide,
    px: Math.max(
      1,
      Math.min(
        (w - 16) / (wide ? 5.18 : 3.62),
        (h - top - bottom) / (wide ? 2.65 : 3.72),
      ),
    ),
    y: (bottom - top) / 2,
  };
}

export function frameBench(
  k: ReturnType<typeof workshop>,
  material: T.MeshBasicMaterial,
) {
  const { group, box, part, ring, ball } = k;
  const root = group(k.root);
  root.visible = false;
  const tools = joinery(k, root);
  const table = group(root),
    holder = group(table, 0, 0.04, 0.08);
  const ink = "#193e3e";
  box(table, wood, 0, 0, -0.095, 3.52, 2.55, 0.18);
  box(table, "#c9894d", 0, 0, -0.015, 3.41, 2.46, 0.089);
  box(table, ink, 0, 0, 0.015, 3.29, 2.35, 0.066);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 31; i++)
      box(
        table,
        "#98ac86",
        (i - 15) * 0.103,
        s * 1.124,
        0.052,
        0.052,
        0.012,
        0.012,
      );
    for (let i = 0; i < 21; i++)
      box(
        table,
        "#98ac86",
        s * 1.588,
        (i - 10) * 0.1,
        0.052,
        0.012,
        0.05,
        0.012,
      );
    for (const r of [-1, 1])
      ball(table, gold, r * 1.551, s * 1.074, 0.065, 0.048, 0.048, 0.023);
  }
  const print = new T.Mesh(new T.PlaneGeometry(1, 1), material);
  const demo = new T.Mesh(
    print.geometry,
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  holder.add(print, demo);
  const revision=revisionFlip(k,holder,print.geometry);
  const stock = group(holder);
  box(stock, cream, 0, 0, -0.015, 1, 1, 0.026);
  const rims = matColors.map((color, i) => {
    const rim = group(holder);
    const rails: {
      bar: T.Group;
      sign: number;
      vertical: boolean;
      edge?: number;
    }[] = [];
    for (const sign of [-1, 1]) {
      for (const vertical of [true, false]) {
        const bar = group(rim);
        box(bar, color, 0, 0, 0, 1, 0.121, 0.106);
        box(bar, gold, 0, -0.041, 0.055, 0.992, 0.014, 0.012);
        box(
          bar,
          i % 2 ? "#ffdd89" : "#6a3436",
          0,
          0.044,
          0.054,
          0.99,
          0.009,
          0.01,
        );
        rails.push({ bar, sign, vertical });
      }
      for (const edge of [-1, 1]) {
        const corner = group(rim);
        ball(corner, gold, 0, 0, 0.054, 0.061, 0.061, 0.029);
        ball(corner, color, 0, 0, 0.078, 0.034, 0.034, 0.017);
        for (let j = 0; j <= i; j++) {
          const a = (j * Math.PI) / (i + 1);
          ball(
            corner,
            cream,
            0.034 * Math.cos(a),
            0.034 * Math.sin(a),
            0.092,
            0.009,
          );
        }
        rails.push({ bar: corner, sign, vertical: false, edge });
      }
    }
    return { rim, rails };
  });
  const rack = group(root);
  box(rack, wood, 0, 0, 0, 3.39, 0.944, 0.17);
  box(rack, "#4e2933", 0, 0, 0.083, 3.294, 0.846, 0.06);
  const samples = matColors.map((c, i) => {
    const button = group(rack, (i - 1.5) * 0.756, 0.154, 0.144);
    const gem = group(button);
    ball(button, ink, 0, 0, 0, 0.312, 0.244, 0.064);
    box(gem, gold, 0, 0, 0.04, 0.55, 0.396, 0.116);
    box(gem, c, 0, 0, 0.09, 0.53, 0.377, 0.115);
    for (const s of [-1, 1]) {
      box(gem, cream, 0, s * 0.136, 0.151, 0.45, 0.015, 0.014);
      for (let j = 0; j <= i; j++)
        ball(gem, gold, (j - i / 2) * 0.087, 0, 0.151, 0.033, 0.05, 0.015);
    }
    const cursor = group(button, 0, -0.199, 0.12);
    box(cursor, cream, 0, 0, 0, 0.083, 0.083, 0.04, 0, 0, 0.785);
    return { button, gem, cursor };
  });
  const track = group(rack, 0, -0.243, 0.158);
  box(track, "#301c31", 0, 0, 0, 2.97, 0.14, 0.073);
  box(track, gold, 0, 0, 0.042, 2.92, 0.028, 0.018);
  for (let j = -6; j <= 6; j++)
    box(track, cream, j * 0.22, 0.046, 0.046, 0.014, 0.048, 0.021);
  const knob = group(track, 0, 0, 0.1);
  ball(knob, gold, 0, 0, 0, 0.168, 0.145, 0.069);
  ball(knob, "#c34d36", 0, 0, 0.054, 0.132, 0.116, 0.042);
  for (const s of [-1, 1])
    for (const r of [-1, 1])
      box(
        knob,
        cream,
        0.061 * s,
        0.021 * r,
        0.099,
        0.017,
        0.07,
        0.016,
        0,
        0,
        s * r * 0.68,
      );
  const chain = group(root);
  for (const s of [-1, 1])
    part(chain, ring, gold, s * 1.27, 0, 0, 0.169, 0.169, 0.23, 0, Math.PI / 2);
  let opened = -1,
    previousPrint = "",
    setDown = 0,
    last = -1,
    switched = 0,
    drag = false,
    onPhoto = false;
  function present(
    p: Paper | null,
    cam: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    still: boolean,
  ) {
    root.visible =
      !!p?.bench && p.leaf === 1 && p.status === "prepare" && !!p.draft;
    if (!root.visible) {
      revision.reset();
      opened = -1;
      previousPrint = "";
      last = -1;
      drag = false;
      return;
    }
    if (opened < 0) {
      opened = t;
      root.traverse((o) => {
        o.castShadow = o.receiveShadow = false;
      });
    }
    const u = still ? 1 : T.MathUtils.smootherstep(t - opened, 0, 0.54);
    const { wide, px, y } = benchLayout(w, h);
    const unit = (2 * cam.right) / w;
    root.scale.setScalar(unit * px * (0.68 + 0.32 * u));
    root.quaternion.copy(cam.quaternion);
    root.position
      .set(0, (y - (1 - u) * h * 0.36) * unit, -11)
      .applyQuaternion(cam.quaternion)
      .add(cam.position);
    root.rotateX(-0.27 * (1 - u));
    root.rotateZ(-0.14 * (1 - u));
    table.position.set(wide ? -0.718 : 0, wide ? 0 : 0.54, 0);
    rack.position.set(wide ? 1.65 : 0, wide ? 0 : -1.242, 0.04);
    rack.rotation.z = wide ? Math.PI / 2 : 0;
    rack.scale.setScalar(wide ? 0.79 : 1);
    chain.visible = !wide;
    chain.position.set(0, -0.75, 0.08);
    const sample = !p.cover && !p.bench.sample;
    if (sample && !demo.material.map && typeof document !== "undefined") {
      const paper = cardPaper();
      paper.update("112", 1);
      const tex = new T.CanvasTexture(paper.canvas);
      tex.colorSpace = T.SRGBColorSpace;
      demo.material.map = tex;
      demo.material.needsUpdate = true;
    }
    const img = material.map?.image;
    const source = p.cover || p.bench.sample || "card";
    if (source !== previousPrint && (sample || img?.width)) {
      setDown = t;
      previousPrint = source;
    }
    const turning = still
      ? 0
      : 1 - T.MathUtils.smootherstep(t - setDown, 0, 0.38);
    holder.position.set(
      -0.16 * turning,
      0.04 + 0.085 * turning,
      0.08 + 0.26 * turning,
    );
    holder.rotation.set(-0.27 * turning, 0, 0.083 * turning);
    const back=revision.sample(p.bench.compare,t,still);
    const face=back?revision.original.material.map.image:img;
    print.visible = !back && !sample && !!img?.width;
    demo.visible = sample;
    const { w: width, h: height } =
      sample || !face?.width
        ? photoSize(3, 2)
        : photoSize(face.width, face.height);
    revision.fit(width,height);
    print.scale.set(width, height, 1);
    demo.scale.copy(print.scale);
    stock.scale.set(width + 0.19, height + 0.19, 1);
    const selected = matColors.indexOf(p.bench.tint);
    if (selected !== last) {
      last = selected;
      switched = t;
    }
    const pulse = still
      ? 0
      : 1 - T.MathUtils.smootherstep(t - switched, 0, 0.42);
    samples.forEach(({ gem, cursor }, i) => {
      cursor.visible = i === selected;
      gem.position.z = cursor.visible ? 0.094 + 0.068 * pulse : 0;
      gem.rotation.x = cursor.visible ? -0.15 - 0.21 * pulse : 0;
    });
    const value = T.MathUtils.clamp(p.reveal ?? 1, 0, 1);
    tools.pose(
      wide,
      w / px,
      h / px,
      selected,
      pulse,
      value,
      (h / 2 - y - 56) / px,
      still?0:revision.lift,
    );
    knob.position.x = (value - 0.5) * 2.64;
    rims.forEach(({ rim, rails }, i) => {
      rim.visible = selected === i && value > 0;
      if (!rim.visible) return;
      const apart = 0.245 * (1 - value) + 0.185 * pulse;
      const x = width / 2 + 0.1 + apart,
        y = height / 2 + 0.1 + apart;
      for (const { bar, vertical, sign, edge } of rails) {
        bar.position.set(
          edge ? edge * x : vertical ? sign * x : 0,
          edge ? sign * y : vertical ? 0 : sign * y,
          0.043 + 0.22 * pulse,
        );
        if (edge) {
          bar.scale.setScalar(value);
          continue;
        }
        bar.rotation.z = vertical
          ? (-sign * Math.PI) / 2
          : sign > 0
            ? 0
            : Math.PI;
        bar.scale.set(
          (vertical ? height : width) + 0.2 + 0.12 * value,
          0.001 + 0.999 * value,
          1,
        );
      }
    });
  }
  function hit(ray: T.Raycaster) {
    if (!root.visible) return -1;
    if(revision.tab.visible && ray.intersectObject(revision.tab,true).length)return 7;
    if (ray.intersectObject(track, true).length) return 4;
    // Include the tick marks and the gap on each side of the brass runner.
    const runner = ray.ray
      .clone()
      .applyMatrix4(new T.Matrix4().copy(track.matrixWorld).invert())
      .intersectPlane(
        new T.Plane(new T.Vector3(0, 0, 1), -0.1),
        new T.Vector3(),
      );
    if (runner && Math.abs(runner.y) < 0.19 && Math.abs(runner.x) < 1.55)
      return 4;
    if (ray.intersectObject(stock, true).length) return 5;
    if (tools.guide.visible && ray.intersectObject(tools.guide, true).length)
      return 6;
    return samples.findIndex(({ button }) => {
      const local = ray.ray
        .clone()
        .applyMatrix4(new T.Matrix4().copy(button.matrixWorld).invert());
      const p = local.intersectPlane(
        new T.Plane(new T.Vector3(0, 0, 1), -0.1),
        new T.Vector3(),
      );
      return !!p && Math.abs(p.x) < 0.356 && Math.abs(p.y) < 0.26;
    });
  }
  function slide(ray: T.Raycaster) {
    const local = ray.ray
      .clone()
      .applyMatrix4(new T.Matrix4().copy(track.matrixWorld).invert());
    const point = local.intersectPlane(
      new T.Plane(new T.Vector3(0, 0, 1), -0.1),
      new T.Vector3(),
    );
    if (point)
      return (
        Math.round(100 * T.MathUtils.clamp(0.5 + point.x / 2.64, 0, 1)) / 100
      );
  }
  return {
    root,revision,
    tools,
    print,
    demo,
    stock,
    rims,
    samples,
    track,
    knob,
    present,
    hit,
    slide,
    begin(ray: T.Raycaster) {
      const pick = hit(ray);
      onPhoto = pick === 5;
      drag = pick === 4;
      return drag;
    },
    get onPhoto() {
      return onPhoto;
    },
    get dragging() {
      return drag;
    },
    end() {
      onPhoto = false;
      drag = false;
    },
    dispose() {
      revision.dispose();
      demo.material.map?.dispose();
      demo.material.dispose();
      print.geometry.dispose();
    },
  };
}
