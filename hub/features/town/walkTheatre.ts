import * as T from "three";
import { workshop, cream, wood, gold, teal, coral } from "./workshop";

// Pull the fabric at the tie, let the hem follow a beat later, and
// bunch the pleats against the proscenium as the opening widens.
export function sweep(age: number, down: number, still: boolean) {
  const u = still ? 1 : T.MathUtils.smootherstep(age - 0.16 * down, 0, 0.93);
  const tie = Math.exp(-(((down - 0.61) * 4) ** 2));
  const width =
    T.MathUtils.lerp(0.513, 0.032, u) - tie * 0.097 * Math.sin(Math.PI * u);
  return { width: Math.max(0.032, width), u };
}

export function usher(age: number, still: boolean) {
  const { width } = sweep(age, 0.61, still);
  const travel = 1 - T.MathUtils.clamp((width - 0.032) / (0.513 - 0.032), 0, 1);
  return {
    travel,
    step: still ? 0 : Math.sin(Math.PI * travel),
    revealed: travel > 0.895,
  };
}
function drape(parent: T.Group, side: number, k: ReturnType<typeof workshop>) {
  const group = new T.Group();
  parent.add(group);
  group.scale.x = side;
  const cols = 112,
    rows = 28;
  const geo = new T.PlaneGeometry(1, 1, cols, rows);
  const points = geo.attributes.position;
  const colors = new Float32Array(points.count * 3);
  const silk = new T.Color("#9c1e39"),
    trim = new T.Color("#f4ae52");
  for (let i = 0; i < points.count; i++) {
    const x = (i % (cols + 1)) / cols;
    const light =
      0.65 + 0.32 * Math.cos(x * Math.PI * 14) + 0.09 * Math.sin(34 * x);
    (x > 0.978 || (x > 0.927 && x < 0.939) ? trim : silk)
      .clone()
      .multiplyScalar(light)
      .toArray(colors, i * 3);
  }
  geo.setAttribute("color", new T.BufferAttribute(colors, 3));
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.84,
  });
  const mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false;
  group.add(mesh);
  const clasp = k.group(group);
  k.ball(clasp, gold, 0, 0, 0, 10, 10, 0.006);
  k.ball(clasp, teal, 0, 0, 0.006, 6, 6, 0.003);
  const cord = k.group(clasp);
  k.box(cord, gold, 0, -14, 0, 3, 27, 0.002);
  k.ball(cord, coral, 0, -30, 0, 6, 8, 0.004);
  for (let j = -2; j <= 2; j++)
    k.box(cord, gold, j * 2.6, -43, 0, 2.6, 18, 0.003, 0, 0, j * 0.08);
  let last = -1;
  return {
    group,
    update(age: number, w: number, h: number, still: boolean) {
      group.scale.set(side * w, h, 1);
      const frame = still ? 1.1 : Math.min(age, 1.1);
      const { width, u } = sweep(age, 0.61, still);
      const size = Math.min(1, w / 790);
      clasp.position.set(0.5 - width + 0.013, -0.112, 0.012);
      clasp.scale.set(size / w, size / h, 1);
      cord.rotation.z = still
        ? 0
        : -0.57 * Math.sin(u * Math.PI) + 0.18 * Math.sin(3 * Math.PI * u);
      if (last === frame) return;
      last = frame;
      for (let y = 0; y <= rows; y++) {
        const down = y / rows;
        const { width, u } = sweep(age, down, still);
        for (let x = 0; x <= cols; x++) {
          const v = x / cols;
          const fold = Math.cos(
            v * 14 * Math.PI + Math.sin(u * Math.PI) * down,
          );
          points.setXYZ(
            y * (cols + 1) + x,
            0.5 - width * v,
            0.51 - 1.02 * down,
            0.006 * fold,
          );
        }
      }
      points.needsUpdate = true;
      geo.computeVertexNormals();
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

export function walkTheatre(scene: T.Scene) {
  const k = workshop(true);
  const { root, group, box, ball } = k;
  scene.add(root);
  const stage = group(root);
  const drapes = [-1, 1].map((side) => drape(root, side, k));
  const rail = group(stage);
  box(rail, wood, 0, 0, -0.017, 1, 1, 0.013);
  box(rail, gold, 0, 0, -0.009, 0.96, 0.965, 0.005);
  const frames = Array.from({ length: 5 }, () => {
    const base = group(stage);
    const mini = group(base);
    box(mini, "#502333", 0, -0.045, 0, 1, 1, 0.1);
    box(mini, wood, 0, 0, 0.05, 1, 1, 0.07);
    const select = group(mini);
    box(select, gold, 0, 0, 0.09, 1.04, 1.05, 0.04);
    box(select, teal, 0, 0, 0.115, 0.969, 0.971, 0.022);
    box(mini, cream, 0, 0, 0.135, 0.89, 0.855, 0.03);
    const clip = group(mini, 0, 0.45, 0.24);
    box(clip, coral, 0, 0, 0, 0.272, 0.24, 0.14);
    ball(clip, gold, 0, 0, 0.08, 0.075, 0.087, 0.045);
    const absent = group(mini);
    for (const sign of [-1, 1])
      box(absent, wood, 0, 0, 0.18, 0.49, 0.061, 0.021, 0, 0, sign * 0.74);
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 144;
    const ctx = canvas.getContext("2d");
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshBasicMaterial({ map: texture, toneMapped: false });
    const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), mat);
    mesh.position.z = 0.17;
    mini.add(mesh);
    let source = "",
      loaded = false,
      hover = 0,
      focused = false,
      since = -1;
    return {
      base,
      update(
        button: HTMLButtonElement,
        leader: boolean,
        t: number,
        still: boolean,
      ) {
        const image = button.querySelector("img");
        const src = image?.src || "";
        if (src !== source) {
          ctx?.clearRect(0, 0, 192, 144);
          source = src;
          loaded = false;
          mesh.visible = false;
        }
        if (!loaded && image?.complete && image.naturalWidth && ctx) {
          ctx.drawImage(image, 0, 0, 192, 144);
          texture.needsUpdate = true;
          mesh.visible = loaded = true;
        }
        if (loaded && image?.naturalWidth) {
          const aspect =
            (image.naturalWidth * base.scale.y) /
            (image.naturalHeight * base.scale.x);
          mesh.scale.set(
            Math.min(0.821, 0.776 * aspect),
            Math.min(0.776, 0.821 / aspect),
            1,
          );
        }
        absent.visible = button.disabled || !!image?.hidden;
        if (absent.visible) mesh.visible = false;
        const selected = button.hasAttribute("aria-current");
        if (selected !== focused) {
          focused = selected;
          since = t;
        }
        const lift = still
          ? 0
          : Math.sin(Math.PI * T.MathUtils.smootherstep(t - since, 0, 0.46));
        const target = button.matches(":hover:not(:disabled),:focus-visible")
          ? 1
          : 0;
        hover = still ? 0 : T.MathUtils.lerp(hover, target, 0.25);
        select.visible = selected;
        clip.visible = leader;
        mini.position.y = 0.064 * hover + 0.055 * lift;
        mini.rotation.z = 0.052 * lift;
        mini.scale.setScalar((selected ? 1 : 0.935) + 0.045 * hover);
      },
      dispose() {
        texture.dispose();
        mesh.geometry.dispose();
        mat.dispose();
      },
    };
  });
  k.finish();
  root.traverse((o) => {
    o.castShadow = o.receiveShadow = false;
  });
  let started: number | undefined,
    host: HTMLElement | null = null,
    dirty = true;
  let buttons: HTMLButtonElement[] = [];
  const refresh = () => {
    dirty = true;
  };
  const resize = new ResizeObserver(refresh);
  const changes = new MutationObserver(refresh);
  function mount(page: HTMLElement | null) {
    if (host === page) return;
    resize.disconnect();
    changes.disconnect();
    host?.removeAttribute("data-mounted");
    host = page;
    dirty = true;
    if (page) {
      resize.observe(page);
      changes.observe(page, { childList: true, subtree: true });
      page.setAttribute("data-mounted", "");
    }
  }
  let age = 0;
  let width = 0,
    height = 0;
  return {
    get age() {
      return age;
    },
    update(
      page: HTMLElement | null,
      camera: T.OrthographicCamera,
      w: number,
      h: number,
      t: number,
      still: boolean,
      ready: boolean,
      show: boolean,
    ) {
      mount(page);
      if (still || !show) started = t - 2;
      if (started === undefined && ready) started = t;
      age = started === undefined ? 0 : Math.max(0, t - started);
      const px = (2 * camera.right) / w;
      root.position
        .set(0, 0, -camera.near - 0.074)
        .applyMatrix4(camera.matrixWorld);
      root.quaternion.copy(camera.quaternion);
      root.scale.set(px, px, 1);
      for (const curtain of drapes) {
        curtain.group.visible = show;
        if (curtain.group.visible) curtain.update(age, w, h, still);
      }
      if (width !== w || height !== h) {
        dirty = true;
        width = w;
        height = h;
      }
      stage.visible = !!page;
      if (!page) return;
      if (dirty) {
        dirty = false;
        buttons = Array.from(
          page.querySelectorAll<HTMLButtonElement>("button[data-tour-stop]"),
        );
        const bounds = page.getBoundingClientRect();
        const tall = bounds.height > bounds.width;
        rail.scale.set(
          tall ? 11 : bounds.width + 14,
          tall ? bounds.height + 12 : 11,
          1,
        );
        rail.position.set(
          bounds.left + bounds.width / 2 - w / 2,
          h / 2 - bounds.top - bounds.height / 2,
          0.021,
        );
        frames.forEach(({ base }, i) => {
          const rect = buttons[i]?.getBoundingClientRect();
          base.visible = !!rect?.width;
          if (!base.visible) return;
          base.scale.set(rect.width, rect.height, 0.04);
          base.position.set(
            rect.left + rect.width / 2 - w / 2,
            h / 2 - rect.top - rect.height / 2,
            0.031,
          );
        });
      }
      stage.visible = getComputedStyle(page).clipPath === "none";
      if (stage.visible)
        buttons.forEach((b, i) =>
          frames[i]?.update(b, b.hasAttribute("data-leader"), t, still),
        );
    },
    dispose() {
      mount(null);
      scene.remove(root);
      drapes.forEach((d) => d.dispose());
      frames.forEach((f) => f.dispose());
      k.dispose();
    },
  };
}
