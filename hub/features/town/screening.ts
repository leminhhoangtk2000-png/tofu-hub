import * as T from "three";
import { type workshop, gold, cream, wood, coral, teal } from "./workshop";

type Kit = ReturnType<typeof workshop>;
const wine = "#92203f",
  shadow = "#301c37",
  green = "#136052";

function trophy(k: Kit, g: T.Group) {
  const { box, ball, part, ring } = k;
  for (const s of [-1, 1])
    part(g, ring, gold, 0.178 * s, 0.043, 0, 0.104, 0.102, 0.083);
  box(g, gold, 0, -0.116, 0.025, 0.07, 0.198, 0.06);
  box(g, cream, 0, -0.215, 0.025, 0.281, 0.053, 0.075);
  ball(g, gold, 0, 0.05, 0.042, 0.19, 0.18, 0.06);
  box(g, cream, 0, 0.164, 0.059, 0.413, 0.064, 0.061);
  ball(g, coral, 0, 0.061, 0.109, 0.055, 0.052, 0.012);
}

export function cinemaSet(k: Kit) {
  const { root, group, box, ball, part, ring, cylinder } = k;
  const alcove = group(root, 0, 0, -1.64);
  box(alcove, wood, 0, 2.4, 0, 9.2, 5.4, 0.26);
  box(alcove, shadow, 0, 2.54, 0.13, 9, 5.22, 0.15);
  for (let i = -15; i <= 15; i++) {
    const x = i * 0.272;
    box(
      alcove,
      i % 2 ? "#391e39" : "#48243d",
      x,
      2.44,
      0.212,
      0.276,
      5.08,
      0.07,
    );
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = s * (2.82 + j * 0.29);
      ball(
        alcove,
        j % 2 ? "#a62642" : "#bd3748",
        x,
        2.42,
        0.34,
        0.352,
        3.95,
        0.24,
      );
      ball(alcove, gold, x, 1.71, 0.39, 0.355, 0.113, 0.249);
    }
    for (let i = 0; i < 4; i++) {
      const x = s * (2.29 - i * 0.137);
      box(
        alcove,
        i % 2 ? wood : gold,
        x,
        2.37,
        0.287,
        0.042,
        3.4 - i * 0.42,
        0.05,
      );
    }
    for (let i = 0; i < 8; i++) {
      const x = s * (0.33 + i * 0.304);
      ball(alcove, cream, x, 4.56 - 0.055 * i, 0.35, 0.058);
      ball(alcove, gold, x, 4.56 - 0.055 * i, 0.311, 0.088);
    }
  }
  const crest = group(alcove, 1.485, 2.942, 0.4);
  crest.scale.setScalar(0.748);
  for (const [r, z, color] of [
    [0.968, 0, wood],
    [0.93, 0.041, gold],
    [0.889, 0.067, green],
  ] as const) {
    ball(crest, color, 0, 0, z, r, r, 0.098);
  }
  part(crest, ring, gold, 0, 0, 0.139, 0.761, 0.761, 0.265);
  const cup = group(crest, 0, 0.026, 0.215);
  cup.scale.setScalar(2.25);
  trophy(k, cup);
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    ball(crest, cream, 0.853 * Math.sin(a), 0.853 * Math.cos(a), 0.144, 0.036);
  }
  for (const s of [-1, 1]) {
    box(crest, wine, s * 0.26, -0.798, 0.087, 0.3, 0.664, 0.06, 0, 0, s * 0.31);
    box(
      crest,
      gold,
      s * 0.26,
      -0.798,
      0.123,
      0.064,
      0.65,
      0.018,
      0,
      0,
      s * 0.31,
    );
  }
  const tray = group(root, 1, 0.71, 1.04);
  box(tray, wood, 0, 0.02, 0, 1.92, 0.16, 0.599);
  box(tray, gold, 0, 0.107, 0, 1.83, 0.044, 0.56);
  box(tray, green, 0, 0.137, 0, 1.762, 0.039, 0.507);
  for (const s of [-1, 1]) {
    ball(tray, gold, 0.823 * s, 0.17, 0.147, 0.051);
    box(tray, wood, 0.58 * s, 0.166, 0.164, 0.12, 0.12, 0.14);
  }
  // Hand-packed popcorn and a fold of striped paper beside the booth.
  const tub = group(root, 2.136, 0.74, 0.49);
  cylinder(tub, cream, 0, 0.284, 0, 0.323, 0.584);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(
      tub,
      wine,
      0.319 * Math.sin(a),
      0.288,
      0.319 * Math.cos(a),
      0.099,
      0.548,
      0.024,
      0,
      a,
    );
  }
  cylinder(tub, coral, 0, 0.579, 0, 0.365, 0.071);
  cylinder(tub, gold, 0, 0.056, 0, 0.333, 0.058);
  for (let i = 0; i < 24; i++) {
    const r = 0.31 * Math.sqrt(i / 24),
      a = i * 2.4;
    ball(
      tub,
      i % 3 ? "#ffe29d" : cream,
      r * Math.sin(a),
      0.78 - r * 0.56 + 0.047 * Math.cos(i * 4),
      r * Math.cos(a),
      0.089,
      0.107,
      0.108,
    );
  }
  cylinder(root, wood, 1.36, 0.968, 0, 0.707, 0.43, 0.586);
  cylinder(root, gold, 1.36, 1.126, 0, 0.729, 0.071, 0.602);
  cylinder(root, green, 1.36, 1.223, 0, 0.72, 0.138, 0.606);
  k.shade(root, 1.36, 1.296, 0, 1.52, 1.14);
  const kernels = Array.from({ length: 3 }, (_, i) => {
    const p = group(tub);
    ball(p, i === 0 ? cream : "#ffcd69", 0, 0, 0, 0.076, 0.094, 0.079);
    ball(p, cream, 0.05, 0.066, 0, 0.058);
    return p;
  });
  for (let i = -8; i <= 8; i++) {
    const a = i * 0.154;
    const lip = group(root, 2.692 * Math.sin(a), 0.343, 1.57 * Math.cos(a));
    lip.rotation.y = Math.atan2(1.57 * Math.sin(a), 2.692 * Math.cos(a));
    ball(lip, gold, 0, 0, 0, 0.084, 0.084, 0.038);
    ball(lip, cream, 0, 0, 0.028, 0.055, 0.055, 0.023);
  }
  return {
    tub,
    kernels,
    crest,
    cup,
    update(t: number, age: number, still: boolean) {
      cup.rotation.z = still ? 0 : 0.052 * Math.sin(t * 1.64);
      kernels.forEach((piece, i) => {
        const u = (age - i * 0.075) / 0.63;
        piece.visible = !still && u > 0 && u < 1;
        if (!piece.visible) return;
        piece.position.set(
          0.14 * (i - 1) + Math.sin(Math.PI * u) * 0.087,
          0.71 + 4 * u * (1 - u) * (0.8 + 0.19 * i),
          0.09,
        );
        piece.rotation.z = 5 * u * (i - 1.3);
      });
    },
  };
}

