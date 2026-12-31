import { useState } from "react";
import type { Props } from "../contract";
import type { Post } from "./shared";
import type { Exhibition } from "./exhibitions";
const date = (n: number) =>
  new Date(n - new Date(n).getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
export function Curator({ ctx }: { ctx: Props }) {
  const { data, act, busy, notify } = ctx,
    vi = ctx.lang === "vi";
  const t = (en: string, vn: string) => (vi ? vn : en);
  const [draft, set] = useState<Exhibition | null>(null);
  const [ending, setEnding] = useState("");
  const art: Post[] = data.entries.filter(
    (e) => e.status === "published" && e.image && e.showGallery,
  );
  function arrange(works: string[]) {
    set({
      ...draft,
      works,
      cover: works.includes(draft.cover) ? draft.cover : works[0] || "",
    });
  }
  return (
    <details className="panel">
      <summary>{t("Rotating exhibitions", "Triển lãm luân phiên")}</summary>
      <div className="stack">
        {(data.schedule ?? []).map((x: Exhibition) => (
          <div className="row" key={x.id}>
            <b>{x.title}</b>
            <span>
              {date(x.start).replace("T", " ")} →{" "}
              {date(x.end).replace("T", " ")}
            </span>
            {x.end > data.exhibitionClock && (
              <>
                {ending === x.id + "/" + x.version ? (
                  <div className="row">
                    <span role="status">
                      {t(
                        "End this show? Prints stay in Gallery.",
                        "Kết thúc triển lãm này? Tranh vẫn còn trong Gallery.",
                      )}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEnding("")}
                    >
                      {t("Keep show", "Giữ lịch")}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        if (
                          await act("cancelExhibition", {
                            id: x.id,
                            version: x.version,
                          })
                        ) {
                          setEnding("");
                          set((d) => (d?.id === x.id ? null : d));
                        }
                      }}
                    >
                      {t("Confirm ending", "Xác nhận kết thúc")}
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={busy || !!draft}
                      onClick={() => {
                        setEnding("");
                        set(x);
                      }}
                    >
                      {t("Edit", "Chỉnh sửa")}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEnding(x.id + "/" + x.version)}
                    >
                      {t("End show", "Kết thúc")}
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        ))}
        {!draft ? (
          <button
            onClick={() =>
              set({
                id: "",
                version: 0,
                title: "",
                start: Date.now(),
                end: Date.now() + 604800000,
                works: [],
                cover: "",
                palette: "meadow",
              })
            }
          >
            {t("New exhibition", "Tạo triển lãm")}
          </button>
        ) : (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await act("exhibition", draft)) {
                set(null);
                notify(t("Schedule saved", "Đã lưu lịch"));
              }
            }}
          >
            <label>
              {t("Theme", "Chủ đề")}
              <input
                required
                maxLength={52}
                value={draft.title}
                onChange={(e) => set({ ...draft, title: e.target.value })}
              />
            </label>
            <div className="row">
              {(["start", "end"] as const).map((key) => (
                <label key={key}>
                  {key === "start"
                    ? t("Opens", "Mở cửa")
                    : t("Closes", "Đóng cửa")}
                  <input
                    type="datetime-local"
                    required
                    value={draft[key] ? date(draft[key]) : ""}
                    onChange={(e) =>
                      set({ ...draft, [key]: Date.parse(e.target.value) || 0 })
                    }
                  />
                </label>
              ))}
              <label>
                {t("Lighting", "Ánh sáng")}
                <select
                  value={draft.palette}
                  onChange={(e) =>
                    set({
                      ...draft,
                      palette: e.target.value as Exhibition["palette"],
                    })
                  }
                >
                  <option value="meadow">{t("Meadow", "Đồng cỏ")}</option>
                  <option value="twilight">
                    {t("Twilight", "Chạng vạng")}
                  </option>
                  <option value="peach">{t("Peach", "Đào hồng")}</option>
                </select>
              </label>
            </div>
            <small>
              {t(
                "Local time. Choose 3–8 public prints and a cover. Shows cannot overlap.",
                "Giờ địa phương. Chọn 3–8 ảnh công khai và một ảnh bìa. Các triển lãm không được trùng giờ.",
              )}
            </small>
            {draft.works.map((id, i) => {
              const p = art.find((x) => x.id === id);
              return (
                <div className="row" key={id}>
                  {p && (
                    <img
                      src={p.image}
                      alt=""
                      width={66}
                      height={52}
                      style={{ objectFit: "contain" }}
                    />
                  )}
                  <span>
                    {i + 1}.{" "}
                    {p
                      ? p.title + " · @" + p.name
                      : t("Unavailable", "Không còn công khai")}
                  </span>
                  <button
                    type="button"
                    aria-pressed={draft.cover === id}
                    className={draft.cover === id ? "primary" : ""}
                    onClick={() => set({ ...draft, cover: id })}
                  >
                    {t("Cover", "Ảnh bìa")}
                  </button>
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      type="button"
                      disabled={!draft.works[i + d]}
                      aria-label={
                        d < 0 ? t("Move up", "Lên") : t("Move down", "Xuống")
                      }
                      onClick={() => {
                        const a = draft.works.slice();
                        a[i] = a[i + d];
                        a[i + d] = id;
                        arrange(a);
                      }}
                    >
                      {d < 0 ? "↑" : "↓"}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => arrange(draft.works.filter((x) => x !== id))}
                  >
                    {t("Remove", "Bỏ")}
                  </button>
                </div>
              );
            })}
            <p aria-live="polite">
              {draft.works.length}/8 ·{" "}
              {t(
                "Choose at least 3 public prints",
                "Chọn ít nhất 3 tranh công khai",
              )}
            </p>
            <select
              aria-label={t("Add a print", "Thêm tranh")}
              value=""
              disabled={draft.works.length >= 8}
              onChange={(e) => arrange([...draft.works, e.target.value])}
            >
              <option value="" disabled>
                {t("Add a print", "Thêm tranh")}
              </option>
              {art
                .filter((x) => !draft.works.includes(x.id))
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title} · @{x.name}
                  </option>
                ))}
            </select>
            <div className="row">
              <button type="button" onClick={() => set(null)}>
                {t("Cancel", "Hủy")}
              </button>
              <button
                className="primary"
                disabled={
                  busy ||
                  draft.works.length < 3 ||
                  draft.works.some((id) => !art.some((x) => x.id === id))
                }
              >
                {t("Publish schedule", "Công bố lịch")}
              </button>
            </div>
          </form>
        )}
      </div>
    </details>
  );
}
