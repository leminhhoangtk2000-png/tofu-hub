export function reminders(value: unknown) {
  const offsets = [
    ...new Set(
      String(value ?? "")
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => n !== 0),
    ),
  ];
  if (
    offsets.length > 6 ||
    offsets.some((n) => !Number.isInteger(n) || n < 1 || n > 10080)
  )
    throw Error("Use up to six reminders from 1 to 10080 minutes.");
  return offsets.sort((a, b) => b - a);
}
export function message(
  template: string,
  event: any,
  time: string,
  link: string,
) {
  const fields = {
    title: event.title,
    description: event.description,
    place: event.place,
    time,
    link,
  };
  return template
    .replace(/\{(title|description|place|time|link)\}/g, (_, k) =>
      String(fields[k]),
    )
    .slice(0, 2000);
}
