import type { seed } from "../features/workspace";
import { samples } from "../features/events/wheel";
import type { Program } from "../features/events/program";

export function addSamples(s: ReturnType<typeof seed>) {
    const template = s.events.items.find(item => item.id === "sample-0");
    const desk = s.gallery.campaigns.find(item => item.id === "desk");
    if (!template || !desk || s.events.items.some(item => item.id === "demo-wheel")) return;
    s.gallery.campaigns.push({
      ...structuredClone(desk), id: "demo-shell", title: "Design a shell for Tofu",
      about: "Sketch a shell and share your design with the town.", category: "Shell",
      rules: "Submit one original drawing. Demo only, no prizes.", awards: [],
    });
    const activities: [string, string, Program][] = [
      ["Challenge Wheel", "Choose a creative prompt with your neighbors.", { type: "wheel", stops: samples }],
      ["Shell Sketch Jam", "Draw a new look for Tofu.", { type: "jam", stops: ["demo-shell"] }],
      ["Gallery Walk", "Take a guided tour of five sample prints.", { type: "walk", stops: [0,1,2,3,4].map(i => "sample-" + i) }],
      ["Town Treasure Hunt", "Find three stamps around town.", { type: "hunt", stops: ["quest","gallery","plaza"] }],
      ["Study nook", "Try a focus session with Tofu.", { type: "focus", stops: ["sand"] }],
      ["Practice Q&A", "Try the demo question box with a host.", { type: "ama", stops: ["stage"] }],
    ];
    for (const [title, description, program] of activities) {
      s.events.items.push({
        ...structuredClone(template), id: "demo-" + program.type, title, description, program,
        start: Date.now() - 60000, end: desk.ends, place: "Tofu Town", url: "",
        people: [], jobs: [], badge: "", checkIn: false, sync: false, discord: false,
      });
    }
}
