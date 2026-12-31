import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cream, gold, wood, type workshop } from "./workshop";
import { noteFont, type ArtistNote } from "../gallery/notePages";
type Kit = ReturnType<typeof workshop>;
export function artistNote(k: Kit) {
  const { group, part, ball, root, ring } = k;
  const holder = group(root);
  holder.visible = false;
  const hinge = group(holder);
  const plate = group(hinge),
    paper = group(hinge);
  paper.rotation.x = Math.PI;
  const bevel = new RoundedBoxGeometry(1, 1, 1, 4, 0.13);
  part(plate, bevel, wood, 0, 0, 0, 1, 0.233, 0.067);
  part(plate, bevel, gold, 0, 0, 0.03, 0.979, 0.215, 0.038);
  part(plate, bevel, "#503122", 0, 0, 0.053, 0.944, 0.184, 0.023);
  for (const s of [-1, 1]) ball(plate, cream, s * 0.442, 0, 0.072, 0.012);
  part(paper, bevel, wood, 0, 0, 0, 1, 0.628, 0.043);
  part(paper, bevel, gold, 0, 0, 0.021, 0.986, 0.61, 0.021);
  part(paper, bevel, cream, 0, 0, 0.032, 0.973, 0.598, 0.022);
  const stamp = group(paper, 0.39, 0.214, 0.068);
  ball(stamp, "#b64036", 0, 0, 0, 0.059, 0.059, 0.011);
  part(stamp, ring, "#ec7952", 0, 0, 0.01, 0.048, 0.048, 0.028);
  ball(stamp, cream, 0, 0, 0.013, 0.027, 0.022, 0.003);
  for (const s of [-1, 1])
    ball(stamp, "#b64036", s * 0.01, 0, 0.017, 0.004, 0.008, 0.001);
  function label(parent: T.Group, w: number, h: number, z: number) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = Math.round((1024 * h) / w);
    const ctx = canvas.getContext("2d")!;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    mesh.position.z = z;
    parent.add(mesh);
    return {
      mesh,
      ctx,
      map,
      dispose() {
        mesh.material.dispose();
        mesh.geometry.dispose();
        map.dispose();
      },
    };
  }
  const front =
    typeof document === "undefined" ? null : label(plate, 0.835, 0.17, 0.071);
  const back =
    typeof document === "undefined" ? null : label(paper, 0.96, 0.588, 0.05);
  let signatureWidth = 0;
  function paint(d: ArtistNote) {
    if (!front || !back) return;
    const f = front.ctx,
      c = back.ctx;
    f.clearRect(0, 0, 1024, 240);
    f.textAlign = "center";
    f.fillStyle = cream;
    f.font = "800 85px system-ui";
    f.fillText(d.title, 512, 92, 1010);
    f.fillStyle = "#ffd385";
    f.font = "700 61px system-ui";
    f.fillText(
      (d.sample ? "Sample · " : "") + "@" + d.author + "   ↻",
      512,
      176,
      980,
    );
    front.map.needsUpdate = true;
    c.clearRect(0, 0, 1024, 640);
    c.save();
    c.beginPath();
    c.roundRect(0, 0, 1024, 627, 74);
    c.clip();
    const paperTone = c.createLinearGradient(0, 0, 970, 633);
    paperTone.addColorStop(0, "#ffe3ac");
    paperTone.addColorStop(0.45, "#fff8e1");
    paperTone.addColorStop(1, "#ffe6b8");
    c.fillStyle = paperTone;
    c.fillRect(0, 0, 1024, 640);
    c.fillStyle = "rgba(132,76,35,.09)";
    for (let i = 1; i <= 4600; i++)
      c.fillRect((i * 1997) % 1021, (i * i * 113) % 631, 2 + (i % 5), 1);
    c.strokeStyle = "#d4a062";
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(19, 19, 986, 589, 58);
    c.stroke();
    c.fillStyle = "rgba(142,93,57,.16)";
    for (let i = 0; i < 6; i++) c.fillRect(55, 220 + 60 * i, 910, 2);
    c.restore();
    c.fillStyle = "#753f28";
    c.font = "800 54px system-ui";
    c.fillText("@" + d.author, 56, 94, 755);
    signatureWidth = Math.min(755, c.measureText("@" + d.author).width);
    c.fillRect(56, 113, signatureWidth, 4);
    c.fillStyle = "#d79a57";
    c.fillRect(55, 136, 910, 3);
    c.font = noteFont;
    c.fillStyle = "#352622";
    d.pages[d.page]?.forEach((line, i) =>
      c.fillText(line, 55, 207 + i * 60, 916),
    );
    c.font = "bold 34px system-ui";
    c.fillStyle = "#885133";
    c.fillText(d.sample ? "SAMPLE  /  TOFU GALLERY" : "TOFU GALLERY", 55, 587);
    c.textAlign = "right";
    c.fillText(d.page + 1 + " / " + d.pages.length, 964, 587);
    c.textAlign = "left";
    back.map.needsUpdate = true;
  }
  let last: ArtistNote | undefined;
  let key = "",
    turn = 0,
    prev = -1,
    leaf = -1,
    leafAt = -1;
  const foot = new T.Vector3();
  return {
    holder,
    plate,
    stamp,
    signature(ray: T.Raycaster) {
      if (!holder.visible || !paper.visible) return false;
      if (ray.intersectObject(stamp, true).length) return true;
      const uv = back && ray.intersectObject(back.mesh)[0]?.uv;
      return !!uv && uv.y > 0.78 && uv.y < 0.96 &&
        uv.x * 1024 >= 40 && uv.x * 1024 <= 72 + signatureWidth;
    },
    paper,
    hinge,
    update(
      d: ArtistNote | undefined,
      mesh: T.Mesh<T.PlaneGeometry> | undefined,
      camera: T.OrthographicCamera,
      w: number,
      h: number,
      t: number,
      still: boolean,
    ) {
      holder.visible = !!d && !!mesh;
      if (!d || !mesh) {
        turn = 0;
        prev = -1;
        last = undefined;
        key = "";
        return;
      }
      const next =
        last === d
          ? key
          : JSON.stringify([d.title, d.author, d.pages, d.page, d.sample]);
      last = d;
      if (key !== next) {
        paint(d);
        key = next;
        if (leaf !== d.page) {
          leaf = d.page;
          leafAt = t;
        }
      }
      const dt = prev < 0 ? 0 : Math.max(0, t - prev);
      prev = t;
      turn = still
        ? Number(d.open)
        : T.MathUtils.clamp(turn + (d.open ? 1 : -1) * dt * 2.05, 0, 1);
      const u = T.MathUtils.smootherstep(turn, 0, 1);
      const wide = w > h && h <= 580;
      const small = w < 600;
      const base = Math.min(
        w * (wide ? 0.41 : 0.69),
        h * (wide ? 0.68 : 0.42),
        342,
      );
      const span = Math.min(
        w * (wide ? 0.52 : 0.89),
        h * (wide ? 1.05 : 0.92),
        586,
      );
      const scale = (2 * camera.right) / w;
      mesh.updateWorldMatrix(true, false);
      foot
        .set(0, -mesh.geometry.parameters.height * 0.5, 0)
        .applyMatrix4(mesh.matrixWorld)
        .project(camera);
      const start = Math.max(
        -h * 0.5 + (wide ? 40 : small ? 180 : 123),
        foot.y * h * 0.5 - base * 0.132,
      );
      const size = T.MathUtils.lerp(base, span, u);
      const y = T.MathUtils.lerp(start, wide ? 0 : small ? 18 : -4, u);
      holder.position
        .set(0, y * scale, -24.48)
        .applyMatrix4(camera.matrixWorld);
      holder.quaternion.copy(camera.quaternion);
      // Compress depth for the orthographic inspection camera's narrow near plane.
      holder.scale.set(size * scale, size * scale, 0.15);
      hinge.rotation.x = Math.PI * u;
      hinge.rotation.z = still ? 0 : 0.042 * Math.sin(Math.PI * u);
      paper.rotation.y = still
        ? 0
        : 0.28 *
          Math.sin(Math.PI * T.MathUtils.clamp((t - leafAt) / 0.32, 0, 1));
      plate.visible = turn < 0.5;
      paper.visible = !plate.visible;
    },
    dispose() {
      front?.dispose();
      back?.dispose();
    },
  };
}
