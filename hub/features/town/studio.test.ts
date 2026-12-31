import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { studio, wrapInk, type StudioFeed } from "./studio";
test("AMA · word wrapping preserves accents, long strings and emoji", () => {
  const rows = wrapInk("Đọc thử 🐾🐾🐾🐾🐾🐾", (s) => Array.from(s).length, 4);
  assert.deepEqual(rows, ["Đọc", "thử", "🐾🐾🐾🐾", "🐾🐾"]);
});
test("AMA · physical post, envelope, mic arc, station and page turn", () => {
  const a = studio();
  let picked = "";
  const f: StudioFeed = {
    kind: "ama",
    view: "stage",
    mic: "",
    letter: "",
    touch: (v) => {
      picked = v;
    },
  };
  try {
    a.update(f, 1, false);
    a.root.updateMatrixWorld(true);
    function tap(g: T.Group, dy: number) {
      const p = g.getWorldPosition(new T.Vector3());
      p.z = 12;
      p.y += dy;
      a.hit(new T.Raycaster(p, new T.Vector3(0, 0, -1)), f);
    }
    tap(a.post, 0.32);
    assert.equal(picked, "post");
    tap(a.pile, 0.2);
    assert.equal(picked, "book");
    tap(a.mic, 0.1);
    assert.equal(picked, "mic");
    f.view = "write";
    a.update(f, 2, false);
    const camera = new T.OrthographicCamera(-3, 3, 6, -6);
    a.stationery(camera, 390, 844, 3, false);
    assert.ok(a.pad.visible);
    assert.ok(Math.abs(a.pad.scale.x - 5.46) < 0.001);
    f.view = "stage";
    f.letter = "one";
    a.update(f, 4, false);
    assert.ok(a.envelope.visible);
    a.update(f, 5, false);
    assert.ok(!a.envelope.visible);
    f.mic = "one";
    a.update(f, 6, false);
    a.update(f, 6.43, false);
    assert.ok(a.mic.position.y > 3);
    a.update(f, 7, false);
    assert.ok(a.mic.position.x < 0);
    f.mic = "";
    a.update(f, 8, true);
    assert.ok(a.mic.position.x > 0);
    f.view = "book";
    f.entry = {
      text: "Hello",
      answer: "Hi",
      state: "answered",
      at: 0,
      key: "one",
    };
    a.update(f, 9, false);
    a.update(f, 9.3, false);
    assert.ok(a.folio.visible && a.leaf.visible);
    assert.ok(a.leaf.rotation.y < 0);
    a.update(f, 10, true);
    assert.ok(!a.leaf.visible);
  } finally {
    a.dispose();
  }
});
test("Audience · tap starts with the chosen shell, neighbours reply in order and settle", () => {
  const a = studio();
  const f: StudioFeed = {
    kind: "ama",
    view: "stage",
    mic: "",
    letter: "",
    touch() {
      assert.fail("Audience must not open a letter");
    },
  };
  try {
    a.update(f, 1, false);
    a.root.updateMatrixWorld(true);
    const seats = a.crowd.seats;
    assert.deepEqual(
      seats.map((s) => s.actor.actor.userData.shell),
      ["Ember", "Bubble", "Volt", "Frost"],
    );
    const p = seats[1].seat.getWorldPosition(new T.Vector3());
    p.z = 12;
    p.y += 0.9;
    a.hit(new T.Raycaster(p, new T.Vector3(0, 0, -1)), f);
    a.update(f, 1.08, false);
    assert.deepEqual(
      seats.map((s) => s.paddle.visible),
      [false, true, false, false],
    );
    a.update(f, 1.62, false);
    assert.ok(seats.every((s) => s.paddle.visible));
    assert.equal(seats[1].actor.actor.userData.mood, "sing");
    assert.equal(seats[2].actor.actor.userData.mood, "dance");
    a.update(f, 4, false);
    assert.ok(seats.every((s) => !s.paddle.visible));
  } finally {
    a.dispose();
  }
});
test("AMA · a cancelled drag or spectator cannot pass the mic, rehearsal requires correct direction", () => {
  const a = studio();
  let passes = 0;
  const f: StudioFeed = {
    kind: "ama",
    view: "stage",
    mic: "",
    letter: "",
    touch(k) {
      if (k === "mic") passes++;
    },
  };
  const ray = (x: number) =>
    new T.Raycaster(new T.Vector3(x, 2.42, 10), new T.Vector3(0, 0, -1));
  function drag(x: number, cancel = false) {
    a.begin(ray(0), f);
    a.move(ray(x), f);
    if (cancel) a.cancel();
    a.release(ray(x), f, false);
  }
  try {
    a.update(f, 0, false);
    a.root.updateMatrixWorld(true);
    drag(-1);
    f.handoff = -1;
    drag(-1, true);
    drag(1);
    drag(-0.1);
    assert.equal(passes, 0);
    drag(-1);
    assert.equal(passes, 1);
    f.mic = "test";
    f.handoff = 1;
    a.update(f, 1, true);
    assert.ok(a.mic.position.x < 0);
    f.view = "reply";
    a.update(f, 2, true);
    assert.ok(a.mic.position.x > 0);
    assert.equal(a.guide.visible, false);
  } finally {
    a.dispose();
  }
});
