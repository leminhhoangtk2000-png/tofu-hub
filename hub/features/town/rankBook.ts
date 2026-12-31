import * as T from "three";
import { workshop, cream, gold, wood } from "./workshop";
import type { RankBook } from "../arena/rankBook";

const width = 4,
  height = 4.5;
export function bookLens(w: number, h: number) {
  const wide = w / h > 1.25;
  return {
    width: Math.max(wide ? 7.55 : 4.98, ((wide ? 6.24 : 6.95) * w) / h),
    y: wide ? 2.68 : 2.29,
  };
}
export function rowAt(v: number) {
  const y = (1 - v) * 1350;
  return y >= 244 && y < 1194 ? Math.floor((y - 244) / 95) : -1;
}
function ink(c: CanvasRenderingContext2D, d: RankBook) {
  c.fillStyle = "#fff4cf";
  c.fillRect(0, 0, 1200, 1350);
  const type = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = "#482841",
    max = 1100,
    align: CanvasTextAlign = "left",
  ) => {
    c.textBaseline = "middle";
    c.textAlign = align;
    c.fillStyle = color;
    c.font = "800 " + size + "px system-ui";
    let line = value;
    if (c.measureText(line).width > max * 1.15) {
      const letters = Array.from(value.slice(0, 80));
      do {
        letters.pop();
        line = letters.join("") + "…";
      } while (letters.length && c.measureText(line).width > max * 1.15);
    }
    c.fillText(line, x, y, max);
  };
  type(d.title, 65, 72, 66, "#18554c", 890);
  type(d.page + 1 + " / " + d.pages, 1134, 72, 48, "#a94436", 195, "right");
  type(d.subtitle, 68, 146, 42, "#80442e");
  c.fillStyle = "#22584f";
  c.fillRect(35, 185, 1130, 59);
  const cols = d.weekly
    ? ([
        ["#", 104],
        ["Player", 198],
        ["P", 619],
        ["W", 729],
        ["D", 838],
        ["L", 948],
        ["Pts", 1084],
      ] as const)
    : ([
        ["#", 104],
        ["Player", 198],
        ["Shell", 786],
        ["Wins", 1075],
      ] as const);
  cols.forEach(([name, x], i) =>
    type(name, x, 214, 37, cream, 165, i === 1 ? "left" : "center"),
  );
  for (let i = 0; i < 10; i++) {
    const y = 244 + 95 * i,
      r = d.rows[i];
    c.fillStyle = r?.mine ? "#ffdc84" : i % 2 ? "#f4e3be" : "#fff7df";
    c.fillRect(35, y, 1130, 94);
    if (!r) continue;
    const a = d.weekly
      ? [
          r.rank,
          r.name,
          r.wins + r.draws + r.losses,
          r.wins,
          r.draws,
          r.losses,
          r.count,
        ]
      : [r.rank, r.name, r.shell, r.count];
    cols.forEach(([, x], n) =>
      type(
        String(a[n]),
        x,
        y + 47,
        n === 1 ? 51 : 49,
        n === 0 ? "#a03b32" : n === a.length - 1 ? "#126451" : "#412c35",
        n === 1 ? (d.weekly ? 348 : 432) : !d.weekly && n === 2 ? 270 : 106,
        n === 1 ? "left" : "center",
      ),
    );
    if (r.mine) {
      c.fillStyle = "#b44337";
      c.fillRect(30, y, 12, 93);
    }
  }
  type(
    d.weekly
      ? "P played   ·   W 3   /   D 1   /   L 0   ·   Cumulative"
      : "Shared rank for equal wins",
    60,
    1241,
    36,
  );
  type(d.stamp, 60, 1301, 35, "#774733", 1020);
  const edge = c.createLinearGradient(0, 0, 1200, 0);
  edge.addColorStop(0, "#7b441749");
  edge.addColorStop(0.035, "#e39c3311");
  edge.addColorStop(0.82, "#fff9e500");
  edge.addColorStop(1, "#bc680f29");
  c.fillStyle = edge;
  c.fillRect(0, 0, 1200, 1350);
  if (d.changed) type("●", 1120, 1300, 55, "#cf3e23");
}
export function refereeBook(parent: T.Group) {
  const k = workshop(),
    { root, box, ball, group, part } = k;
  parent.add(root);
  root.rotation.x = -0.4;
  box(root, wood, 0, 0, -0.245, 4.55, 4.92, 0.21);
  box(root, "#115548", 0, 0, -0.13, 4.53, 4.9, 0.135);
  for (let j = 0; j < 4; j++)
    box(
      root,
      j % 2 ? "#deac65" : cream,
      0,
      0.012 * j,
      -0.08 + 0.02 * j,
      4.1 - 0.018 * j,
      4.63 - 0.02 * j,
      0.032,
    );
  for (const side of [-1, 1]) {
    box(root, gold, side * 2.19, 0, -0.05, 0.034, 4.69, 0.039);
    for (const sign of [-1, 1])
      ball(root, gold, side * 2.158, sign * 2.309, 0, 0.062);
  }
  for (let i = -4; i <= 4; i++)
    part(
      root,
      k.ring,
      gold,
      -2.048,
      i * 0.488,
      0.036,
      0.167,
      0.148,
      0.188,
      Math.PI / 2,
    );
  // The little fox clasp sits on the binding, above the type area.
  const fox = group(root, 0, 2.37, 0.08);
  box(fox, gold, 0, 0.018, 0, 0.95, 0.14, 0.114);
  for (const side of [-1, 1]) {
    part(
      fox,
      k.cone,
      "#ef5835",
      side * 0.19,
      0.175,
      0,
      0.102,
      0.267,
      0.098,
      0,
      0,
      -side * 0.39,
    );
    ball(fox, cream, side * 0.17, 0.072, 0.046, 0.124, 0.083, 0.063);
  }
  ball(fox, "#f45c2c", 0, 0.087, 0, 0.253, 0.188, 0.109);
  ball(fox, "#342239", 0, 0.067, 0.072, 0.207, 0.131, 0.073);
  for (const side of [-1, 1])
    ball(fox, cream, side * 0.074, 0.076, 0.145, 0.027, 0.05, 0.014);
  const pencil = group(root);
  const stick = group(pencil, 0.136, 0, 0.06);
  stick.rotation.z = -0.73;
  k.cylinder(stick, "#da4930", 0, 0.608, 0, 0.072, 0.91);
  for (const y of [0.21, 0.99, 1.055])
    k.cylinder(stick, gold, 0, y, 0, 0.076, 0.038);
  part(
    stick,
    k.cone,
    "#f3bb77",
    0,
    0.091,
    0,
    0.073,
    0.171,
    0.073,
    0,
    0,
    Math.PI,
  );
  part(
    stick,
    k.cone,
    "#35233c",
    0,
    0.018,
    0,
    0.028,
    0.056,
    0.028,
    0,
    0,
    Math.PI,
  );
  k.cylinder(stick, "#f49d93", 0, 1.12, 0, 0.067, 0.105);
  ball(stick, "#f49d93", 0, 1.175, 0, 0.067, 0.031, 0.067);
  box(pencil, "#aa5431", -1.77, -0.092, 0, 3.7, 0.014, 0.01);
  let hover = -1;
  const ribbon = group(root, 2.117, 1.44, 0.064);
  box(ribbon, "#c22f38", 0, 0, 0, 0.302, 1.71, 0.06);
  box(ribbon, gold, 0, -0.69, 0.032, 0.31, 0.045, 0.06);
  ball(ribbon, gold, 0, -0.43, 0.043, 0.114, 0.114, 0.033);
  // Raised wax rosette on the flyleaf, with Pip’s paw in gold.
  const seal = group(root,1.76,-2.08,.09);
  for (let i=0;i<12;i++){
    const a=i*Math.PI/6;
    ball(seal,"#a82432",.139*Math.cos(a),.139*Math.sin(a),0,.076,.076,.037);
  }
  ball(seal,"#d83832",0,0,.018,.188,.188,.052);
  part(seal,k.ring,gold,0,0,.057,.154,.154,.046);
  ball(seal,gold,0,-.041,.07,.078,.056,.021);
  for(const i of [-1,0,1])
    ball(seal,gold,i*.072,.077-.031*Math.abs(i),.07,.027,.035,.019);
  let stamped=-1,edition=0;
  const marker = group(root);
  box(marker, "#bd6139", 0, 0, 0, 0.075, 0.257, 0.024);
  k.finish();
  const page = () => {
    const paper =
      typeof document === "undefined" ? null : document.createElement("canvas");
    if (paper) {
      paper.width = 1200;
      paper.height = 1350;
    }
    const map = paper ? new T.CanvasTexture(paper) : null;
    if (map) {
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
    }
    const mesh = new T.Mesh(
      new T.PlaneGeometry(width, height, 36, 1),
      new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false }),
    );
    mesh.frustumCulled = false;
    root.add(mesh);
    const pos = mesh.geometry.attributes.position;
    function bend(progress: number) {
      for (let i = 0; i < pos.count; i++) {
        const u = (i % 37) / 36;
        const theta = progress * (Math.PI * 0.93 + 0.31 * (1 - progress) * u);
        pos.setX(i, -2 + 4 * u * Math.cos(theta));
        pos.setZ(
          i,
          0.014 +
            4 * u * Math.sin(theta) +
            0.38 * Math.sin(Math.PI * u) * Math.sin(progress * Math.PI),
        );
      }
      pos.needsUpdate = true;
      mesh.geometry.computeBoundingSphere();
    }
    return {
      mesh,
      bend,
      paint(d: RankBook) {
        const c = paper?.getContext("2d");
        if (c && map) {
          ink(c, d);
          map.needsUpdate = true;
        }
      },
      dispose() {
        mesh.geometry.dispose();
        map?.dispose();
        mesh.material.dispose();
      },
    };
  };
  let sheet = page(),
    leaf = page(),
    last = -1,
    key = "",
    begin = -1,
    flip = -10,
    dir = 0,
    held = false;
  let pull = 0;
  function update(d: RankBook, t: number, still: boolean) {
    if (begin < 0) begin = t;
    const id = JSON.stringify(d);
    if (id !== key) {
      hover = -1;
      dir = last < 0 ? 0 : Math.sign(d.page - last);
      if (dir) {
        [leaf, sheet] = [sheet, leaf];
        flip = t;
      }
      sheet.paint(d);
      sheet.bend(0);
      last = d.page;
      key = id;
    }
    const u = still ? 1 : T.MathUtils.smootherstep(t - flip, 0, 0.51);
    leaf.mesh.visible = dir !== 0 && u < 1;
    sheet.mesh.visible = true;
    sheet.mesh.position.z = 0;
    leaf.mesh.position.z = 0.019;
    if (leaf.mesh.visible) {
      if (dir > 0) leaf.bend(u);
      else {
        leaf.bend(0);
        leaf.mesh.position.z = 0;
        sheet.mesh.position.z = 0.019;
        sheet.bend(1 - u);
      }
    } else if (dir < 0) {
      sheet.bend(0);
      dir = 0;
    }
    const rise = still ? 1 : T.MathUtils.smootherstep(t - begin, 0, 0.45);
    root.position.set(0, 2.32 - (1 - rise) * 2.01, 5.16);
    root.scale.setScalar(0.22 + 0.78 * rise);
    root.rotation.x = -0.4 - 0.51 * (1 - rise);
    root.rotation.z = -0.08 * (1 - rise);
    if(edition!==(d.edition||0)){
      stamped=t;
      edition=d.edition||0;
    }
    const press=still?1:T.MathUtils.smootherstep(t-Math.max(stamped+.31,flip+.29),0,.32);
    seal.visible=!!edition&&press>0;
    seal.rotation.z=-.23+.49*(1-press);
    seal.scale.setScalar(press+.18*Math.sin(Math.PI*press));
    seal.position.z=.09+.36*(1-press);
    fox.rotation.z = still ? 0 : 0.13 * Math.sin(Math.PI * u) * dir;
    pencil.visible =
      hover >= 0 && !!d.rows[hover] && !leaf.mesh.visible && !held;
    if (pencil.visible)
      pencil.position.set(
        1.8,
        2.25 - (291.5 + hover * 95) / 300 - 0.058,
        0.043,
      );
    ribbon.visible = d.mine >= 0;
    ribbon.position.y = 1.44 - (still ? 0 : pull);
    marker.visible =
      d.mine >= 0 && Math.floor(d.mine / 10) === d.page && !leaf.mesh.visible;
    marker.position.set(
      -1.85,
      2.25 - (291.5 + (d.mine % 10) * 95) / 300,
      0.047,
    );
  }
  function hit(ray: T.Raycaster) {
    if (ribbon.visible && ray.intersectObject(ribbon, true).length) return -2;
    const uv = ray.intersectObject(sheet.mesh)[0]?.uv;
    return uv ? rowAt(uv.y) : -1;
  }
  function cancel() {
    held = false;
    pull = 0;
  }
  return {
    root,
    ribbon,
    marker,
    pencil,
    hover(slot: number) {
      hover = slot;
    },
    get paper() {
      return sheet.mesh;
    },
    update,
    hit,
    begin(ray: T.Raycaster) {
      held = hit(ray) === -2;
    },
    drag(dy: number) {
      if (held) pull = T.MathUtils.clamp(dy / 95, 0, 1.13);
    },
    cancel,
    release(d: RankBook, ray: T.Raycaster, dx: number, dy: number) {
      const bookmark = held;
      cancel();
      if (bookmark) {
        if (dy >= -6) d.locate();
        return;
      }
      if (Math.abs(dx) > Math.max(30, Math.abs(dy))) d.turn(dx < 0 ? 1 : -1);
      else if (Math.hypot(dx, dy) < 9 && !leaf.mesh.visible) {
        const i = hit(ray);
        if (i >= 0 && d.rows[i]) d.choose(i);
      }
    },
    dispose() {
      sheet.dispose();
      leaf.dispose();
      root.removeFromParent();
      k.dispose();
    },
  };
}
