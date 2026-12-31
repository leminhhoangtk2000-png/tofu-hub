import { clothTag } from "./clothTag";
import * as T from "three";
import { costume } from "./cast";
import { workshop } from "./workshop";

// Freeze the same shell rig into one coloured, indexed mesh per toy. A
// miniature has no animation joints or separate material draws in the rail.
function bake(actor: T.Group) {
  const pos: number[] = [],
    norm: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const mat = new T.Matrix4(),
    normal = new T.Matrix3(),
    p = new T.Vector3(),
    color = new T.Color();
  actor.traverseVisible((o) => {
    if (!(o instanceof T.InstancedMesh) || !o.castShadow) return;
    const { position, normal: n } = o.geometry.attributes,
      index = o.geometry.index;
    for (let i = 0; i < o.count; i++) {
      const start = pos.length / 3;
      o.getMatrixAt(i, mat);
      mat.premultiply(o.matrixWorld);
      normal.getNormalMatrix(mat);
      o.getColorAt(i, color);
      for (let j = 0; j < position.count; j++) {
        p.fromBufferAttribute(position, j).applyMatrix4(mat);
        pos.push(p.x, p.y, p.z);
        p.fromBufferAttribute(n, j).applyNormalMatrix(normal);
        norm.push(p.x, p.y, p.z);
        colors.push(color.r, color.g, color.b);
      }
      for (let j = 0; j < (index?.count ?? position.count); j++)
        indices.push(start + (index ? index.getX(j) : j));
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  geo.setIndex(indices);
  geo.computeBoundingBox();
  const bounds = geo.boundingBox!,
    size = bounds.getSize(p);
  const s = 1 / Math.max(size.x, size.y);
  geo.translate(0, -bounds.min.y, 0);
  geo.scale(s, s, s);
  return geo;
}
export function figurines(names: string[]) {
  const kit = workshop(true);
  const root = new T.Group();
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.53,
  });
  try {
    const actors = names.map(
      (name) =>
        kit.companion(kit.root, costume(name).color, 0.5, 0, name).actor,
    );
    kit.finish();
    kit.moves.forEach((fn) => fn(0.8));
    kit.root.updateMatrixWorld(true);
    const toys = actors.map((actor, i) => {
      const figure = new T.Mesh(bake(actor), material);
      figure.name = names[i];
      figure.rotation.x = 0.242;
      root.add(figure);
      return figure;
    });
    // One lathed base per slot, with a brass lip and a lacquered foot.
    const profile = [
      [0, -0.09],
      [0.466, -0.09],
      [0.528, -0.057],
      [0.544, 0.047],
      [0.516, 0.095],
      [0, 0.095],
    ];
    const shape = new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      32,
    );
    const finish = new T.MeshStandardMaterial({
      roughness: 0.53,
      metalness: 0.17,
    });
    const bases = new T.InstancedMesh(shape, finish, names.length * 2);
    bases.frustumCulled = false;
    root.add(bases);
    const cursor = new T.Object3D(),
      ink = new T.Color();
    function base(
      i: number,
      x: number,
      y: number,
      size: number,
      raise: number,
    ) {
      cursor.rotation.x = 0.38;
      cursor.position.set(x, y - 2, 0);
      cursor.scale.set(
        size * (0.93 + 0.04 * raise),
        size * (0.93 + 0.42 * raise),
        size * 0.81,
      );
      cursor.updateMatrix();
      bases.setMatrixAt(i * 2, cursor.matrix);
      bases.setColorAt(i * 2, ink.set(raise > 0.4 ? "#ffae22" : "#935632"));
      cursor.position.y += size * (0.073 + 0.061 * raise);
      cursor.scale.set(size * 0.896, size * 0.488, size * 0.776);
      cursor.updateMatrix();
      bases.setMatrixAt(i * 2 + 1, cursor.matrix);
      bases.setColorAt(i * 2 + 1, ink.set(raise > 0.4 ? "#ffe580" : "#ffdfb4"));
      bases.instanceMatrix.needsUpdate = true;
      bases.instanceColor!.needsUpdate = true;
    }
    return {
      root,
      base,
      toys,
      dispose() {
        toys.forEach((toy) => toy.geometry.dispose());
        bases.dispose();
        shape.dispose();
        finish.dispose();
        material.dispose();
        root.clear();
      },
    };
  } finally {
    kit.dispose();
  }
}

