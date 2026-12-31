// Mount order in the room is mural, west triptych, east triptych.
// Walk in physical order. Decorative placeholders are never destinations.
export function wallStops(ids: string[]) {
  return [4, 5, 6, 3, 7, 8, 9].filter((i) => !!ids[i]);
}
export function wallStep(ids: string[], id: string, step: number) {
  const stops = wallStops(ids);
  if (!stops.length) return "";
  const i = stops.indexOf(ids.indexOf(id));
  if (i < 0) return ids[stops[0]];
  return ids[stops[(i + step + stops.length) % stops.length]];
}

// Prefer a familiar neighbour over whatever moved into the withdrawn slot.
export function recoverStop(
  before: string[],
  after: string[],
  selected: string,
) {
  if (!selected) return "";
  const stops = wallStops(after);
  const available = new Set(stops.map((i) => after[i]));
  if (available.has(selected)) return selected;
  const prior = wallStops(before).map((i) => before[i]);
  const at = prior.indexOf(selected);
  if (at >= 0) {
    for (let d = 1; d < prior.length; d++) {
      if (available.has(prior[at + d])) return prior[at + d];
      if (available.has(prior[at - d])) return prior[at - d];
    }
  }
  return after[stops[0]] || "";
}
