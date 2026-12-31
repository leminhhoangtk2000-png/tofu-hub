import { lilyGarden } from "./lilyGarden";
import { paperSkiff } from "./paperSkiff";
import * as T from "three";
import { cream, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
const tau = Math.PI * 2;
import { bank } from "./shoreline";
export { bank };
export function brook(k: Kit, bridge: number) {
  const { root, part, group, ball, ring } = k;
  const skiff = paperSkiff(k, bridge);
  const site = group(root);
  const oval = new T.SphereGeometry(1, 12, 8);
  const pebble = new T.IcosahedronGeometry(1, 0);
  // Pebbles below the surface and paired lily pads above each shallow shelf.
  const lilies = lilyGarden(k, site, bridge);
  for (let n = 0; n < 136; n++) {
    const z = n * 0.177 - 12,
      side = n % 2 ? 1 : -1;
    const x = bank(z) + side * (0.67 + 0.21 * Math.cos(1.67 * n));
    const r = 0.048 + 0.045 * (1 + Math.sin(6.038 * n));
    part(
      site,
      pebble,
      ["#4b8983", "#6cb2a1", "#88bea6", "#b6c499"][n % 4],
      x,
      -0.242,
      z,
      r,
      0.061,
      r * 1.41,
      0,
      n,
    );
  }
  const focus = (bridge + 1.65) * 0.5;
  const fish = ["#fd602d", "#ffae27", "#f7f0dc", "#f9744e"].map((color, i) => {
    const body = group(site),
      tail = group(body, 0, 0, -0.145);
    const patch = i === 2 ? "#3c5072" : "#fff6d9";
    ball(body, color, 0, 0, 0.015, 0.098, 0.075, 0.235);
    ball(body, patch, 0, 0.04, 0.044, 0.094, 0.045, 0.086);
    ball(
      body,
      i === 2 ? "#ff5324" : color,
      0,
      0.047,
      0.16,
      0.064,
      0.034,
      0.071,
    );
    ball(body, cream, 0, -0.016, 0.198, 0.074, 0.039, 0.047);
    for (const s of [-1, 1]) {
      ball(body, "#233141", s * 0.061, 0.03, 0.159, 0.017);
      part(
        body,
        oval,
        patch,
        s * 0.098,
        -0.003,
        0.027,
        0.043,
        0.016,
        0.088,
        0,
        -s * 0.6,
      );
      part(
        tail,
        oval,
        color,
        s * 0.045,
        0,
        -0.158,
        0.048,
        0.026,
        0.102,
        0,
        -s * 0.47,
      );
    }
    ball(tail, patch, 0, 0, -0.051, 0.051, 0.038, 0.094);
    const side = i === 3 ? -1 : 1;
    body.scale.setScalar([1.22, 0.88, 0.75, 1.03][i]);
    return { body, tail, side, phase: (i * tau) / 3, ready: false };
  });
  const pulse = new T.Vector4(0, 0, -99, 0);
  const ripple = group(site);
  for (let j = 0; j < 2; j++)
    part(
      ripple,
      ring,
      "#dcffef",
      0,
      0,
      0,
      0.42 + j * 0.15,
      0.42 + j * 0.15,
      0.082,
      Math.PI / 2,
    );
  ripple.visible = false;
  let last = -1;
  function touch(x: number, z: number, t: number, still = false) {
    if (
      Math.abs(z) < 1.86 ||
      Math.abs(z) > bridge - 0.72 ||
      Math.abs(x - bank(z)) > 0.96
    )
      return false;
    skiff.steer(x, z, still);
    lilies.touch(x, z, t, still);
    pulse.set(x, z, t, still ? 2 : 1);
    return true;
  }
  function update(t: number) {
    const dt = last < 0 || t < last ? 0 : Math.min(0.08, t - last);
    last = t;
    lilies.update(t);
    const age = t - pulse.z,
      still = pulse.w === 2;
    if (age < 0 || age > 4.8) pulse.w = 0;
    ripple.visible = !!pulse.w && (still || age < 1.24);
    if (ripple.visible) {
      ripple.position.set(pulse.x, 0.026, pulse.y);
      ripple.scale.setScalar(still ? 0.44 : 0.07 + 0.9 * Math.sqrt(age));
      ripple.scale.y = still ? 1 : 1 - T.MathUtils.smoothstep(age, 0.65, 1.24);
    }
    const reach = (bridge - 2.95) * 0.5;
    for (const f of fish) {
      const { body, tail, side, phase } = f;
      const u = t * 0.62 + phase;
      const z = side * (focus + reach * Math.sin(u));
      const x = bank(z) + 0.408 * Math.cos(u);
      const approaching = pulse.w && Math.sign(pulse.y) === side;
      const blend = approaching
        ? still
          ? 1
          : 1 - T.MathUtils.smootherstep(age, 2.5, 4.8)
        : 0;
      const orbit = phase + (still ? 0 : age * 1.42);
      const nearZ = T.MathUtils.clamp(Math.abs(pulse.y), 2.39, bridge - 1.105);
      const tz = T.MathUtils.lerp(
        z,
        side * (nearZ + 0.39 * Math.sin(orbit)),
        blend,
      );
      const tx = T.MathUtils.lerp(
        x,
        bank(tz) +
          T.MathUtils.clamp(pulse.x - bank(tz), -0.154, 0.154) +
          0.33 * Math.cos(orbit),
        blend,
      );
      const dx = tx - body.position.x,
        dz = tz - body.position.z;
      const snap = !f.ready || (still && !!approaching);
      if (snap || Math.hypot(dx, dz) > 0.0001) {
        const heading = snap
          ? Math.atan2(-0.408 * Math.sin(u), side * reach * Math.cos(u))
          : Math.atan2(dx, dz);
        const diff = heading - body.rotation.y;
        body.rotation.y += snap
          ? diff
          : T.MathUtils.clamp(
              Math.atan2(Math.sin(diff), Math.cos(diff)),
              -dt * 5,
              dt * 5,
            );
      }
      const factor = snap
        ? 1
        : Math.min(
            1 - Math.exp(-dt * 4),
            (dt * 1.91) / Math.max(0.001, Math.hypot(dx, dz)),
          );
      body.position.x += dx * factor;
      body.position.z += dz * factor;
      body.position.y = -0.125 + 0.016 * Math.sin(u * 3) + blend * 0.01;
      tail.rotation.y =
        0.47 * Math.sin(t * (5.1 + phase * 0.16) + phase) + 0.14 * Math.sin(u);
      body.rotation.z = 0.091 * Math.sin(u * 3);
      f.ready = true;
    }
  }
  k.moves.push(update);
  return { lilies, skiff, fish, focus, pulse, ripple, touch };
}
