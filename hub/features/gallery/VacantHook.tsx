import { useEffect, useRef } from "react";
import { useFeed } from "../town/feed";
import { survivingPrint } from "./inspection";
import type { Post } from "./shared";

export function VacantHook({
  removed,
  order,
  prints,
  go,
}: {
  removed: string;
  order: string[];
  prints: Post[];
  go: (page: string, id: string) => void;
}) {
  const next = survivingPrint(
    order,
    removed,
    prints.map((p) => p.id),
  );
  const work = prints.find((p) => p.id === next);
  const handle = useRef<HTMLButtonElement>(null);
  const ring = () => go("gallery", work?.id || "room");
  useFeed({
    kind: "art",
    id: "",
    image: "",
    zoom: false,
    lens: false,
    vacant: true,
  });
  useEffect(() => {
    handle.current?.focus({ preventScroll: true });
  }, [removed, next]);
  return (
    <div className="art-tour" data-vacant-hook="">
      <div className="hook-guide">
        <strong role="status">This print is no longer on display</strong>
        <button ref={handle} data-next-art="" onClick={ring}>
          {work ? "View " + work.title : "Back to Gallery"}
        </button>
      </div>
      <div>
        <button
          hidden
          data-tag-pull=""
          tabIndex={-1}
          aria-label="Pull the ribbon"
          onClick={ring}
        />
      </div>
    </div>
  );
}