export function shellRail(scene: T.Scene, stage: HTMLElement) {
  let cache: ReturnType<typeof figurines> | undefined;
  let tag: ReturnType<typeof clothTag> | undefined;
  let row: HTMLElement | null = null;
  let key = "";
  let buttons: HTMLButtonElement[] = [];
  let selected = -1,
    started = -Infinity;
  const points: { x: number; y: number; size: number }[] = [];
  function measure() {
    if (!row) return;
    const base = stage.getBoundingClientRect();
    const cloth = row.parentElement?.querySelector<HTMLElement>(".cloth-tag");
    if (cloth && tag) {
      const r = cloth.getBoundingClientRect();
      tag.root.position.set(
        r.left - base.left + r.width / 2 - base.width / 2,
        base.height / 2 - r.top + base.top - r.height / 2,
        0,
      );
      tag.measure(r.width, r.height);
    }
    points.length = 0;
    for (const button of buttons) {
      const r = button.getBoundingClientRect();
      points.push({
        x: r.left - base.left + r.width / 2 - base.width / 2,
        y: base.height / 2 - (r.bottom - base.top) + r.height * 0.12,
        size: r.width * 0.84,
      });
    }
  }
  const observer = new ResizeObserver(measure);
  function clear() {
    observer.disconnect();
    tag?.dispose();
    tag = undefined;
    if (cache) {
      scene.remove(cache.root);
      cache.dispose();
      cache = undefined;
    }
    row = null;
    buttons = [];
    key = "";
    selected = -1;
    started = -Infinity;
  }
  function update(
    camera: T.OrthographicCamera,
    w: number,
    t: number,
    on: boolean,
    reduced: boolean,
  ) {
    if (!on) {
      if (cache) clear();
      return;
    }
    const rail = stage.querySelector<HTMLElement>(".shell-rail");
    if (!rail) {
      clear();
      return;
    }
    const next = rail.dataset.looks ?? "";
    if (!cache || rail !== row || key !== next) {
      clear();
      row = rail;
      key = next;
      buttons = Array.from(
        row.querySelectorAll<HTMLButtonElement>("[data-figure]"),
      );
      cache = figurines(buttons.map((b) => b.dataset.figure!));
      scene.add(cache.root);
      const cloth = row.parentElement?.querySelector<HTMLElement>(".cloth-tag");
      if (cloth) {
        tag = clothTag();
        cache.root.add(tag.root);
        observer.observe(cloth);
      }
      observer.observe(stage);
      observer.observe(row);
      observer.observe(row.parentElement!);
      measure();
    }
    const scale = (2 * camera.right) / w;
    cache.root.quaternion.copy(camera.quaternion);
    cache.root.position.set(0, 0, -10).applyMatrix4(camera.matrixWorld);
    cache.root.scale.setScalar(scale);
    const nextIndex = buttons.findIndex(
      (b) => b.getAttribute("aria-pressed") === "true",
    );
    if (nextIndex !== selected) {
      started = selected < 0 || reduced ? -Infinity : t;
      selected = nextIndex;
    }
    const age = t - started;
    cache.toys.forEach((toy, i) => {
      const p = points[i],
        active = i === selected;
      const spring = railSpring(age, active, reduced);
      cache!.base(i, p.x, p.y + spring.press, p.size, spring.rise);
      toy.position.set(
        p.x,
        p.y + spring.press + 3 + spring.rise * 4 + spring.jump,
        0,
      );
      toy.scale.setScalar(p.size * (1 + 0.168 * spring.rise));
      toy.rotation.y = reduced ? 0 : active ? 0.27 * Math.sin(t * 3) : 0;
      toy.rotation.z = spring.jump * 0.019;
    });
  }
  return { update, clear };
}

export function railSpring(age: number, active: boolean, still: boolean) {
  if (!active || still || age >= 0.53)
    return { press: 0, rise: Number(active), jump: 0 };
  const ease = T.MathUtils.smootherstep;
  return {
    press: -3.4 * (ease(age, 0, 0.084) - ease(age, 0.084, 0.19)),
    rise: ease(age, 0.085, 0.272),
    jump: 5.2 * (ease(age, 0.094, 0.228) - ease(age, 0.228, 0.53)),
  };
}
