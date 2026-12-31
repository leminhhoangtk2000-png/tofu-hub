import { useState } from "react";
import { Pencil, Ticket, Trophy, Mail } from "lucide-react";
import { letters, stamps, mailStack } from "./mail";
import { useFeed } from "./feed";
export default function MailboxView({
  data,
  bookmark,
  enabled,
  now,
  open,
}: {
  data: Parameters<typeof letters>[0];
  bookmark: import("./mail").MailBookmark;
  enabled: boolean[];
  now: number;
  open: (page: string, id: string) => void;
}) {
  const all = letters(data, now);
  const [requested, choose] = useState(bookmark.pick ?? all[0]?.stamp ?? 1);
  const [selected, select] = useState(bookmark.selected || "");
  function step(direction: number) {
    choose(pick);
    select(stack[(index + stack.length + direction) % stack.length].id);
  }
  function visit(page: string, id: string) {
    bookmark.pick = pick;
    bookmark.selected = item?.id;
    bookmark.room = id === "room" ? page : undefined;
    open(page, id);
  }
  const { pick, stack, index, item, explore } = mailStack(
    all,
    requested,
    selected,
    enabled,
  );
  const destination = [
    ["Quest House", "challenges", "room"],
    ["Gallery", "gallery", "room"],
    ["Event Plaza", "events", "room"],
    ["Arena", "arena", "room"],
  ][pick];
  useFeed({
    kind: "mail",
    pick,
    id: item?.id || "",
    explore,
    count: stack.length,
  });
  return (
    <div className="laurels home-mail">
      <div className="hall-heading">
        {[Pencil, Mail, Ticket, Trophy].map((Icon, i) => (
          <button
            key={i}
            type="button"
            style={{
              borderBottom:
                "5px solid " + ["#fa6239", "#4c997d", "#8b76cf", "#d38d28"][i],
            }}
            aria-label={stamps[i]}
            title={stamps[i]}
            aria-description={
              all.filter((m) => m.stamp === i).length + " letters"
            }
            aria-pressed={i === pick}
            data-seal={i}
            onClick={() => {
              choose(i);
              select("");
            }}
          >
            <Icon size={18} />
            <span data-empty={!all.some((m) => m.stamp === i) || undefined}>
              {all.filter((m) => m.stamp === i).length}
            </span>
          </button>
        ))}
      </div>
      <div className="hall-actions" aria-live="polite">
        {enabled[1] && (
          <button onClick={() => visit("profile", "album/0")}>My album</button>
        )}
        <strong>
          {stamps[pick]} · {item ? item.label : "No letters yet"}
          {stack.length > 1 && " · " + (index + 1) + " / " + stack.length}
        </strong>
        {explore && (
          <button
            data-visit-mail
            className="primary"
            onClick={() => visit(destination[1], destination[2])}
          >
            Visit {destination[0]} →
          </button>
        )}
        {item && (
          <div className="row">
            {stack.length > 1 && (
              <button
                onClick={() => step(-1)}
                data-mail-step="-1"
                aria-label="Previous letter"
              >
                ‹
              </button>
            )}
            <button
              className="primary"
              data-open-letter
              onClick={() => visit(item.page, item.id)}
            >
              {item.title} →
            </button>
            {stack.length > 1 && (
              <button
                onClick={() => step(1)}
                data-mail-step="1"
                aria-label="Next letter"
              >
                ›
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
