import type { NextApiRequest, NextApiResponse } from "next";
import { access, constants } from "node:fs/promises";
import { resolve } from "node:path";
import { pilotReady } from "../../features/store";

// Production readiness, not liveness. Never include tenant or provider details.
export default async function ready(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).end();
  try {
    if (
      process.env.HUB_DEMO !== "1" &&
      process.env.HUB_DATA_DIR &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.HUB_OWNER_ID &&
      (await pilotReady())
    ) {
      const dir = resolve(process.env.HUB_DATA_DIR);
      await access(dir, constants.W_OK | constants.R_OK | constants.X_OK);
      try {
        await access(
          resolve(dir, "uploads"),
          constants.W_OK | constants.R_OK | constants.X_OK,
        );
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
      }
      return res.status(200).json({ ready: true });
    }
  } catch {}
  return res.status(503).json({ ready: false });
}
