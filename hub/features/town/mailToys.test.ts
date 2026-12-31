import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { mailbox } from "./mailbox";
import { workshop } from "./workshop";
import { letters, mailStack, mailStep } from "./mail";
test("empty slots open a different toy each time, not a fabricated letter", () => {
  const k = workshop(),
    m = mailbox(k, k.root, "Lunar");
  k.finish();
  try {
    for (let i = 0; i < 4; i++) {
      m.update(true, "", i, i, true, true);
      assert.deepEqual(
        m.toys.toys.map((toy) => toy.visible),
        [0, 1, 2, 3].map((n) => n === i),
      );
      assert.equal(m.toys.clerk.actor.userData.shell, "Lunar");
      assert.ok(
        m.toys.stage.visible &&
          !m.tab.visible &&
          m.folders.every((e) => !e.visible),
      );
      assert.equal(m.crank.rotation.z, 0);
    }
    m.update(true, "", 2, 5, true, false);
    assert.ok(!m.toys.stage.visible && !m.hit(new T.Raycaster()));
    m.update(true, "receipt", 1, 6, false, true);
    m.update(true, "receipt", 1, 6.27, false, true);
    assert.ok(m.tab.visible && m.tab.scale.z > 0.99 && m.crank.rotation.z > 3);
    assert.ok(!m.toys.stage.visible);
    assert.deepEqual(
      m.folders.map((e) => e.visible),
      [false, true, false, false],
    );
    m.update(false, "", -1, 7, true);
    assert.ok(!m.panel.visible && !m.toys.stage.visible && !m.tab.visible);
  } finally {
    k.dispose();
  }
});
test("returning to an entry follows current moderation and never crosses into another category with a matching id", () => {
  const flags = { gallery: true, events: true };
  const entry = {
    mine: true,
    title: "Pine",
    campaign: "desk",
    status: "changes",
    id: "a",
  };
  const content = {
    me: { id: "m" },
    flags,
    gallery: { entries: [entry, { ...entry, id: "b", created: 2 }] },
    events: { items: [{ ...entry, start: 2, end: 10, published: true }] },
  };
  const enabled = [true, true, true, true];
  let list = letters(content, 1);
  const current = mailStack(list, 0, "revise/a", enabled);
  assert.equal(current.index, 1);
  assert.equal(current.item.id, "revise/a");
  assert.equal(
    mailStep(current.pick, current.stack.length, 1),
    '[data-mail-step="1"]',
  );
  entry.status = "published";
  list = letters(content, 1);
  const updated = mailStack(list, 0, "revise/a", enabled);
  assert.equal(updated.pick, 1);
  assert.equal(updated.item.page, "gallery");
  assert.equal(mailStack(list, 2, "a", enabled).item.page, "events");
  assert.equal(
    mailStack(list, 3, "", [true, true, true, false]).explore,
    false,
  );
  assert.equal(
    mailStack(letters({ ...content, me: null }, 1), 0, "revise/a", enabled)
      .item,
    undefined,
  );
  assert.equal(mailStep(3, 0, 1), '[data-seal="0"]');
  assert.equal(mailStep(0, 1, -1), '[data-seal="3"]');
});
