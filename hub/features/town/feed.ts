import { createContext, useContext, useEffect, type RefObject } from "react";
import type { Frame, Game } from "../arena/rules";
export type Duel = {
  kind: "duel";
  score?: import("./arenaScore").Score;
  game: Game;
  key: string;
  index: number;
  frame?: Frame;
  previous?: Frame;
  charges?: import("../arena/cues").Charge[];
  shells: string[];
  paused?: boolean;
  duration: number;
  winner?: number;
  seat?: boolean;
  spectator?: number;
  fanCam?: boolean;
  greetings?: number;
  greetFan?: () => void;
  focusFan?: (index: number) => void;
  joinSeat?: (i: number) => void;
  chooseSeat?: (i: number) => void;
  inspect?: boolean;
  scrub?: { fraction: number; seek: (fraction: number) => void };
  cheers?: number;
  reel?: {
    index: number;
    position: number;
    marks: number[];
    origin: number;
    select: (index: number) => void;
  };
  lesson?: { round?:number; count?:number; select?:(round:number)=>void; source?: number; targets: number[]; guess?: number; revealed?: boolean; matched?: boolean };
};
export type Exhibit = {
  note?: import("../gallery/notePages").ArtistNote;
  kind: "art";
  vacant?:boolean;
  image: string;
  id: string;
  zoom: boolean;
  lens: boolean;
  lensReady?: boolean;
  onLensReady?: (ready:boolean)=>void;
  following?: boolean;
  stop?: { pos: number; count: number; tour?:string };
  clipped?: boolean;
};
export type Podium = {
  kind: "podium";
  book?:import("../arena/rankBook").RankBook;
  previewBell?: boolean;
  weekly?: boolean;
  battle?: boolean;
  key: string;
  lineup: {
    shell: string;
    rank: number;
    name: string;
    count: number;
    replay?: string;
    credit?: import("../arena/podiumReplay").Credit;
    wins?: number;
    losses?: number;
    draws?: number;
  }[];
  pick: number;
};
export const matColors = ["#bd7546", "#427767", "#513853", "#edab47"];
export type Paper = {
  receipt?: { code: string; raised: boolean };
  secondsLeft?: number;
  post?: "closed" | "rest" | "ready" | "verify" | "checking" | "filed";
  print?: import("../gallery/questPages").QuestPrint;
  kind: "paper";
  id: string;
  cover: string;
  bench?: { compare?: {source:string;before:boolean;flip:()=>void;failed:()=>void}; sample?:string; browseSample?:(dir:number)=>void; tint: string; choose: (index:number)=>void; adjust:(value:number)=>void };
  mat?: string;
  reveal?: number;
  leaf?: number;
  checked?: boolean[];
  draft?: { title: string; guide?: () => void };
  revision?: boolean;
  ballot?: "cast" | "withdraw";
  placed?: boolean;
  status: "rules" | "read" | "prepare" | "sending" | "received";
};
export type Feed =
  | import("../events/sleeve").RecordFeed
  | import("./studio").StudioFeed
  | import("./treasures").TrailFeed
  | import("./tournament").Tournament
  | {
      kind: "fitting";
      together: boolean;
      pin: string;
      portrait?: import("./photoOptions").Portrait & { printed?: boolean };
    }
  | { kind: "mail"; id: string; pick: number; explore?:boolean; count?:number }
  | Podium
  | import("./carousel").CarouselFeed
  | import("./foldMap").FoldFeed
  | import("./mosaic").MosaicFeed
  | import("./shelfState").ShelfFeed
  | import("./album").Spread
  | import("./notices").Line
  | Paper
  | Duel
  | Exhibit
  | import("./keepsake").KeepsakeFeed
  | { kind: "projector"; playing: boolean;ready:boolean;pending:boolean }
  | import("../events/playStops").TrainFeed
  | import("../events/wheel").WheelFeed
  | import("../events/sketch").JamFeed
  | { kind: "hourglass"; enabled:boolean; shot:"idle"|"posing"|"printed"|"error"; poses:number[]; paper?:HTMLCanvasElement; finish:(url:string,paper?:HTMLCanvasElement)=>void; clock: import("../events/focus").SandClock }
  | { kind: "lights"; turns: number[]; cue:number }
  | import("../gallery/artistCart").CartFeed
  | import("./booth").Admission;
// Sibling views publish only the frame being displayed. The renderer never
// receives coaching prompts, future moves or other members’ private submissions.
export const StageFeed = createContext<RefObject<Feed | null>>(null);
export function useFeed(value: Feed) {
  const ref = useContext(StageFeed);
  useEffect(() => {
    if (!ref) return;
    ref.current = value;
    return () => {
      if (ref.current === value) ref.current = null;
    };
  }, [ref, value]);
}
