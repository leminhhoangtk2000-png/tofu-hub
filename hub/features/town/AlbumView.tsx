import { useFeed } from "./feed";
import type { Post } from "../gallery/shared";
export type SavedPrint = { key: string; id: string };
export default function AlbumView({
  items,
  entries,
  index,
  busy,
  open,
  turn,
  remove,
}: {
  items: SavedPrint[];
  entries: Post[];
  index: number;
  busy: boolean;
  open: (id: string) => void;
  turn: (i: number) => void;
  remove: (key: string) => void;
}) {
  const total = Math.max(1, Math.ceil(items.length / 2));
  const page = Math.max(0, Math.min(total - 1, Math.floor(index) || 0));
  const pair = items.slice(page * 2, page * 2 + 2);
  const prints = pair.map((x) =>
    entries.find(
      (e) => e.status === "published" && e.showGallery && e.id === x.id,
    ),
  );
  const images = prints.map((p) => p?.image || "");
  useFeed({
    kind: "album",
    index: page,
    images,
    key: JSON.stringify([pair, images]),
  });
  return (
    <div className="laurels home-mail print-book">
      <div className="hall-heading">
        <button
          data-page-prev
          aria-label="Previous spread"
          disabled={!page}
          onClick={() => turn(page - 1)}
        >
          ‹
        </button>
        <strong>
          My album · {page + 1} / {total}
        </strong>
        <button
          data-page-next
          aria-label="Next spread"
          disabled={page + 1 === total}
          onClick={() => turn(page + 1)}
        >
          ›
        </button>
      </div>
      <div className="hall-actions" aria-live="polite">
        {!pair.length && (
          <>
            <strong>Clip a picture in the Gallery to keep it here.</strong>
            <button onClick={() => open("")}>Visit Gallery</button>
          </>
        )}
        {pair.map((s, i) => (
          <div key={s.key} className="row">
            <button
              data-open-print={i}
              disabled={!prints[i]}
              onClick={() => open(s.id)}
            >
              {i ? "Right" : "Left"} ·{" "}
              {prints[i]?.title || "No longer available"}
            </button>
            <button
              disabled={busy}
              aria-label={"Unclip " + (prints[i]?.title || "unavailable print")}
              onClick={() => remove(s.key)}
            >
              Unclip
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
