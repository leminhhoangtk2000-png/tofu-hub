import type { Campaign } from "../gallery/types";

export type KitTool =
  "camera" | "plane" | "letter" | "ballot" | "clock" | "cup";
export type KitCard = {
  tool: KitTool;
  heading: string;
  lines: string[];
  action: string;
};
export function questKit(q: Campaign, stage: string): KitCard {
  if (stage === "Voting")
    return {
      tool: "ballot",
      heading: "Voting open",
      lines: ["Browse entries", "Read the rules", "Choose your favourite"],
      action: "Preview a ballot",
    };
  if (stage === "Results")
    return {
      tool: "cup",
      heading: "Results posted",
      lines: ["Open the quest", "See the awards"],
      action: "Lift the trophy",
    };
  if (stage === "Under review" || stage === "Voting soon")
    return {
      tool: "clock",
      heading: stage,
      lines: [
        "Entries closed",
        stage === "Voting soon" ? "Voting opens later" : "Results pending",
      ],
      action: "Wind the clock",
    };
  const upcoming = stage === "Upcoming";
  const social = q.kind === "social" || (!q.needsImage && q.needsUrl);
  const lines = [
    "Title" + (q.needsCaption ? " + caption" : ""),
    [q.needsImage ? "Image" : "", q.needsUrl ? "Post link" : ""]
      .filter(Boolean)
      .join(" + "),
    q.discord ? "Discord member" : "",
    "Display permission",
  ].filter(Boolean);
  return {
    tool: upcoming ? "letter" : social ? "plane" : "camera",
    heading: upcoming
      ? "Get ready"
      : social
        ? "Social entry"
        : "Creative entry",
    lines,
    action: upcoming
      ? "Lift the seal"
      : social
        ? "Fly the paper plane"
        : "Pop out a print",
  };
}
