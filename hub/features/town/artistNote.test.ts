import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { notePages } from "../gallery/notePages";
import { artistNote } from "./artistNote";
import { pictureLight } from "./pictureLight";
import { workshop } from "./workshop";
test("Gallery notes keep paragraphs and split long lines without dropping Unicode code points", () => {
  const measure = (text: string) => Array.from(text).length * 90;
  const pages = notePages("Góc bàn\n\n" + "🌿".repeat(98), measure);
  assert.deepEqual(pages[0].slice(0, 2), ["Góc bàn", ""]);
  assert.equal(pages.length, 2);
  assert.ok(pages.flat().every((line) => measure(line) <= 910));
  assert.equal(pages.flat().slice(2).join(""), "🌿".repeat(98));
  assert.deepEqual(
    notePages("", () => 1),
    [["No note from the artist yet."]],
  );
});
test("The artist label can reverse a flip and immediately release withdrawn artwork", () => {
  const k = workshop(),
    card = artistNote(k);
  const plane = new T.Mesh(
    new T.PlaneGeometry(2, 1.5),
    new T.MeshBasicMaterial(),
  );
  const camera = new T.OrthographicCamera(-2, 2, 1.5, -1.5, 24.4, 80);
  camera.position.z = 25;
  camera.updateMatrixWorld();
  k.finish();
  const data = {
    title: "Desk",
    author: "Mia",
    pages: [["caption"]],
    page: 0,
    sample: true,
  };
  const step = (open: boolean, t: number, still = false) =>
    card.update({ ...data, open }, plane, camera, 960, 720, t, still);
  try {
    step(false, 1);
    assert.ok(card.plate.visible && !card.paper.visible);
    step(true, 1.29);
    assert.ok(card.paper.visible && card.hinge.rotation.x < Math.PI);
    step(false, 1.4);
    assert.ok(card.plate.visible && card.hinge.rotation.x > 0);
    step(true, 1.4, true);
    assert.equal(card.hinge.rotation.x, Math.PI);
    card.update(undefined, undefined, camera, 960, 720, 2, false);
    assert.equal(card.holder.visible, false);
    step(false, 2.1);
    assert.equal(card.hinge.rotation.x, 0);
  } finally {
    plane.geometry.dispose();
    plane.material.dispose();
    card.dispose();
    k.dispose();
  }
});
test("Art lights sweep only along the brass moulding and settle immediately with reduced motion", () => {
  const k = workshop();
  const lamp = pictureLight(k, k.root, 2, 1.8, 1, 0);
  k.finish();
  try {
    lamp.update(true, 0, false);
    lamp.update(true, 0.2, false);
    assert.ok(lamp.gleam.visible && lamp.gleam.position.y > 1.9);
    const angle = lamp.pivot.rotation.x;
    lamp.update(true, 0.21, true);
    assert.ok(lamp.pivot.rotation.x > angle && !lamp.gleam.visible);
    lamp.update(false, 0.21, true);
    assert.ok(lamp.pivot.rotation.x < angle);
  } finally {
    k.dispose();
  }
});
