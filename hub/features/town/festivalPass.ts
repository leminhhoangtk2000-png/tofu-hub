import * as T from "three";
import { ticketFont, type TicketInfo } from "../events/ticket";
export type Imprint = TicketInfo & { lines: string[]; pages: number };
export function ticketLayout(w: number, h: number) {
  const wide = w / h >= 1.12;
  const width = wide
    ? Math.min(0.53 * w, 0.91 * h, 670)
    : Math.min(w * 0.91, h * 0.6, 530);
  return {
    width,
    x: wide ? w * 0.192 : 0,
    y: wide
      ? Math.min(h * 0.012, h * 0.5 - (width * 7) / 24 - (h <= 540 ? 98 : 115))
      : -h * 0.064,
  };
}
function paint(
  c: CanvasRenderingContext2D,
  d: Imprint,
  back: boolean,
  reserved: boolean,
) {
  const [accent, dark] = [
    ["#f77442", "#932f1b"],
    ["#47bda4", "#13594c"],
    ["#ad88d6", "#533566"],
  ][(d.number - 1) % 3];
  c.clearRect(0, 0, 1200, 700);
  c.save();
  c.beginPath();
  c.roundRect(4, 4, 1192, 692, 56);
  c.clip();
  const wash = c.createLinearGradient(0, 0, 1100, 740);
  wash.addColorStop(0, "#fff8d8");
  wash.addColorStop(0.5, "#ffefca");
  wash.addColorStop(1, "#ffdda7");
  c.fillStyle = wash;
  c.fillRect(0, 0, 1200, 700);
  c.fillStyle = accent;
  c.fillRect(0, 0, 1200, 121);
  c.fillStyle = dark;
  c.fillRect(0, 117, 1200, 7);
  c.strokeStyle = dark;
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(24, 24, 1152, 652, 38);
  c.stroke();
  c.fillStyle = "#663b1b14";
  for (let i = 0; i < 5100; i++)
    c.fillRect((i * 179) % 1199, (i * i * 13) % 697, 2 + (i % 5), 2);
  function text(
    str: string,
    x: number,
    y: number,
    max: number,
    font: string,
    ink = "#352227",
  ) {
    c.fillStyle = ink;
    c.font = font;
    c.fillText(str, x, y, max);
  }
  text(
    (d.sample ? "Sample · " : "") + d.status + "  /  " + d.type,
    58,
    87,
    894,
    "800 50px system-ui",
  );
  text(
    back ? d.page + 1 + " / " + d.pages : d.number + " / " + d.total,
    980,
    87,
    160,
    "800 46px system-ui",
  );
  if (!back) {
    c.fillStyle = accent + "44";
    c.fillRect(931, 124, 270, 550);
    c.strokeStyle = dark;
    c.setLineDash([13, 13]);
    c.beginPath();
    c.moveTo(930, 125);
    c.lineTo(930, 680);
    c.stroke();
    c.setLineDash([]);
    text(d.title, 60, 260, 816, "900 86px system-ui", dark);
    text(d.start, 60, 365, 827, "700 52px system-ui");
    text(d.place, 60, 463, 819, "700 55px system-ui");
    text(d.attendance, 60, 604, 820, "bold 49px system-ui", dark);
    for (let i = 0; i < 20; i++) {
      c.fillStyle = dark;
      c.fillRect(970 + 9 * i, 470, i % 3 ? 3 : 7, 133 - (i % 2) * 16);
    }
    c.save();
    c.translate(1058, 301);
    c.rotate(-0.1);
    c.strokeStyle = dark;
    c.lineWidth = 9;
    c.beginPath();
    c.arc(0, 0, 94, 0, Math.PI * 2);
    c.stroke();
    if (!reserved) {
      c.fillStyle = dark;
      c.beginPath();
      c.roundRect(-70, -50, 140, 100, 42);
      c.fill();
      c.fillStyle = "#fff4ca";
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(27 * s, 0, 14, 27, 0, 0, 7);
        c.fill();
      }
    }
    c.restore();
  } else {
    text(d.title, 55, 211, 1088, "900 66px system-ui", dark);
    d.lines.forEach((line, i) =>
      text(
        line,
        reserved ? 232 : 58,
        283 + i * 58,
        reserved ? 900 : 1062,
        ticketFont,
      ),
    );
    text(
      d.place + " · " + d.attendance,
      55,
      504,
      1070,
      "bold 41px system-ui",
      dark,
    );
    text("Starts  " + d.start, 55, 560, 1070, "bold 43px system-ui", dark);
    text("Ends    " + d.end, 55, 626, 1070, "bold 43px system-ui", dark);
  }
  c.globalCompositeOperation = "destination-out";
  for (const x of [0, 1200]) {
    c.beginPath();
    c.arc(x, 350, 37, 0, Math.PI * 2);
    c.fill();
  }
  for (const y of [0, 700]) {
    c.beginPath();
    c.arc(back ? 270 : 930, y, 26, 0, Math.PI * 2);
    c.fill();
  }
  if (reserved) {
    c.globalCompositeOperation = "source-over";
    if (back) {
      c.fillStyle = "#efac35";
      c.beginPath();
      c.arc(142, 301, 80, 0, Math.PI * 2);
      c.fill();
    }
    text("RSVP", back ? 68 : 985, 440, 150, "900 46px system-ui", dark);
    c.globalCompositeOperation = "destination-out";
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 32 : 72;
      c.lineTo((back ? 142 : 1058) + r * Math.sin(a), 301 - r * Math.cos(a));
    }
    c.closePath();
    c.fill();
  }
  c.restore();
}
export function festivalPass(parent: T.Group) {
  function surface(side: number) {
    const canvas =
      typeof document !== "undefined" ? document.createElement("canvas") : null;
    if (canvas) {
      canvas.width = 1200;
      canvas.height = 700;
    }
    const map = canvas ? new T.CanvasTexture(canvas) : null;
    if (map) {
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
    }
    const geo = new T.PlaneGeometry(1.56, 0.91, 28, 1);
    const mat = new T.MeshBasicMaterial({
      map,
      alphaTest: 0.5,
      toneMapped: false,
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.position.z = side * 0.006;
    if (side < 0) mesh.rotation.y = Math.PI;
    parent.add(mesh);
    const ctx = canvas?.getContext("2d");
    return {
      mesh,
      update(d: Imprint, reserved: boolean) {
        if (!ctx) return;
        paint(ctx, d, side < 0, reserved);
        map.needsUpdate = true;
      },
      bend(b: number) {
        const p = geo.getAttribute("position");
        for (let i = 0; i < p.count; i++) p.setZ(i, side * b * p.getX(i) ** 2);
        p.needsUpdate = true;
      },
      dispose() {
        map?.dispose();
        geo.dispose();
        mat.dispose();
      },
    };
  }
  const front = surface(1),
    back = surface(-1);
  let last = "",
    bend = 0;
  return {
    update(d: Imprint | undefined, reserved: boolean, flex: number) {
      const key = d ? JSON.stringify([d, reserved]) : "";
      if (key !== last && d) {
        front.update(d, reserved);
        back.update(d, reserved);
      }
      last = key;
      if (bend !== flex) {
        front.bend(flex);
        back.bend(flex);
        bend = flex;
      }
    },
    dispose() {
      front.dispose();
      back.dispose();
    },
  };
}
