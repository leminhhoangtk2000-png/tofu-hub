export const palettes = [
  [
    ["Daybreak", "#ff9a51"],
    ["Blue sky", "#52bbd9"],
    ["Moonrise", "#8164bf"],
  ],
  [
    ["Peaks", "#6376ad"],
    ["Forest", "#25926e"],
    ["Sea", "#299fc0"],
  ],
  [
    ["Poppies", "#f35948"],
    ["Daisies", "#ffc63e"],
    ["Fireflies", "#bada58"],
  ],
] as const;
export const captions = [
  "Pick the sky",
  "Choose a landscape",
  "Add a little detail",
  "A postcard from Town",
];
// All drawing and brush coordinates use the same 720 × 480 sheet.
export function stroke(layer: number, progress: number) {
  const from = [0, 168, 295][layer],
    span = [480, 312, 185][layer];
  const v = progress * 3,
    row = Math.min(2, Math.floor(v));
  return {
    x: 360 - 360 * Math.cos(v * Math.PI),
    y: from + ((row + 0.5) * span) / 3,
    row,
    from,
    span,
  };
}
export function cardPaper(scale = 1) {
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  if (canvas) {
    canvas.width = 720 * scale;
    canvas.height = 480 * scale;
  }
  const c = canvas?.getContext("2d");
  c?.scale(scale, scale);
  function dot(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    angle = 0,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fill();
  }
  function polygon(corners: number[][], fill: string) {
    c.fillStyle = fill;
    c.beginPath();
    for (const [x, y] of corners) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  function sky(i: number) {
    const wash = c.createLinearGradient(0, 0, 0, 412);
    wash.addColorStop(0, ["#ec7861", "#3bafd1", "#322a62"][i]);
    wash.addColorStop(1, ["#fff4b8", "#fff9c8", "#eb9aac"][i]);
    c.fillStyle = wash;
    c.fillRect(0, 0, 720, 480);
    for (let j = 0; j < 5; j++)
      dot(514, 122, 70 + j * 14, 70 + j * 14, "#fff4bf15");
    dot(514, 122, 67, 67, "#fff4bd");
    if (i === 2) {
      dot(491, 102, 58, 57, "#685184");
      for (let j = 0; j < 35; j++) {
        const x = ((j * 117) % 705) + 9,
          y = ((j * j * 17) % 196) + 13;
        if (Math.hypot(x - 514, y - 122) < 74) continue;
        dot(x, y, 2, 5, "#fff9d6");
        dot(x, y, 5, 2, "#fff9d6");
      }
    }
    for (const [x, y, s] of [
      [144, 128, 1],
      [645, 175, 0.76],
      [318, 77, 0.51],
    ]) {
      for (let j = 0; j < 5; j++)
        dot(
          x + (j - 2) * 38 * s,
          y + Math.abs(j - 2) * 7,
          46 * s,
          (44 - 15 * Math.abs(j - 2)) * s,
          i === 2 ? "#dfbddc" : "#fff6e1",
        );
    }
  }
  function land(i: number) {
    if (i === 0) {
      for (const [x, h, w, fill] of [
        [560, 206, 250, "#a598bc"],
        [310, 172, 235, "#797da2"],
        [64, 221, 261, "#5d6f97"],
      ] as const) {
        polygon(
          [
            [x - w, 447],
            [x, h],
            [x + w, 447],
          ],
          fill,
        );
        const a = (w * 70) / (447 - h);
        polygon(
          [
            [x - a, h + 70],
            [x, h],
            [x + a, h + 70],
            [x + 12, h + 51],
            [x, h + 78],
            [x - 27, h + 52],
          ],
          "#fff2dd",
        );
      }
    } else if (i === 1) {
      for (let j = 0; j < 25; j++) {
        const x = j * 31,
          top = 185 + ((j * 37) % 93);
        for (let n = 0; n < 3; n++)
          polygon(
            [
              [x - 36 - 8 * n, top + 84 + n * 54],
              [x, top + n * 47],
              [x + 36 + 8 * n, top + 84 + n * 54],
            ],
            ["#44857d", "#32675a", "#24554d"][n],
          );
      }
    } else {
      c.fillStyle = "#54b9ce";
      c.fillRect(0, 220, 720, 260);
      for (let j = 0; j < 47; j++)
        dot(
          (j * 117) % 720,
          225 + ((j * 19) % 111),
          13 + (j % 23),
          3,
          j % 3 ? "#b9efe2" : "#2985ac",
        );
      polygon(
        [
          [180, 282],
          [286, 282],
          [258, 305],
          [202, 305],
        ],
        "#cf4d33",
      );
      polygon(
        [
          [237, 190],
          [237, 274],
          [181, 274],
        ],
        "#fff8d8",
      );
      polygon(
        [
          [245, 214],
          [245, 274],
          [284, 274],
        ],
        "#ffd375",
      );
    }
    dot(184, 470, 555, 133, "#568f72", 0.12);
    dot(553, 471, 468, 128, "#86b755", -0.105);
    // Two tiny companions on the hill.
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(366 + sign * 55, 354);
      c.rotate(sign * 0.13);
      const fur = sign === 1 ? "#fff4dd" : "#aade75";
      for (const side of [-1, 1]) {
        dot(24 * side, -38, 12, sign === 1 ? 29 : 12, fur, side * 0.2);
        dot(side * 24, 39, 13, 8, fur);
      }
      c.fillStyle = fur;
      c.beginPath();
      c.roundRect(-51, -39, 102, 81, 34);
      c.fill();
      dot(0, 2, 42, 29, "#35273d");
      for (const side of [-1, 1]) dot(side * 17, 0, 6, 12, "#fff9e8");
      c.restore();
    }
  }
  function garden(i: number) {
    for (let j = 0; j < 36; j++) {
      const x = (j * 131) % 728,
        y = 328 + ((j * 73) % 148);
      if (x > 220 && x < 506 && y < 425) continue;
      if (i === 2) {
        dot(x, y, 20, 20, "#fff4773b");
        dot(x, y, 11, 11, "#fff78760");
        dot(x, y, 5, 5, "#ffffb8");
        continue;
      }
      dot(x, y + 35, 4, 35, "#2e6d52");
      dot(x + 9, y + 26, 6, 15, "#397953", 0.84);
      for (let a = 0; a < 6; a++) {
        const angle = (a * Math.PI) / 3;
        dot(
          x + Math.sin(angle) * 11,
          y + Math.cos(angle) * 11,
          8,
          12,
          i ? "#fff7e5" : j % 2 ? "#ed4b44" : "#ff8356",
          -angle,
        );
      }
      dot(x, y, 7, 7, i ? "#ffad27" : "#723c42");
    }
  }
  let previous = "";
  function update(path: string, u: number) {
    const frame = Math.round(u * 36),
      key = path + "/" + frame;
    if (!c || key === previous) return false;
    previous = key;
    c.fillStyle = "#fff5d5";
    c.fillRect(0, 0, 720, 480);
    for (let j = 0; j < path.length; j++) {
      c.save();
      if (j === path.length - 1 && frame < 36) {
        const { row, from, x, span } = stroke(j, frame / 36),
          h = span / 3;
        c.beginPath();
        c.rect(0, 0, 720, from + row * h);
        c.rect(
          row % 2 ? x : 0,
          from + row * h - 1,
          row % 2 ? 720 - x : x,
          h + 3,
        );
        c.clip();
      }
      [sky, land, garden][j](+path[j]);
      c.restore();
    }
    c.fillStyle = "#6032270c";
    for (let j = 0; j < 3400; j++)
      c.fillRect((j * 257) % 720, (j * j * 11) % 479, 3, 2);
    return true;
  }
  return { canvas, update };
}
