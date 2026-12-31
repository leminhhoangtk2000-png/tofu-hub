import {pawChime} from "./pawChime";
import { Music2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./atmosphere.module.css";

const colors = ["#fffddd", "#ff833e", "#80f6cb", "#ffcb38", "#fff6fb"];
const places = ["#80f6cb", "#ffcb38", "#ff90bc", "#64e2ff", "#c8a4ff"];
const active = new Set<HTMLDivElement>();

// Short compositor-only bursts. No frame loop, canvas or idle particles.
function burst(
  x: number,
  y: number,
  color: string,
  kind: "tap" | "travel" | "reward",
) {
  if (
    document.hidden ||
    !Element.prototype.animate ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  if (active.size >= 3) {
    const oldest = active.values().next().value;
    oldest.remove();
    active.delete(oldest);
  }
  const layer = document.createElement("div");
  layer.className = styles.burst;
  layer.dataset.burst = kind;
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = x + "px";
  layer.style.top = y + "px";
  const big = kind !== "tap",
    reward = kind === "reward";
  const count = reward ? 22 : big ? 12 : 5;
  const duration = reward ? 1050 : big ? 600 : 380;
  const ring = document.createElement("i");
  ring.style.borderColor = color;
  layer.append(ring);
  document.body.append(layer);
  active.add(layer);
  ring.animate(
    [
      { transform: "scale(.25)", opacity: 1 },
      { transform: "scale(" + (big ? 2.8 : 1.35) + ")", opacity: 0 },
    ],
    { duration: duration * 0.7, fill: "forwards", easing: "ease-out" },
  );
  for (let i = 0; i < count; i++) {
    const star = document.createElement("b");
    const angle = (Math.PI * 2 * i) / count;
    const radius =
      (reward ? Math.min(210, innerWidth * 0.43) : big ? 78 : 36) *
      (0.7 + Math.random() * 0.5);
    const dx = Math.cos(angle) * radius,
      dy = Math.sin(angle) * radius;
    star.style.background = i % 2 ? color : colors[i % colors.length];
    layer.append(star);
    star.animate(
      [
        { transform: "translate(0,0) scale(.25)", opacity: 0 },
        {
          transform:
            "translate(" +
            dx * 0.68 +
            "px," +
            (dy * 0.68 - (reward ? 45 : 0)) +
            "px) scale(" +
            (big ? 1.15 : 0.8) +
            ") rotate(50deg)",
          opacity: 1,
          offset: 0.36,
        },
        {
          transform:
            "translate(" +
            dx +
            "px," +
            (dy + (reward ? 90 : 8)) +
            "px) scale(.25) rotate(155deg)",
          opacity: 0,
        },
      ],
      {
        duration: duration * (0.8 + Math.random() * 0.2),
        fill: "both",
        easing: "ease-out",
      },
    );
  }
  setTimeout(() => {
    layer.remove();
    active.delete(layer);
  }, duration + 30);
}

export function celebrate(area: string, op: string) {
  if (
    [
      "core.lead",
      "core.redeem",
      "core.claim",
      "events.check",
      "events.rsvp",
      "gallery.submit",
      "gallery.vote",
      "arena.join",
    ].includes(area + "." + op)
  )
    burst(innerWidth / 2, innerHeight * 0.42, "#ffce48", "reward");
}

export function useAtmosphere(enabled: boolean) {
  const toggle = useRef<() => void>(() => {});
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const bell=pawChime();
    const music = new Audio();
    music.loop = true;
    music.preload = "none";
    let wanted = true;
    try {
      wanted = localStorage.getItem("tofu.music.muted") !== "1";
    } catch {}
    let disposed = false;
    let attempt = 0;
    let screening = false;
    const fail = () => {
      if (disposed || !wanted) return;
      wanted = false;
      setOn(false);
      setFailed(true);
    };
    const pause = () => {
      attempt++;
      bell.stop();
      music.pause();
    };
    const resume = () => {
      if (document.hidden) return pause();
      if (screening || disposed || !wanted || !music.paused) return;
      if (!music.src || music.error) music.src = "/window-seat.m4a";
      const id = ++attempt;
      void music.play().catch((e) => {
        if (disposed || id !== attempt || e.name === "AbortError") return;
        // A denied autoplay request is normal on first visits. Keep the
        // Play button accurate and retry in the next real user gesture.
        if (e.name === "NotAllowedError") {
          setOn(false);
          return;
        }
        fail();
      });
    };
    music.onerror = fail;
    music.onplaying = () => setOn(true);
    music.onpause = () => setOn(false);
    const gesture = (event: Event) => {
      if (!wanted || !music.paused || !event.isTrusted) return;
      if (
        event.target instanceof Element &&
        event.target.closest("[data-music-toggle]")
      )
        return;
      if (
        event instanceof KeyboardEvent &&
        (event.repeat ||
          event.ctrlKey ||
          event.altKey ||
          event.metaKey ||
          event.key === "Escape")
      )
        return;
      resume();
    };
    const gestures = ["click", "touchend", "keydown"] as const;
    for (const event of gestures)
      document.addEventListener(event, gesture, {
        capture: true,
        passive: true,
      });
    toggle.current = () => {
      const shouldPlay = screening || music.paused;
      if (screening) window.dispatchEvent(new Event("studio-stop"));
      wanted = shouldPlay;
      try {
        localStorage.setItem("tofu.music.muted", wanted ? "0" : "1");
      } catch {}
      setFailed(false);
      if (wanted) resume();
      else {
        pause();
        setOn(false);
      }
    };
    resume();
    const tap = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const target = e.target.closest<HTMLElement>(
        ".world button, .world a[href]",
      );
      if (!target || target.matches(":disabled,[aria-disabled=true]")) return;
      if(target.hasAttribute("data-paw-bell")){
        if(wanted && e.isTrusted && (!target.hasAttribute("data-five")||window.matchMedia("(prefers-reduced-motion: reduce)").matches))bell.strike();
        return;
      }
      const site = target.getAttribute("data-site");
      const travel =
        site !== null ||
        target.matches(".station,.travel-toggle,.room-title a,.play-bar a");
      const rect = e.detail ? null : target.getBoundingClientRect();
      burst(
        rect ? rect.left + rect.width / 2 : e.clientX,
        rect ? rect.top + rect.height / 2 : e.clientY,
        site !== null ? places[Number(site)] || colors[3] : colors[3],
        travel ? "travel" : "tap",
      );
    };
    const screen = () => { screening = true; pause(); };
    const finish = () => { screening = false; resume(); };
    window.addEventListener("studio-start", screen);
    window.addEventListener("studio-end", finish);
    document.addEventListener("click", tap, true);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", resume);
    return () => {
      window.removeEventListener("studio-start", screen);
      window.removeEventListener("studio-end", finish);
      document.removeEventListener("click", tap, true);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", resume);
      for (const layer of active) layer.remove();
      active.clear();
      disposed = true;
      bell.stop();
      toggle.current = () => {};
      for (const event of gestures)
        document.removeEventListener(event, gesture, true);
      music.onplaying = music.onpause = null;
      music.onerror = null;
      music.pause();
      if (music.hasAttribute("src")) {
        music.removeAttribute("src");
        music.load();
      }
      setOn(false);
      setFailed(false);
    };
  }, [enabled]);
  if (!enabled) return null;
  const name = on ? "Pause music" : failed ? "Retry music" : "Play music";
  return (
    <button
      type="button"
      className={styles.music}
      title={name + " · Window Seat"}
      aria-label={name}
      aria-pressed={on}
      data-music-toggle=""
      onClick={() => toggle.current()}
    >
      {failed ? <VolumeX size={19} /> : <Music2 size={19} />}
      {on && (
        <span aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
    </button>
  );
}
