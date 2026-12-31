export const inks = ["#462d48", "#ef5e40", "#efa318", "#159486", "#725bc7"];
export const pigments = ["Plum", "Coral", "Honey", "Mint", "Iris"];
export type Point = { x: number; y: number };
export type Stroke = { ink: number; points: Point[] };
export type SketchCache = Map<string, Stroke[]>;
export function resumeSketch(cache: SketchCache, key: string) {
  const lines = cache.get(key) ?? [];
  cache.set(key, lines);
  return lines;
}
export const jamModels = ["Sprout", "Bubble", "Lunar"] as const;
export type JamFeed = {
  kind: "jam";
  open: boolean;
  ink: number;
  pad: ReturnType<typeof sketch>;
  pick: (i: number) => void;
  fitting?: { model: number; turns: number };
  tryOn?: () => void;
  unlock: () => void;
};
export function sketch(
  canvas: HTMLCanvasElement,
  changed: (count: number) => void,
  strokes: Stroke[] = [],
) {
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d");
  let version = 0,
    pen = false;
  let action = 0,
    tool = "";
  function segment(ink: number, a: Point, b: Point) {
    if (!c) return;
    c.lineWidth = 14;
    c.lineCap = "round";
    c.strokeStyle = inks[ink];
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x + 0.01, b.y);
    c.stroke();
    version++;
  }
  function redraw() {
    if (!c) return;
    c.fillStyle = "#fffae6";
    c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#ccbda4";
    for (let x = 32; x < 1024; x += 48)
      for (let y = 32; y < 1024; y += 48) c.fillRect(x, y, 3, 3);
    for (const { points, ink } of strokes) {
      if (!points.length) {
        c.strokeStyle = inks[ink];
        c.lineWidth = 12;
        c.fillStyle = inks[ink];
        c.beginPath();
        c.roundRect(228, 395, 568, 398, 166);
        c.stroke();
        c.beginPath();
        c.roundRect(290, 480, 444, 237, 114);
        c.fill();
        c.fillStyle = "#fff7d5";
        for (const x of [426, 598]) {
          c.beginPath();
          c.ellipse(x, 590, 26, 58, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
      points.forEach((b, i) => segment(ink, points[i - 1] || b, b));
    }
    version++;
    changed(strokes.length);
  }
  redraw();
  return {
    canvas,
    get tip() {
      return pen ? strokes.at(-1)?.points.at(-1) : undefined;
    },
    get action() {
      return action;
    },
    get tool() {
      return tool;
    },
    get version() {
      return version;
    },
    begin(ink: number, p: Point) {
      strokes.push({ ink, points: [p] });
      pen = true;
      segment(ink, p, p);
      changed(strokes.length);
    },
    move(p: Point) {
      if (!pen) return;
      const s = strokes.at(-1),
        a = s.points.at(-1);
      if (Math.hypot(a.x - p.x, a.y - p.y) < 2) return;
      s.points.push(p);
      segment(s.ink, a, p);
    },
    end() {
      pen = false;
    },
    stencil(ink: number) {
      pen = false;
      tool = "stamp";
      action++;
      strokes.push({ ink, points: [] });
      redraw();
    },
    undo() {
      pen = false;
      if (!strokes.length) return;
      tool = "undo";
      action++;
      strokes.pop();
      redraw();
    },
  };
}
