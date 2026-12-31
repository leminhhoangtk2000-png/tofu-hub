import type { Props } from "../contract";
import { GAMES, type Game } from "./rules";
import type { Placing } from "./standings";

export function LeagueReview({ p }: { p: Props }) {
  const vi = p.lang === "vi";
  return (
    <section className="panel stack">
      <h2>{vi ? "Đối soát tuần trước" : "Review last week"}</h2>
      <small>
        {new Date(p.data.weekStart - 604800000).toLocaleString()} –{" "}
        {new Date(p.data.weekStart - 1).toLocaleString()} ·{" "}
        {vi ? "Chỉ tính Cup đã phát xong" : "Completed Cup broadcasts only"}
      </small>
      {GAMES.map((game) => {
        const review = p.data.leagueReview?.[game];
        return review ? <Review key={review.token} game={game} p={p} /> : null;
      })}
    </section>
  );
}
function Review({ game, p }: { game: Game; p: Props }) {
  const vi = p.lang === "vi",
    review = p.data.leagueReview[game],
    seal = p.data.leagueSeal[game];
  const list = (rows: Placing[]) => (
    <ol>
      {rows.map((r, i) => (
        <li key={i}>
          #{r.rank} · {r.name} ({r.shell}) · {r.wins}W {r.draws}D {r.losses}L ·{" "}
          <strong>
            {r.count} {vi ? "điểm" : "pts"}
          </strong>
        </li>
      ))}
    </ol>
  );
  return (
    <details>
      <summary>
        {game} ·{" "}
        {seal
          ? (vi ? "Đã chốt" : "Final") + " #" + seal.number
          : vi
            ? "Chưa chốt"
            : "Unofficial"}{" "}
        {seal && review.changed && (vi ? "· Có thay đổi" : "· Changes pending")}
      </summary>
      {seal && (
        <>
          <p>
            {new Date(seal.issued).toLocaleString()} {seal.reason}
          </p>
          {list(p.data.previousWeek[game])}
        </>
      )}
      {!!review.rounds.length && (
        <details>
          <summary>
            {vi ? "Trận tính điểm" : "Scored matches"} · {review.rounds.length}
          </summary>
          <ol>
            {review.rounds.map((r, i) => (
              <li key={i}>
                {r.cup} · {new Date(r.at).toLocaleString()} · {r.names[0]}{" "}
                {r.points[0] ?? "—"} – {r.points[1] ?? "—"} {r.names[1]}
              </li>
            ))}
          </ol>
        </details>
      )}
      {!review.rows.length && !seal ? (
        <p>{vi ? "Chưa có kết quả đủ điều kiện." : "No eligible results."}</p>
      ) : (
        review.changed && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const reason = new FormData(e.currentTarget).get("reason");
              void p.act(
                "closeWeek",
                { game, token: review.token, reason },
                (error) => {
                  p.notify(error);
                  void p.refresh();
                },
              );
            }}
          >
            <strong>{vi ? "Kết quả đề xuất" : "Proposed standings"}</strong>
            {review.rows.length ? (
              list(review.rows)
            ) : (
              <strong>
                {vi
                  ? "Gỡ toàn bộ xếp hạng tuần này"
                  : "Withdraw all placements this week"}
              </strong>
            )}
            {seal && (
              <label>
                {vi
                  ? "Lý do công khai · không ghi thông tin riêng tư"
                  : "Public reason · omit personal information"}
                <input name="reason" minLength={5} maxLength={90} required />
              </label>
            )}
            <label>
              <input type="checkbox" required style={{ width: "auto" }} />{" "}
              {vi
                ? "Tôi đã đối chiếu với các trận Cup"
                : "I checked these results against the Cup matches"}
            </label>
            <button disabled={p.busy}>
              {seal
                ? vi
                  ? "Công bố điều chỉnh"
                  : "Publish correction"
                : vi
                  ? "Chốt bảng điểm"
                  : "Publish final standings"}
            </button>
          </form>
        )
      )}
    </details>
  );
}
