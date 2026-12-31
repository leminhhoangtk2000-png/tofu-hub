export const GAMES = ["Chess", "Shell Battle"] as const;
export type Game = (typeof GAMES)[number];
export const SKILLS = [
  "Bonk",
  "Crush",
  "Shield",
  "Recharge",
  "Overdrive",
  "Burst",
  "Counter",
  "Dash",
  "Pierce",
  "Drain",
  "Pulse",
  "Focus",
] as const;
export type Skill = (typeof SKILLS)[number];
export type Plan = {
  attack: number;
  caution: number;
  creativity: number;
  persona: string;
  skills: Skill[];
  lines: { start: string; hit: string; win: string; lose: string };
};
export const basic: Plan = {
  attack: 50,
  caution: 50,
  creativity: 50,
  persona: "Sunny",
  skills: ["Bonk", "Crush", "Shield", "Burst"],
  lines: {
    start: "Ready, little rival?",
    hit: "Boop!",
    win: "Tiny pet, big moves!",
    lose: "I blame the Wi-Fi.",
  },
};
export type Fighter = {
  id: string;
  name: string;
  shell: string;
  version: number;
  plan: Plan;
};
export type Frame = {
  skill?: Skill;
  action: string;
  actor: number;
  hp?: number[];
  energy?: number[];
  fen?: string;
  line?: string;
};
export type Result = { frames: Frame[]; winner: number; reason: string };
