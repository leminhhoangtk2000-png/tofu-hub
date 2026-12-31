import test from "node:test";
import assert from "node:assert/strict";
import { seed, act, view } from "./server";
import {
  currentExhibition,
  scheduleShow,
  type Exhibition,
} from "./exhibitions";
const ids = ["sample-1", "sample-3", "sample-0"];
const form: Exhibition = {
  id: "",
  version: 0,
  works: ids,
  cover: ids[1],
  start: Date.now() - 10000,
  end: Date.now() + 500000,
  title: "Night desks",
  palette: "twilight",
};
const host: any = {
  me: { id: "host" },
  users: {},
  can: (k) => k === "manage",
  demo: true,
};
const visitor: any = { ...host, me: null, can: () => false };
test("An exhibition opens inclusively, ends exclusively, and leaves the original prints published", async () => {
  const s = seed(true);
  assert.ok(view(s, visitor).exhibition.sample);
  const { id } = await act(s, host, "exhibition", form);
  const visible = view(s, visitor);
  assert.deepEqual(visible.exhibition.works, ids);
  assert.equal(visible.exhibition.cover, ids[1]);
  assert.equal(visible.schedule, undefined);
  const set = new Set(ids);
  assert.equal(
    currentExhibition(s.exhibitions, set, form.start - 1),
    undefined,
  );
  assert.equal(currentExhibition(s.exhibitions, set, form.start).id, id);
  assert.equal(currentExhibition(s.exhibitions, set, form.end), undefined);
  await act(s, host, "cancelExhibition", { id, version: 1 });
  assert.ok(view(s, visitor).entries.find((x) => x.id === ids[1]).showGallery);
});
test("No public preview of a scheduled show, and no stale or overlapping edits", async () => {
  const s = seed(true);
  const { id } = await act(s, host, "exhibition", {
    ...form,
    start: form.end - 20,
  });
  assert.equal(view(s, visitor).exhibition, undefined);
  await assert.rejects(act(s, host, "exhibition", form), /outside/);
  await act(s, host, "exhibition", { ...form, id, version: 1 });
  await assert.rejects(
    act(s, host, "cancelExhibition", { id, version: 1 }),
    /changed/,
  );
  await assert.rejects(
    act(s, host, "exhibition", { ...form, id, version: 1 }),
    /changed/,
  );
  assert.equal(
    scheduleShow(
      s.exhibitions,
      { ...form, id: "next", start: form.end, end: form.end + 1 },
      new Set(ids),
    ).length,
    2,
  );
});
test("Only managers can curate distinct public prints and withdrawn works cannot reappear", async () => {
  const s = seed(true);
  await assert.rejects(
    act(s, { ...host, can: (k) => k === "moderate" }, "exhibition", form),
    /Manager/,
  );
  for (const works of [ids.slice(1), [...ids, ids[0]], [...ids, "unknown"]])
    await assert.rejects(
      act(s, host, "exhibition", { ...form, works }),
      /distinct/,
    );
  await act(s, host, "exhibition", form);
  s.entries.find((x) => x.id === ids[1]).status = "changes";
  assert.equal(view(s, visitor).exhibition.cover, ids[0]);
  for (const x of s.entries) if (ids.includes(x.id)) x.status = "rejected";
  assert.equal(view(s, visitor).exhibition, undefined);
});
