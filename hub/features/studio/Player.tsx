import { useEffect, useRef, useState, type PointerEvent } from "react";
import { compose, rate, wav, type Score } from "./score";
import { draw } from "./draw";
import css from "./studio.module.css";

export function poster(s: Score) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 540;
  draw(canvas, s);
  return canvas.toDataURL("image/jpeg", 0.88);
}
function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function Player({
  score,
  mark,
  compact = false,
}: {
  score: Score;
  mark?: (x: number, y: number) => void;
  compact?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    stop = useRef(() => {}),
    last = useRef<number[]>([]);
  const [playing, set] = useState(""),
    [error, warn] = useState(""),
    [canRecord, allow] = useState(false);
  const key = JSON.stringify(score);
  useEffect(() => {
    draw(ref.current, score);
    allow(typeof MediaRecorder !== "undefined" && !!ref.current.captureStream);
    return () => stop.current();
  }, [key]);
  function play(record = false) {
    window.dispatchEvent(new Event("studio-stop"));
    window.dispatchEvent(new Event("studio-start"));
    const canvas = ref.current;
    let audio: AudioContext,
      raf = 0,
      done = false,
      rec: MediaRecorder,
      stream: MediaStream;
    const chunks: Blob[] = [];
    warn("");
    const hidden = () => {
      if (document.hidden) cancel();
    };
    const cancel = () => finish(false);
    const finish = (save: boolean) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("studio-stop", cancel);
      if (rec?.state === "recording") {
        if (!save) rec.onstop = null;
        rec.stop();
      }
      stream?.getTracks().forEach((t) => t.stop());
      if (audio) void audio.close().catch(() => {});
      window.dispatchEvent(new Event("studio-end"));
      draw(canvas, score);
      set("");
    };
    stop.current = cancel;
    try {
      audio = new AudioContext();
      const samples = compose(score);
      const buffer = audio.createBuffer(1, samples.length, rate);
      buffer.getChannelData(0).set(samples);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      if (record) {
        const dest = audio.createMediaStreamDestination();
        source.connect(dest);
        stream = canvas.captureStream(24);
        stream.addTrack(dest.stream.getAudioTracks()[0]);
        rec = new MediaRecorder(stream, { videoBitsPerSecond: 1800000 });
        rec.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        rec.onstop = () => {
          if (chunks.length)
            download(
              new Blob(chunks, { type: rec.mimeType }),
              "tofu-film." + (rec.mimeType.includes("mp4") ? "mp4" : "webm"),
            );
          else warn("Recording unavailable on this device.");
        };
        rec.onerror = () => {
          warn("Could not record this film.");
          cancel();
        };
        rec.start();
      }
      document.addEventListener("visibilitychange", hidden);
      window.addEventListener("studio-stop", cancel);
      set(record ? "Recording" : "Playing");
      const start = audio.currentTime;
      let prev = -1;
      function frame() {
        const t = audio.currentTime - start;
        if (t >= 8) {
          finish(true);
          return;
        }
        if (t - prev >= 1 / 30) {
          draw(canvas, score, t);
          prev = t;
        }
        raf = requestAnimationFrame(frame);
      }
      void audio.resume().catch(() => {
        warn("Audio unavailable.");
        cancel();
      });
      source.start();
      frame();
    } catch {
      warn("Playback or recording unavailable on this device.");
      cancel();
    }
  }
  function paint(e: PointerEvent<HTMLCanvasElement>) {
    if (!mark || playing || !e.isPrimary) return;
    const el = e.currentTarget,
      r = el.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) * 960) / r.width),
      y = Math.round(((e.clientY - r.top) * 540) / r.height);
    if (x < 0 || x > 960 || y < 0 || y > 540) return;
    if (e.type === "pointerdown") {
      el.setPointerCapture(e.pointerId);
    } else if (
      !el.hasPointerCapture(e.pointerId) ||
      Math.hypot(x - last.current[0], y - last.current[1]) < 35
    )
      return;
    last.current = [x, y];
    mark(x, y);
  }
  return (
    <div className={css.player}>
      <canvas
        width={960}
        height={540}
        ref={ref}
        aria-label={mark ? "Draw a path for Tofu" : "Studio artwork"}
        style={{
          touchAction: mark ? "none" : "auto",
          cursor: mark ? "crosshair" : "auto",
        }}
        onPointerDown={paint}
        onPointerMove={paint}
      />
      <div className={css.tools}>
        {score.kind !== "Painting" && (
          <button
            type="button"
            onClick={() => (playing ? stop.current() : play())}
          >
            {playing ? "Stop · " + playing : "Play · 8s"}
          </button>
        )}
        {!compact && !playing && (
          <>
            <button
              type="button"
              onClick={() =>
                ref.current.toBlob((b) => {
                  if (b) download(b, "tofu.png");
                })
              }
            >
              Save PNG
            </button>
            {score.kind !== "Painting" && (
              <button
                type="button"
                onClick={() => download(wav(compose(score)), "tofu.wav")}
              >
                Save WAV
              </button>
            )}
            {score.kind === "Film" && canRecord && (
              <button type="button" onClick={() => play(true)}>
                Save film
              </button>
            )}
          </>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
