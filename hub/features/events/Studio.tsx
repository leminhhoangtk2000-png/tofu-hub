import { useState } from "react";
import type { Props } from "../contract";
import type { Letter } from "./ama";
export function Studio({ p, e, live }: { p: Props; e: any; live: boolean }) {
  const vi = p.lang === "vi",
    t = (a: string, b: string) => (vi ? b : a);
  const [drop, confirm] = useState("");
  const q: Letter[] = e.ama.queue;
  async function review(x: Letter, action: string, answer?: string) {
    if (
      await p.act("hostLetter", {
        id: e.id,
        key: x.key,
        state: x.state,
        action,
        answer,
      })
    )
      confirm("");
  }
  return (
    <details className="stack">
      <summary>
        Founder AMA · {q.filter((x) => x.state === "waiting").length}{" "}
        {t("waiting", "thư chờ")}
      </summary>
      <div className="stack">
        <div className="row">
          <button disabled={p.busy} onClick={() => p.refresh()}>
            {t("Refresh queue", "Cập nhật hộp thư")}
          </button>
          <a className="btn" href={"#events/ama/" + e.id}>
            {t("View stage", "Xem sân khấu")}
          </a>
        </div>
        {q.map((x) => (
          <div
            key={x.key}
            className="panel stack"
            style={{ overflowWrap: "anywhere" }}
          >
            <b>
              {x.state === "waiting"
                ? t("Private", "Chưa duyệt")
                : x.state === "mic"
                  ? t("On stage", "Đang phát")
                  : t("In the book", "Đã lưu vào sổ")}
            </b>
            <span>{x.text}</span>
            {x.answer && <span>{x.answer}</span>}
            {live && x.state === "waiting" && (
              <button
                disabled={p.busy || !!e.ama.current}
                onClick={() => review(x, "select")}
              >
                {t("Approve and pass mic", "Duyệt và chuyển micro")}
              </button>
            )}
            {live && x.state === "mic" && (
              <form
                className="stack"
                onSubmit={(ev) => {
                  ev.preventDefault();
                  review(
                    x,
                    "reply",
                    String(new FormData(ev.currentTarget).get("answer")),
                  );
                }}
              >
                <label>
                  {t("Host answer", "Trả lời của host")}
                  <textarea required maxLength={280} name="answer" />
                </label>
                <button className="primary" disabled={p.busy}>
                  {t(
                    "Publish to ticket holders",
                    "Đăng vào sổ cho khách có vé",
                  )}
                </button>
              </form>
            )}
            <div className="row">
              <button
                disabled={p.busy}
                onClick={() =>
                  drop === x.key ? review(x, "remove") : confirm(x.key)
                }
              >
                {drop === x.key
                  ? t("Confirm removal", "Xác nhận gỡ")
                  : t("Remove", "Gỡ thư")}
              </button>
              {drop === x.key && (
                <button onClick={() => confirm("")}>
                  {t("Keep", "Giữ lại")}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
