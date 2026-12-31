// Carry the deadline across refreshes so a 120/144 Hz display does not
// turn an intended 60 fps cadence into 48 fps.
export function framePacing() {
  let due = 0,
    period = 0;
  return (now: number, background: boolean, slow: boolean) => {
    const step = 1000 / (background ? 20 : slow ? 30 : 60);
    if (period === step && now + 0.75 < due) return false;
    due = (step !== period || now - due >= step ? now : due) + step;
    period = step;
    return true;
  };
}
// Development-only, rendered-frame counter. No logging or network traffic.
export function frameMeter(parent: HTMLElement) {
  const label = document.createElement("output");
  label.style.cssText =
    "position:absolute;left:50%;top:clamp(4px,calc(390px - 45vw),108px);transform:translateX(-50%);font:12px monospace;padding:5px 10px;border-radius:8px;color:white;background:#261935e8;pointer-events:none;z-index:50";
  label.setAttribute("aria-live", "off");
  let start = 0,
    count = 0,
    slowest = 0,
    previous = 0;
  function toggle(event: KeyboardEvent) {
    if (event.key !== "F8" || !event.shiftKey || event.repeat) return;
    event.preventDefault();
    if (label.isConnected) {
      label.remove();
      return;
    }
    label.textContent = "Sampling…";
    parent.append(label);
    previous = start = performance.now();
    count = slowest = 0;
  }
  window.addEventListener("keydown", toggle);
  return {
    frame(now: number) {
      if (!label.isConnected) return;
      if (now - previous > 1000) {
        previous = start = now;
        count = slowest = 0;
        return;
      }
      slowest = Math.max(slowest, now - previous);
      previous = now;
      count++;
      if (now - start < 2500) return;
      label.textContent =
        ((count * 1000) / (now - start)).toFixed(1) +
        " FPS · max " +
        Math.round(slowest) +
        " ms";
      start = now;
      count = slowest = 0;
    },
    dispose() {
      label.remove();
      window.removeEventListener("keydown", toggle);
    },
  };
}
