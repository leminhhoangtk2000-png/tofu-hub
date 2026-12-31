import * as T from "three";
import { gold, cream, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;

// A pivoting enamel hood. The warm edge runs along the mat, never the print.
export function pictureLight(
  k: Kit,
  frame: T.Group,
  w: number,
  h: number,
  y: number,
  z: number,
) {
  const { group, ball, box, part } = k;
  // Rotate around the centre of the paper. Keep the light arm on its bracket.
  const cradle = group(frame, 0, y, z);
  const paper = group(cradle, 0, -y, -z);
  const panel = group(cradle, 0, -y, -z);
  let fitX = 1,
    fitY = 1;
  const bracket = group(frame);
  const shadow = group(bracket, 0, y - 0.04, z - 0.071);
  shadow.rotation.x = Math.PI / 2;
  if (frame.userData.restScale) {
    k.shade(shadow, 0, 0, 0, w * 1.67, h * 1.7);
    ball(bracket, gold, 0, y + h / 2 - 0.04, z + 0.06, 0.056);
    box(bracket, "#653c32", 0, y + h / 2 - 0.129, z + 0.037, 0.052, 0.2, 0.05);
  }
  const pivot = group(bracket, 0, y + h / 2 + 0.155, z);
  const shade = group(pivot, 0, 0.096, 0.278);
  const half = Math.min(0.67, w * 0.32);
  const tube = new T.CylinderGeometry(0.076, 0.076, half * 2, 20);
  part(shade, tube, "#215a51", 0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2);
  box(shade, cream, 0, -0.048, 0.043, half * 1.9, 0.044, 0.071);
  for (const side of [-1, 1]) {
    box(
      pivot,
      gold,
      side * half * 0.65,
      0.051,
      0.133,
      0.036,
      0.04,
      0.29,
      -0.355,
    );
    ball(pivot, gold, side * half * 0.65, 0, 0, 0.054);
    ball(shade, gold, side * half, 0, 0, 0.046, 0.079, 0.079);
  }
  const gleam = group(panel);
  ball(gleam, cream, 0, 0, 0, 0.103, 0.015, 0.015);
  ball(gleam, cream, 0, 0, 0, 0.016, 0.066, 0.011);
  gleam.visible = false;
  // A warm falloff on the mat. Render behind the unlit photo even for
  // transparent source art, and leave the opening entirely untouched.
  const wash = new T.Mesh(
    new T.PlaneGeometry(w + 0.11, h + 0.11),
    new T.ShaderMaterial({
      uniforms: {
        strength: { value: 0 },
        opening: { value: new T.Vector2(1, 1) },
      },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;uniform float strength;uniform vec2 opening;
      void main(){
        vec2 d=abs(st-.5)*2.;
        if(d.x<opening.x && d.y<opening.y)discard;
        float spread=.58+.52*(1.-st.y);
        float light=(1.-smoothstep(.16,spread,d.x))*smoothstep(0.,1.,st.y);
        float edge=1.-smoothstep(.95,1.,max(d.x,d.y));
        gl_FragColor=vec4(1.,.64,.24,strength*light*edge);
      }`,
    }),
  );
  wash.position.set(0, y, z + 0.139);
  wash.raycast = () => {};
  wash.visible = false;
  wash.renderOrder = -1;
  panel.add(wash);
  const ease = T.MathUtils.smootherstep;
  let lightAt = 0,
    glow = 0,
    photoX = 1,
    photoY = 1;
  let active = false,
    at = 0,
    tapped = -Infinity,
    side = -1,
    edge = 1;
  let depth = 0,
    start = 0,
    tilt = 0,
    previousTilt = 0;
  return {
    pivot,
    gleam,
    wash,
    dispose() {
      wash.geometry.dispose();
      wash.material.dispose();
    },
    bracket,
    shadow,
    panel,
    paper,
    cradle,
    fit(scale: T.Vector3) {
      // The moulding contracts around the photo, never scaling the paper itself.
      photoX = scale.x;
      photoY = scale.y;
      fitX = Math.min(1, Math.max(0.55, scale.x + 0.12 / w));
      fitY = Math.min(1, Math.max(0.52, scale.y + 0.39 / h));
    },
    touch(point: T.Vector3, t: number) {
      const local = panel.worldToLocal(point.clone());
      side = local.x < 0 ? -1 : 1;
      edge = local.y < y ? -1 : 1;
      tapped = t;
    },
    update(focus: boolean, t: number, still: boolean, viewing = false) {
      if (active !== focus) {
        active = focus;
        at = t;
        start = depth;
        previousTilt = tilt;
        if (active && t - tapped > 0.6) {
          edge = 1;
          side = -1;
        }
      }
      const age = t - at;
      const progress = still
        ? 1
        : ease(age, active ? 0.33 : 0, active ? 0.82 : 0.42);
      depth = T.MathUtils.lerp(start, active ? 1 : 0, progress);
      tilt = T.MathUtils.lerp(
        previousTilt,
        active ? 1 : 0,
        still ? 1 : ease(age, 0, 0.49),
      );
      const dt = Math.max(0, t - lightAt);
      lightAt = t;
      glow +=
        ((viewing || focus ? 1 : 0) - glow) *
        (still ? 1 : 1 - Math.exp(-dt * 11));
      pivot.rotation.x = 0.08 + Math.max(glow * 0.78, tilt) * 0.42;
      wash.visible = glow > 0.01 && depth < 0.8;
      wash.material.uniforms.strength.value =
        0.46 * glow * (1 - ease(depth, 0, 0.8));
      panel.scale.set(
        T.MathUtils.lerp(1, fitX, depth),
        T.MathUtils.lerp(1, fitY, depth),
        1,
      );
      panel.position.y = -y * panel.scale.y;
      wash.material.uniforms.opening.value.set(
        (photoX * w + 0.01) / ((w + 0.11) * panel.scale.x),
        (photoY * h + 0.01) / ((h + 0.11) * panel.scale.y),
      );
      const arc = Math.sin(depth * Math.PI);
      cradle.position.set(0, y + 0.12 * depth + 0.14 * arc, z + 0.53 * depth);
      cradle.rotation.set(
        -0.107 * arc,
        side * 0.096 * arc,
        -side * 0.033 * arc,
      );
      if (frame.userData.restScale) {
        const scale = T.MathUtils.lerp(frame.userData.restScale, 1, depth);
        frame.position.z = frame.userData.restZ + 6 * depth;
        frame.scale.setScalar(scale);
        frame.position.y = y * (1 - scale);
        // Counter the moving mount so the brass bracket stays bolted to the wall.
        bracket.scale.setScalar(frame.userData.restScale / scale);
        bracket.position.set(
          0,
          y * (1 - bracket.scale.y),
          (-6 * depth) / scale,
        );
        shadow.position.y = y - 0.04 - 0.22 * depth;
        shadow.scale.setScalar(1 - 0.64 * depth);
      }
      const pressed = t - tapped;
      const u = active ? ease(age, 0, 0.49) : 0;
      gleam.visible =
        !still && (active ? age < 0.49 : pressed >= 0 && pressed < 0.16);
      if (gleam.visible) {
        gleam.position.set(
          side * (0.5 - u) * (w + 0.2),
          y + edge * (h / 2 + 0.108),
          z + 0.197,
        );
        gleam.scale.setScalar(
          active
            ? (0.61 + Math.sin(u * Math.PI)) * (1 - u ** 5)
            : 1 - ease(pressed, 0.065, 0.16),
        );
      }
      return depth;
    },
    get lift() {
      return depth;
    },
  };
}
