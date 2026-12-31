import { socialHosts } from "../config/schema";

export function postLink(raw: string, platforms: string[] = []) {
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      u.pathname.length > 1 &&
      Object.entries(socialHosts).some(
        ([key, domains]) =>
          (!platforms.length || platforms.includes(key)) &&
          domains.some(
            (domain) =>
              u.hostname === domain || u.hostname.endsWith("." + domain),
          ),
      )
    );
  } catch {
    return false;
  }
}

export function inspectEntry(
  f: FormData,
  q?: {
    needsImage?: boolean;
    needsUrl?: boolean;
    needsCaption?: boolean;
    platforms?: string[];
  },
  existing = false,
) {
  const text = (key: string) => String(f.get(key) || "").trim();
  const image = f.get("image") as File | null;
  const issues: { page: number; field: string; hint: string }[] = [];
  if (!text("title"))
    issues.push({ page: 0, field: "title", hint: "Give your piece a title" });
  if (!text("category"))
    issues.push({
      page: 0,
      field: "category",
      hint: "Choose an available category",
    });
  if (
    image?.name &&
    (!image.size ||
      image.size > 5242880 ||
      !/^image\/(jpeg|png|webp)$/.test(image.type))
  )
    issues.push({
      page: 1,
      field: "image",
      hint: "Choose a JPG, PNG or WebP up to 5 MB",
    });
  else if (!image?.size && !existing && (!q || q.needsImage))
    issues.push({ page: 1, field: "image", hint: "Place a photo on the desk" });
  if (q?.needsUrl && !postLink(text("url"), q.platforms))
    issues.push({
      page: 2,
      field: "url",
      hint:
        "Link an HTTPS post on " +
        (q.platforms?.join(" or ") || "a supported platform"),
    });
  if (q?.needsCaption && !text("caption"))
    issues.push({
      page: 2,
      field: "caption",
      hint: "Tell the story behind your work",
    });
  if (!f.has("consent"))
    issues.push({ page: 3, field: "consent", hint: "Confirm display rights" });
  return issues;
}

// Only retain IDs. Prefer the next surviving print in the visitor's tour,
// then the preceding one. A new upload must not inherit the withdrawn ID.
export function survivingPrint(
  order: string[],
  removed: string,
  current: string[],
) {
  const live = new Set(current);
  const at = order.indexOf(removed);
  if (at >= 0) {
    for (let i = at + 1; i < order.length; i++)
      if (live.has(order[i])) return order[i];
    for (let i = at - 1; i >= 0; i--) if (live.has(order[i])) return order[i];
  }
  return current[0] ?? "";
}
