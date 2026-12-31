import * as T from "three";
import { type workshop, cream, coral, wood, gold, teal } from "./workshop";

// Only the diorama is photographed. Nothing from the account, DOM, camera
// roll or the surrounding room enters this one-frame studio.
export function studyPrint(renderer: T.WebGLRenderer, library: T.Group) {
  const target = new T.WebGLRenderTarget(1152, 720, { samples: 2 });
  target.texture.colorSpace = T.SRGBColorSpace;
  const previous = renderer.getRenderTarget();
  const studio = new T.Scene();
  studio.background = new T.Color("#442d50");
  const sun = new T.DirectionalLight("#fff1d6", 2.05);
  sun.position.set(5, 9, 6);
  studio.add(sun, new T.HemisphereLight("#fff5ec", "#c6a2b7", 1.9));
  const camera = new T.OrthographicCamera(-3.43, 3.43, 2.144, -2.144, 0.1, 48);
  const parent = library.parent!;
  const index = parent.children.indexOf(library);
  try {
    studio.add(library);
    const center = library.position.clone().add(new T.Vector3(0, 1.84, 0));
    camera.position.copy(center).add(new T.Vector3(0, 2.85, 12));
    camera.lookAt(center);
    renderer.setRenderTarget(target);
    renderer.render(studio, camera);
    const pixels = new Uint8Array(1152 * 720 * 4);
    renderer.readRenderTargetPixels(target, 0, 0, 1152, 720, pixels);
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 864;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#fff4d9";
    c.fillRect(0, 0, 1200, 864);
    const image = c.createImageData(1152, 720);
    for (let y = 0; y < 720; y++) {
      const offset = (719 - y) * 4608;
      image.data.set(pixels.subarray(offset, offset + 4608), y * 4608);
    }
    c.putImageData(image, 24, 24);
    c.fillStyle = "#214b46";
    c.font = "900 50px system-ui";
    c.fillText("Focus Friday", 48, 821);
    c.textAlign = "right";
    c.fillStyle = "#9a4834";
    c.font = "bold 32px system-ui";
    c.fillText("TOFU TOWN   /   STUDY NOOK", 1152, 816);
    return canvas;
  } finally {
    parent.add(library);
    parent.children.splice(index, 0, parent.children.pop()!);
    library.updateMatrixWorld(true);
    renderer.setRenderTarget(previous);
    target.dispose();
  }
}

export function studyCamera(k: ReturnType<typeof workshop>) {
  const { group, box, ball, part, ring } = k;
  const body = group(k.root, 0, 0.58, 2.07);
  const dark = "#352039";
  box(body, wood, 0, -0.24, 0.01, 2.37, 0.2, 0.73);
  box(body, gold, 0, -0.16, 0.02, 2.32, 0.09, 0.7);
  box(body, teal, 0, 0.08, 0, 2.23, 0.62, 0.62);
  box(body, cream, 0, 0.31, 0, 2.2, 0.22, 0.61);
  box(body, dark, 0, 0.428, 0, 1.38, 0.018, 0.122);
  const shutter = group(body, -0.86, 0.44, 0);
  box(shutter, gold, 0, 0, 0, 0.32, 0.08, 0.25);
  box(shutter, coral, 0, 0.055, 0, 0.24, 0.084, 0.22);
  for (const [radius, z, col] of [
    [0.358, 0.3, wood],
    [0.309, 0.36, gold],
    [0.258, 0.41, dark],
    [0.18, 0.45, "#33668b"],
  ] as const)
    ball(body, col, -0.692, 0.08, z, radius, radius, 0.069);
  ball(body, cream, -0.76, 0.16, 0.52, 0.046);
  part(body, ring, teal, -0.692, 0.08, 0.52, 0.142, 0.142, 0.053);
  box(body, gold, 0.35, 0.08, 0.322, 1.255, 0.476, 0.09);
  box(body, dark, 0.35, 0.08, 0.374, 1.2, 0.422, 0.05);
  const dial =
    typeof document !== "undefined" ? document.createElement("canvas") : null;
  const ctx = dial?.getContext("2d");
  if (dial) {
    dial.width = 480;
    dial.height = 164;
  }
  const map = dial ? new T.CanvasTexture(dial) : null;
  if (map) map.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(
    new T.PlaneGeometry(1.16, 0.396),
    new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
  );
  face.position.set(0.35, 0.08, 0.405);
  face.visible = !!ctx;
  body.add(face);
  const print = group(k.root);
  const photo = new T.Mesh(
    new T.PlaneGeometry(4.42, 3.18),
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  print.add(photo);
  box(print, wood, 0, 0, -0.045, 4.47, 3.23, 0.072);
  print.visible = false;
  let last = "",
    pressed = -10,
    developed = -10;
  function reset() {
    print.visible = false;
    photo.material.map?.dispose();
    photo.material.map = null;
    pressed = developed = -10;
  }
  function develop(canvas: HTMLCanvasElement, at: number) {
    if (print.visible) return;
    const paper = new T.CanvasTexture(canvas);
    paper.colorSpace = T.SRGBColorSpace;
    photo.material.map = paper;
    photo.material.needsUpdate = true;
    developed = at;
    print.visible = true;
  }
  return {
    develop,
    body,
    print,
    shutter,
    update(label: string, t: number, reduced: boolean, done: boolean) {
      if (!done && (print.visible || pressed !== -10)) reset();
      if (label !== last && ctx && map) {
        last = label;
        ctx.clearRect(0, 0, 480, 164);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff0bf";
        ctx.font = "900 " + (label.length > 5 ? 78 : 119) + "px system-ui";
        ctx.fillText(label, 240, 79, 455);
        map.needsUpdate = true;
      }
      shutter.position.y =
        0.44 -
        (reduced
          ? 0
          : 0.07 * Math.max(0, 1 - Math.abs(t - pressed - 0.16) * 6));
      if (print.visible) {
        const u =
          reduced || t < developed
            ? 1
            : T.MathUtils.smootherstep(t - developed, 0, 0.78);
        print.scale.setScalar(0.24 + 0.76 * u);
        print.position.set(0, 1.37 + 1.24 * u, 2.07 + 0.59 * u);
        print.rotation.set(-0.31, 0, -0.055 * u);
      }
    },
    shoot(
      renderer: T.WebGLRenderer,
      t: number,
      reduced: boolean,
      finish: (png: string, paper?: HTMLCanvasElement) => void,
    ) {
      if (pressed === -10) pressed = t;
      if (print.visible || (!reduced && t - pressed < 0.36)) return;
      body.visible = false;
      try {
        const canvas = studyPrint(renderer, k.root);
        const png = canvas.toDataURL("image/png");
        develop(canvas, t);
        finish(png, canvas);
      } catch {
        reset();
        finish("");
      } finally {
        body.visible = true;
      }
    },
    reset,
    dispose() {
      reset();
      map?.dispose();
      face.geometry.dispose();
      face.material.dispose();
      photo.geometry.dispose();
      photo.material.dispose();
    },
  };
}
