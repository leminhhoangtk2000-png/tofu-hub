import type { Group } from "three";

// One stride is a complete left–right cycle in local toy units.
// Bounds use both feet together, with a wind-up and a short landing compression.
const strides = {
  Sprout: { length: 0.93, reach: 0.146, lift: 0.09, roll: 0.11, bound: 0.168 },
  Frost: { length: 1.18, reach: 0.185, lift: 0.118, roll: 0.056, bound: 0.258 },
  Bubble: { length: 1.02, reach: 0.124, lift: 0.081, roll: 0.186, bound: 0 },
  Lunar: { length: 1.28, reach: 0.196, lift: 0.084, roll: 0.055, bound: 0 },
  Ember: { length: 1.21, reach: 0.208, lift: 0.169, roll: 0.106, bound: 0 },
  Volt: { length: 0.85, reach: 0.116, lift: 0.086, roll: 0.066, bound: 0 },
};
export function stridePhase(shell: string, distance: number) {
  const profile = strides[shell as keyof typeof strides];
  return (distance * 2 * Math.PI) / (profile?.length ?? 1);
}
export function gait(
  shell: string,
  body: Group,
  face: Group,
  paws: Group,
  feet: Group[],
  beat: number,
) {
  const style = strides[shell as keyof typeof strides];
  if (!style) return;
  const { reach, lift, roll, bound } = style;
  const bee = shell === "Volt",
    fox = shell === "Ember",
    whale = shell === "Bubble";
  const cycle = beat / (2 * Math.PI);
  const f = cycle - Math.floor(cycle);
  const spring = bound
    ? Math.max(0, Math.sin(((f - 0.16) * Math.PI) / 0.62))
    : 0;
  const tuck = bound
    ? Math.exp(-((f - 0.11) ** 2) / 0.004) +
      Math.exp(-((f - 0.826) ** 2) / 0.006)
    : 0;
  const weight = Math.sin(beat - 0.31);
  const rise = bee
    ? 0.15 + 0.064 * Math.sin(beat)
    : bound
      ? spring * bound
      : 0.054 * Math.abs(Math.cos(beat));
  body.position.x = weight * (whale ? 0.089 : 0.043);
  body.position.y = 0.69 + rise - tuck * 0.071;
  body.rotation.z = weight * roll;
  body.rotation.y = weight * (fox ? 0.169 : 0.094);
  body.rotation.x = fox
    ? 0.138
    : bee
      ? 0.105
      : bound
        ? 0.23 * tuck - 0.084 * spring
        : 0;
  face.rotation.y = -body.rotation.y * 0.62;
  face.rotation.z = -roll * 0.53 * Math.sin(beat - 0.76);
  face.rotation.x += whale
    ? 0.088 * Math.sin(beat - 0.61)
    : -0.46 * body.rotation.x;
  paws.rotation.z = weight * (whale ? 0.37 : 0.19);
  paws.rotation.y = -weight * (fox ? 0.45 : 0.24);
  paws.position.y += spring * 0.13 - tuck * 0.06;
  for (let i = 0; i < 2; i++) {
    const foot = feet[i],
      a = beat + i * Math.PI;
    const step = Math.max(0, Math.cos(a));
    foot.position.z = bee
      ? -0.102
      : bound
        ? reach * spring * (2 * f - 1)
        : reach * Math.sin(a);
    foot.position.y =
      0.116 + (bound ? rise + lift * spring : bee ? rise : lift * step);
    foot.rotation.x = bee
      ? 0.29
      : bound
        ? -0.32 * spring
        : -0.29 * step * Math.sin(a);
  }
}
// Anticipation and recovery run once per greeting rather than looping until the camera leaves.
export function salute(shell: string, age: number, reply: boolean) {
  const t = age - (reply ? 0.32 : 0.14);
  const arch = (start: number, len: number) => {
    const u = (t - start) / len;
    return u > 0 && u < 1 ? 4 * u * (1 - u) : 0;
  };
  const amount = reply ? 0.64 : 1;
  switch (shell) {
    case "Frost":
      return amount * (0.37 * arch(0, 0.452) + 0.285 * arch(0.556, 0.39));
    case "Sprout":
      return amount * 0.29 * arch(0.127, 0.62);
    case "Ember":
      return amount * 0.34 * arch(0.062, 0.48);
    case "Bubble":
      return amount * 0.174 * arch(0.13, 0.827);
    case "Lunar":
      return amount * 0.134 * arch(0.215, 0.66);
    case "Volt":
      return amount * 0.32 * arch(0.011, 1.18);
    default:
      return 0;
  }
}
