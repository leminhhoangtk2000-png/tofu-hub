import { lensPlacement } from "./printView";
import * as T from "three";
import { workshop, gold, wood, cream } from "./workshop";

// The largest glass is 184 CSS pixels across. Allow room to sample
// the surrounding detail on the short axis, including panoramic prints.
export function lensReady(image?: { width: number; height: number } | null) {
  return !!image && Math.min(image.width, image.height) >= 256;
}

export function loupe(k: ReturnType<typeof workshop>) {
  const { group, root, part, ring, box, ball } = k;
  const g = group(root);
  g.visible = false;
  const circle = new T.CircleGeometry(0.39, 64);
  const mat = new T.MeshBasicMaterial({ toneMapped: false });
  // Outside the photograph show the paper mat, never stretch its last texel.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      #include <map_fragment>
      if(any(lessThan(vMapUv,vec2(0.))) || any(greaterThan(vMapUv,vec2(1.))))
        diffuseColor = vec4(1.,.87,.60,1.);
    `,
    );
  };
  const marker = group(root);
  marker.visible = false;
  part(marker, ring, wood, 0, 0, 0, 0.071);
  part(marker, ring, cream, 0, 0, 0.008, 0.061);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    box(
      marker,
      gold,
      0.09 * Math.cos(a),
      0.09 * Math.sin(a),
      0.01,
      0.036,
      0.015,
      0.012,
      0,
      0,
      a,
    );
  }
  const enamel = new T.MeshBasicMaterial({ color: "#498883" });
  const sheen = group(g);
  ball(sheen, cream, -0.14, 0.16, 0.03, 0.115, 0.045, 0.02);
  ball(sheen, cream, -0.02, 0.25, 0.03, 0.032);
  const glass = new T.Mesh(circle, mat);
  g.add(glass);
  part(g, ring, gold, 0, 0, 0.01, 0.413, 0.413, 0.413);
  part(g, ring, cream, 0, 0, 0.027, 0.38, 0.38, 0.19);
  const handle = group(g);
  box(handle, wood, 0.5, -0.52, 0.01, 0.147, 0.69, 0.145, 0, 0, 0.78);
  box(handle, gold, 0.337, -0.35, 0.01, 0.18, 0.15, 0.17, 0, 0, 0.78);
  ball(handle, gold, 0.735, -0.756, 0.01, 0.085);
  const point = new T.Vector2(0.5, 0.5),
    ray = new T.Raycaster();
  let target: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  function move(x: number, y: number, camera: T.Camera) {
    if (!target) return;
    ray.setFromCamera(new T.Vector2(x, y), camera);
    const hit = ray.intersectObject(target, false)[0];
    if (hit?.uv) point.copy(hit.uv);
  }
  const anchor = new T.Vector3(),
    ndc = new T.Vector3();
  let picked = 0,
    held = false,
    leftGrip = false;
  const rest = new T.Vector3(),
    toward = new T.Vector3();

  function update(
    mesh: typeof target,
    camera: T.OrthographicCamera,
    width: number,
    height: number,
    t: number,
    reduced: boolean,
    usingLens = true,
    moulding?: T.Group,
  ) {
    const tex = mesh?.material.map;
    g.visible = lensReady(tex?.image);
    marker.visible = usingLens && g.visible;
    sheen.visible = !usingLens;
    glass.material = usingLens ? mat : enamel;
    if (held !== usingLens) picked = t;
    held = usingLens;
    if (target !== mesh || tex !== mat.map) {
      point.set(0.5, 0.5);
      leftGrip = false;
      picked = t;
    }
    target = g.visible ? mesh : undefined;
    if (!mesh || !g.visible || !tex?.image) return;
    if (mat.map !== tex) {
      mat.map = tex;
      mat.needsUpdate = true;
    }
    const { width: mw, height: mh } = mesh.geometry.parameters;
    mesh.getWorldScale(anchor);
    const w = mw * anchor.x,
      h = mh * anchor.y;
    (moulding ?? mesh.parent!).localToWorld(
      rest.copy(mesh.position).add(toward.set(-mw * 0.55, -mh * 0.55, 0.26)),
    );
    g.quaternion.copy(camera.quaternion);
    const parkedSize =
      (T.MathUtils.clamp((0.19 * width) / (camera.right * 2), 16, 25) *
        camera.right *
        2) /
      (width * 0.39);
    if (!usingLens) {
      rest.project(camera);
      rest.x = Math.max(rest.x, -1 + 58 / width);
      rest.z = -1 + 0.32 / (camera.far - camera.near);
      g.position.copy(root.worldToLocal(rest.unproject(camera)));
      g.scale.setScalar(parkedSize);
      handle.rotation.z = -0.62;
      return;
    }
    mesh.localToWorld(
      anchor.set((point.x - 0.5) * mw, (point.y - 0.5) * mh, 0.45),
    );
    ndc.copy(anchor).project(camera);
    const spot = lensPlacement(
      ((ndc.x + 1) * width) / 2,
      ((1 - ndc.y) * height) / 2,
      width,
      height,
    );
    const rise = reduced
      ? 1
      : 1 - (1 - T.MathUtils.clamp((t - picked) / 0.26, 0, 1)) ** 3;
    const r = (spot.radius * 2 * camera.right) / (width * 0.39);
    marker.position.copy(root.worldToLocal(anchor));
    marker.scale.setScalar(r);
    g.scale.setScalar(T.MathUtils.lerp(parkedSize, r, rise));
    ndc.x = (2 * spot.x) / width - 1;
    ndc.y = 1 - (2 * (spot.y + spot.radius * (1 - rise))) / height;
    // Gallery clips the foreground at 24.4. Keep the brass between the
    // lamp and that cut, including when a wall mount is still advancing.
    ndc.z = -1 + 0.38 / (camera.far - camera.near);
    ndc.unproject(camera);
    g.position.copy(root.worldToLocal(rest.lerp(ndc, rise)));
    marker.quaternion.copy(camera.quaternion);
    // Turn the handle inward near a screen edge. Keep the previous grip
    // across the midline so small hand movements cannot flip it repeatedly.
    if (spot.x > width * 0.57) leftGrip = true;
    else if (spot.x < width * 0.43) leftGrip = false;
    handle.rotation.z = T.MathUtils.lerp(-0.62, leftGrip ? -1.42 : -0.14, rise);
    g.rotation.z -= 0.24 * (1 - rise);
    const uv = circle.attributes.uv,
      pos = circle.attributes.position;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        point.x + (pos.getX(i) * r) / (w * 2.4),
        point.y + (pos.getY(i) * r) / (h * 2.4),
      );
    uv.needsUpdate = true;
  }
  return {
    glass,
    marker,
    update,
    move,
    hit(pointer: T.Raycaster) {
      return g.visible && pointer.intersectObject(g, true).length > 0;
    },
    nudge(x: number, y: number) {
      point.set(
        T.MathUtils.clamp(point.x + x, 0, 1),
        T.MathUtils.clamp(point.y + y, 0, 1),
      );
    },
    dispose() {
      enamel.dispose();
      circle.dispose();
      mat.dispose();
    },
  };
}
