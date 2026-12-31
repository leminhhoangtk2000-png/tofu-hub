import { colors, type Score } from "./score";
export function draw(canvas: HTMLCanvasElement, s: Score, t = 0) {
  const c = canvas.getContext("2d")!,
    p = colors[s.palette],
    tau = Math.PI * 2;
  function dot(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  const g = c.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, p[0]);
  g.addColorStop(1, p[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, 960, 540);
  const wave = (t * tau) / 8;
  dot(695, 175, 109, p[5] + "42");
  dot(695, 175, 88, p[5]);
  for (let i = 0; i < 4; i++) {
    const x = 85 + i * 254 + 22 * Math.sin(wave + i),
      y = 140 + 67 * Math.cos(i * 5);
    box(x - 65, y, 160, 24, 13, "#ffffff68");
    box(x - 28, y - 23, 78, 30, 17, "#ffffff68");
  }
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(0, 540);
    for (let x = 0; x <= 960; x += 4)
      c.lineTo(
        x,
        340 +
          i * 76 +
          53 * Math.sin(x / 151 + 3 * i + wave * 0.18) +
          12 * Math.sin(x / 63 + i),
      );
    c.lineTo(960, 540);
    c.fillStyle = p[i + 2];
    c.fill();
  }
  function stamp(x: number, y: number, kind: number, k: number) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    if (kind === 0) {
      c.rotate(Math.sin(wave + x) * 0.23);
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 5 : 20;
        c.lineTo(Math.cos((i * tau) / 8) * r, Math.sin((i * tau) / 8) * r);
      }
      c.fillStyle = p[5];
      c.fill();
    }
    if (kind === 1) {
      for (let j = 0; j < 5; j++) {
        c.rotate(tau / 5);
        dot(0, 10, 8, "#ffabc5");
      }
      dot(0, 0, 6, "#ffeb81");
    }
    if (kind === 2) {
      c.rotate(-0.5);
      box(-15, -4, 30, 9, 5, "#89efc7");
      dot(6, -7, 5, "#fff9cf");
    }
    c.restore();
  }
  if (s.take) {
    for (let i = 0; i < 25; i++)
      stamp(
        (i * 113 + s.take * 111) % 960,
        50 + ((i * 91) % 420) + Math.sin(wave + i) * 16,
        s.take - 1,
        0.27 + 0.15 * Math.cos(i + wave),
      );
    s.marks.forEach(([x, y, k], i) =>
      stamp(
        960 - x,
        Math.max(18, y - 30 + 22 * Math.sin(i + wave)),
        (k + s.take) % 3,
        0.66,
      ),
    );
  }
  s.marks.forEach(([x, y, k], i) => stamp(x, y + Math.sin(i + wave) * 3, k, 1));
  if (s.kind !== "Painting") {
    const beat = Math.floor(t * 2) % 8;
    s.notes.forEach((n, i) => {
      const h = 10 + n * 10 + (beat === i ? 20 : 0);
      box(310 + i * 44, 503 - h, 27, h, 13, beat === i ? p[5] : "#fff9ea99");
    });
  }
  // The artist draws the flight path for the little desk pet.
  let x = 410,
    y = 310;
  if (s.kind === "Film" && s.marks.length) {
    const path = [[410, 310], ...s.marks, [410, 310]],
      f = (t / 8) * (path.length - 1),
      i = Math.floor(f),
      u = f - i;
    x = path[i][0] * (1 - u) + path[i + 1][0] * u;
    y = path[i][1] * (1 - u) + path[i + 1][1] * u;
  }
  c.save();
  c.translate(
    Math.min(880, Math.max(80, x)),
    Math.min(452, Math.max(92, y)) + 9 * Math.sin(2 * wave),
  );
  c.rotate(0.08 * Math.cos(wave * 2));
  dot(-38, 60, 18, "#ff8246");
  dot(38, 60, 18, "#ff8246");
  box(-73, -61, 146, 123, 51, "#ff9951");
  box(-68, -66, 136, 120, 46, "#fff9e1");
  box(-54, -38, 108, 68, 31, "#34213e");
  const blink = t > 3 && t < 3.16;
  for (const side of [-1, 1]) {
    box(21 * side - 6, blink ? -4 : -17, 12, blink ? 4 : 25, 6, "#ffec9e");
    dot(35 * side, 10, 5, "#f48d95");
  }
  dot(0, -68, 12, "#ff8045");
  stamp(6, -77, 2, 0.85);
  c.restore();
}
