import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { village } from "./model";
test("Stamp the physical ticket, cue a solo then watch the chosen duet across a rotation and encore", () => {
  const town = village(false, "Original"),
    phone = village(true, "Original");
  const tick = (t: number, v = town) => v.moves.forEach((fn) => fn(t));
  const stage = town.outing.play.stage;
  function tap(g: T.Group, t: number) {
    stage.root.updateMatrixWorld(true);
    const origin = g.getWorldPosition(new T.Vector3());
    origin.y += 4;
    const index = stage.hit(new T.Raycaster(origin, new T.Vector3(0, -1, 0)));
    assert.ok(stage.pick(index, t));
    assert.ok(!stage.pick(index, t));
  }
  try {
    tick(1);
    assert.ok(!town.outing.begin("rehearse", "Frost", 1, false));
    assert.ok(town.outing.begin("rehearse", "Bubble", 1, false));
    tick(2);
    assert.ok(!stage.pick(0, 2));
    tap(stage.ticket, 2);
    tick(3.5);
    assert.ok(!stage.ticket.visible);
    tap(stage.pads[1], 3.5);
    tick(4);
    assert.equal(town.residents[3].userData.action, "Spin");
    assert.equal(town.residents[2].userData.action, "cue");
    tick(5);
    tap(stage.pads[0], 5);
    tick(6.5);
    tap(stage.pads[2], 6.5);
    tick(7);
    assert.equal(stage.path, "*102");
    const saved = town.outing.saveShow()!;
    phone.outing.resumeShow(saved, 7, false);
    const resumed = phone.outing.play.stage;
    for (const [t, move] of [
      [7, "Spin"],
      [8, "Hop"],
      [9.24, "Wave"],
      [10.5, "curtain call"],
    ] as const) {
      tick(t, phone);
      assert.deepEqual(
        phone.residents.slice(2, 4).map((x) => x.userData.action),
        [move, move],
      );
      assert.ok(!resumed.pick(4, t));
    }
    tick(11.4, phone);
    assert.ok(resumed.pick(4, 11.4));
    tick(11.9, phone);
    assert.equal(phone.residents[2].userData.action, "Spin");
    phone.outing.reset();
    tick(12, phone);
    assert.equal(phone.residents[2].rotation.z, 0);
    assert.ok(!resumed.root.visible);
    assert.equal(phone.outing.saveShow(), null);
  } finally {
    town.dispose();
    phone.dispose();
  }
});
test("Lumi can lead all 27 routines in reduced motion without waiting", () => {
  const town = village(true, "Original"),
    stage = town.outing.play.stage;
  try {
    for (let i = 0; i < 27; i++) {
      assert.ok(town.outing.begin("rehearse", "Lunar", 1, true));
      assert.ok(stage.pick(3, 1));
      assert.ok(!stage.pick(4, 1));
      const code = i.toString(3).padStart(3, "0");
      for (const n of code) assert.ok(stage.pick(+n, 1));
      town.moves.forEach((fn) => fn(1));
      assert.equal(stage.path, "*" + code);
      assert.ok(!stage.busy);
      assert.ok(!stage.pick(2, 1));
      assert.equal(town.residents[3].userData.action, "curtain call");
    }
  } finally {
    town.dispose();
  }
});
test("Rehearsal in the garden pauses offscreen and yields to a greeting", () => {
  const town = village(false, "Original"),
    play = town.outing.play;
  const at = (t: number) => town.moves.forEach((fn) => fn(t));
  try {
    at(64.6);
    assert.ok(play.stage.root.visible);
    assert.ok(!play.stage.active);
    assert.ok(!play.stage.pick(3, 64.6));
    const cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 90);
    cam.position.set(-30, 1, 6);
    cam.updateMatrixWorld();
    play.frame(cam);
    at(65);
    assert.ok(!play.stage.root.visible);
    cam.position.set(3, 1, 6);
    cam.updateMatrixWorld();
    play.frame(cam);
    at(65.5);
    assert.ok(play.stage.root.visible);
    town.greet(2, 65.6);
    at(65.7);
    assert.ok(!play.stage.root.visible);
    at(72);
    assert.ok(!play.stage.root.visible);
  } finally {
    town.dispose();
  }
});

test("Each physical star edits only its own beat and the puppets follow the revised score", () => {
  const town = village(false, "Original");
  const stage = town.outing.play.stage;
  const tick = (t:number) => town.moves.forEach(fn => fn(t));
  const { theatre } = stage;
  try {
    tick(1);
    town.outing.begin("rehearse","Bubble",1,true);
    tick(1);
    assert.ok(!theatre.root.visible);
    assert.ok(!stage.pick(5,1));
    for (const cue of [3,2,0,1]) assert.ok(stage.pick(cue,1));
    tick(1);
    assert.ok(theatre.root.visible);
    for(const slot of [0,1,2]){
      const row = stage.marks[slot];
      const star = row.find(m=>m.visible)!;
      stage.root.updateMatrixWorld(true);
      const normal = new T.Vector3(0,0,1).transformDirection(star.matrixWorld);
      const from = star.getWorldPosition(new T.Vector3()).addScaledVector(normal,3);
      const choice = stage.hit(new T.Raycaster(from,normal.negate()));
      assert.equal(choice,slot+5);
      assert.ok(stage.pick(choice,1));
      tick(1);
      assert.equal(stage.path,["*001","*011","*012"][slot]);
    }
    const angle = theatre.moon.rotation.z;
    tick(10);
    assert.equal(theatre.moon.rotation.z,angle);
    const saved = stage.snapshot();
    stage.restore(saved,10,false);
    assert.ok(stage.pick(4,10));
    tick(10.58);
    assert.ok(theatre.puppet.position.y > .56);
    assert.ok(!stage.pick(6,10.58));
    tick(11.74);
    assert.ok(Math.abs(theatre.moon.rotation.z-Math.PI)<.12);
    tick(12.9);
    assert.ok(Math.abs(theatre.sea[0].position.x)>.05 || Math.abs(theatre.sea[0].rotation.z)>.05);
    tick(15);
    assert.ok(stage.pick(7,15));
    assert.equal(stage.path,"*010");
    tick(15.1);
    assert.ok(stage.busy);
    town.outing.reset();
    assert.ok(!stage.root.visible);
  } finally {
    town.dispose();
  }
});
