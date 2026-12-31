import * as T from "three";
export const modes = ["Auto", "Sunset", "Night", "Dawn", "Day"] as const;
// Phase zero is late morning. A full local illustration cycle lasts four minutes.
const keys = [
  ["#fff0da", "#e9f2ff", "#fcc598", 1.91, 1.06, 0],
  ["#ffc176", "#ffcbbe", "#ed877e", 2.18, 1.03, 0.25],
  ["#a6bbff", "#939ffa", "#c487cb", 0.76, 0.68, 1],
  ["#ffdbb9", "#ffddeb", "#efb697", 1.94, 1.12, 0.15],
] as const;
export function sunlight(
  scene: T.Scene,
  sun: T.DirectionalLight,
  sky: T.HemisphereLight,
) {
  const rim = new T.DirectionalLight("#ffe9b5", 0.8);
  rim.position.set(-4, 6, -8);
  scene.add(rim);
  const color = new T.Color();
  let phase = 0;
  return (seconds: number, mode: number, smooth: number, indoors: boolean) => {
    const next = mode ? mode % 4 : (seconds / 60) % 4;
    phase = (phase + 4 + (((next - phase + 6) % 4) - 2) * smooth) % 4;
    const from = keys[Math.floor(phase)],
      to = keys[(Math.floor(phase) + 1) % 4];
    const f = T.MathUtils.smootherstep(phase % 1, 0.15, 0.9);
    const value = (i: 3 | 4 | 5) => T.MathUtils.lerp(from[i], to[i], f);
    const mix = (i: 0 | 1 | 2, out: T.Color) =>
      out.set(from[i]).lerp(color.set(to[i]), f);
    const dark = value(5);
    mix(0, sun.color);
    mix(1, sky.color);
    mix(2, sky.groundColor);
    sun.intensity = value(3);
    sky.intensity = value(4) + (indoors ? 0.24 : 0);
    sun.position.set(
      6 * Math.cos(phase * Math.PI * 0.5) + 4 * Math.sin(phase * Math.PI * 0.5),
      12 - 5 * Math.sin(phase * Math.PI * 0.5) ** 2,
      6,
    );
    scene.environmentIntensity = 0.24 - dark * (indoors ? 0.09 : 0.17);
    rim.intensity = 0.66 - dark * 0.38;
    rim.color.set("#fff0bc").lerp(color.set("#91cfff"), dark);
    return dark;
  };
}
