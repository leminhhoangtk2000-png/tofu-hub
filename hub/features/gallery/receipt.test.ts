import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { Context, Member } from "../contract";

test("A creative entry keeps its private WebP through a correction and a lost receipt", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "tofu-receipt-"));
  const old = process.env.HUB_DATA_DIR;
  process.env.HUB_DATA_DIR = dir;
  t.after(async () => {
    if (old === undefined) delete process.env.HUB_DATA_DIR;
    else process.env.HUB_DATA_DIR = old;
    await rm(dir, { recursive: true, force: true });
  });
  const { seed, view, act } = await import("./server");
  const actor = (id: string, role: Member["role"] = "member"): Context => ({
    me: {
      id,
      name: id,
      role,
      shell: "Original",
      badges: [],
      discordMember: false,
    },
    demo: true,
    users: {},
    can: (p) => role === "moderator" && p === "moderate",
    ai: async () => null,
  });
  const artist = actor("artist"),
    viewer = actor("reader"),
    mod = actor("desk", "moderator");
  const s = seed(true);
  s.entries = [];
  const image =
    "data:image/webp;base64," +
    (await readFile(join(process.cwd(), "public", "a.webp"))).toString(
      "base64",
    );
  const body = {
    title: "Test print",
    campaign: "desk",
    consent: true,
    category: "Desk",
    image,
    submissionKey: randomUUID(),
  };
  await assert.rejects(
    act(s, artist, "submit", { ...body, image: "data:image/webp;base64,QQ==" }),
    /still JPG/,
  );
  assert.equal((await act(s, artist, "receipt", body)).id, "");
  const { id } = await act(s, artist, "submit", body);
  const original = s.entries[0].image;
  const restored = JSON.parse(JSON.stringify(s));
  assert.equal((await act(restored, artist, "submit", body)).id, id);
  assert.equal(view(restored, viewer).entries.length, 0);
  assert.equal(view(restored, mod).entries[0].status, "pending");
  await act(restored, mod, "review", {
    id,
    status: "changes",
    note: "Add a story",
  });
  assert.equal(view(restored, artist).entries[0].note, "Add a story");
  const correction = {
    ...body,
    id,
    caption: "A tiny companion",
    image: "",
    submissionKey: randomUUID(),
  };
  const end = restored.campaigns[0].ends;
  restored.campaigns[0].ends = Date.now() - 1000;
  await assert.rejects(act(restored, artist, "submit", correction), /closed/);
  restored.campaigns[0].ends = end;
  assert.equal((await act(restored, artist, "submit", correction)).id, id);
  assert.deepEqual(await readdir(join(dir, "uploads")), [original]);
  assert.equal(restored.entries[0].image, original);
  await act(restored, mod, "review", { id, status: "published" });
  const post = view(restored, viewer).entries[0];
  assert.equal(post.id, id);
  assert.equal(post.caption, correction.caption);
  assert.ok(!post.note && !("submissionKeys" in post));
});
