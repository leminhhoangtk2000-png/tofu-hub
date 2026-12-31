import { useState, useEffect } from "react";
import type { Campaign } from "../gallery/types";
import { activeRibbon, type Ribbon } from "./signals";
const key = "tofu.quest.ribbon";
function save(value: Ribbon | null) {
  try {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
  } catch {
    /* Session-only memory still works. */
  }
}
export function useRibbon(
  ready: boolean,
  owner: string,
  quests: Campaign[],
  now: number,
  allowed: boolean,
) {
  const [saved, set] = useState<Ribbon | null | undefined>();
  useEffect(() => {
    let value: Ribbon | null = null;
    try {
      value = JSON.parse(sessionStorage.getItem(key) || "null");
    } catch {
      save(null);
    }
    set(value);
  }, []);
  const quest = activeRibbon(saved, owner, quests, now, allowed);
  useEffect(() => {
    if (ready && saved && !quest) {
      set(null);
      save(null);
    }
  }, [ready, saved, quest]);
  function toggle(id: string) {
    const value = quest?.id === id ? null : { id, owner };
    if (value && !activeRibbon(value, owner, quests, Date.now(), allowed))
      return;
    set(value);
    save(value);
  }
  return { quest, toggle };
}
