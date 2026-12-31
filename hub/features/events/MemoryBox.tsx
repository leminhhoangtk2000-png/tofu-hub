import { useState } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";

export function MemoryEditor({ p, event }: { p: Props; event: any }) {
  const t = (english: string, vi: string) => (p.lang === "vi" ? vi : english);
  const prints = (p.data.catalogue?.art || []).filter(
    (a) => a.image && !a.sample,
  );
  const [id, set] = useState(event.keepsake?.art || "");
  const art = prints.find((a) => a.id === id);
  return (
    <details>
      <summary>{t("Memory box", "Hộp ký ức")}</summary>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (art)
            await p.act("keepsake", {
              id: event.id,
              art: id,
              image: art.image,
              quote: form.get("quote"),
              approved: form.has("approved"),
            });
        }}
      >
        <label>
          {t("Public artwork", "Tác phẩm công khai")}
          <select
            required
            value={art?.id || ""}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">{t("Choose an artwork", "Chọn tác phẩm")}</option>
            {prints.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        {art && (
          <img
            src={art.image}
            alt={art.name}
            style={{ maxHeight: 145, maxWidth: "100%" }}
          />
        )}
        <label>
          {t(
            "Approved quote · omit attendee names",
            "Trích dẫn đã duyệt · bỏ tên người tham gia",
          )}
          <textarea
            required
            name="quote"
            maxLength={160}
            defaultValue={event.keepsake?.quote}
          />
        </label>
        <label className="row">
          <input key={art?.image} required name="approved" type="checkbox" />
          {t(
            "I have permission to publish this image and quote together.",
            "Tôi có quyền công bố ảnh và trích dẫn này cùng nhau.",
          )}
        </label>
        <div className="row">
          <button className="primary" disabled={!art || p.busy}>
            {t("Publish postcard", "Công bố bưu thiếp")}
          </button>
          {event.hasKeepsake && (
            <button
              type="button"
              disabled={p.busy}
              onClick={() => p.act("keepsake", { id: event.id, remove: true })}
            >
              {t("Withdraw postcard", "Gỡ bưu thiếp")}
            </button>
          )}
        </div>
      </form>
    </details>
  );
}

export function MemoryBox({ p }: { p: Props }) {
  const id = p.id.slice(7),
    preview = id === "preview",
    sample = p.data.memorySample;
  const event = p.data.items.find((e) => e.id === id);
  const card =
    preview && sample
      ? {
          art: sample.id,
          image: sample.image,
          quote:
            "We made room for one little friend, and a whole town turned up.",
        }
      : event?.keepsake;
  const [step, change] = useState(0),
    [status, message] = useState("");
  const title = preview ? "Sample · A day in Tofu Town" : event?.title;
  const advance = () => change(step === 3 ? 2 : step + 1);
  const back = () => p.go("events", !preview && event?.published ? id : "");
  useFeed({
    kind: "keepsake",
    step: card ? step : 0,
    image: card?.image || "",
    quote: card?.quote || "",
    advance,
  });
  return (
    <section className="laurels town-mosaic">
      <div className="hall-heading">
        <strong>{card ? title : "This postcard is unavailable"}</strong>
      </div>
      <div className="hall-actions">
        {card && (
          <>
            <strong aria-live="polite">
              {
                [
                  "Lift the brass clasp",
                  "Tap the lid to fold your postcard",
                  "Touch the photo to turn it over",
                  "Tap the note to see the photo",
                ][step]
              }
            </strong>
            {step === 3 && (
              <span className="memory-quote" aria-live="polite">
                {card.quote}
              </span>
            )}
          </>
        )}
        <div className="row">
          <button data-form-back onClick={back}>
            {preview ? "Events" : "Ticket"}
          </button>
          {card && (
            <button className="primary" onClick={advance}>
              {["Open box", "Fold postcard", "Turn over", "See photo"][step]}
            </button>
          )}
          {card && step >= 2 && (
            <button
              onClick={() => {
                message("");
                change(0);
              }}
            >
              Pack away
            </button>
          )}
          {card && step >= 2 && (
            <button onClick={() => p.go("gallery", card.art)}>
              Visit artwork
            </button>
          )}
          {card && step >= 2 && !preview && (
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    location.origin +
                      location.pathname +
                      "#events/memory/" +
                      id,
                  );
                  message("Link copied");
                } catch {
                  message("Could not copy link");
                }
              }}
            >
              Copy link
            </button>
          )}
        </div>
        {status && step >= 2 && <span role="status">{status}</span>}
      </div>
    </section>
  );
}
