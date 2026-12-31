import * as T from "three";

// Build the pile once per workshop from the actual triangles. Stratified area
// sampling avoids clumps at the corners of the rounded hood.
export function pile(hood: T.BufferGeometry, count = 7800) {
  const source = hood.getAttribute("position"),
    normals = hood.getAttribute("normal");
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone(),
    n = a.clone(),
    root = a.clone(),
    tip = a.clone(),
    edge = a.clone();
  const areas: number[] = [];
  let total = 0,
    seed = 114;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const read = (i: number) => {
    a.fromBufferAttribute(source, i);
    b.fromBufferAttribute(source, i + 1);
    c.fromBufferAttribute(source, i + 2);
  };
  for (let i = 0; i < source.count; i += 3) {
    read(i);
    total += b.sub(a).cross(c.sub(a)).length();
    areas.push(total);
  }
  const xyz: number[] = [],
    vectors: number[] = [],
    uv: number[] = [];
  for (let j = 0, i = 0; j < count; j++) {
    const target = ((j + random()) * total) / count;
    while (i < areas.length - 1 && areas[i] <= target) i++;
    read(3 * i);
    const u = Math.sqrt(random()),
      v = random();
    root
      .copy(a)
      .multiplyScalar(1 - u)
      .addScaledVector(b, u * (1 - v))
      .addScaledVector(c, u * v);
    if (root.z > 0.18 && Math.hypot(root.x, root.y + 0.03) < 0.403) continue;
    a.fromBufferAttribute(normals, i * 3);
    b.fromBufferAttribute(normals, i * 3 + 1);
    c.fromBufferAttribute(normals, i * 3 + 2);
    n.copy(a)
      .multiplyScalar(1 - u)
      .addScaledVector(b, u * (1 - v))
      .addScaledVector(c, u * v)
      .normalize();
    const size = 0.005 + random() * 0.009;
    edge
      .set(random() - 0.5, random() - 0.5, random() - 0.5)
      .cross(n)
      .normalize()
      .multiplyScalar(0.0034);
    tip.copy(root).addScaledVector(n, size);
    tip.y -= size * 0.44;
    tip.x += 0.006 * (random() - 0.5);
    root.addScaledVector(n, -0.001);
    a.copy(root).sub(edge);
    b.copy(root).add(edge);
    const s = random(),
      t = random();
    for (const p of [a, b, tip]) {
      xyz.push(p.x, p.y, p.z);
      vectors.push(n.x, n.y, n.z);
      uv.push(s, t);
    }
  }
  const g = new T.BufferGeometry();
  g.name = "Hood pile";
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(vectors, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return g;
}

// A running stitch follows the four straight sections and quarter arcs
// of the inner facing. Use one geometry for all thread segments.
export function runningStitch() {
  const path = new T.Path(),
    r = 0.399,
    d = 0.054;
  path.moveTo(d + r, d);
  for (let i = 0; i < 4; i++) {
    const x = i === 0 || i === 3 ? d : -d,
      y = i < 2 ? d : -d;
    path.absarc(x, y, r, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2, false);
  }
  path.closePath();
  const thread = new T.BufferGeometry(),
    pos: number[] = [],
    indices: number[] = [];
  const radius = 0.0065,
    sides = 5;
  const depth = 0.33 + 0.53 * (d + Math.sqrt(0.446 ** 2 - r * r));
  const center = new T.Vector3(),
    tangent = new T.Vector3(),
    across = new T.Vector3();
  for (let i = 0; i < 56; i++) {
    for (let j = 0; j <= 6; j++) {
      const u = (i + (0.69 * j) / 6) / 56,
        p = path.getPointAt(u),
        dir = path.getTangentAt(u);
      center.set(
        p.x * 1.078,
        p.y * 0.862 - 0.036,
        depth + 0.009 * Math.sin((Math.PI * j) / 6),
      );
      tangent.set(dir.x * 1.078, dir.y * 0.862, 0).normalize();
      across.set(-tangent.y, tangent.x, 0);
      const base = pos.length / 3;
      for (let h = 0; h < sides; h++) {
        const angle = (h * Math.PI * 2) / sides;
        const x = radius * Math.cos(angle);
        pos.push(
          center.x + across.x * x,
          center.y + across.y * x,
          center.z + radius * Math.sin(angle),
        );
        if (j === 6) continue;
        const a = base + h,
          b = base + ((h + 1) % sides);
        indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  }
  thread.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  thread.setIndex(indices);
  thread.computeVertexNormals();
  thread.name = "Visor stitching";
  return thread;
}

export function plushMaterial(felt: T.Texture, fur = false) {
  const mat = new T.MeshStandardMaterial({
    roughness: 0.83,
    map: felt,
    bumpMap: fur ? null : felt,
    bumpScale: 0.021,
    side: fur ? T.DoubleSide : T.FrontSide,
  });
  mat.name = fur ? "Brushed tips" : "Velour";
  // Grazing fibres scatter a soft rim. Retain the base dye in shadow.
  mat.onBeforeCompile = (shader) => {
    // Each triangular fibre uses the outward normal of the backing on both sides.
    if (fur)
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <normal_fragment_begin>",
        "#include <normal_fragment_begin>\n normal *= faceDirection;",
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   float fabricEdge = pow(1.0-clamp(dot(normal,geometryViewDir),0.,1.),2.5);
   outgoingLight += diffuseColor.rgb * vec3(.092,.078,.068);
   outgoingLight += fabricEdge * (.19*sqrt(diffuseColor.rgb)+vec3(.055,.044,.032));
   #include <opaque_fragment>`,
    );
  };
  return mat;
}
