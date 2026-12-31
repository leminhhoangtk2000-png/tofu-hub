import * as T from "three";
import { grain } from "./finish";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;

// One repeated strip of indigo binding, running stitches and stitched daisies.
// The UVs follow the rolled edge over the foot of the bed.
function jacquard() {
  const w = 128,
    h = 512,
    data = new Uint8Array(w * h * 4);
  const fern = 0x3aa99d,
    teal = 0x287e80,
    milk = 0xffedc0,
    sunshine = 0xffb045;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w - 0.5,
        y = j / h;
      const band = Math.abs(y - 0.727);
      const v = (y - 0.727) * 5;
      const r = Math.hypot(x, v),
        a = Math.atan2(v, x);
      let col = fern;
      if (band < 0.084) col = teal;
      if (Math.abs(band - 0.084) < 0.005) col = 0x8fd4b4;
      if (Math.abs(band - 0.097) < 0.003 && i % 32 < 21) col = milk;
      if (r < 0.236 + 0.06 * Math.cos(a * 6)) col = milk;
      if (r < 0.107) col = sunshine;
      if (
        Math.abs(x) > 0.293 &&
        Math.abs(v) < 0.066 &&
        Math.abs(Math.abs(x) - 0.4) + Math.abs(v) < 0.104
      )
        col = 0x9eddbf;
      if (y > 0.931) col = teal;
      if (y > 0.944 && y < 0.954) col = milk;
      if (y < 0.06) col = 0x89d1b3;
      if (y > 0.065 && y < 0.074 && i % 32 < 24) col = milk;
      const n = (j * w + i) * 4;
      const yarn =
        1 +
        0.032 * Math.sin(i * 1.57) * Math.sin(j * 1.57) +
        0.026 * Math.sin(i * 0.86 + j * 1.43);
      for (let k = 0; k < 3; k++)
        data[n + k] = Math.min(255, ((col >> (16 - 8 * k)) & 255) * yarn);
      data[n + 3] = 255;
    }
  const map = new T.DataTexture(data, w, h);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

export function duvet() {
  const geo = new T.PlaneGeometry(1, 1, 108, 76);
  const { position: p, uv } = geo.attributes;
  const shade = [],
    dent = [];
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = 1 - uv.getY(i);
    const x = (u - 0.5) * 3.55;
    const edge = Math.max(0, Math.abs(x) - 1.495);
    const front = Math.max(0, v - 0.75);
    const sx = edge / 0.28,
      sz = front / 0.25;
    const xx = x - Math.sign(x) * 0.112 * sx ** 3;
    const z =
      -0.58 + (2.04 * Math.min(0.75, v)) / 0.75 + 0.26 * Math.sin(1.55 * sz);
    const seam =
      Math.pow(Math.cos(Math.PI * (x / 0.62 + z / 0.55)), 10) +
      Math.pow(Math.cos(Math.PI * (x / 0.62 - z / 0.55)), 10);
    const sag = Math.exp(-2.5 * x * x - 4 * z * z);
    const fold =
      Math.sin(x * 13 + v * 3) * 0.014 + Math.cos(22 * x + v) * 0.008;
    const y =
      1.305 -
      0.37 * sx ** 3 -
      0.56 * sz ** 2 -
      0.023 * seam -
      0.034 * sag +
      fold * (0.28 + sz) +
      0.045 * Math.exp(-((v - 0.034) ** 2) / 0.001);
    p.setXYZ(i, xx, y, z);
    uv.setXY(i, u * 9, v);
    const occlusion = 1 - 0.087 * seam - 0.39 * sag;
    shade.push(occlusion, occlusion, occlusion);
    dent.push(0, -0.066 * sag, 0);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(shade, 3));
  geo.computeVertexNormals();
  geo.morphTargetsRelative = true;
  geo.morphAttributes.position = [new T.Float32BufferAttribute(dent, 3)];
  return geo;
}

export function quilt(k: Kit, center: T.Group) {
  const map = jacquard(),
    felt = grain("felt");
  const cloth = new T.MeshStandardMaterial({
    map,
    bumpMap: felt,
    bumpScale: 0.009,
    roughness: 0.95,
    side: T.DoubleSide,
    vertexColors: true,
  });
  const surface = new T.Mesh(duvet(), cloth);
  surface.castShadow = surface.receiveShadow = true;
  center.add(surface);
  const patch = k.group(center, 0, 1.087, -0.947);
  for (const d of [-1, 1]) {
    const pillow = k.group(patch, d * 0.737, 0.225, 0);
    pillow.rotation.y = d * -0.055;
    pillow.rotation.z = d * 0.05;
    k.ball(pillow, "#ffc884", 0, 0, 0, 0.741, 0.214, 0.499);
    k.ball(pillow, cream, 0, 0.04, 0, 0.738, 0.239, 0.485);
    k.ball(pillow, cream, 0, -0.036, 0, 0.733, 0.192, 0.48);
    for (const s of [-1, 1])
      k.ball(pillow, gold, s * 0.29, 0.255, 0, 0.049, 0.019, 0.049);
  }
  const shadow = k.group(center, 0, 1.32, 0);
  k.shade(shadow, 0, 0, 0, 2.94, 1.86);
  function press(weight: number, lift: number) {
    surface.morphTargetInfluences![0] = weight;
    shadow.position.y = 1.32 - 0.034 * weight;
    shadow.scale.setScalar(1 - 0.33 * lift);
  }
  return {
    surface,
    press,
    dispose() {
      surface.removeFromParent();
      surface.geometry.dispose();
      cloth.dispose();
      map.dispose();
      felt.dispose();
    },
  };
}
