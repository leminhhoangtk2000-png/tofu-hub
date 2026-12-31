import { useState, useEffect } from "react";
import { useFeed } from "./feed";
import { arrange, type Display, type Origin, type Keepsake } from "./shelfState";
export default function ShelfView({
  data,
  entries, origin, visit, resume,
  busy,
  save,
  refresh,
}: {
  data: Display;
  entries: any[];
  resume?: string;
  origin: (item: Keepsake) => Origin | undefined;
  visit: (item: string, target: Origin) => void;
  busy: boolean;
  save: (
    slots: string[],
    revision: number,
    reject: (msg: string) => void,
  ) => Promise<Display | false>;
  refresh: () => Promise<void | boolean>;
}) {
  const [base, setBase] = useState(data),
    [history, setHistory] = useState<string[][]>([]),
    [cursor, turn] = useState(() => Math.max(0, data.items.filter(it => !data.slots.includes(it.id)).findIndex(it => it.id === resume))),
    [inspect, focus] = useState(!!resume),
    [angle, spin] = useState(0),
    [held, hold] = useState(resume || ""),
    [note, tell] = useState("");
  const items = data.items.map((it) =>
    it.type === "print"
      ? { ...it, image: entries.find((e) => e.id === it.image)?.image }
      : it,
  );
  const raw = history.at(-1) || base.slots;
  const slots = raw.map((id) => (items.some((x) => x.id === id) ? id : ""));
  const drawer = items.filter((x) => !slots.includes(x.id));
  const current = drawer[cursor % drawer.length];
  const objects = [
    ...slots.map((id) => items.find((x) => x.id === id)),
    current,
  ];
  const active = objects.find((x) => x?.id === held);
  const original = active && data.items.find(it => it.id === active.id);
  const target = original && origin(original);
  const close = () => { focus(false); spin(0); };
  useEffect(() => {
    if (held && !active) {
      close();
      hold("");
      tell("This keepsake is no longer available");
    }
  }, [held, active?.id]);
  const rotate = (delta: number) => spin(a => a + delta);
  const dirty = raw.some((id, i) => id !== base.slots[i]);
  useEffect(() => {
    if (!dirty && data.revision !== base.revision) {
      setBase(data);
      setHistory([]);
      tell("Shelf updated");
    }
  }, [dirty, data, base.revision]);
  const conflict =
    base.revision !== data.revision || slots.some((id, i) => id !== raw[i]);
  const cycle = (step: number) => {
    if (!busy && drawer.length) {
      hold("");
      turn((cursor + step + drawer.length) % drawer.length);
      tell("");
    }
  };
  function drop(from: number, to: number) {
    if (inspect) return;
    const item = objects[from];
    if (!item || busy || from === to) return;
    if (from === 3 && to < 0) {
      hold("");
      return;
    }
    const next = arrange(slots, item.id, to === 3 ? -1 : to);
    setHistory([...history.slice(-29), next]);
    hold("");
    turn(0);
    tell(to === 3 || to < 0 ? "Returned to the box" : item.title + " · Placed");
  }
  function pick(n: number) {
    if (busy) return;
    if (inspect) { close(); return; }
    if (n < 0 || objects[n]?.id === held) {
      hold("");
      tell("");
      return;
    }
    if (active) drop(objects.indexOf(active), n);
    else if (objects[n]) {
      hold(objects[n].id);
      tell("");
    }
  }
  useFeed({
    kind: "shelf",
    objects,
    held: active?.id || "",
    pick,
    drop,
    cycle,
    inspect: inspect && active ? { angle, rotate } : undefined,
  });
  function reset(value: Display) {
    setBase(value);
    setHistory([]);
    hold("");
    turn(0);
  }
  if (inspect && active) return (
    <div className="laurels keepsakes shelf-study">
      <div className="hall-heading">
        <button data-form-back onClick={close}>Return to shelf</button>
        <strong>{active.title}</strong>
      </div>
      <div className="hall-actions">
        <strong role="status">{conflict ? "Shelf changed · Return to load latest" :
          dirty ? "Save the shelf before visiting" : "Drag to rotate"}</strong>
        <div className="row">
          <button aria-label="Turn left" onClick={() => rotate(-Math.PI/4)}>↶</button>
          {target && !dirty && !conflict && <button className="primary" disabled={busy}
            onClick={() => visit(active.id, target)}>{target.label}</button>}
          <button aria-label="Turn right" onClick={() => rotate(Math.PI/4)}>↷</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className="laurels keepsakes">
      <div className="hall-heading">
        <button
          disabled={busy || !history.length}
          onClick={() => {
            setHistory(history.slice(0, -1));
            hold("");
            tell("");
          }}
        >
          Undo
        </button>
        {conflict ? (
          <button
            onClick={() => {
              reset(data);
              tell("");
            }}
          >
            Load latest
          </button>
        ) : (
          <button
            disabled={!dirty || busy}
            className="primary"
            onClick={async () => {
              const saved = await save(slots, base.revision, tell);
              if (saved) {
                reset(saved);
                tell("Shelf saved");
              } else await refresh();
            }}
          >
            {busy ? "Saving…" : "Save shelf"}
          </button>
        )}
      </div>
      <div className="hall-actions">
        <strong role="status">
          {conflict
            ? "Shelf changed · Load latest to reset"
            : note ||
              (active
                ? active.title + " · Choose a spot"
                : current
                  ? "Drag a keepsake or tap to lift"
                  : "Tap a keepsake to move it")}
        </strong>
        {active ? (
          <div className="row">
            <button className="primary" onClick={() => focus(true)}>Inspect</button>
            {["Left", "Middle", "Right", "Box"].map((label, i) => (
              <button key={label} onClick={() => pick(i)}>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className="row">
            {drawer.length > 1 && (
              <button aria-label="Previous keepsake" onClick={() => cycle(-1)}>
                ‹
              </button>
            )}
            {current && (
              <button className="primary" onClick={() => pick(3)}>
                {current.title} · {(cursor % drawer.length) + 1}/{drawer.length}
              </button>
            )}
            {drawer.length > 1 && (
              <button aria-label="Next keepsake" onClick={() => cycle(1)}>
                ›
              </button>
            )}
          </div>
        )}
      </div>
      <div className="shelf-keys">
          {objects.slice(0, 3).map(
            (o, i) =>
              o && (
                <button key={i} onClick={() => pick(i)}>
                  Slot {i + 1} · {o.title}
                </button>
              ),
          )}
      </div>
    </div>
  );
}
