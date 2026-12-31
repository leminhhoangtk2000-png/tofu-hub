import * as T from "three";
import { ink } from "./arenaScore";
import { cream, gold, teal, wood, type workshop } from "./workshop";
import type { WallCredit } from "./wallLabel";

// The rotating print is independent of the two Town notices. It only receives
// the room's curated, public picture IDs and never reads pending submissions.
export function porchPrint(
  k: ReturnType<typeof workshop>,
  stand: T.Group,
  loader = typeof document === "undefined" ? undefined : new T.TextureLoader(),
) {
  const { group, box, ball, cylinder, part, ring } = k;
  const walnut = "#653246";
  const panel = group(stand, 0, 0.627, 0.193);
  const supports = group(stand, 0, -0.044, 0);
  const legs = group(supports);
  for (const x of [-1, 1]) {
    box(
      legs,
      wood,
      0.13 + x * 0.337,
      0.579,
      0.402,
      0.084,
      1.27,
      0.107,
      -0.37,
      0,
      x * 0.14,
    );
    const foot = 0.13 + x * 0.42;
    ball(supports, gold, foot, 0.017, 0.62, 0.081);
    k.shade(supports, foot, -0.032, 0.62, 0.41, 0.36);
  }
  box(legs, wood, 0.13, 0.32, 0.499, 0.78, 0.072, 0.083);
  supports.visible = false;
  const pivot = group(panel);
  const leaf = group(pivot);
  box(leaf, walnut, 0, 0, 0, 0.921, 0.751, 0.092);
  box(leaf, wood, 0, 0, 0.035, 0.901, 0.731, 0.069);
  box(leaf, gold, 0, 0, 0.068, 0.849, 0.682, 0.034);
  box(leaf, cream, 0, 0, 0.087, 0.815, 0.651, 0.022);
  for (const x of [-1, 1]) {
    box(panel, teal, x * 0.492, -0.13, -0.066, 0.058, 0.39, 0.089);
    ball(panel, gold, x * 0.49, 0, 0.006, 0.061);
    for (const y of [-1, 1])
      ball(leaf, gold, x * 0.426, y * 0.339, 0.066, 0.019);
  }
  const image = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  image.position.z = 0.102;
  leaf.add(image);
  const tab = group(panel, 0, 0.421, 0);
  box(tab, walnut, 0, 0, 0, 0.74, 0.156, 0.083);
  const label = ink(tab);
  label.face.scale.set(0.685, 0.132, 1);
  label.face.position.z = 0.044;
  const handle = group(panel, 0, -0.573, 0.036);
  cylinder(handle, walnut, 0, 0.142, -0.064, 0.045, 0.218);
  const knob = group(handle),
    disc = new T.CylinderGeometry(1, 1, 1, 32);
  for (const [z, r, c] of [
    [0, 0.174, walnut],
    [0.043, 0.16, gold],
    [0.069, 0.135, teal],
  ] as const)
    part(knob, disc, c, 0, 0, z, r, 0.06, r, Math.PI / 2);
  for (const s of [-1, 1])
    box(
      knob,
      cream,
      0.018,
      s * 0.036,
      0.105,
      0.119,
      0.033,
      0.025,
      0,
      0,
      -s * 0.73,
    );
  part(knob, ring, cream, 0, 0, 0.101, 0.113, 0.113, 0.059);
  panel.visible = false;
  let id = "",
    url = "",
    revision = 0,
    failed = false,
    ready = false,
    disposed = false;
  let started = -Infinity,
    changed = false;
  function clear() {
    revision++;
    image.material.map?.dispose();
    image.material.map = null;
    ready = panel.visible = image.visible = supports.visible = false;
  }
  function show(next: string, source: string) {
    if (disposed || (next === id && source === url)) return;
    clear();
    failed = false;
    id = next;
    url = source;
    if (!id || !url || !loader) return;
    const request = revision;
    loader.load(
      source,
      (tex) => {
        const ratio = tex.image.width / tex.image.height;
        if (request !== revision || !Number.isFinite(ratio) || ratio <= 0) {
          if (request === revision) failed = true;
          tex.dispose();
          return;
        }
        tex.colorSpace = T.SRGBColorSpace;
        image.material.map = tex;
        image.material.needsUpdate = true;
        image.scale.set(
          Math.min(0.776, 0.611 * ratio),
          Math.min(0.611, 0.776 / ratio),
          1,
        );
        ready = changed = true;
      },
      undefined,
      () => {
        if (request === revision) {
          clear();
          failed = true;
        }
      },
    );
  }
  function pose(
    t: number,
    reduced: boolean,
    near: boolean,
    count: number,
    credit?: WallCredit,
    amount = near ? 1 : 0,
    portrait = false,
  ) {
    if (changed) {
      started = t;
      changed = false;
    }
    const u =
      reduced || !near ? 1 : T.MathUtils.clamp((t - started) / 0.61, 0, 1);
    panel.visible = ready || (near && !!id && count > 1);
    supports.visible = panel.visible && near;
    legs.scale.y = 0.58 + amount * (portrait ? 0.74 : 0.47);
    image.visible = ready;
    tab.visible = near;
    handle.visible = near && count > 1;
    const s = 0.915 + 0.555 * amount;
    panel.scale.setScalar(s);
    panel.rotation.x = -0.26 - 0.16 * amount;
    panel.position.set(
      0.198 * amount,
      0.624 + (portrait ? 0.91 : 0.59) * amount,
      0.193 + 0.41 * amount,
    );
    pivot.rotation.x =
      -1.45 * (1 - u) ** 3 + 0.092 * Math.sin(Math.PI * 2 * u) * (1 - u);
    pivot.position.z = 0.57 * Math.abs(Math.sin(pivot.rotation.x));
    knob.rotation.z = 2 * Math.PI * (1 - T.MathUtils.smootherstep(u, 0, 1));
    if (near)
      label.print(135, 26, [
        [
          !ready
            ? failed
              ? "Skip →"
              : "···"
            : credit?.sample
              ? "SAMPLE"
              : credit
                ? "@" + credit.name
                : "Gallery",
          13,
          21,
          cream,
        ],
      ]);
    return ready && u > 0.74;
  }
  return {
    panel,
    handle,
    image,
    show,
    pose,
    get id() {
      return id;
    },
    get ready() {
      return ready;
    },
    dispose() {
      disposed = true;
      clear();
      image.geometry.dispose();
      image.material.dispose();
      label.dispose();
    },
  };
}
