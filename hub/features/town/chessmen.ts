import * as T from "three";
import { workshop, gold } from "./workshop";
export function chessmen(k: ReturnType<typeof workshop>, chess: T.Group) {
  const { group, cylinder, part, ball, box } = k;
  const tokens = new Map<string, T.Group[]>();
  for (const symbol of "prnbqkPRNBQK") {
    const type = symbol.toLowerCase(),
      black = type === symbol;
    const c = black ? "#362952" : "#fff5dc",
      trim = black ? "#db92fe" : "#f49a32";
    const copies = type === "p" ? 8 : type === "k" ? 1 : type === "q" ? 1 : 2;
    const list: T.Group[] = [];
    for (let i = 0; i < copies; i++) {
      const g = group(chess);
      g.userData.piece = symbol;
      list.push(g);
      cylinder(g, c, 0, 0.033, 0, 0.132, 0.063);
      cylinder(g, trim, 0, 0.072, 0, 0.112, 0.023);
      const height =
        type === "p"
          ? 0.075
          : type === "k"
            ? 0.23
            : type === "q"
              ? 0.19
              : 0.146;
      part(g, k.cone, c, 0, 0.075 + height / 2, 0, 0.109, height, 0.109);
      cylinder(g, c, 0, 0.076 + height, 0, 0.092, 0.039);
      const y = height + 0.11;
      if (type === "r") {
        cylinder(g, c, 0, y + 0.014, 0, 0.117, 0.066);
        for (let j = 0; j < 4; j++)
          box(
            g,
            c,
            0.083 * Math.sin((j * Math.PI) / 2),
            y + 0.07,
            0.083 * Math.cos((j * Math.PI) / 2),
            0.064,
            0.063,
            0.064,
          );
      } else if (type === "n") {
        const d = black ? 1 : -1;
        box(g, c, 0, y + 0.018, 0, 0.127, 0.176, 0.13, d * 0.32);
        box(g, c, 0, y + 0.083, d * 0.063, 0.139, 0.104, 0.228, d * 0.27);
        for (const s of [-1, 1]) {
          ball(g, trim, s * 0.066, y + 0.1, d * 0.035, 0.021);
          part(g, k.cone, c, s * 0.038, y + 0.16, 0, 0.029, 0.074, 0.029);
        }
      } else if (type === "k") {
        ball(g, c, 0, y, 0, 0.096, 0.069, 0.096);
        box(g, trim, 0, y + 0.119, 0, 0.048, 0.169, 0.046);
        box(g, trim, 0, y + 0.13, 0, 0.139, 0.045, 0.047);
      } else if (type === "q") {
        part(g, k.cone, c, 0, y + 0.014, 0, 0.119, 0.115, 0.119, Math.PI);
        for (let j = 0; j < 6; j++)
          ball(
            g,
            trim,
            Math.cos(j * 1.047) * 0.091,
            y + 0.085,
            Math.sin(j * 1.047) * 0.091,
            0.027,
          );
        ball(g, gold, 0, y + 0.103, 0, 0.047);
      } else {
        ball(g, c, 0, y, 0, 0.092, type === "p" ? 0.092 : 0.126, 0.092);
        if (type === "b") ball(g, trim, 0, y + 0.13, 0, 0.04);
      }
    }
    tokens.set(symbol, list);
  }
  return tokens;
}
