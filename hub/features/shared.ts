export const shells = [
  "Original",
  "Ember",
  "Bubble",
  "Sprout",
  "Volt",
  "Frost",
  "Lunar",
];
export const roles = [
  "owner",
  "admin",
  "moderator",
  "marketing",
  "viewer",
  "member",
];
export const rights = ["export", "grant", "codes", "ai"];
export const modules = ["gallery", "events", "arena", "collection", "waitlist"];
export function access(user: any, key: string) {
  if (!user || user.blocked) return false;
  if (user.role === "owner") return true;
  if (key === "stats") return user.role !== "member";
  if (key === "manage") return user.role === "admin";
  if (key === "moderate") return ["admin", "moderator"].includes(user.role);
  if (key === "draft") return ["admin", "marketing"].includes(user.role);
  return (
    user.role !== "member" &&
    rights.includes(key) &&
    user.permissions?.includes(key)
  );
}
export const enabled = (s: string, u: any) =>
  s === "public" ||
  (s === "internal" && access(u, "stats")) ||
  (s === "beta" && !!(u?.pioneer || access(u, "manage")));

export const visibilityLevels = ["public", "beta", "internal", "off"];
export const adminLimits = {
  grantDays: 365,
  trialDays: 90,
  codeCount: 100,
  banner: 120,
  store: 240,
  daily: 200,
  monthly: 100000,
};
