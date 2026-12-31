import type { Context } from "../contract";
import { randomUUID } from "node:crypto";
export type Letter = {
  key: string;
  text: string;
  state: "waiting" | "mic" | "answered";
  answer?: string;
  at: number;
};
type Guest = { id: string; letter?: Letter };
type Room = {
  people: Guest[];
  start: number;
  end: number;
  discord: boolean;
  cancelled: boolean;
  published: boolean;
};
function eligible(room: Room, c: Context, g: Guest) {
  const user = c.users[g.id];
  return user && !user.blocked && (!room.discord || user.discordMember);
}
function lines(room: Room, c: Context) {
  return room.people
    .filter((g) => g.letter && eligible(room, c, g))
    .map((g) => g.letter)
    .sort((a, b) => a.at - b.at);
}
export function session(room: Room, c: Context, now: number) {
  if (room.cancelled || !room.published || now < room.start) return;
  const guest = room.people.find((x) => x.id === c.me?.id);
  const member = guest && eligible(room, c, guest);
  const host = c.can("manage");
  if (!host && !member) return;
  const all = lines(room, c);
  const live = now < room.end;
  return {
    queue: host ? all : undefined,
    mine: member ? guest.letter : undefined,
    current: live ? all.find((x) => x.state === "mic") : undefined,
    book: all.filter((x) => x.state === "answered"),
  };
}
function clean(x: unknown, max: number) {
  if (typeof x !== "string" || !x.trim() || x.length > max)
    throw Error("Enter 1–" + max + " characters.");
  return x.trim().replace(/\s+/g, " ");
}
export function postLetter(g: Guest, text: unknown, now: number) {
  if (g.letter) throw Error("You already have a question on this ticket.");
  g.letter = {
    key: randomUUID(),
    text: clean(text, 140),
    state: "waiting",
    at: now,
  };
}
export function moderate(room: Room, c: Context, b: any, now: number) {
  if (!c.can("manage")) throw Error("Host access required.");
  const owner = room.people.find((g) => g.letter && g.letter.key === b.key);
  const q = owner?.letter;
  if (!q || q.state !== b.state)
    throw Error("Question changed. Refresh the queue.");
  if (b.action === "remove") {
    delete owner.letter;
    return;
  }
  if (now < room.start || now >= room.end || !eligible(room, c, owner))
    throw Error("Question unavailable.");
  if (b.action === "select" && q.state === "waiting") {
    if (lines(room, c).some((x) => x.state === "mic"))
      throw Error("Finish the current question first.");
    // A disconnected member must not reclaim a second live microphone on return.
    for (const g of room.people)
      if (g.letter?.state === "mic") g.letter.state = "waiting";
    q.state = "mic";
  } else if (b.action === "reply" && q.state === "mic") {
    q.answer = clean(b.answer, 280);
    q.at = now;
    q.state = "answered";
  } else throw Error("Invalid question transition.");
}
