import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  compose,
  ready,
  wav,
  reply,
  parseScore,
  rate,
  type Score,
} from "./score";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { Context } from "../contract";
const movie: Score = {
  ...initial(),
  kind: "Film",
  notes: [4, 0, 2, 3, 0, 0, 0, 1],
  marks: [
    [0, 40, 1],
    [300, 300, 2],
  ],
  take: 1,
};
test("a film needs both marks and beats; Tofu answers the artist without replacing the melody", () => {
  assert.ok(ready(movie));
  assert.ok(!ready({ ...movie, marks: [] }));
  assert.ok(!ready({ ...movie, notes: initial().notes }));
  assert.ok(ready({ ...movie, kind: "Music", marks: [] }));
  assert.ok(ready({ ...movie, kind: "Painting", notes: initial().notes }));
  assert.notDeepEqual(reply(movie), reply({ ...movie, take: 2 }));
  assert.deepEqual(reply({ ...movie, take: 0 }), initial().notes);
  assert.deepEqual(
    compose(movie),
    compose(parseScore(JSON.parse(JSON.stringify(movie)))),
  );
  const audio = compose(movie);
  assert.equal(audio.length, 8 * rate);
  assert.ok(audio.some((n) => n > 0.05) && audio.every((n) => Math.abs(n) < 1));
  assert.equal(wav(audio).size, 44 + 2 * audio.length);
});
test("studio score bounds and cleanup", () => {
  for (const patch of [
    { kind: "other" },
    { v: 0 },
    { take: 5 },
    { palette: -1 },
    { notes: [2] },
    { notes: Array(8).fill(7) },
    { marks: Array(97).fill([2, 2, 0]) },
    { marks: [[961, 0, 1]] },
    { marks: [[2, 4, "0"]] },
  ])
    assert.throws(() => parseScore({ ...movie, ...patch }));
  assert.deepEqual(parseScore({ ...movie, extra: "discard" }), movie);
});
test("studio follows Gallery moderation and corrections, keeping previews private until approved", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "tofu-studio-"));
  const old = process.env.HUB_DATA_DIR;
  process.env.HUB_DATA_DIR = dir;
  t.after(async () => {
    if (old === undefined) delete process.env.HUB_DATA_DIR;
    else process.env.HUB_DATA_DIR = old;
    await rm(dir, { recursive: true, force: true });
  });
  const { seed, view, act } = await import("../gallery/server");
  const s = seed(true);
  function actor(id: string): Context {
    return {
      me: id
        ? {
            id,
            name: id,
            role: id === "mod" ? "moderator" : "member",
            badges: [],
            shell: "Original",
            discordMember: false,
          }
        : null,
      users: {},
      can: (k) => id === "mod" && k === "moderate",
      demo: true,
      ai: async () => null,
    };
  }
  const mod = actor("mod"),
    a = actor("artist"),
    guest = actor("");
  const body = {
    title: "Sunset",
    category: "Desk",
    image:
      "data:image/webp;base64," +
      (await readFile("public/a.webp")).toString("base64"),
    studio: movie,
    submissionKey: randomUUID(),
    consent: true,
  };
  await assert.rejects(
    act(s, a, "submit", { ...body, consent: false }),
    /ownership/,
  );
  await assert.rejects(
    act(s, a, "submit", { ...body, studio: { ...movie, marks: [] } }),
    /Complete/,
  );
  const result = await act(s, a, "submit", body);
  assert.deepEqual(await act(s, a, "submit", body), result);
  const find = (who: Context) =>
    view(s, who).entries.find((x) => x.id === result.id);
  assert.ok(!find(guest));
  assert.deepEqual(find(mod).studio, movie);
  await act(s, mod, "review", { ...result, status: "published" });
  assert.deepEqual(find(guest).studio, movie);
  await act(s, mod, "review", {
    ...result,
    status: "changes",
    note: "New take, please.",
  });
  assert.ok(!find(guest));
  await act(s, a, "submit", {
    ...body,
    ...result,
    submissionKey: randomUUID(),
    studio: { ...movie, take: 3 },
  });
  assert.equal(find(a).studio.take, 3);
  assert.ok(!find(guest));
});
