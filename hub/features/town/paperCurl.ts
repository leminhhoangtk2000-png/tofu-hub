import * as T from "three";

// Bend only the free corner around a diagonal cylinder. Distances along
// the crease are unchanged. The cover image stays on the flat upper half.
export function paperPoint(
  out: T.Vector3,
  x: number,
  y: number,
  side: number,
  bend: number,
) {
  const width = 0.16 + 0.31 * Math.abs(bend);
  const distance = Math.max(0, (x - y - 1.705) * Math.SQRT1_2 + width);
  const curvature = (bend * 1.56) / width;
  const angle = distance * curvature;
  const depth = side * 0.004;
  if (Math.abs(angle) < 1e-6) return out.set(x, y, depth);
  const delta =
    ((1 / curvature - depth) * Math.sin(angle) - distance) * Math.SQRT1_2;
  return out.set(
    x + delta,
    y - delta,
    (1 - Math.cos(angle)) / curvature + depth * Math.cos(angle),
  );
}

// Work in physical sheet coordinates, including the mirrored reverse. Only
// perturb perimeter vertices, so ink and images remain on the original grid.
function deckle(x: number, y: number) {
  const outsideX = Math.abs(x) > 0.754,
    outsideY = Math.abs(y) > 0.949;
  const corner = outsideX && outsideY ? 0.024 : 0;
  return [
    x -
      (outsideX
        ? Math.sign(x) * (corner + 0.004 + 0.0038 * Math.sin(217 * y + 6 * x))
        : 0),
    y -
      (outsideY
        ? Math.sign(y) * (corner + 0.004 + 0.0038 * Math.sin(153 * x + 5 * y))
        : 0),
  ];
}