export function admitOne(k: Kit, casework: T.Group) {
  const { group, box, ball } = k;
  const ticket = group(casework);
  box(ticket, cream, 0, 0, 0, 1.47, 0.69, 0.056);
  box(ticket, wine, 0, 0.244, 0.031, 1.45, 0.142, 0.017);
  box(ticket, gold, 0, -0.295, 0.033, 1.423, 0.043, 0.02);
  box(ticket, green, -0.404, -0.059, 0.04, 0.481, 0.407, 0.018);
  const icon = group(ticket, -0.404, -0.051, 0.058);
  icon.scale.setScalar(0.71);
  trophy(k, icon);
  for (let j = 0; j < 4; j++)
    box(
      ticket,
      j === 0 ? coral : wood,
      0.103,
      0.094 - j * 0.087,
      0.043,
      0.346 - j * 0.035,
      0.032,
      0.023,
    );
  for (let j = 0; j < 6; j++) {
    box(ticket, wood, 0.346, 0.263 - j * 0.1, 0.043, 0.018, 0.055, 0.02);
    box(
      ticket,
      shadow,
      0.431 + j * 0.045,
      -0.057,
      0.039,
      j % 2 ? 0.028 : 0.013,
      0.361,
      0.028,
    );
  }
  for (let j = 0; j < 12; j++)
    ball(ticket, gold, -0.646 + j * 0.117, 0.245, 0.047, 0.022, 0.022, 0.011);
  return ticket;
}

// Front-facing rays fade into the auditorium as the lens comes into focus.
export function projectorLight(lens: T.Group) {
  const geo = new T.CylinderGeometry(2.72, 0.324, 5.8, 48, 1, true);
  geo.rotateX(Math.PI / 2);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { power: { value: 0 } },
    vertexShader: `varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 tex;uniform float power;void main(){
    float glow=pow(clamp(1.-tex.y,0.,1.),1.74)*(.34+.09*cos(106.814*tex.x)+.04*sin(43.982*tex.x));
    gl_FragColor=vec4(1.,.79,.42,glow*power);}`,
  });
  const rays = new T.Mesh(geo, mat);
  rays.position.z = 3.14;
  lens.add(rays);
  return {
    rays,
    update(power: number) {
      rays.visible = power > 0;
      mat.uniforms.power.value = power;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
