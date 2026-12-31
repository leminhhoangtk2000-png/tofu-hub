export const pullLength = 62;
export function postGesture(dx: number, dy: number) {
  if (Math.hypot(dx, dy) < 8) return "open";
  return dy >= pullLength && Math.abs(dx) < dy * 0.72 ? "release" : "cancel";
}