// Bridge the moving edges instead of letting light through when the page turns.
export function binding(front: T.PlaneGeometry, back: T.PlaneGeometry) {
  const { widthSegments: w, heightSegments: h } = front.parameters;
  const loop: number[] = [];
  for (let x = 0; x < w; x++) loop.push(x);
  for (let y = 0; y < h; y++) loop.push(y * (w + 1) + w);
  for (let x = w; x > 0; x--) loop.push(h * (w + 1) + x);
  for (let y = h; y > 0; y--) loop.push(y * (w + 1));
  const edge = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(6 * loop.length), 3);
  const indices: number[] = [];
  for (let i = 0; i < loop.length; i++) {
    const j = i * 2,
      k = (j + 2) % positions.count;
    indices.push(j, j + 1, k, k, k + 1, j + 1);
  }
  edge.setIndex(indices);
  edge.setAttribute("position", positions);
  const rim = new T.Mesh(
    edge,
    new T.MeshBasicMaterial({ color: "#c68e51", side: T.DoubleSide }),
  );
  rim.raycast = () => {};
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.86, 2.28),
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec2 st; void main(){st=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st; void main(){
 vec2 q=abs(st)-vec2(.698,.899);
 float d=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-.04;
 float a=.32*(1.-smoothstep(-.05,.11,d));
 gl_FragColor=vec4(.23,.07,.035,a);
 }`,
    }),
  );
  shadow.raycast = () => {};
  let prev = NaN;
  function update(bend: number, turn: number, enabled: boolean) {
    rim.visible = enabled;
    shadow.visible = enabled && (turn < 0.05 || turn > 0.95);
    shadow.position.set(
      turn < 0.5 ? 0.021 : -0.021,
      -0.034,
      turn < 0.5 ? -0.067 : 0.067,
    );
    if (!enabled || prev === bend) return;
    prev = bend;
    const a = front.attributes.position,
      b = back.attributes.position;
    loop.forEach((i, n) => {
      const j = i + w - 2 * (i % (w + 1));
      positions.setXYZ(n * 2, a.getX(i), a.getY(i), a.getZ(i));
      positions.setXYZ(n * 2 + 1, -b.getX(j), b.getY(j), -b.getZ(j));
    });
    positions.needsUpdate = true;
    edge.computeBoundingSphere();
  }
  return {
    rim,
    shadow,
    update,
    dispose() {
      edge.dispose();
      rim.material.dispose();
      shadow.geometry.dispose();
      shadow.material.dispose();
    },
  };
}

export function paperSurface(side: number) {
  const geo = new T.PlaneGeometry(1.51, 1.9, 30, 38);
  const coords = geo.attributes.position;
  const tint = new T.BufferAttribute(new Float32Array(coords.count * 3), 3);
  geo.setAttribute("color", tint);
  const original = coords.array.slice();
  for (let i = 0; i < coords.count; i++) {
    const [x, y] = deckle(original[i * 3] * side, original[i * 3 + 1]);
    original[i * 3] = x * side;
    original[i * 3 + 1] = y;
  }
  const out = new T.Vector3();
  let last = NaN;
  function curl(bend: number) {
    if (last === bend) return;
    last = bend;
    for (let i = 0; i < coords.count; i++) {
      const x = original[i * 3] * side,
        y = original[i * 3 + 1];
      paperPoint(out, x, y, side, bend);
      coords.setXYZ(i, out.x * side, out.y, out.z * side);
      const edge = Math.abs(x) > 0.716 || Math.abs(y) > 0.919;
      const shade = Math.min(
        0.42,
        Math.abs(out.z - side * 0.004) * 1.6 +
          (edge ? 0.13 + 0.045 * Math.cos(x * 57 + y * 31) : 0),
      );
      tint.setXYZ(i, 1 - shade * 0.44, 1 - shade * 0.8, 1 - shade);
    }
    coords.needsUpdate = tint.needsUpdate = true;
    geo.computeBoundingSphere();
  }
  curl(0);
  return { geo, curl };
}

// The lower right of the front becomes the lower left of the reverse.
// A partial lift springs back. Only a committed pull changes the reading side.
export function cornerTurn(sheet: T.Group) {
  const point = new T.Vector3(),
    plane = new T.Plane(),
    axis = new T.Vector3();
  let held = false,
    reverse = false,
    amount = 0,
    hover = false,
    available = false;
  let start = 0,
    target = 0,
    since = 0,
    current = 0,
    from = 0;
  function hit(ray: T.Raycaster) {
    if (!available) return false;
    sheet.updateWorldMatrix(true, false);
    axis.set(0, 0, 1).transformDirection(sheet.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(axis, sheet.getWorldPosition(point));
    if (!ray.ray.intersectPlane(plane, point)) return false;
    sheet.worldToLocal(point);
    return (
      point.x > 0.427 &&
      point.x < 0.84 &&
      point.y < -0.63 &&
      point.y > -1.04 &&
      point.x - point.y > 1.22
    );
  }
  function cancel() {
    held = hover = false;
    amount = 0;
  }
  function move(dx: number, dy: number, span: number) {
    if (!held) return;
    amount = T.MathUtils.clamp(
      Math.max((reverse ? dx : -dx) - dy * 0.45, -dy * 0.77) /
        Math.max(68, span * 0.38),
      0,
      1,
    );
  }
  return {
    hit,
    move,
    cancel,
    get held() {
      return held;
    },
    get pull() {
      return amount;
    },
    aimOutside() {
      hover = false;
    },
    aim(ray: T.Raycaster) {
      hover = hit(ray);
      return hover;
    },
    begin(ray: T.Raycaster) {
      held = hit(ray);
      amount = 0;
      return held;
    },
    release(tap: boolean) {
      const commit = held && (tap || amount >= 0.62);
      cancel();
      return commit;
    },
    reset(back: boolean, t: number) {
      cancel();
      available = false;
      current = from = target = Number(back);
      since = start = t;
      reverse = back;
    },
    update(back: boolean, t: number, still: boolean, enabled: boolean) {
      if (reverse !== back) {
        cancel();
        reverse = back;
        from = current;
        target = Number(back);
        since = t;
      }
      const dt = Math.max(0, t - start);
      start = t;
      available = enabled && (held || Math.abs(target - current) < 0.001);
      if (!available) cancel();
      if (still) {
        current = target;
      } else if (held) {
        current = target + (back ? -1 : 1) * amount * 0.26;
        from = current;
        since = t;
      } else {
        const duration = Math.max(0.2, 0.55 * Math.abs(from - target));
        current = T.MathUtils.lerp(
          from,
          target,
          T.MathUtils.smootherstep(t - since, 0, duration),
        );
      }
      return {
        turn: current,
        dt,
        desired: enabled
          ? (back ? -1 : 1) *
            (still ? 0.17 : held ? 0.31 + 0.69 * amount : hover ? 0.49 : 0.17)
          : 0,
      };
    },
  };
}
