import {
  pageSize,
  podiumSeat,
  rankPage,
  sampleRanks,
  type RankBook,
} from "./rankBook";
import { useState } from "react";
import { keepPodium, locateReplay, replayRow } from "./podiumReplay";
import {
  BookOpen,
  Bell,
  Medal,
  Film,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import type { Placing } from "./standings";
export function Podium({ p }: { p: Props }) {
  return (
    <RankView
      key={[p.id, p.me?.id, p.data.weekStart, p.data.board?.visible].join("|")}
      p={p}
    />
  );
}
function RankView({ p }: { p: Props }) {
  const [, mode, sport, offset, chosen] = p.id.split("/");
  const previous = mode === "previous";
  const game = sport === "shell" ? "Shell Battle" : "Chess",
    week = previous || mode === "week" || p.data.board?.visible === false;
  const rows: Placing[] =
    (previous
      ? p.data.previousWeek
      : week
        ? p.data.weekly
        : p.data.community)?.[game] || [];
  const preview = p.id.endsWith("/sample");
  const demo =
    !rows.length && preview && !(previous && p.data.leagueSeal?.[game]);
  const seal = previous && !demo ? p.data.leagueSeal?.[game] : undefined;
  const status = seal
    ? seal.number > 1
      ? "Corrected #" + seal.number
      : "Final"
    : "Unofficial";
  const all: Placing[] = demo ? sampleRanks(week) : rows;
  const first = Math.min(
    Math.max(0, Math.floor(Number(offset) || 0)),
    Math.max(0, all.length - 3),
  );
  const current = all.slice(first, first + 3);
  const [opened, setOpened] = useState(() => current);
  const requested =
    preview && !demo
      ? -1
      : Number.isInteger(+chosen) && opened[+chosen]
        ? +chosen
        : -1;
  const changed =
    requested >= 0 && JSON.stringify(opened) !== JSON.stringify(current);
  const hold = changed && !demo && keepPodium(opened, all, requested);
  // A different occupant must never inherit the open film from a previous ranking.
  const pick = changed && !hold ? -1 : requested;
  const lineup = (hold ? opened : current).map((row) =>
    replayRow(row, game, p.data.matches, demo),
  );
  const player = lineup[pick];
  const credit = player?.credit;
  const mine = rows.findIndex((x) => x.mine);
  const path = (pos = 0, sel = -1, w = week, g = game) =>
    [
      "podium",
      w ? (previous ? "previous" : "week") : "wins",
      g === "Chess" ? "chess" : "shell",
      pos,
      ...(sel >= 0 ? [sel] : []),
      ...(demo ? ["sample"] : []),
    ].join("/");
  const change = (...a: Parameters<typeof path>) => p.go("arena", path(...a));
  const [reading, read] = useState<{
    rows: Placing[];
    page: number;
    now: number;
    edition?: number;
    demo: boolean;
  }>();
  const openBook = (index = first + (pick >= 0 ? pick : 0)) =>
    read({
      rows: all,
      page: Math.floor(index / pageSize),
      now: p.data.now,
      edition: seal?.number,
      demo,
    });
  const refresh =
    reading && JSON.stringify(reading.rows) !== JSON.stringify(all);
  // A removed or renamed competitor must disappear immediately. Keep a
  // superseded page only while every reader-visible identity still exists.
  const safe =
    reading &&
    reading.demo === demo &&
    reading.edition === seal?.number &&
    (!refresh ||
      reading.rows.every(
        (old) =>
          old.replay &&
          all.some(
            (row) =>
              old.replay === row.replay &&
              old.name === row.name &&
              old.shell === row.shell,
          ),
      ));
  const sheet = rankPage(safe ? reading.rows : all, reading?.page ?? 0);
  const book: RankBook | undefined = reading
    ? {
        ...sheet,
        weekly: week,
        edition: seal?.number,
        changed: !!refresh && !!safe,
        mine: safe ? reading.rows.findIndex((r) => r.mine) : mine,
        title: week ? "Weekly League" : p.data.board?.name || "Community wins",
        subtitle:
          game +
          " · " +
          (demo
            ? "Exhibition"
            : previous
              ? "Last week · " + status
              : week
                ? "Cup only"
                : "Community"),
        stamp: demo
          ? "Sample standings"
          : seal
            ? status + " · " + new Date(seal.issued).toLocaleString()
            : "Updated " +
              new Date(safe ? reading.now : p.data.now).toLocaleString(),
        turn(dir) {
          read({
            ...reading,
            page: Math.max(0, Math.min(sheet.pages - 1, sheet.page + dir)),
          });
        },
        locate() {
          if (mine >= 0) openBook(mine);
        },
        choose(slot) {
          if (!sheet.rows[slot]) return;
          const index = sheet.page * pageSize + slot;
          const dest =
            refresh && safe
              ? all.findIndex((r) => r.replay === sheet.rows[slot].replay)
              : index;
          if (dest < 0) return;
          read(undefined);
          change(...podiumSeat(all.length, dest));
        },
      }
    : undefined;
  useFeed({
    kind: "podium",
    book,
    previewBell: !previous && !demo && !rows.length,
    weekly: week,
    battle: game === "Shell Battle",
    lineup,
    pick,
    key: path(first) + JSON.stringify(lineup),
  });
  if (book)
    return (
      <section className="laurels rank-book">
        <div
          className="rank-lines"
          aria-label={book.title + " · " + book.subtitle}
        >
          <strong>
            {book.title} · {book.subtitle}
          </strong>
          {book.rows.map((row, i) => (
            <button key={i} onClick={() => book.choose(i)}>
              #{row.rank} {row.name} · {row.shell} ·{" "}
              {week
                ? row.count +
                  (row.count === 1 ? " pt · " : " pts · ") +
                  row.wins +
                  "W " +
                  row.draws +
                  "D " +
                  row.losses +
                  "L"
                : row.count + (row.count === 1 ? " win" : " wins")}
            </button>
          ))}
          <small>{book.stamp}</small>
        </div>
        <div className="hall-actions">
          <button data-form-back onClick={() => read(undefined)}>
            Podium
          </button>
          {book.pages > 1 && (
            <>
              <div className="rank-turn">
                <button
                  disabled={!book.page}
                  aria-label="Previous page"
                  onClick={() => book.turn(-1)}
                >
                  ‹
                </button>
                <span aria-live="polite">
                  {book.page + 1} / {book.pages}
                </span>
                <button
                  disabled={book.page === book.pages - 1}
                  aria-label="Next page"
                  onClick={() => book.turn(1)}
                >
                  ›
                </button>
              </div>
            </>
          )}
          {book.changed && (
            <button onClick={() => openBook(book.page * pageSize)}>
              ● Refresh
            </button>
          )}
          {mine >= 0 ? (
            <button onClick={book.locate}>My rank</button>
          ) : (
            !demo && <button onClick={() => p.go("arena", "cups")}>Cups</button>
          )}
        </div>
      </section>
    );
  return (
    <section className="laurels">
      <div className="hall-heading">
        <button
          disabled={p.data.board?.visible === false}
          onClick={() => change(0, -1, !week)}
        >
          <Medal size={19} />
          {week ? "Weekly League" : p.data.board?.name || "Community wins"} ↻
        </button>
        <button
          data-change-game
          onClick={() =>
            change(0, -1, week, game === "Chess" ? "Shell Battle" : "Chess")
          }
        >
          {game} ↻
        </button>
        <small>
          {previous
            ? "Previous week · " +
              new Date(p.data.weekStart - 604800000).toLocaleDateString() +
              " – " +
              new Date(p.data.weekStart - 1).toLocaleDateString() +
              " · " +
              (demo ? "Sample" : status) +
              (seal?.reason ? " · " + seal.reason : "")
            : demo
              ? "Exhibition · sample standings"
              : week
                ? "Cup only · W 3 / D 1 / L 0 · Ends " +
                  new Date(p.data.weekStart + 604800000).toLocaleString()
                : (p.data.board?.period === "All"
                    ? "All time"
                    : p.data.board?.period) +
                  " · " +
                  p.data.board?.mode +
                  " · Ranked by wins outside practice"}
        </small>
      </div>
      <div className="hall-seats">
        {lineup.map((x, i) => (
          <button
            key={i}
            data-podium={i}
            aria-pressed={i === pick}
            onClick={() => {
              if (hold && i !== pick) {
                const { pos, sel } = locateReplay(
                  all,
                  opened[i].replay,
                  first,
                  i,
                );
                change(pos, sel);
              } else if (changed && !hold) {
                setOpened(current);
                change(first, i);
              } else change(first, i === pick ? -1 : i);
            }}
          >
            <small>
              #{x.rank} · {x.count}{" "}
              {week
                ? x.count === 1
                  ? "pt"
                  : "pts"
                : x.count === 1
                  ? "win"
                  : "wins"}
            </small>
            <strong>{x.name}</strong>
            <small>{x.shell}</small>
          </button>
        ))}
      </div>
      <div className="hall-actions">
        {!!all.length && (
          <button data-rank-book onClick={() => openBook()}>
            <BookOpen size={18} /> Rank book
          </button>
        )}
        {changed && (
          <button
            className="rank-update"
            onClick={() => {
              setOpened(current);
              change(first);
            }}
          >
            ● Refresh ranks
          </button>
        )}
        {player && (
          <div className="hall-film" data-playable={credit ? "" : undefined}>
            <strong>
              {player.name} · {player.shell}{" "}
              {week &&
                " · " +
                  player.wins +
                  "W " +
                  player.draws +
                  "D " +
                  player.losses +
                  "L"}
            </strong>
            {player.replay && credit ? (
              <button
                data-podium-replay
                onClick={() =>
                  p.go("arena", player.replay + "/from/" + path(first, pick))
                }
              >
                <Film size={18} />
                <span>
                  {demo ? "Watch exhibition" : "Replay win"}
                  <small className="film-credit">
                    vs {credit.opponent} · {credit.date}
                  </small>
                </span>
              </button>
            ) : (
              <small>
                {demo ? "Sample · no replay" : "No winning replay available"}
              </small>
            )}
            <button data-form-back onClick={() => change(first)}>
              Back to ranks
            </button>
          </div>
        )}
        {!rows.length && (
          <>
            {!demo && (
              <strong>
                {week
                  ? previous
                    ? "No results last week"
                    : "No Cup results this week"
                  : "The first podium is still open"}
              </strong>
            )}
            {!previous && (
              <button
                data-preview-bell={!demo ? "" : undefined}
                onClick={() => {
                  p.go(
                    "arena",
                    demo ? path().replace("/sample", "") : path() + "/sample",
                  );
                }}
              >
                {!demo && <Bell size={17} />}
                {demo ? "Leave preview" : "Preview ceremony"}
              </button>
            )}
          </>
        )}
        {all.length > 3 && (
          <>
            <button
              disabled={!first}
              aria-label="Previous places"
              onClick={() => change(Math.max(0, first - 3))}
            >
              <ChevronLeft />
            </button>
            <span>
              {first + 1}–{first + lineup.length} / {all.length}
            </span>
            <button
              disabled={first + 3 >= all.length}
              aria-label="Next places"
              onClick={() => change(first + 3)}
            >
              <ChevronRight />
            </button>
          </>
        )}
        {mine >= 0 && (
          <button
            onClick={() => {
              const start = Math.min(
                Math.max(0, mine - 1),
                Math.max(0, rows.length - 3),
              );
              change(start, mine - start);
            }}
          >
            My rank · #{rows[mine].rank}
          </button>
        )}
        {week &&
          !demo &&
          (previous ||
            p.data.leagueSeal?.[game] ||
            p.data.previousWeek?.[game]?.length > 0) && (
            <button
              onClick={() =>
                p.go(
                  "arena",
                  "podium/" +
                    (previous ? "week" : "previous") +
                    "/" +
                    (game === "Chess" ? "chess" : "shell") +
                    "/0",
                )
              }
            >
              {previous ? "This week" : "Last week"}
            </button>
          )}
        <button onClick={() => p.go("arena", "cups")}>Cups</button>
      </div>
    </section>
  );
}
