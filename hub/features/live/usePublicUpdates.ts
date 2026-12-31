import { useEffect, useRef } from "react";

// One stream per visible public tab. Only the normal authenticated GET can
// supply data. Never replace a view while its mutation is outstanding.
export function usePublicUpdates(
  enabled: boolean,
  revision: string | undefined,
  writing: { current: boolean },
  refresh: () => Promise<boolean | undefined>,
  pollOnly = false,
) {
  const applied = useRef(revision);
  useEffect(() => {
    applied.current = revision;
  }, [revision]);
  useEffect(() => {
    if (!enabled) return;
    let stream: EventSource | undefined,
      pending = false,
      fetching = false,
      disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let probe: AbortController | undefined;
    let last: string | undefined;
    const active = () =>
      !disposed && !document.hidden && navigator.onLine !== false;
    function queue(delay = 120 + Math.random() * 160) {
      if (!active()) return;
      pending = true;
      if (timer || fetching) return;
      timer = setTimeout(async () => {
        timer = undefined;
        if (!active() || !pending) return;
        if (last === applied.current) {
          pending = false;
          return;
        }
        if (writing.current) {
          queue(250);
          return;
        }
        pending = false;
        fetching = true;
        const ok = await refresh();
        fetching = false;
        if (pending) queue();
        else if (ok === false) queue(5000);
      }, delay);
    }
    function receive(token: string) {
      if (!token || token === last) return;
      last = token;
      if (token !== applied.current) queue();
    }
    // No polling when SSE is healthy. Probe only the lightweight version
    // endpoint when streaming is unavailable (e.g. an embedded WebView).
    function fallback() {
      if (!active() || retry) return;
      retry = setTimeout(async () => {
        retry = undefined;
        if (!active()) return;
        const controller = new AbortController();
        probe = controller;
        try {
          const r = await fetch("/api/hub?live=version", {
            cache: "no-store",
            signal: controller.signal,
          });
          if (r.ok && !controller.signal.aborted)
            receive((await r.json()).revision);
        } catch {}
        if (controller.signal.aborted || !active()) return;
        if (stream?.readyState === 2) {
          stream.close();
          stream = undefined;
          connect();
        } else fallback();
      }, pollOnly ? 8000 : 30000);
    }
    function stop() {
      stream?.close();
      stream = undefined;
      clearTimeout(timer);
      timer = undefined;
      clearTimeout(retry);
      retry = undefined;
      probe?.abort();
      pending = false;
      last = undefined;
    }
    function connect() {
      if (!active() || stream) return;
      if (pollOnly || !window.EventSource) {
        fallback();
        return;
      }
      const s = (stream = new EventSource("/api/hub?live=stream"));
      s.onmessage = (e) => {
        if (stream !== s) return;
        clearTimeout(retry);
        retry = undefined;
        probe?.abort();
        receive(e.data);
      };
      s.onerror = () => {
        if (stream === s) fallback();
      };
      fallback();
    }
    function visible() {
      if (document.hidden) stop();
      else connect();
    }
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("online", connect);
    window.addEventListener("offline", stop);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", connect);
    connect();
    return () => {
      disposed = true;
      stop();
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("online", connect);
      window.removeEventListener("offline", stop);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", connect);
    };
  }, [enabled, writing, refresh, pollOnly]);
}
