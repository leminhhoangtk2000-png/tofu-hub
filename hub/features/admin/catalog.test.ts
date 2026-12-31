import { test } from "node:test";
import assert from "node:assert/strict";
import { access } from "../shared";
import { navigation, overviewStats } from "./catalog";

const menu = (role: string, permissions: string[], id: string, lang = "vi") =>
  navigation(
    (vi, en) => (lang === "vi" ? vi : en),
    (key) => access({ role, permissions }, key),
    id,
  );

test("links are unique and keep the same destinations across languages", () => {
  const vi = menu("owner", [], "settings");
  const en = menu("owner", [], "settings", "en");
  const ids = vi.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(
    ids,
    en.items.map((i) => i.id),
  );
  assert.equal(vi.current.label, "Cấu hình");
  assert.equal(en.current.label, "Settings");
  assert.equal(menu("owner", [], "constructor").current.id, "overview");
});

test("restricted links and empty groups are removed, including on direct navigation", () => {
  const viewer = menu("viewer", [], "ai");
  assert.equal(viewer.groups.length, 1);
  assert.equal(viewer.current.id, "overview");
  for (const [right, page] of [
    ["grant", "members"],
    ["codes", "shells"],
    ["ai", "ai"],
  ]) {
    assert.equal(menu("viewer", [right], page).current.id, page);
    assert.equal(menu("viewer", [right], "settings").current.id, "overview");
  }
  assert.equal(menu("admin", [], "ai").current.id, "overview");
  assert.equal(menu("admin", [], "settings").current.id, "settings");
});

test("overview excludes cancelled and draft attendance and preserves missing counts", () => {
  const admin = { stats: { profiles: 4 } };
  const event = {
    published: true,
    going: 2,
    participants: [{ checked: true }, { checked: false }],
  };
  const events = {
    total: 1,
    staff: true,
    items: [
      event,
      { ...event, cancelled: true },
      { ...event, published: false },
    ],
  };
  const stats = overviewStats({
    admin,
    events,
    gallery: { stats: { pending: 0 } },
  });
  assert.equal(stats.reservations, 2);
  assert.equal(stats.checked, 1);
  assert.equal(stats.pending, 0);
  assert.equal(
    overviewStats({ admin, events: { ...events, staff: false } }).checked,
    undefined,
  );
  assert.equal(overviewStats({ admin }).reservations, undefined);
});
