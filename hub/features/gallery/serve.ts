import { galleryAccess } from "./access";
import { get } from "../media";
import type { Context } from "../contract";
import type { NextApiRequest, NextApiResponse } from "next";
import type { Campaign, Entry } from "./types";
export async function serve(
  state: { entries: Entry[]; campaigns: Campaign[] },
  c: Context,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const id = req.query.id;
  if (typeof id !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(id))
    return res.status(404).end();
  const { canRead, canReadQuest } = galleryAccess(c, state.campaigns);
  const allowed =
    state.entries.some((e) => e.image === id && canRead(e)) ||
    state.campaigns.some((x) => x.cover === id && canReadQuest(x));
  if (!allowed) return res.status(404).end();
  const bytes = await get(id);
  if (!bytes) return res.status(404).end();
  res.setHeader("Content-Type", "image/webp");
  res.setHeader("Cache-Control", "no-store");
  return res.end(bytes);
}
