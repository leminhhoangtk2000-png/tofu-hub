export type Exhibition = {
  id: string;
  title: string;
  cover: string;
  works: string[];
  start: number;
  end: number;
  palette: "meadow" | "twilight" | "peach";
  version: number;
  sample?: boolean;
};
export function currentExhibition(
  schedule: Exhibition[],
  ids: Set<string>,
  now: number,
) {
  const show = schedule.find((x) => x.start <= now && now < x.end);
  if (!show) return;
  const works = show.works.filter((id) => ids.has(id));
  if (!works.length) return;
  return {
    ...show,
    works,
    cover: works.includes(show.cover) ? show.cover : works[0],
  };
}
export function scheduleShow(
  schedule: Exhibition[],
  show: Exhibition,
  ids: Set<string>,
) {
  const old = schedule.find((x) => x.id === show.id);
  if ((old?.version ?? 0) !== show.version)
    throw Error("Schedule changed. Refresh and try again.");
  if (
    !Array.isArray(show.works) ||
    show.works.length < 3 ||
    show.works.length > 8 ||
    new Set(show.works).size !== show.works.length ||
    !show.works.includes(show.cover) ||
    !show.works.every((id) => ids.has(id))
  )
    throw Error("Choose 3–8 distinct public artworks, including the cover.");
  if (
    show.start >= show.end ||
    schedule.some(
      (x) => x.id !== show.id && show.start < x.end && show.end > x.start,
    )
  )
    throw Error("Choose a time outside another exhibition.");
  return [
    ...schedule.filter((x) => x.id !== show.id),
    { ...show, version: show.version + 1 },
  ].sort((a, b) => a.start - b.start);
}
