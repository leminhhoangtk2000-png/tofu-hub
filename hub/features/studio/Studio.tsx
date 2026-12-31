import { Screen } from "./Screen";
import { useState, useEffect } from "react";
import { Sparkles, Brush, Clapperboard, Music2, Undo2 } from "lucide-react";
import type { Props } from "../contract";
import type { Post } from "../gallery/shared";
import { Player, poster } from "./Player";
import {
  initial,
  parseScore,
  ready,
  kinds,
  palettes,
  pitches,
  colors,
  type Score,
} from "./score";
import css from "./studio.module.css";

function Editor({ ctx, edit }: { ctx: Props; edit?: Post }) {
  const { me, act, login, busy, go, data } = ctx;
  const key = "tofu.studio." + (me?.id || "guest") + "." + (edit?.id || "new");
  const options = data.categories.filter(
    (x) => x.active && x.submit && x.gallery,
  );
  const [draft, update] = useState(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(key) ||
          (!edit && me && sessionStorage.getItem("tofu.studio.guest.new")) ||
          "null",
      );
      if (saved)
        return {
          score: parseScore(saved.score),
          title: String(saved.title),
          category: String(saved.category),
          uid: String(saved.uid),
        };
    } catch {}
    return {
      score: edit?.studio || initial(),
      title: edit?.title || "",
      category: edit?.category || options[0]?.id || "",
      uid: crypto.randomUUID(),
    };
  });
  const [tool, choose] = useState(0),
    [consent, agree] = useState(false),
    [volatile, local] = useState(false);
  const { score: s, title, uid } = draft;
  const category =
    options.find((x) => x.id === draft.category)?.id || options[0]?.id;
  const change = (part: Partial<Score>) =>
    update((d) => ({ ...d, score: { ...d.score, ...part } }));
  const paint = s.kind !== "Music",
    music = s.kind !== "Painting";
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(draft));
      if (me && !edit) sessionStorage.removeItem("tofu.studio.guest.new");
    } catch {
      local(true);
    }
  }, [key, draft]);
  const can = ready(s);
  async function send() {
    if (!can || !me || busy || !consent || !title.trim() || !category) return;
    const result = await act("submit", {
      id: edit?.id,
      title,
      category,
      consent,
      studio: s,
      image: poster(s),
      submissionKey: uid,
      caption: s.take
        ? "Created with Tofu in Tofu Studio."
        : "Made in Tofu Studio.",
    });
    if (result?.id) {
      try {
        sessionStorage.removeItem(key);
      } catch {}
      go("gallery", "studio/" + result.id);
    }
  }
  const icons = [Brush, Music2, Clapperboard];
  return (
    <div className={css.layout}>
      <div>
        <div className={css.tools}>
          {kinds.map((k, i) => {
            const Icon = icons[i];
            return (
              <button
                key={k}
                aria-pressed={k === s.kind}
                onClick={() => change({ kind: k })}
              >
                <Icon size={17} />
                {k}
              </button>
            );
          })}
        </div>
        <Player
          score={s}
          mark={
            paint
              ? (x, y) =>
                  update((d) =>
                    d.score.marks.length >= 96
                      ? d
                      : {
                          ...d,
                          score: {
                            ...d.score,
                            marks: [...d.score.marks, [x, y, tool]],
                          },
                        },
                  )
              : undefined
          }
        />
        <p className={css.hint}>
          {s.kind === "Painting"
            ? "Tap or drag to stamp the sky."
            : s.kind === "Film"
              ? "Draw Tofu’s flight path, then add a tune."
              : "Tap the beats to cycle through six notes and a rest."}
        </p>
        {paint && (
          <div className={css.tools}>
            {["✦ Star", "✿ Bloom", "• Leaf"].map((n, i) => (
              <button
                key={n}
                aria-pressed={i === tool}
                onClick={() => choose(i)}
              >
                {n}
              </button>
            ))}
            <button
              aria-label="Undo stamp"
              disabled={!s.marks.length}
              onClick={() => change({ marks: s.marks.slice(0, -1) })}
            >
              <Undo2 size={17} />
            </button>
            <button
              disabled={!s.marks.length}
              onClick={() => change({ marks: [] })}
            >
              Clear
            </button>
          </div>
        )}
        {s.marks.length === 96 && paint && (
          <small>Canvas full. Undo a stamp or clear the path.</small>
        )}
        {music && (
          <>
            <h3>Your melody</h3>
            <div className={css.keys}>
              {s.notes.map((n, i) => (
                <button
                  key={i}
                  aria-pressed={!!n}
                  aria-label={"Beat " + (i + 1) + " · " + pitches[n]}
                  onClick={() =>
                    change({
                      notes: s.notes.map((p, j) => (j === i ? (p + 1) % 7 : p)),
                    })
                  }
                >
                  <small>{i + 1}</small>
                  {pitches[n]}
                </button>
              ))}
            </div>
            <small>Tap a beat to change its note. Play to hear the loop.</small>
          </>
        )}
      </div>
      <aside>
        <h3>Choose the light</h3>
        <div className={css.tools}>
          {palettes.map((name, i) => (
            <button
              key={name}
              aria-pressed={s.palette === i}
              onClick={() => change({ palette: i })}
            >
              <i style={{ background: colors[i][0] }} />
              {name}
            </button>
          ))}
        </div>
        <div className={css.reply}>
          <strong>
            <Sparkles size={16} /> Tofu’s turn
          </strong>
          <p>
            {!can
              ? s.kind === "Film"
                ? "Give me a path and at least one note."
                : music
                  ? "Play a note and I’ll write an answer."
                  : "Draw something and I’ll echo your marks."
              : !s.take
                ? "I’m ready! Let’s make a version together."
                : (music
                    ? "I added a bass line and a reply between your beats. "
                    : "") +
                  [
                    "",
                    "I scattered starlight.",
                    "I planted a flower sky.",
                    "I added a breeze of leaves.",
                  ][s.take]}
          </p>
          <div className={css.tools}>
            <button
              disabled={!can}
              className={css.primary}
              onClick={() => change({ take: (s.take % 3) + 1 })}
            >
              {s.take ? "Try another take" : "Create with Tofu"}
            </button>
            {!!s.take && (
              <button onClick={() => change({ take: 0 })}>My version</button>
            )}
          </div>
        </div>
        <h3>{edit ? "Update your piece" : "Show in the Gallery"}</h3>
        {edit?.note && <p>{edit.note}</p>}
        <label>
          Title
          <input
            aria-label="Piece title"
            placeholder="Give your piece a name"
            maxLength={80}
            value={title}
            onChange={(e) => update({ ...draft, title: e.target.value })}
          />
        </label>
        {!me ? (
          <button className={css.primary} onClick={login}>
            Sign in to exhibit
          </button>
        ) : !category || !data.permit.galleryPost ? (
          <p>Submissions are closed. You can still save your work.</p>
        ) : (
          <>
            <label>
              Collection
              <select
                value={category}
                onChange={(e) => update({ ...draft, category: e.target.value })}
              >
                {options.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={css.check}>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => agree(e.target.checked)}
              />
              I own this work and agree to public display after review.
            </label>
            <button
              className={css.primary}
              disabled={busy || !can || !title.trim() || !consent}
              onClick={send}
            >
              Send for review
            </button>
          </>
        )}
        <small>
          {volatile
            ? "Storage unavailable. Save before leaving."
            : "Draft saved in this tab."}
        </small>
      </aside>
    </div>
  );
}
export function Studio({ ctx }: { ctx: Props }) {
  const { data, id, go } = ctx;
  const [, target, key] = id.split("/");
  const pieces: Post[] = data.entries.filter((p) => p.studio && !p.campaign);
  const published = pieces.filter(
    (p) => p.status === "published" && p.showGallery,
  );
  const own = pieces.filter((p) => p.mine && p.status !== "published");
  const edit =
    target === "edit"
      ? own.find((p) => p.id === key && p.status === "changes")
      : undefined;
  const selected = [...published, ...own].find((p) => p.id === target);
  const [filter, set] = useState("All");
  const visible = published.filter(
    (p) => filter === "All" || p.studio.kind === filter,
  );
  const cards = (list: Post[]) => (
    <div className={css.cards}>
      {list.map((p) => (
        <button key={p.id} onClick={() => go("gallery", "studio/" + p.id)}>
          {p.status === "published" && (
            <img alt="" loading="lazy" src={p.image} />
          )}
          <small>
            {p.studio.kind} {p.status !== "published" ? "· " + p.status : ""}
          </small>
          <strong>{p.title}</strong>
          <span>
            @{p.name}
            {p.studio.take ? " + Tofu" : ""}
          </span>
        </button>
      ))}
    </div>
  );
  return (
    <section className={css.studio} data-studio="">
      <div className={css.head}>
        <div>
          <small>GALLERY / TOFU STUDIO</small>
          <h1>
            {!target
              ? "Community screen"
              : target === "screen"
                ? "Watch together"
                : selected?.title ||
                  (edit || target === "new" ? "Make something" : "Off display")}
          </h1>
        </div>
        {target ? (
          <button data-form-back onClick={() => go("gallery", "studio")}>
            All works
          </button>
        ) : (
          <button
            className={css.primary}
            onClick={() => go("gallery", "studio/new")}
          >
            <Sparkles size={17} /> Create
          </button>
        )}
      </div>
      {target === "screen" && published.length ? (
        <Screen works={published} />
      ) : target === "new" || edit ? (
        <Editor ctx={ctx} edit={edit} />
      ) : selected ? (
        <div className={css.watch}>
          <Player score={selected.studio} compact />
          <h3>
            {selected.studio.kind} · @{selected.name}
            {selected.studio.take ? " + Tofu" : ""}
          </h3>
          {selected.status === "published" ? (
            <div className={css.tools}>
              <button onClick={() => go("gallery", selected.id)}>
                Gallery details
              </button>
              {published.length > 1 && (
                <button
                  onClick={() =>
                    go(
                      "gallery",
                      "studio/" +
                        published[
                          (published.indexOf(selected) + 1) % published.length
                        ].id,
                    )
                  }
                >
                  Next work →
                </button>
              )}
            </div>
          ) : (
            <>
              <p>
                {selected.status === "pending"
                  ? "Awaiting moderation · Only you and reviewers can see this."
                  : selected.note}
              </p>
              {selected.status === "changes" && (
                <button
                  onClick={() => go("gallery", "studio/edit/" + selected.id)}
                >
                  Revise piece
                </button>
              )}
            </>
          )}
        </div>
      ) : target ? (
        <p>This piece is unavailable.</p>
      ) : (
        <>
          <div className={css.tools}>
            {["All", ...kinds].map((n) => (
              <button
                key={n}
                aria-pressed={n === filter}
                onClick={() => set(n)}
              >
                {n}
              </button>
            ))}
          </div>
          {published.length > 0 && (
            <div className={css.tools}>
              <button
                className={css.primary}
                onClick={() => go("gallery", "studio/screen")}
              >
                ▶ Watch together
              </button>
              <small>Continuous screening · 8 seconds per work</small>
            </div>
          )}
          {visible.length ? (
            cards(visible)
          ) : (
            <div className={css.demo}>
              <Player
                score={{
                  ...initial(),
                  kind: "Film",
                  take: 1,
                  marks: [
                    [120, 165, 0],
                    [355, 165, 1],
                    [600, 350, 1],
                    [797, 119, 0],
                  ],
                  notes: [3, 1, 0, 4, 2, 0, 5, 3],
                }}
                compact
              />
              <div>
                <small>STUDIO DEMO · 8 SEC</small>
                <h2>First flight</h2>
                <p>
                  No published pieces here yet. Draw a sky, compose a tune or
                  direct a tiny film with Tofu.
                </p>
                <button onClick={() => go("gallery", "studio/new")}>
                  Start creating
                </button>
              </div>
            </div>
          )}
          {own.length > 0 && (
            <>
              <h3>Your submissions</h3>
              {cards(own)}
            </>
          )}
        </>
      )}
    </section>
  );
}
