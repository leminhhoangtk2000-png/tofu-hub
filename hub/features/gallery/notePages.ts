export type ArtistNote = {
  title: string;
  author: string;
  pages: string[][];
  page: number;
  open: boolean;
  sample: boolean;
};
export function notePages(text: string, measure: (text: string) => number) {
  const lines: string[] = [];
  for (const paragraph of (text.trim() || "No note from the artist yet.").split(
    /\r?\n/,
  )) {
    let line = "";
    for (const word of paragraph.split(/(\s+)/u)) {
      if (measure(line + word) > 910 && line) {
        lines.push(line.trimEnd());
        line = "";
      }
      if (!line && !word.trim()) continue;
      for (const ch of word) {
        if (line && measure(line + ch) > 910) {
          lines.push(line);
          line = "";
        }
        line += ch;
      }
    }
    lines.push(line.trimEnd());
  }
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += 6) pages.push(lines.slice(i, i + 6));
  return pages;
}
export const noteFont = "500 47px system-ui, sans-serif";
export function paginate(text: string) {
  const ctx =
    typeof document !== "undefined" &&
    document.createElement("canvas").getContext("2d");
  if (ctx) ctx.font = noteFont;
  return notePages(text, (s) =>
    ctx ? ctx.measureText(s).width : Array.from(s).length * 27,
  );
}
