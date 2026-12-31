import { useRef, useEffect, useState } from "react";
import { compose, rate } from "./score";
import { draw } from "./draw";
import type { Post } from "../gallery/shared";
import css from "./studio.module.css";

// Use a shared time slot so visitors can join midway without streaming video.
export function Screen({ works }: { works: Post[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [info, set] = useState({ name: "", artist: "", at: 0 }),
    [sound, listen] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const order = works.map((p) => p.id).join("/");
  useEffect(() => {
    let request = 0,
      slot = -1,
      last = -1,
      source: AudioBufferSourceNode;
    let timer: number;
    const stop = () => {
      clearTimeout(timer);
      source?.stop();
      source = undefined;
    };
    const frame = () => {
      const now = Date.now(),
        current = Math.floor(now / 8000),
        t = (now % 8000) / 1000;
      const p = works[current % works.length];
      if (slot !== current) {
        slot = current;
        stop();
        set({
          name: p.title,
          artist: p.name,
          at: (current % works.length) + 1,
        });
        const ctx = audio.current;
        if (ctx && p.studio.kind !== "Painting") {
          const samples = compose(p.studio);
          const buffer = ctx.createBuffer(1, samples.length, rate);
          buffer.getChannelData(0).set(samples);
          source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.start(0, t);
        }
        draw(ref.current, p.studio, p.studio.kind === "Painting" ? 0 : t);
      } else if (p.studio.kind !== "Painting" && now - last >= 40)
        draw(ref.current, p.studio, t);
      if (now - last >= 40) last = now;
      if (
        p.studio.kind === "Painting" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        timer = window.setTimeout(frame, 8000 - (now % 8000));
      else request = requestAnimationFrame(frame);
    };
    const visible = () => {
      cancelAnimationFrame(request);
      stop();
      slot = -1;
      if (!document.hidden) frame();
    };
    document.addEventListener("visibilitychange", visible);
    visible();
    return () => {
      document.removeEventListener("visibilitychange", visible);
      cancelAnimationFrame(request);
      stop();
    };
  }, [order, sound]);
  useEffect(() => {
    function quiet() {
      if (!audio.current) return;
      void audio.current.close();
      audio.current = null;
      listen(false);
      window.dispatchEvent(new Event("studio-end"));
    }
    window.addEventListener("studio-stop", quiet);
    return () => {
      window.removeEventListener("studio-stop", quiet);
      quiet();
    };
  }, []);
  return (
    <div className={css.watch}>
      <div className={css.player}>
        <canvas
          ref={ref}
          width={960}
          height={540}
          aria-label="Community screening"
        />
      </div>
      <h3>
        {info.name} · @{info.artist}
      </h3>
      <div className={css.tools}>
        <small>
          NOW SHOWING · {info.at} / {works.length}
        </small>
        <button
          onClick={() => {
            if (sound) {
              window.dispatchEvent(new Event("studio-stop"));
              return;
            }
            if (typeof AudioContext === "undefined") return;
            const ctx = new AudioContext();
            audio.current = ctx;
            window.dispatchEvent(new Event("studio-start"));
            listen(true);
            void ctx
              .resume()
              .catch(() => window.dispatchEvent(new Event("studio-stop")));
          }}
        >
          {sound ? "Mute screening" : "Listen together"}
        </button>
      </div>
      <p>
        New piece every 8 seconds. Share this page to watch the same rotation.
      </p>
    </div>
  );
}
