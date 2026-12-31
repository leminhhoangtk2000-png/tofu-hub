import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gold, cream, type workshop } from "./workshop";
export type WallCredit = { title: string; name: string; sample?: boolean };

export function wallLabel(k: ReturnType<typeof workshop>, easel = false) {
  const { group, part, ball, ring } = k;
  const hook = group(k.root),
    plate = group(hook, 0, -0.167, 0);
  hook.visible = false;
  const enamel = new RoundedBoxGeometry(1, 1, 1, 4, 0.13);
  part(plate, enamel, "#bd7d39", 0, 0, 0, 1, 0.235, 0.046);
  part(plate, enamel, "#16483f", 0, 0, 0.012, 0.973, 0.209, 0.044);
  for (const s of [-1, 1]) {
    const x = 0.41 * s;
    ball(plate, cream, 0.451 * s, 0, 0.038, 0.012);
    part(hook, ring, gold, x, -0.031, 0, 0.024, 0.058, 0.022);
    ball(hook, gold, x, 0, 0, 0.016);
  }
  const canvas =
    typeof document !== "undefined"
      ? document.createElement("canvas")
      : undefined;
  const c = canvas?.getContext("2d");
  const texture = canvas && c ? new T.CanvasTexture(canvas) : null;
  if (texture) {
    canvas.width = 1024;
    canvas.height = 240;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
  }
  const letters = new T.Mesh(
    new T.PlaneGeometry(0.864, 0.2),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  letters.position.z = 0.036;
  letters.visible = !!texture;
  plate.add(letters);
  let previous = "",
    began = 0;
  function ink(row: WallCredit) {
    if (!c) return;
    c.clearRect(0, 0, 1024, 240);
    c.textBaseline = "middle";
    c.textAlign = "center";
    const lines = easel
      ? ["@" + row.name]
      : [row.title, (row.sample ? "Sample · " : "") + "@" + row.name];
    lines.forEach((line, index) => {
      c.font =
        (easel ? "800 136" : index ? "700 76" : "800 91") +
        "px system-ui,sans-serif";
      c.fillStyle = index ? "#ffdb94" : "#fff9e6";
      const glyphs = Array.from(line).slice(0, 48);
      while (glyphs.length && c.measureText(glyphs.join("")).width > 1190)
        glyphs.pop();
      c.fillText(
        glyphs.join("") + (glyphs.length < Array.from(line).length ? "…" : ""),
        512,
        easel ? 118 : index ? 171 : 69,
        982,
      );
    });
    texture.needsUpdate = true;
  }
  const p = new T.Vector3();
  function display(
    mount: T.Group | undefined,
    y: number,
    height: number,
    span: number,
    id: string,
    row: WallCredit | undefined,
    t: number,
    still: boolean,
    amount: number,
  ) {
    hook.visible = !!(mount && row && id && amount > 0.32);
    if (!hook.visible) {
      previous = "";
      return;
    }
    const key = JSON.stringify([id, row.title, row.name, row.sample]);
    if (key !== previous) {
      previous = key;
      began = t;
      ink(row);
    }
    const age = t - began;
    const u = still ? 1 : T.MathUtils.smootherstep(age, 0, 0.36);
    p.set(0, y - height / 2 - 0.127, easel ? 0.48 : 0.151);
    mount.localToWorld(p);
    hook.position.copy(k.root.worldToLocal(p));
    hook.scale.setScalar(span * (mount.userData.restScale ?? 1));
    hook.rotation.x = (1 - u) * 1.39 - (easel ? 0.18 : 0);
    hook.rotation.y = mount.rotation.y;
    hook.rotation.z = still
      ? 0
      : 0.124 * Math.sin(age * 15) * Math.exp(-age * 5);
  }
  return {
    hook,
    plate,
    display,
    dispose() {
      texture?.dispose();
      letters.geometry.dispose();
      letters.material.dispose();
    },
  };
}
