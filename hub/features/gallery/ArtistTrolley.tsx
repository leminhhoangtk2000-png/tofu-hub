import { useFeed } from "../town/feed";
import type { CartFrame } from "./artistCart";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ArtistTrolley({
  works,
  index,
  select,
  open,
  back,
  sample,
}: {
  works: CartFrame[];
  index: number;
  select: (i: number) => void;
  open: () => void;
  back: () => void;
  sample: boolean;
}) {
  const print = works[index];
  useFeed({
    kind: "artistCart",
    works: works.map(({ id, title, name, image }) => ({
      id,
      title,
      name,
      image,
    })),
    index,
    select,
    open,
    back,
  });
  return (
    <section className="laurels print-cart">
      <div className="hall-heading">
        <strong>
          {sample ? "Sample collection" : "@" + print.name + "’s prints"}
        </strong>
        <small>
          {works.length === 1
            ? "One public print"
            : "Swipe or tap a frame · Tap Mochi to return"}
        </small>
      </div>
      <div className="cart-fallback">
        <img src={print.image} alt={print.title} />
      </div>
      <div className="hall-actions">
        <div className="print-choices">
          {works.length > 1 && (
            <button
              aria-label="Previous print"
              onClick={() => select(index - 1)}
            >
              <ChevronLeft />
            </button>
          )}
          <span aria-live="polite">
            <b>{print.title}</b>
            <small>
              @{print.name} · {index + 1} / {works.length}
            </small>
          </span>
          {works.length > 1 && (
            <button aria-label="Next print" onClick={() => select(index + 1)}>
              <ChevronRight />
            </button>
          )}
        </div>
        <button data-form-back onClick={back}>
          Return cart
        </button>
        <button className="primary" onClick={open}>
          View print
        </button>
      </div>
    </section>
  );
}
