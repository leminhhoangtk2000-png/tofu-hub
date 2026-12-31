// Use replay data only. Never re-run the engine or generate a new quote.
export async function downloadCard(m: any, highlight: boolean) {
  const canvas = document.createElement("canvas");
  const height = highlight ? 1920 : 1080;
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const icon = new Image();
  icon.src = "/4.png";
  await icon.decode();
  const bg = ctx.createLinearGradient(0, 0, 1080, height);
  bg.addColorStop(0, "#fff3da");
  bg.addColorStop(1, "#ffa461");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, height);
  ctx.fillStyle = "#fffdf7";
  ctx.beginPath();
  ctx.roundRect(48, 48, 984, height - 96, 65);
  ctx.fill();
  ctx.textAlign = "center";
  function text(s: string, y: number, size: number, color = "#20352d") {
    ctx.fillStyle = color;
    ctx.font = "bold " + size + 'px "Bricolage Grotesque Variable",sans-serif';
    ctx.fillText(s, 540, y * height, 868);
  }
  text("TOFU HUB    /    ARENA", 0.132, 34, "#b84217");
  text(m.game, 0.245, 94);
  ctx.drawImage(icon, 335, height * 0.424 - 205, 410, 410);
  text(m.pair.map((p) => p.name).join("   vs   "), 0.623, 52);
  text(
    m.winner === -1 ? "Draw" : m.pair[m.winner].name + " wins!",
    0.72,
    68,
    "#d9490e",
  );
  const quote = m.frames.findLast((x) => x.line);
  if (highlight && quote) {
    const parts = quote.line.match(/.{1,31}(?:\s+|$)|.{1,31}/gu) || [];
    for (let i = 0; i < Math.min(4, parts.length); i++)
      text(parts[i], 0.765 + i * 0.03, 43);
    text("— " + m.pair[quote.actor].name, 0.9, 28);
  } else text(m.reason, 0.8, 39);
  text("Digital Tofu Web Preview", highlight ? 0.94 : 0.885, 24);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "Tofu-" + m.id + ".png";
  a.click();
}
