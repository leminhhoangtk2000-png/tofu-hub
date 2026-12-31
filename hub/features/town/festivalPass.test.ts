import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";
import { ticketLayout } from "./festivalPass";
import { ticketInfo, ticketPages } from "../events/ticket";
const event = {
  title: "Sketch",
  start: 10,
  end: 20,
  place: "Studio",
  going: 3,
  capacity: 4,
  discord: true,
  description: "Tofu ".repeat(60),
  sample: true,
};
const info = ticketInfo(event, "Upcoming", String, 0, 3);
test("admission distinguishes remaining seats, open seating, full and cancelled", () => {
  assert.equal(info.attendance, "3 going · 1 left");
  for (const [capacity, status, label] of [
    [0, "Live", "Open seating"],
    [2, "Upcoming", "Full"],
    [4, "Cancelled", "Cancelled"],
    [4, "Past", "Past"],
  ] as const) {
    assert.equal(
      ticketInfo({ ...event, capacity }, status, String, 0, 3).attendance,
      "3 going · " + label,
    );
  }
});
test("ticket pages retain all text and Discord requirement", () => {
  const pages = ticketPages(info, (s) => s.length * 42);
  assert.ok(pages.length > 1 && pages.every((p) => p.length <= 4));
  assert.equal(
    pages.flat().join(" ").replace(/\s+/g, " "),
    event.description + info.admission,
  );
});
test("ticket fits portrait and landscape cameras, returns from a drag and flips in reduced motion", () => {
  const room = interior(3, true, "Original");
  try {
    const b = room.counter,
      print = { ...info, lines: ["Sketch"], pages: 1 };
    const camera = new T.OrthographicCamera(-2, 2, 4, -4, 0.1, 100);
    camera.position.z = 25;
    camera.updateMatrixWorld();
    for (const [w, h] of [
      [390, 844],
      [740, 360],
      [320, 568],
      [960, 660],
    ]) {
      camera.top = (2 * h) / w;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      const { width, x, y } = ticketLayout(w, h);
      assert.ok(
        Math.abs(x) + width / 2 < w / 2 &&
          h / 2 + y - (width * 7) / 24 > 60 &&
          h / 2 - y - (width * 7) / 24 > 94,
      );
      const data = { kind: "ticket" as const, id: "a", print };
      b.update(data, 1, true);
      b.drag(1);
      b.present(camera, w, h, 1, false);
      b.drag(0);
      b.update({ ...data, back: true }, 2, true);
      b.present(camera, w, h, 2, true);
      const pos = b.ticket.getWorldPosition(new T.Vector3()).project(camera);
      assert.ok(
        Math.abs((pos.x * w) / 2 - x) < 0.001 &&
          Math.abs((pos.y * h) / 2 - y) < 0.001,
      );
      assert.ok(b.ticket.getWorldDirection(new T.Vector3()).z < -0.99);
    }
  } finally {
    room.dispose();
  }
});
