// One synthetic brass strike with independently decaying, inharmonic
// partials. No audio is loaded or allocated until the bell is pulled.
export function pawChime() {
  let context: AudioContext | undefined;
  function stop() {
    const ctx = context;
    context = undefined;
    if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
  }
  function strike() {
    if (typeof AudioContext === "undefined" || document.hidden) return;
    try {
      const ctx = (context ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(stop);
      const t = ctx.currentTime;
      for (const [hz, peak, decay] of [
        [924, 0.056, 0.92],
        [936, 0.014, 0.56],
        [2125, 0.019, 0.33],
        [3541, 0.006, 0.12],
      ]) {
        const partial = ctx.createOscillator(),
          volume = ctx.createGain();
        partial.frequency.value = hz;
        volume.gain.setValueAtTime(0, t);
        volume.gain.linearRampToValueAtTime(peak, t + 0.005);
        volume.gain.exponentialRampToValueAtTime(0.00001, t + decay);
        partial.connect(volume).connect(ctx.destination);
        partial.onended = () => {
          partial.disconnect();
          volume.disconnect();
        };
        partial.start(t);
        partial.stop(t + decay + 0.01);
      }
    } catch {
      stop();
    }
  }
  return { stop, strike };
}
