import { useEffect, useState, type ReactNode } from "react";
import type { Props } from "../contract";
import type { Campaign, Entry } from "./types";
import { ExternalLink } from "lucide-react";
import { headers } from "../headers";
import g from "./gallery.module.css";

export function useEntryImage(p?: Post) {
  const [src, set] = useState("");
  const [failed, fail] = useState(false);
  const locked =
    p?.status !== "published" && !!p?.image?.startsWith("/api/media?id=");
  useEffect(() => {
    set("");
    fail(false);
    if (!locked) return;
    let active = true,
      imgUrl = "";
    const ctrl = new AbortController();
    async function load() {
      try {
        const response = await fetch(p.image, {
          headers: await headers(),
          signal: ctrl.signal,
        });
        if (!response.ok) throw Error();
        const blob = await response.blob();
        if (active) {
          imgUrl = URL.createObjectURL(blob);
          set(imgUrl);
        }
      } catch {
        if (active) fail(true);
      }
    }
    load();
    return () => {
      active = false;
      ctrl.abort();
      if (imgUrl) URL.revokeObjectURL(imgUrl);
    };
  }, [locked, p?.image]);
  return { src: locked ? src : p?.image || "", failed };
}
function EntryImage({ p }: { p: Post }) {
  const { src, failed } = useEntryImage(p);
  if (!src) return <span>{failed ? "Image unavailable" : "Loading…"}</span>;
  return <img src={src} alt={p.title} className={g.picture} />;
}
export type Post = Omit<Entry, "author"> & {
  categoryName?: string;
  name: string;
  mine: boolean;
  showGallery: boolean;
  votes: number | null;
  voted: boolean;
  liked: boolean;
  likes: number;
  reports?: string[];
};
export type Quest = Campaign & { used: number };
export const date = (ms: number) =>
  new Date(ms).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
export function Check({
  name,
  children,
  checked,
  required = false,
}: {
  name: string;
  children: ReactNode;
  checked?: boolean;
  required?: boolean;
}) {
  return (
    <label className={g.check}>
      <input
        type="checkbox"
        required={required}
        defaultChecked={checked}
        name={name}
      />
      {children}
    </label>
  );
}
export async function file(form: FormData, notify: Props["notify"]) {
  const img = form.get("image") as File;
  if (!img?.size) return "";
  if (img.size > 5 * 1024 * 1024) {
    notify("Max 5 MB");
    return false;
  }
  return new Promise<string | false>((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => {
      notify("Image unavailable");
      resolve(false);
    };
    r.readAsDataURL(img);
  });
}
export function Evidence({ p }: { p: Post }) {
  return (
    <>
      {p.image && <EntryImage p={p} key={p.image} />}
      {p.url && (
        <a href={p.url} target="_blank" rel="nofollow noreferrer ugc">
          {new URL(p.url).hostname} <ExternalLink size={16} />
        </a>
      )}
    </>
  );
}
export function Dates({ q, vi = false }: { q: Campaign; vi?: boolean }) {
  return (
    <div className="stack">
      <div>
        <b>{vi ? "Nhận bài" : "Entries"}</b>
        <p>
          {date(q.starts)} — {date(q.ends)}
        </p>
      </div>
      {q.mode !== "off" && (
        <div>
          <b>{vi ? "Bình chọn" : "Voting"}</b>
          <p>
            {date(q.voteFrom)} — {date(q.voteUntil)}
          </p>
        </div>
      )}
    </div>
  );
}
