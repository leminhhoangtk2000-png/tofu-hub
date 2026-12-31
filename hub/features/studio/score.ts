export const kinds = ["Painting", "Music", "Film"] as const;
export const palettes = ["Peach", "Lagoon", "Twilight"];
export const colors = [
  ["#fc9279", "#ffde9d", "#d36764", "#814661", "#512e51", "#fff8c5"],
  ["#4ca5b8", "#fff5be", "#40a698", "#246677", "#203953", "#fffbc6"],
  ["#241d54", "#c478ab", "#6f4c9e", "#493878", "#2a224b", "#ffdc97"],
];
export const pitches = ["–", "C", "D", "E", "G", "A", "C↑"];
export type Score = {
  v: 1;
  kind: (typeof kinds)[number];
  palette: number;
  marks: number[][];
  notes: number[];
  take: number;
};
export function initial(): Score {
  return {
    v: 1,
    kind: "Painting",
    palette: 0,
    marks: [],
    notes: [0, 0, 0, 0, 0, 0, 0, 0],
    take: 0,
  };
}
const between = (n: any, max: number) =>
  Number.isInteger(n) && n >= 0 && n <= max;
export function parseScore(x: any): Score {
  if (
    !x ||
    x.v !== 1 ||
    !kinds.includes(x.kind) ||
    !between(x.palette, 2) ||
    !between(x.take, 3) ||
    !Array.isArray(x.notes) ||
    x.notes.length !== 8 ||
    !x.notes.every((n) => between(n, 6)) ||
    !Array.isArray(x.marks) ||
    x.marks.length > 96 ||
    !x.marks.every(
      (p) =>
        Array.isArray(p) &&
        p.length === 3 &&
        between(p[0], 960) &&
        between(p[1], 540) &&
        between(p[2], 2),
    )
  )
    throw Error("Invalid studio piece.");
  return {
    v: 1,
    kind: x.kind,
    palette: x.palette,
    notes: x.notes,
    marks: x.marks,
    take: x.take,
  };
}
export function ready(s: Score) {
  return s.kind === "Painting"
    ? s.marks.length > 0
    : s.kind === "Music"
      ? s.notes.some(Boolean)
      : s.marks.length > 0 && s.notes.some(Boolean);
}
export function reply(s: Score) {
  const root = s.notes.find(Boolean) || 1;
  return s.notes.map((_, i) => {
    if (!s.take) return 0;
    const note = s.notes[(i + 8 - s.take) % 8];
    return note ? 1 + ((note + s.take) % 6) : i % 4 === 0 ? root : 0;
  });
}
// Render the same 8 seconds for preview, WAV and film capture.
export const rate = 24000;
export function compose(s: Score) {
  const a = new Float32Array(8 * rate);
  function voice(start: number, p: number, g: number, oct: number) {
    if (!p) return;
    const freq = 261.63 * 2 ** ([0, 0, 2, 4, 7, 9, 12][p] / 12) * oct;
    const at = Math.round(start * rate);
    for (let i = 0; i < rate && at + i < a.length; i++) {
      const t = i / rate,
        w = 2 * Math.PI * freq * t;
      a[at + i] +=
        g *
        (Math.sin(w) + 0.22 * Math.sin(2 * w) * Math.exp(-6 * t)) *
        Math.exp(-5 * t) *
        (1 - Math.exp(-90 * t)) *
        Math.min(1, (a.length - at - i) / 500);
    }
  }
  const answer = reply(s);
  for (let i = 0; i < 16; i++) {
    const j = i % 8;
    voice(i / 2, s.notes[j], 0.24, 1);
    voice(i / 2 + 0.25, answer[j], 0.13, i < 8 ? 0.5 : 1);
    if (s.take && i % 2 === 0)
      voice(i / 2, s.notes[j] || answer[j], 0.14, 0.25);
  }
  return a;
}
export function wav(a: Float32Array) {
  const b = new ArrayBuffer(44 + a.length * 2),
    v = new DataView(b);
  for (const [i, str] of [
    [0, "RIFF"],
    [8, "WAVEfmt "],
    [36, "data"],
  ] as const)
    for (let j = 0; j < str.length; j++) v.setUint8(i + j, str.charCodeAt(j));
  for (const [i, n] of [
    [4, b.byteLength - 8],
    [16, 16],
    [24, rate],
    [28, rate * 2],
    [40, a.length * 2],
  ])
    v.setUint32(i, n, true);
  for (const [i, n] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    v.setUint16(i, n, true);
  a.forEach((n, i) => v.setInt16(44 + 2 * i, Math.round(n * 32767), true));
  return new Blob([b], { type: "audio/wav" });
}
