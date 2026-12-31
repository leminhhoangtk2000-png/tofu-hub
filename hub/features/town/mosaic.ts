import * as T from "three";
import { workshop, cream, wood, gold, coral, teal } from "./workshop";
import { costume } from "./cast";
export type MosaicFeed = {
  kind: "mosaic";
  tiles: { id: string; image: string }[];
  stage: number;
  count: number;
  active: number;
  compare: boolean;
  select: (index: number) => void;
  cycle: (by: number) => void;
  crank: () => void;
};
const colors = [
  "#f49054",
  "#8acea3",
  "#f4bf49",
  "#8ab2df",
  "#d27884",
  "#b698d4",
];
export function mosaic(k: ReturnType<typeof workshop>) {
  const { root, ball, box, group, cylinder, shade, companion } = k;
  const site = group(root, 0, 0, 2.5);
  site.visible = false;
  const pine = "#205b56",
    dark = "#623633";
  box(site, wood, 0, 0.27, 0, 5.64, 0.49, 2.12);
  box(site, gold, 0, 0.517, 0, 5.72, 0.076, 2.18);
  box(site, pine, 0, 0.577, 0, 5.64, 0.096, 2.11);
  box(site, dark, 0, 2.177, -0.344, 3.22, 3.19, 0.357);
  box(site, cream, 0, 2.19, -0.147, 3.055, 3.055, 0.093);
  for (const s of [-1, 1]) {
    box(site, wood, s * 1.613, 2.19, -0.09, 0.182, 3.22, 0.467);
    cylinder(site, gold, s * 1.611, 0.749, -0.095, 0.2, 0.221);
    box(
      site,
      pine,
      0.97 * s,
      4.064,
      -0.154,
      2.151,
      0.19,
      1.109,
      0,
      0,
      -s * 0.279,
    );
    for (let j = 0; j < 6; j++) {
      const x = 0.18 + 0.336 * j;
      box(
        site,
        j % 2 ? "#60b5a0" : "#409786",
        s * x,
        4.43 - x * 0.289,
        -0.146,
        0.36,
        0.166,
        1.182,
        0,
        0,
        -s * 0.279,
      );
      ball(site, gold, x * s, 4.396 - x * 0.289, 0.433, 0.036);
    }
    for (let j = 0; j < 7; j++) {
      const x = s * (1.75 + 0.105 * Math.sin(j * 1.72)),
        y = 3.701 - j * 0.236;
      ball(
        site,
        j % 2 ? "#619344" : "#93b745",
        x,
        y,
        0.193,
        0.154,
        0.188,
        0.123,
      );
      if (j % 3 === 0) {
        for (let i = 0; i < 5; i++)
          ball(
            site,
            j ? cream : "#ff8c78",
            x + 0.119 * Math.cos(i * 1.257),
            y + 0.119 * Math.sin(i * 1.257),
            0.318,
            0.079,
          );
        ball(site, gold, x, y, 0.354, 0.081);
      }
    }
  }
  box(site, wood, 0, 3.755, -0.14, 3.55, 0.103, 0.61);
  ball(site, gold, 0, 3.991, 0.1, 0.211, 0.211, 0.095);
  for (let i = 0; i < 8; i++)
    ball(
      site,
      cream,
      0.294 * Math.cos(i * 0.7854),
      3.991 + 0.294 * Math.sin(i * 0.7854),
      0.115,
      0.047,
    );
  const cells = Array.from({ length: 9 }, (_, i) => {
    // Assemble outwards from the heart of the wall.
    const n = [4, 3, 5, 1, 7, 0, 8, 2, 6][i],
      x = ((n % 3) - 1) * 0.98,
      y = 2.19 + (1 - Math.floor(n / 3)) * 0.98;
    box(site, "#c88d5a", x, y, -0.076, 0.954, 0.954, 0.088);
    const garden = group(site, x, y, -0.02);
    box(
      garden,
      n < 3 ? "#91cdd5" : n < 6 ? "#d8e8c8" : "#96c381",
      0,
      0,
      0,
      0.889,
      0.889,
      0.063,
    );
    if (n === 1) {
      ball(garden, gold, 0, 0, 0.036, 0.204, 0.204, 0.059);
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5;
        box(
          garden,
          "#ffe395",
          0.306 * Math.cos(a),
          0.306 * Math.sin(a),
          0.049,
          0.102,
          0.036,
          0.035,
          0,
          0,
          a,
        );
      }
    } else if (n < 3) {
      for (let j = -1; j <= 1; j++)
        ball(
          garden,
          cream,
          0.172 * j,
          0.12 - Math.abs(j) * 0.081,
          0.047,
          0.165,
          0.172,
          0.044,
        );
      for (const j of [-1, 0, 1])
        ball(garden, "#71a7b4", 0.149 * j, -0.207, 0.059, 0.029, 0.064, 0.019);
    } else {
      for (let j = -1; j <= 1; j++) {
        const height = 0.259 + 0.092 * Math.cos(j * 2 + n);
        box(
          garden,
          pine,
          j * 0.215,
          -0.267 + height * 0.35,
          0.044,
          0.022,
          height,
          0.02,
        );
        ball(
          garden,
          "#5a985b",
          j * 0.215 - 0.054,
          -0.208,
          0.057,
          0.062,
          0.043,
          0.021,
        );
        const y0 = -0.26 + height * 0.91;
        for (let m = 0; m < 5; m++)
          ball(
            garden,
            j === 0 ? "#ff9270" : cream,
            j * 0.215 + 0.064 * Math.sin(m * 1.257),
            y0 + 0.064 * Math.cos(m * 1.257),
            0.074,
            0.049,
            0.048,
            0.023,
          );
        ball(garden, gold, j * 0.215, y0, 0.091, 0.042, 0.042, 0.02);
      }
      for (const side of [-1, 1])
        box(
          garden,
          pine,
          side * 0.051,
          0.262,
          0.049,
          0.131,
          0.03,
          0.029,
          0,
          0,
          side * 0.436,
        );
    }
    const g = group(site, x, y, 0.092);
    box(g, colors[i % colors.length], 0, 0, 0, 0.948, 0.948, 0.157);
    box(g, cream, 0, 0, 0.075, 0.846, 0.846, 0.05);
    for (const s of [-1, 1])
      for (const r of [-1, 1])
        ball(g, gold, 0.423 * s, 0.423 * r, 0.105, 0.03, 0.03, 0.021);
    const emblem = group(g, 0, 0, 0.12);
    for (let j = 0; j < 6; j++)
      ball(
        emblem,
        colors[i % colors.length],
        0.179 * Math.cos((j * Math.PI) / 3),
        0.179 * Math.sin((j * Math.PI) / 3),
        0,
        0.122,
        0.122,
        0.046,
      );
    ball(emblem, gold, 0, 0, 0.021, 0.122, 0.122, 0.068);
    const print = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    print.visible = false;
    print.position.z = 0.109;
    g.add(print);
    return { garden, g, x, y, print, emblem, key: "", at: 0 };
  });
  const look = costume("Frost");
  const yuki = companion(site, look.color, 0.792, 0, look.shell);
  yuki.actor.position.set(-2.161, 0.634, 0.479);
  shade(site, -2.161, 0.638, 0.479, 1.11, 0.71);
  const camera = group(site, 2.16, 0.62, 0.519);
  for (const s of [-1, 1])
    box(
      camera,
      wood,
      s * 0.206,
      0.314,
      0,
      0.092,
      0.767,
      0.121,
      0,
      0,
      s * 0.334,
    );
  box(camera, pine, 0, 0.879, 0, 1.014, 0.672, 0.519);
  box(camera, teal, 0, 0.89, 0.263, 0.967, 0.455, 0.046);
  box(camera, wood, -0.231, 1.259, 0, 0.331, 0.131, 0.281);
  const wheel = group(camera, 0.013, 0.864, 0.29);
  for (const [i, c] of [gold, "#302434", "#4780aa"].entries()) {
    const mount = group(wheel, 0, 0, 0.052 + i * 0.067);
    mount.rotation.x = Math.PI / 2;
    cylinder(mount, c, 0, 0, 0, 0.326 - i * 0.061, 0.095);
  }
  ball(wheel, cream, -0.067, 0.066, 0.244, 0.061, 0.061, 0.018);
  const handle = group(wheel);
  box(handle, gold, 0.209, 0, 0.265, 0.478, 0.084, 0.063);
  ball(handle, coral, 0.424, 0, 0.327, 0.131, 0.131, 0.134);
  const light = new T.PointLight("#fff0c9", 3.32, 6, 1.6);
  light.position.set(0, 3.3, 2.11);
  site.add(light);
  const sparks = Array.from({ length: 7 }, (_, i) => {
    const spark = group(site);
    for (const a of [0, Math.PI / 2])
      box(spark, i % 2 ? gold : cream, 0, 0, 0, 0.043, 0.169, 0.038, 0, 0, a);
    return spark;
  });
  const firefly = group(site);
  ball(firefly, gold, 0, 0, 0, 0.083);
  for (const s of [-1, 1])
    ball(firefly, cream, s * 0.081, 0.05, 0, 0.073, 0.052, 0.032);
  let added = false;
  let last = -1,
    at = 0,
    angle = 0,
    origin = 0,
    end = 0,
    focus = -1;
  let dragging = false,
    prev = 0,
    spin = 0;
  const point = new T.Vector3(),
    plane = new T.Plane(),
    normal = new T.Vector3(0, 0, 1);
  function angleAt(ray: T.Raycaster) {
    plane.set(normal, -0.61).applyMatrix4(camera.matrixWorld);
    if (!ray.ray.intersectPlane(plane, point)) return prev;
    camera.worldToLocal(point);
    return Math.atan2(point.y - 0.864, point.x - 0.013);
  }
  function clear(c: (typeof cells)[number]) {
    c.print.material.map?.dispose();
    c.print.material.map = null;
    c.print.visible = false;
    c.emblem.visible = true;
    c.key = "";
    c.g.visible = false;
  }
  function update(f: MosaicFeed | null, t: number, still: boolean) {
    site.visible = !!f;
    if (!f) {
      if (last >= 0) cells.forEach(clear);
      dragging = false;
      spin = 0;
      last = focus = -1;
      return;
    }
    if (last !== f.count) {
      added = f.count > last;
      at = t;
      origin = angle;
      end = angle + (last < 0 ? 0 : Math.sign(f.count - last) * Math.PI * 1.55);
      last = f.count;
    }
    const u = still ? 1 : T.MathUtils.smootherstep(t - at, 0, 0.81);
    angle = T.MathUtils.lerp(origin, end, u);
    if (!dragging) spin = still ? 0 : spin * 0.76;
    wheel.rotation.z = angle + (still ? 0 : spin);
    handle.visible = f.compare;
    const hop = Math.sin(u * Math.PI);
    yuki.actor.rotation.y = 0.55 + 0.42 * hop;
    yuki.actor.rotation.z = -0.139 * hop;
    yuki.signal(hop > 0.14 ? 1 : 0);
    yuki.emote(hop > 0.14 ? "happy" : "curious");
    const changed = focus !== f.active;
    cells.forEach((c, i) => {
      const tile = f.tiles[i];
      c.garden.visible = !tile;
      if (!tile) {
        if (c.key) clear(c);
        c.g.visible = false;
        return;
      }
      const key = tile.id + "|" + tile.image;
      if (c.key !== key) {
        clear(c);
        c.key = key;
        c.at = t;
        if (tile.image && typeof document !== "undefined") {
          const mat = c.print.material;
          const tex = new T.TextureLoader().load(tile.image, (img) => {
            if (mat.map !== img) return;
            const r = img.image.width / img.image.height;
            c.print.scale.set(
              Math.min(0.798, r * 0.798),
              Math.min(0.798, 0.798 / r),
              1,
            );
            c.print.visible = true;
            c.emblem.visible = false;
          });
          tex.colorSpace = T.SRGBColorSpace;
          mat.map = tex;
          mat.needsUpdate = true;
        }
      }
      if (changed && (focus === i || f.active === i)) c.at = t;
      const v = still ? 1 : T.MathUtils.smootherstep(t - c.at, 0, 0.51);
      const raised = f.active === i;
      c.g.visible = true;
      c.g.position.set(
        c.x,
        c.y,
        0.092 + (raised ? 0.508 * v : 0.429 * (1 - v)),
      );
      c.g.scale.setScalar(raised ? 1 + 0.115 * v : 0.78 + 0.22 * v);
      c.g.rotation.y = (1 - v) * 0.47;
    });
    focus = f.active;
    const newest = cells[f.tiles.length - 1];
    const lift = T.MathUtils.smootherstep(u, 0, 0.59);
    firefly.visible = added && !!newest && lift > 0 && lift < 1;
    if (firefly.visible) {
      firefly.position.set(
        T.MathUtils.lerp(-1.91, newest.x, lift),
        T.MathUtils.lerp(1.27, newest.y, lift) +
          0.84 * Math.sin(Math.PI * lift),
        0.784,
      );
      firefly.rotation.z = 0.27 * Math.sin(u * 34);
    }
    const twinkle = T.MathUtils.smootherstep(u, 0.43, 1);
    sparks.forEach((g, i) => {
      g.visible = added && !!newest && twinkle > 0 && twinkle < 1;
      if (!g.visible) return;
      const a = (i * Math.PI * 2) / 7;
      g.position.set(
        newest.x + (0.385 + 0.36 * u) * Math.cos(a),
        newest.y + (0.385 + 0.36 * u) * Math.sin(a),
        0.714,
      );
      g.scale.setScalar(Math.sin(Math.PI * twinkle));
      g.rotation.z = u * 1.32;
    });
  }
  return {
    site,
    cells,
    wheel,
    handle,
    yuki,
    update,
    start(ray: T.Raycaster) {
      dragging = ray.intersectObject(camera, true).length > 0;
      if (dragging) {
        prev = angleAt(ray);
        spin = 0;
      }
    },
    move(ray: T.Raycaster) {
      if (!dragging) return;
      const next = angleAt(ray);
      spin += Math.atan2(Math.sin(next - prev), Math.cos(next - prev));
      prev = next;
    },
    stop() {
      const direction =
        dragging && Math.abs(spin) > 0.48 ? -Math.sign(spin) : 0;
      dragging = false;
      return direction;
    },
    hit(ray: T.Raycaster, f: MosaicFeed) {
      if (f.active >= 0) {
        f.select(-1);
        return;
      }
      if (f.compare && ray.intersectObject(camera, true).length) {
        f.crank();
        return;
      }
      const i = cells.findIndex(
        (c) => c.g.visible && ray.intersectObject(c.g, true).length,
      );
      if (i >= 0) f.select(i);
    },
    dispose() {
      for (const c of cells) {
        clear(c);
        c.print.material.dispose();
        c.print.geometry.dispose();
      }
    },
  };
}
