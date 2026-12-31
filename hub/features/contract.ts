export type Member = {
  id: string;
  name: string;
  role: "owner" | "admin" | "moderator" | "marketing" | "viewer" | "member";
  discordId?: string;
  discordMember?: boolean;
  blocked?: boolean;
  shell: string;
  badges: string[];
  email?: string;
};
export type Context = {
  catalogue?:import("./events/program").Catalogue;
  config?: Record<string, any>;
  me: Member | null;
  users: Record<string, Member>;
  demo: boolean;
  can: (permission: string) => boolean;
  ai: (
    purpose: string,
    instruction: string,
    input: string,
  ) => Promise<string | null>;
};
// server.ts exports seed(demo:boolean):any, view(state:any,c:Context):any, async act(state:any,c:Context,op:string,body:any):Promise<any> mutate state (your module only), return optional json-serializable result, throw Error for failure. op has NO prefix. Ensure all auth checks via c.me and c.can('manage') owner/admin only, c.can('moderate') also moderator, c.can('draft') also marketing, c.can('stats') all staff. Client me has no email unless own. No sensitive user data in view!
export type Props = {
  mailBookmark?:import("./town/mail").MailBookmark;
  trainBookmark?:import("./events/playStops").TrainBookmark;
  jamDraft?:{current:{quest:string;member:string;file:File}|null};
  jamGallery?:any;
  sketchCache?:import("./events/sketch").SketchCache;
  questReturn?:{current:{quest:string;entry:string}|null};
  plaza?:any;
  projector?:string;
  ribbon?:{quest?:{id:string};toggle:(id:string)=>void};
  data: any;
  me: Member | null;
  demo: boolean;
  admin: boolean;
  lang: "vi" | "en";
  page: string;
  id: string;
  busy: boolean;
  act: (op: string, body?: any, rejected?: (message:string)=>void) => Promise<any>;
  login: () => void;
  notify: (message: string) => void;
  go: (page: string, id?: string) => void;
  refresh: () => Promise<void>;
};
// ui.tsx default export function UI(props:Props). data is YOUR view only. act(op,body) calls YOUR module, refreshes automatically, resolves server result or true; on error shows toast and resolves false (never throws). admin prop true for staff admin tab. Routes #gallery #challenges #events #arena and #gallery/ID etc. No outer page padding needed. Global styling: button and .btn = white pill, button.primary orange, .panel white rounded padding, .stack grid gap16, .row flex wrap gap10, .muted, .grid responsive auto-fit cards min260, input select textarea styled. Own css via modules. No nested main/header/nav. TS non-strict. lucide-react available.
