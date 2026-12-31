import { crmReady } from "../../features/crm";
import { interactive, checkOrigin, discordLogin, discordReady, demoUser, closeSession, startProfile } from "../../features/interactive";
import { affectsPublicView, committedChange, currentRevision, signalPeers, subscribe } from "../../features/live/server";
import { imageUrl } from "../../features/gallery/server";
import { personalShelf } from "../../features/town/shelfServer";
import { galleryAccess } from "../../features/gallery/access";
import { metrics, diagnostics } from "../../features/config/report";
import type { NextApiRequest, NextApiResponse } from "next";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import * as core from "../../features/core";
import { parts, demo, seed } from "../../features/workspace";
import { transaction } from "../../features/store";
import { serve } from "../../features/gallery/serve";
export const config = {
  api: { bodyParser: { sizeLimit: "9mb" }, responseLimit: "10mb" },
};
const limits = new Map<string, { time: number; count: number }>();
const sharedPreview = demo && !interactive && process.env.HUB_SHARED_PREVIEW === "1";
const previewSample = sharedPreview ? seed() : null;
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "private, no-store");
  const post = req.method === "POST";
  if (!post && req.method !== "GET") return res.status(405).end();
  if (interactive) {
    if (!checkOrigin(req) || process.env.DATABASE_URL || !process.env.HUB_DATA_DIR)
      return res.status(403).end();
    if (!post && req.query.discord) return discordLogin(req, res);
  }
  if (sharedPreview && (post || req.query.live === "stream")) {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "This preview uses sample data and is read-only." });
  }
  if (
    demo && !interactive && !sharedPreview &&
    (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || "") ||
      !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      ))
  )
    return res.status(403).end();
  if (
    post &&
    (req.headers["sec-fetch-site"] === "cross-site" ||
      !req.headers["content-type"]?.startsWith("application/json") ||
      (req.headers.origin &&
        new URL(req.headers.origin).host !== req.headers.host))
  )
    return res.status(403).end();
  if (!post && req.query.live === "stream") return subscribe(res);
  if (!post && req.query.live === "version") return res.json({revision:currentRevision()});
  const auth: any = {};
  const { area, op, ...b } = post ? req.body || {} : {};
  let cookie = "";
  try {
    if (demo && !interactive && !sharedPreview) {
      auth.id = req.cookies.hubLocal?.match(/^[a-f0-9-]{36}$/)?.[0];
      if (post && area === "core" && op === "profile" && !auth.id) {
        auth.id = randomUUID();
        auth.localAdmin = b.localAdmin === true;
        cookie =
          "hubLocal=" +
          auth.id +
          "; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000";
      }
      if (op === "logout") {
        res.setHeader("Set-Cookie", "hubLocal=; Path=/; Max-Age=0");
        return res.json({});
      }
    } else if (!demo && req.headers.authorization) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      );
      const {
        data: { user },
      } = await supabase.auth.getUser(req.headers.authorization.slice(7));
      if (!user?.email_confirmed_at || !user.email)
        return res.status(401).json({ error: "Please sign in again." });
      auth.id = user.id;
      auth.email = user.email;
      auth.discord = user.identities?.find((x) => x.provider === "discord")?.id;
    }
    if (post) {
      const key = interactive
        ? String(req.headers["cf-connecting-ip"] || req.socket.remoteAddress)
        : auth.id || req.socket.remoteAddress;
      if (limits.size > 1000)
        for (const [address, entry] of limits)
          if (entry.time < Date.now() - 60000) limits.delete(address);
      const l = limits.get(key);
      if (!l || l.time < Date.now() - 60000)
        limits.set(key, { time: Date.now(), count: 1 });
      else if (++l.count > 70)
        return res.status(429).json({ error: "Try again in a minute." });
      if ((!interactive && !auth.id) || typeof op !== "string")
        return res.status(401).json({ error: "Sign in first." });
    }
    // Capture before reading so an overlapping commit cannot be missed by
    // a client opening its stream immediately after its initial GET.
    const revision = currentRevision();
    let publish = false;
    const readOrUpdate = async (s: ReturnType<typeof seed>) => {
      if (interactive) {
        auth.id = demoUser(s.core as any, req);
        if (post && area === "core" && op === "logout") {
          cookie = closeSession(s.core as any, req);
          return { result: true };
        }
        if (post && !auth.id && area === "core" && op === "profile") {
          cookie = await startProfile(s.core, b);
          return { result: true };
        }
        if (post && !auth.id) throw Error("Sign in first.");
        if (post && area === "core" && op === "discord")
          throw Error("Use Discord sign-in to verify membership.");
      }
      let c = core.context(s.core, auth.id, demo);
      let available = core.view(s.core, c).flags;
      if (
        available.events &&
        ((!post && req.query.media !== "yes") || area === "events")
      ) {
        const { inGallery, permit, categories } = galleryAccess(c, s.gallery.campaigns);
        (c as import("../../features/contract").Context).catalogue = {
          quests:available.gallery&&permit.questRoom&&permit.questBrowse&&categories.some(x=>x.id==="Shell"&&x.active&&x.submit&&x.gallery)?s.gallery.campaigns
            .filter(q=>q.live&&!q.resultsAt&&q.kind==="creative"&&q.needsImage&&q.showGallery&&["Shell","Any"].includes(q.category))
            .map(q=>({id:q.id,name:q.title,starts:q.starts,ends:q.ends})):[],
          hunt: !!(available.gallery && permit.questRoom && permit.galleryRoom && permit.questBrowse && permit.galleryBrowse),
          art: available.gallery
            ? s.gallery.entries
                .filter(
                  (e) => e.status === "published" && e.image && inGallery(e),
                )
                .map((e) => ({ id: e.id, name: e.title, image: imageUrl(e.image), sample: !!e.sample }))
            : [],
          cups: available.arena
            ? s.arena.cups
                .filter((t) => t.round !== "Cancelled")
                .map((t) => ({ id: t.id, name: t.name }))
            : [],
        };
      }
      if (req.query.media === "yes" && !post) {
        if (!available.gallery) return res.status(404).end();
        return serve(s.gallery, c, req, res);
      }
      if (post) {
        publish = c.can("stats") && affectsPublicView(area, op, b,
          area === "gallery" && op === "campaign" && s.gallery.campaigns.some(q=>q.id===b.id && q.live));
        let result: any;
        if (area === "core" && op === "shelf") result = personalShelf(s,c,available,{slots:b.slots,revision:b.revision});
        else if (area === "core") result = await core.act(s.core, c, op, b, auth);
        else {
          if (!Object.hasOwn(parts, area) || !available[area])
            throw Error("Feature unavailable");
          result = await parts[area].act(s[area], c, op, b);
        }
        if (c.can("stats") || op === "redeem")
          core.log(
            s.core,
            auth.id,
            area +
              "." +
              op +
              (op === "configure" ? " " + b.key + " " + b.action : "") +
              (b.target ? " " + core.clean(b.target) : ""),
          );
        return { result: result ?? true };
      }
      const out: any = { ...core.view(s.core, c), revision, authenticated: !!auth.id };
      if (!demo && out.me) {
        out.me.email = auth.email;
        if (out.lead === "submitted" && crmReady()) out.checkReceipt = true;
      }
      if (interactive) {
        out.interactive = true;
        out.discordLogin = discordReady();
        out.discordLinked = !!c.me?.discordId;
      }
      if (sharedPreview) {
        out.sharedPreview = true;
        out.flags.waitlist = false;
      }
      if (c.can("manage")) out.admin.report = metrics(s, c);
      if (c.can("manage") || c.can("ai")) {
        const health = diagnostics(s, c);
        out.admin.health = c.can("manage") ? health : { ai: health.ai };
      }
      for (const [key, m] of Object.entries(parts))
        if (available[key]) out[key] = await m.view(s[key], c);
      out.shelf = personalShelf(s,c,available);
      return out;
    };
    const data = previewSample
      ? await readOrUpdate(structuredClone(previewSample))
      : await transaction(seed, post, readOrUpdate, post ? async tx => { if(publish) await signalPeers(tx) } : undefined);
    if (publish || (interactive && post)) committedChange();
    if (!res.headersSent) {
      if (cookie) res.setHeader("Set-Cookie", cookie);
      res.json(data);
    }
  } catch (err) {
    if (res.headersSent) return;
    if (err.message === "Account suspended")
      return res
        .status(403)
        .json({ error: "Account suspended. Contact the community team." });
    if (!post || err.code || err instanceof TypeError)
      console.error("Hub failure", err.code || err.name);
    return res.status(400).json({
      error:
        post && !err.code && !(err instanceof TypeError)
          ? err.message
          : "Service unavailable. Check server configuration.",
    });
  }
}
