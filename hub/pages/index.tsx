import {arenaNotice} from "../features/town/arenaNotice";
import {dispatch} from "../features/town/dispatch";
import {billing} from "../features/town/billing";
import QuestPost from "../features/town/QuestPostButton";
import { celebrate, useAtmosphere } from "../features/ambience/Atmosphere";
import { usePublicUpdates } from "../features/live/usePublicUpdates";
import { resolveContent, attribution } from "../features/config/content";
import {
  rooms,
  roomTitles,
  roomDetails,
  badgeLabel,
} from "../features/config/schema";
import {useRibbon} from "../features/town/useRibbon";
import {signals} from "../features/town/signals";
import { shelfOrigin } from "../features/town/shelfState";
import ShelfView from "../features/town/ShelfView";
import AlbumView from "../features/town/AlbumView";
import MailboxView from "../features/town/MailboxView";
import { StageFeed, type Feed } from "../features/town/feed";
import World from "../features/town/World";
import Head from "next/head";
import { useMemo, useEffect, useState, useRef, useCallback } from "react";
import {
  Map,
  Images,
  Trophy,
  CalendarDays,
  Swords,
  UserRound,
  ArrowUpRight,
  ArrowRight,
  LayoutDashboard,
  Compass,
  ChevronRight,
  BookOpen,
  Mail,
  Megaphone,
  Ticket,
  LogOut,
} from "lucide-react";
import { auth } from "../features/headers";
import Gallery from "../features/gallery/ui";
import Events from "../features/events/ui";
import Arena from "../features/arena/ui";
import {fromTrain,type TrainBookmark} from "../features/events/playStops";
import Admin from "../features/admin";
import { collection } from "../features/town/inventory";
const tabs = ["town", "challenges", "gallery", "events", "arena"],
  names = ["Town", "Quests", "Gallery", "Events", "Arena"],
  icons = [Map, Trophy, Images, CalendarDays, Swords];
const invite =
  process.env.NEXT_PUBLIC_DISCORD_INVITE ||
  "https://discord.com/channels/1577173146841124924";
const go = (page: string, id = "") => {
  location.hash = page + (id ? "/" + id : "");
};
const routes = {
  gallery: "gallery",
  challenges: "gallery",
  events: "events",
  arena: "arena",
};
const sections = { gallery: Gallery, events: Events, arena: Arena };
const source = () => localStorage.getItem("tofuSource") || "";
function Pet({ shell = "Original" }) {
  return <img className={"pet " + shell} src="/4.png" alt={shell + " Tofu"} />;
}
export default function Hub() {
  const [data, setData] = useState<any>(null),
    [travel, showTravel] = useState(false),
    [page, setPage] = useState("town"),
    [id, setId] = useState(""),
    [modal, open] = useState(""),
    [msg, say] = useState(""),
    [busy, lock] = useState(false),
    [embed, setEmbed] = useState(false),
    [lang, language] = useState<"en" | "vi">("vi");
  const destination = page === "town" ? -1 : Math.max(0, tabs.indexOf(page));
  const browsable = (route: string) =>
    data?.content?.gates?.[
      route === "gallery"
        ? "galleryBrowse"
        : route === "challenges"
          ? "questBrowse"
          : "_"
    ] !== false;
  const exploring =
    page !== "admin" &&
    page !== "town" &&
    id === "room" &&
    (!data ||
      !destination ||
      (browsable(page) &&
        data.flags[routes[page]] &&
        data.content.gates[
          page === "gallery"
            ? "galleryRoom"
            : page === "challenges"
              ? "questRoom"
              : "_"
        ] !== false));
  const feed = useRef<Feed>(null);
  const sketchCache=useMemo(()=>new globalThis.Map<string,import("../features/events/sketch").Stroke[]>(),[data?.me?.id]);
  const shelfReturn = useMemo<{item?: string; shell?: string}>(() => ({}), [data?.me?.id]);
  const jamDraft=useRef<{quest:string;member:string;file:File}|null>(null);
  const questReturn=useRef<{quest:string;entry:string}|null>(null);
  const trainBookmark=useMemo<TrainBookmark>(()=>({}),[data?.me?.id]);
  const mailBookmark=useMemo<import("../features/town/mail").MailBookmark>(()=>({}),[data?.me?.id]);
  const fromMailbox=exploring&&mailBookmark.room===page;
  const journey = useRef<{ page: string; id: string }[]>([]);
  const room = useRef<HTMLElement>(null);
  useEffect(() => {
    if (exploring || page === "town" || page === "admin") {journey.current = [];questReturn.current=null;}
    if (page === "profile" && id === "shelf" || exploring || page === "town") {
      delete shelfReturn.item;
      delete shelfReturn.shell;
    }
    if(page==="profile"&&id==="mail"){
      if(journey.current.at(-1)?.id==="mail")journey.current.pop();
      delete mailBookmark.room;
    }else if(page==="town"||page==="admin"||exploring&&!fromMailbox){
      delete mailBookmark.pick; delete mailBookmark.selected; delete mailBookmark.room;
    }
    if (!fromTrain(page,id) && !(page==="arena" && journey.current.at(-1)?.id==="projector/preview")) trainBookmark.returning=false;
    if (page==="town" || page==="admin" || (page==="events" && !id)) {
      delete trainBookmark.filter;
      delete trainBookmark.ticket;
    }
    if (!modal) room.current?.scrollTo(0, 0);
    showTravel(false);
    if (page === "admin" && !modal) return;
    const back = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        document.querySelector(".travel-toggle[aria-expanded=true]")
      ) {
        showTravel(false);
        return;
      }
      if (e.key === "Escape" && modal) {
        open("");
        return;
      }
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector("dialog[open], [role=dialog]") &&
        page !== "town"
      )
        exploring ? go(fromMailbox?"profile/mail":"town") : leave();
    };
    window.addEventListener("keydown", back);
    return () => window.removeEventListener("keydown", back);
  }, [page, id, exploring, modal, fromMailbox]);
  const version = useRef(0),
    writing = useRef(false);
  const me = data?.me;
  const cfg = data?.content || {},
    links = cfg.links || {},
    wait = cfg.wait || {};
  const existingLead = data?.lead && data.lead !== "unsubscribed";
  const canJoin = data?.flags.waitlist && cfg.gates?.registration;
  const waitEnabled = data?.flags.waitlist && (existingLead || canJoin);
  const labels = rooms.map((r, i) => cfg.guide?.[r] || roomTitles[i]);
  useEffect(() => {
    if (page === "profile" && id === "entries")
      document.getElementById(id)?.scrollIntoView({ block: "center" });
  }, [page, id, !!me]);
  const notify = useCallback((s: string) => say(s), []);
  const [sessionError, setSessionError] = useState("");
  const request = useCallback(async (body?: object) => {
    const token = (await auth?.auth.getSession())?.data?.session?.access_token;
    const r = await fetch("/api/hub", {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!r.headers.get("content-type")?.includes("json"))
      throw Error("Hub unavailable. Please refresh.");
    const result = await r.json();
    if (!r.ok)
      throw Object.assign(Error(result.error || "Action unavailable."), {
        status: r.status,
      });
    return result;
  }, []);
  const refreshSnapshot = useCallback(async () => {
    const n = ++version.current;
    try {
      const result = await request();
      if (n === version.current) {
        setSessionError("");
        setData(result);
        return true;
      }
    } catch (e) {
      if (n !== version.current) return;
      if ([401, 403].includes(e.status)) {
        setData(null);
        open("");
        setSessionError(e.message);
      }
      say(e.message);
      return [401, 403].includes(e.status) ? undefined : false;
    }
  }, [request]);
  const refresh = useCallback(async () => {
    await refreshSnapshot();
  }, [refreshSnapshot]);
  usePublicUpdates(!!data && !data.sharedPreview && page !== "admin", data?.revision, writing, refreshSnapshot, !!data?.interactive);
  // Tabs exchange only an invalidation. The normal signed-in read supplies
  // both the current collection and the latest revision for conflict checks.
  const keepsakes = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    if (!me || typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("tofu-keepsakes");
    keepsakes.current = channel;
    channel.onmessage = () => {
      if (!document.hidden && !writing.current) void refresh();
    };
    return () => {
      channel.close();
      keepsakes.current = null;
    };
  }, [me?.id, refresh]);
  const act = useCallback(
    async (area: string, op: string, body: any = {}, rejected?: (message:string)=>void) => {
      if (writing.current) return false;
      writing.current = true;
      lock(true);
      try {
        const r = await request({ ...body, area, op });
        if (r.result !== false && body.cast !== false && document.querySelector(".world")) celebrate(area, op);
        if (r.result !== false && ((area === "core" && ["shelf","equip","claim","redeem"].includes(op)) ||
          (area === "gallery" && ["clip","unclip"].includes(op))))
          keepsakes.current?.postMessage("refresh");
        await refresh();
        return r.result ?? true;
      } catch (e) {
        if ([401, 403].includes(e.status)) await refresh();
        if(e.status===400 && rejected) rejected(e.message);
        else say(e.message);
        return false;
      } finally {
        writing.current = false;
        lock(false);
      }
    },
    [refresh, request],
  );
  const core = (o, b?) => act("core", o, b);
  // CRM receipts arrive on a separate worker. Check only a visible pending
  // signup, never broadcast private status changes to the entire Town.
  useEffect(() => {
    if (modal !== "wait" || !data?.checkReceipt) return;
    const timer = setInterval(() => {
      if (!document.hidden && navigator.onLine && !writing.current) void refresh();
    }, 30000);
    return () => clearInterval(timer);
  }, [modal, data?.checkReceipt, refresh]);
  // Refresh public content on each new visit to a Town panel, including
  // visitors who have kept this tab open while staff published an update.
  useEffect(() => {
    if (["guide","news","wait"].includes(modal) && !writing.current) void refresh();
  }, [modal, refresh]);
  useEffect(() => {
    if (modal === "wait" && data && !data.flags.waitlist) open("");
  }, [modal, data?.flags.waitlist]);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setEmbed(q.get("embed") === "app");
    const tags = attribution(location.search);
    if (tags) {
      if (!localStorage.getItem("tofuSource"))
        localStorage.setItem("tofuSource", tags);
      sessionStorage.setItem("tofuSignupSource", tags);
    }
    const route = () => {
      const [p, ...tail] = location.hash.slice(1).split("/");
      if (p.startsWith("access_token=")) return;
      setPage(
        [...tabs, "profile", "admin"].includes(p)
          ? p
          : location.pathname === "/admin" && !p
            ? "admin"
            : "town",
      );
      setId(tail.join("/"));
      open("");
      window.scrollTo(0, 0);
    };
    route();
    if (q.has("signin")) {
      say(q.get("signin") === "cancelled" ? "Discord sign-in cancelled." :
        "Discord sign-in unavailable. Try again or create a demo profile.");
      q.delete("signin");
      history.replaceState(null, "", location.pathname + (q.size ? "?" + q : "") + location.hash);
      open("profile");
    }
    const visible = () => {
      if (!document.hidden && !writing.current) void refresh();
    };
    const navigate = () => {
      route();
      visible();
    };
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("hashchange", navigate);
    const sub = auth?.auth.onAuthStateChange((event) =>
      setTimeout(() => {
        if (event === "SIGNED_IN" && sessionStorage.hubRoute) {
          location.hash = sessionStorage.hubRoute;
          sessionStorage.removeItem("hubRoute");
        }
        refresh();
      }, 0),
    );
    refresh();
    return () => {
      window.removeEventListener("hashchange", navigate);
      document.removeEventListener("visibilitychange", visible);
      sub?.data.subscription.unsubscribe();
    };
  }, [refresh]);
  useEffect(() => {
    if (data?.authenticated && !me) open("profile");
    if (me && Number(sessionStorage.getItem("hubWaitUntil")) > Date.now()) {
      sessionStorage.removeItem("hubWaitUntil");
      if (waitEnabled) open("wait");
    }
  }, [data?.authenticated, me]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => say(""), 5000);
      return () => clearTimeout(t);
    }
  }, [msg]);
  function login() {
    if (data?.sharedPreview) {
      say("This preview uses sample data. You can explore without signing in.");
      return;
    }
    if (modal === "wait")
      sessionStorage.setItem("hubWaitUntil", String(Date.now() + 900000));
    else sessionStorage.removeItem("hubWaitUntil");
    open("profile");
  }
  async function oauth(provider: "google" | "discord", link = false) {
    sessionStorage.hubRoute = location.hash || "#town";
    const args = {
      provider,
      options: {
        redirectTo: location.origin,
        scopes: provider === "discord" ? "identify email" : undefined,
      },
    };
    const { error } = link
      ? await auth.auth.linkIdentity(args)
      : await auth.auth.signInWithOAuth(args);
    if (error) say(error.message);
  }
  const admin = page === "admin",
    area = routes[page] || (admin && routes[id]);
  const component = (a: string) => {
    const View = sections[a];
    const previous = journey.current.at(-1);
    const projector = page === "arena" && previous?.page === "events" &&
      previous.id.startsWith("projector/") ? previous.id.split("/")[1] : undefined;
    const questEntry = page==="gallery" && !browsable(page) && browsable("challenges") && data?.gallery?.entries.some(e=>e.id===id && e.campaign && (e.mine || e.status==="published"));
    return data?.[a] && (admin || browsable(page) || questEntry) ? (
      <View
        key={a + admin}
        {...{
          me,
          admin,
          page: admin ? a : page,
          id: admin ? "" : id,
          data: data[a],
          plaza:!admin&&available(3)?{...data.events,previewArena:available(4),previewArt:available(2)&&data.gallery?.entries?.some(x=>x.image&&x.showGallery&&x.status==="published")}:undefined,
          projector,mailBookmark,trainBookmark,sketchCache,jamDraft,jamGallery:a==="events"&&!admin&&available(1)?data.gallery:undefined,questReturn,
          ribbon:!admin&&page==="challenges"&&available(1)?ribbon:undefined,
          demo: data.demo,
          busy,
          lang: admin ? lang : "en",
          login,
          notify,
          go: (next: string, target = "") => {
            if(trainBookmark.returning && fromTrain(page,id) && next==="events" && !target)target="train";
            if (
              !admin &&
              (page !== next || (page==="events" && id!=="train" && target.startsWith("memory/")) || (page==="gallery"&&id.startsWith("show/")&&target!=="room") || (page==="challenges" && ((!id && !!target) || (id.startsWith("trail/") && !!target && !target.startsWith("trail/"))))) &&
              ["gallery", "challenges", "events", "arena", "profile"].includes(
                next,
              )
            ) {
              const last = journey.current.at(-1);
              if (last?.page === next && last.id === target)
                journey.current.pop();
              else if(!(page==="challenges"&&/^(ballot|vote|frame|retouch|revise)\//.test(id))) journey.current.push({page,id:page==="gallery"&&id.startsWith("show/")&&next==="gallery" ? id.split("/").slice(0,2).join("/")+"/"+target : id});
            }
            go(next, target);
          },
          refresh,
          act: (op, body, rejected) => act(a, op, body, rejected),
        }}
      />
    ) : (
      <div className="panel stack">
        <h2>
          {a === "arena" ? "The Arena opens soon" : "This area is closed"}
        </h2>
        <a href="#town">Return to town</a>
      </div>
    );
  };
  const available = (i: number) =>
    !data ||
    !i ||
    (browsable(tabs[i]) &&
      !!data.flags[routes[tabs[i]]] &&
      cfg.gates?.[i === 1 ? "questRoom" : i === 2 ? "galleryRoom" : "_"] !==
        false);
  const entries = data?.gallery?.entries || [];
  const mine = data?.events?.items?.filter((x) => x.mine) || [];
  const toast = msg && (
    <div role="status" className="toast">
      {msg}
    </div>
  );
  const events = (data?.events?.items || [])
    .filter((e) => e.published)
    .sort((a, b) => a.start - b.start);
  const [clock, tick] = useState(() => Date.now());
  useEffect(() => {
    if (
      !data?.gallery?.campaigns?.length &&
      !data?.arena?.matches?.length &&
      !data?.events?.items?.length &&
      !me?.grants?.length &&
      !data?.trials?.length
    )
      return;
    tick(Date.now());
    const timer = window.setInterval(() => tick(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, [data?.gallery?.campaigns, data?.events?.items, data?.arena?.matches,me?.grants, data?.trials]);
  useEffect(() => {
    if (page !== "profile" || !["shelf","shells"].includes(id)) return;
    const now = Date.now();
    const until = Math.min(...(me?.grants || []).map(g => g.expires).filter(t => t > now));
    if (!Number.isFinite(until) || until - now > 2147483600) return;
    const alarm = setTimeout(() => {
      tick(Date.now());
      void refresh();
    }, until - now + 20);
    return () => clearTimeout(alarm);
  }, [page, id, me?.grants, refresh]);
  const exhibition=data?.gallery?.exhibition;
  useEffect(()=>{
    if(page!=="gallery" || id.startsWith("show/") || !data?.gallery)return;
    const next=exhibition?.end??data.gallery.nextExhibition;
    const delay=next-data.gallery.exhibitionClock;
    if(!Number.isFinite(delay)||delay>2147483646)return;
    const timer=setTimeout(()=>void refresh(),Math.max(50,delay+10));
    return ()=>clearTimeout(timer);
  },[page,id,data?.gallery,refresh]);
  const broadcasting=data?.arena?.matches?.some(m=>m.live);
  useEffect(()=>{
    if(page!=="town" || !broadcasting)return;
    const timer=window.setInterval(()=>{
      if(!document.hidden&&!writing.current) void refresh();
    },5000);
    return ()=>window.clearInterval(timer);
  },[page,broadcasting,refresh]);
  const {
    news,
    featured,
    event: nextEvent,
    pinnedEvent,
    pictures,
    showcase,
    match,
  } = resolveContent(cfg, { ...data, invite }, clock);
  useEffect(() => {
    if (!cfg.next || admin) return;
    const id = setTimeout(
      () => {
        tick(Date.now());
        refresh();
      },
      Math.min(2147483647, Math.max(50, cfg.next - Date.now() + 50)),
    );
    return () => clearTimeout(id);
  }, [cfg.next, admin, refresh, clock > cfg.next]);
  const ribbon=useRibbon(!!data,me?.id||"guest",data?.gallery?.campaigns||[],clock,!!data&&available(1));
  const pinnedQuest=ribbon.quest;
  const trail=dispatch(!!data&&available(1),clock,pinnedQuest,featured,entries);
  const signs=signals({campaigns:data?.gallery?.campaigns||[],events,matches:data?.arena?.matches||[],pictures},available,clock);
  const herald=arenaNotice(!!data&&available(4)&&page==="town"&&!modal,clock,data?.arena?.matches||[],data?.arena?.cups||[],signs.find(s=>s.site===4)?.id);
  const bill=billing(events,!!data&&available(3),clock,signs.find(s=>s.site===3)?.id,nextEvent?.id);
  // The street marquee tracks live shows. The Plaza shortcut honors an active editorial pin.
  const plazaTicket = pinnedEvent ? { id: pinnedEvent.id, live: pinnedEvent.start <= clock } : bill;
  const pastEvent = events.filter((e) => e.end <= clock && !e.cancelled).at(-1);
  const visit = (title: string, path: string, detail = "") => ({
    title,
    run: () => go(path, detail),
  });
  const account = (title: string, detail = "") => ({
    title,
    run: () => (me ? go("profile", detail) : login()),
  });
  const frameReady=data?.gallery?.permit?.galleryPost && data.gallery.permit.questBrowse && browsable("challenges") && data.gallery.categories.some(x=>x.active&&x.submit);
  const stations =
    [
      [
        data?.sharedPreview
          ? visit("Shell wardrobe", "profile", "shells")
          : account(
              data?.flags.collection ? "Shells" : "My entries",
              data?.flags.collection ? "shells" : "entries",
            ),
        account("Profile"),
        me ? account("Mailbox", "mail") : { title: "Sign in", run: login },
      ],
      [
        available(2) ? visit("Gallery", "gallery", "room") : visit("Quest board", "challenges"),
        visit("Quest board", "challenges"),
        featured
          ? visit("Open quest", "challenges", featured.id)
          : browsable("gallery") ? visit("Showcase", "gallery") : visit("Quest board", "challenges"),
      ],
      [
        pictures[0]
          ? visit("View art", "gallery", pictures[0].id)
          : visit("Desk", "gallery", "desk"),
        pictures[1]
          ? visit("View art", "gallery", pictures[1].id)
          : frameReady
            ? {title:me?"Frame a print":"Sign in to post",run:()=>me?go("challenges","frame/room"):login()}
            : visit("Gallery", "gallery"),
        pictures[2]
          ? visit("View art", "gallery", pictures[2].id)
          : visit("Shells", "gallery", "shell"),
      ],
      [
        visit("Tickets", "events"),
        plazaTicket
          ? visit(plazaTicket.live ? "Live now" : pinnedEvent ? "Featured" : "Next up", "events", plazaTicket.id)
          : visit("Light the stage", "events","lights"),
        pastEvent
          ? visit("Recap", "events", pastEvent.id)
          : visit("My events", "events", "mine"),
      ],
      [
        visit("Coach", "arena", "coach"),
        visit(match?.live ? "Watch live" : "Watch & play", "arena", match?.id),
        visit("Cups", "arena", "cups"),
        visit("Podium", "arena", "podium"),
      ],
    ][destination]?.map((action, i) => ({
      ...action,
      title: cfg.guide?.[rooms[destination] + "Action" + i] || action.title,
    })) || [];
  const dressing = !!(
    page === "profile" &&
    id === "shells" &&
    (me || data?.sharedPreview) &&
    data.flags.collection &&
    !modal
  );
  const reading =
    !!modal || (!admin && page !== "town" && !exploring && !dressing);
  const stationIndex = modal
    ? modal === "news"
      ? 1
      : modal === "wait"
        ? 3
        : 0
    : page==="events"&&id.startsWith("hunt/")&&data?.events?.huntOpen ? ([1,2,3,3][Number(id.split("/")[2])]||3) : destination;
  const title =
    (
      {
        guide: "Field guide",
        news: "Town bulletin",
        code: "Activation key",
        wait: "Town post",
        profile: "Identity card",
      } as Record<string, string>
    )[modal] ||
    (dressing
      ? "Shell wardrobe"
      : page==="events"&&events.some(e=>e.id===id&&!e.cancelled&&e.end<=clock)?"Event archive"
      : page==="events"&&id==="train"?"Play Express"
      : page==="events"&&id.startsWith("wheel/")?"Challenge Wheel"
      : page==="events"&&id.startsWith("jam/")?"Sketch Jam"
      : page==="events"&&id.startsWith("focus/")?"Study nook"
      : page==="events"&&id.startsWith("memory/")?"Memory box"
      : page==="events"&&id.startsWith("ama/")?"Founder AMA"
      : page==="events"&&id.startsWith("hunt/")?"Treasure Hunt"
      : page==="gallery" && id.startsWith("studio")?"Tofu Studio"
      : page==="gallery" && id.startsWith("show/")?"Exhibition"
      : page==="challenges" && id.startsWith("trail/") ? "Quest trail"
      : page==="challenges" && id.startsWith("mosaic/") ? "Town mosaic" : page==="profile" && id==="shelf" ? "My shelf" : ["My journal", "Quest board", "Art studio", "Box office", "Tofu Arena"][
          destination
        ]);
  const closet = {
    fromShelf: shelfReturn.shell,
    looks: collection(me?.grants || [], data?.trials || [], clock, cfg.catalog),
    current: me?.shell || "Original",
    busy,
    store: data?.store,
    storeLabel: links.storeLabel,
    theme: cfg.theme,
    gates: cfg.gates,
    preview: !!data?.sharedPreview,
    redeem: () => open("code"),
    act: core,
  };
  if (!closet.looks.some((l) => l.owned && l.shell === closet.current))
    closet.current = "Original";
  function stationOrigin() {
    if (!modal && page === "profile" && id === "mail") return 2;
    if (modal === "profile") return 2;
    if (!modal && page === "challenges" && id && id !== "room") return 0;
    if (modal === "code" || modal === "wait") return 0;
    if (destination === 2 && id) {
      if (id === pictures[0]?.id) return 0;
      if (id === pictures[2]?.id) return 2;
    }
    if (destination === 3) {
      if(["train","lights","projector","memory","focus","jam","wheel"].includes(id.split("/")[0]))return 1;
      const event=events.find(e=>e.id===id);
      return event&&!event.cancelled&&event.end<=clock?2:0;
    }
    if (destination === 4) {
      if (id === "coach") return 0;
      if (id.split("/")[0] === "cups") return 2;
    }
    return 1;
  }
  const activeView = reading || dressing;
  const activityWait =
    !modal && !admin && !exploring && page !== "town" && page !== "profile" &&
    waitEnabled && wait.after;
  const staffView = admin && !!data?.admin;
  const musicButton = useAtmosphere(!!data && !admin);
  const backTo =
    !id ||
    id === "mail" || id === "shelf" || id.startsWith("album/") ||
    id === "entries" ||
    id === "shells" ||
    page === "arena" ||
    page === "gallery"
      ? page + "/room"
      : id === "room"
        ? "town"
        : page;
  function leave() {
    const exitPhoto=document.querySelector<HTMLButtonElement>("[data-exit-photo]");
    if(exitPhoto&&!modal){exitPhoto.click();return;}
    if (modal) open("");
    else {
      const notes = room.current?.querySelector<HTMLDetailsElement>(
        ".artist-card[open],.folio-entries[open]",
      );
      if (notes) {
        notes.open = false;
        return;
      }
      if (page === "arena" && id.endsWith("/award") && journey.current.at(-1)?.id === "shelf") {
        journey.current.pop();
        go("profile", "shelf");
        return;
      }
      const formBack =
        room.current?.querySelector<HTMLButtonElement>("[data-form-back]");
      if (formBack) formBack.click();
      else if(trainBookmark.returning && fromTrain(page,id))go("events","train");
      else if (page === "arena" && (id.includes("/from/podium/") || id.includes("/from/cups/")))
        go("arena", id.split("/from/")[1]);
      else if (journey.current.length) {
        const previous = journey.current.pop();
        go(previous.page, previous.id);
      } else go(backTo);
    }
  }
  const profile = data?.sharedPreview ? <span className="guest-preview">Guest preview</span> : (
    <button className="ink" onClick={() => (me ? go("profile") : login())}>
      <UserRound size={18} />
      <span>{me?.name || "Sign in"}</span>
    </button>
  );
  return (
    <StageFeed.Provider value={feed}>
      <div
        className={
          (embed ? "embedded " : "") +
          (admin && !modal
            ? ""
            : "world " +
              (page === "town"
                ? "outside"
                : exploring
                  ? "exploring"
                  : "visiting") +
              " area-" +
              page +
              (activeView
                ? " immersive " +
                  (dressing ? "fitting" : "reading") +
                  " style-" +
                  stationIndex
                : "") +
              (modal ? " task-" + modal : ""))
        }
      >
        <Head>
          <title>
            {staffView ? "Tofu Hub · Admin" : "Tofu Hub · Community"}
          </title>
          <link rel="icon" href="/logo.png" />
          {(data?.sharedPreview || data?.interactive) && <meta name="robots" content="noindex" />}
          <meta
            name="viewport"
            content="width=device-width,initial-scale=1,viewport-fit=cover"
          />
        </Head>
        {!staffView && (
          <header className="top" hidden={activeView}>
            <div className="wrap">
              <a href="#town" className="brand">
                <img src="/logo.png" alt="" />
                Tofu Hub
              </a>
              {!admin && (
                <button
                  className="travel-toggle"
                  aria-expanded={travel}
                  aria-controls="fast-travel"
                  onClick={() => showTravel(!travel)}
                >
                  <Compass size={22} />
                  {travel ? "Close map" : "Fast travel"}
                </button>
              )}
              <nav
                id="fast-travel"
                aria-label="Fast travel"
                hidden={!travel && !admin}
              >
                {tabs.map((t, i) => {
                  if (!available(i)) return null;
                  const Icon = icons[i];
                  return (
                    <a
                      key={t}
                      onClick={() => showTravel(false)}
                      aria-current={page === t ? "page" : undefined}
                      className={page === t ? "current" : ""}
                      href={"#" + t + (i ? "/room" : "")}
                    >
                      <Icon size={18} />
                      {i && labels[i] !== roomTitles[i] ? labels[i] : names[i]}
                    </a>
                  );
                })}
              </nav>
              <div className="right">
                {data?.admin && (
                  <a className="dash" aria-label="Admin" href="#admin">
                    <LayoutDashboard size={20} />
                  </a>
                )}
                {!embed && links.showDiscord !== false && (
                  <a
                    className="discord"
                    aria-label={data?.interactive ? "Open Discord community" : links.discordLabel || "Discord"}
                    href={links.discord || invite}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <svg viewBox="0 0 24 24" width="20" fill="currentColor">
                      <path d="M5 4q2-1 4-1l.6 1.3a18 18 0 0 1 4.8 0L15 3q2 0 4 1 4 6 4 13l-5 3-1.4-2 2-1.3C14 19 10 19 5.4 16.7l2 1.3L6 20l-5-3Q1 10 5 4" />
                      <g fill="white">
                        <ellipse cx="8" cy="12" rx="2" ry="2.4" />
                        <ellipse cx="16" cy="12" rx="2" ry="2.4" />
                      </g>
                    </svg>
                    {data?.interactive ? "Community" : links.discordLabel || "Discord"}
                  </a>
                )}
                {profile}
              </div>
            </div>
          </header>
        )}
        {activeView && (
          <div className="play-bar">
            <button
              aria-label={
                modal
                  ? "Back"
                  : page === "arena" && id.startsWith("cups/") && !id.endsWith("/award") &&
                      journey.current.at(-1)?.id.startsWith("projector/")
                    ? "Back to projector"
                  : backTo.endsWith("/room")
                    ? "Back to room"
                    : "Back"
              }
              onClick={leave}
            >
              <ChevronRight style={{ transform: "rotate(180deg)" }} size={18} />
              Back
            </button>
            <b>{title}</b>
            {musicButton}
            {activityWait && (
              <span className="activity-waitlist">
                <button aria-label={wait.title} title={wait.title} onClick={() => open("wait")}>
                  <Mail size={18} /><span>{wait.title}</span>
                </button>
              </span>
            )}
            <a href="#town" onClick={() => open("")}>
              <Map size={17} />
              Town
            </a>
          </div>
        )}
        {(!admin || modal) && (
          <World
            index={stationIndex}
            origin={stationOrigin()}
            ama={!modal&&page==="events"&&id.startsWith("ama/")}
            hunt={!modal&&page==="events"&&id.startsWith("hunt/")}
            questTitle={featured?.title}
            questLine={!modal && page==="challenges" && !id}
            closet={closet}
            reading={reading}
            dressing={dressing}
            exploring={exploring && !modal}
            art={pictures.map((e) => e.image)}
            artIds={pictures.map((e) => e.id)}
            wallCredits={pictures.map(({title,name,sample})=>({title,name,sample:!!sample}))}
            artLabels={pictures.map(e=>(e.sample?"Sample · ":"")+e.title+" · @"+e.name)}
            onPicture={(i) => pictures[i] && go("gallery", pictures[i].id)}
            credits={destination === 2 ? pictures.map((e) => e.name) : []}
            sites={labels.map((title, i) => ({ title, enabled: available(i) }))}
            signals={signs} herald={herald} openArena={path=>go("arena",path)} bill={bill} dispatch={page==="town"&&!modal?trail:undefined} tracked={!!ribbon.quest}
            stations={stations}
            shell={closet.current}
          >
            {labels.map((l, i) => {
              const I = i ? icons[i] : UserRound;
              return (
                <button
                  key={tabs[i]}
                  data-site={i}
                  className={"spot s" + i}
                  disabled={!available(i)}
                  title={available(i) ? l : "Not available yet"}
                  onClick={() => go(i ? tabs[i] : "profile", "room")}
                >
                  {!i && <Pet shell={me?.shell} />}
                  <span>
                    <I size={17} strokeWidth={2.5} />
                    {l}
                    {signs.filter(s=>s.site===i&&!(i===1&&ribbon.quest)).map(s=>
                     <b key={s.id} className={s.label==="Live"?"event-live":"site-notice"}>{s.label}</b>)}
                    {!available(i) && " · soon"}
                  </span>
                </button>
              );
            })}
            {page==="town"&&!modal&&bill&&<button hidden key={bill.id} data-festival={bill.format}
              title={(bill.live?"Live":"Next")+" · "+bill.title}
              aria-label={"View event ticket for "+bill.title}
              onClick={()=>{const now=Date.now();tick(now);if(events.some(e=>e.id===bill.id&&e.published&&!e.cancelled&&e.end>now))go("events",bill.id)}}/>}
            {page==="town"&&!modal&&trail&&<>
              <button hidden data-scroll-read="" aria-label={"Read quest · "+trail.title+" · "+trail.progress+" · "+trail.deadline}
                onClick={()=>{const now=Date.now();tick(now);if(dispatch(available(1),now,pinnedQuest,featured,entries)?.id===trail.id)go("challenges",trail.id)}}/>
              <button hidden data-scroll-pin="" aria-label={trail.pinned?"Unpin this quest":"Pin this quest to Town"} aria-pressed={trail.pinned}
                onClick={()=>ribbon.toggle(trail.id)}/>
            </>}
            {page==="town"&&!modal&&pinnedQuest&&<QuestPost key={pinnedQuest.id} title={pinnedQuest.title}
              open={()=>go("challenges",pinnedQuest.id)} remove={()=>ribbon.toggle(pinnedQuest.id)}/>}
          </World>
        )}
        {page === "town" && !modal && (
          <>
            <div className="town-tools">
              <button
                className="guide"
                aria-label="Town guide"
                title="Town guide"
                onClick={() => open("guide")}
              >
                <BookOpen size={19} />
                <span>Town guide</span>
              </button>
              <button
                className="bulletin"
                aria-label="Town news"
                title="Town news"
                onClick={() => open("news")}
              >
                <Megaphone size={19} />
                {(news || featured || data?.banner) && <i />}
              </button>
              {musicButton}
            </div>
          </>
        )}
        {dressing || (exploring && modal) ? null : exploring ? (
          <div className="room-title">
            {fromMailbox ? <a href="#profile/mail">‹ Mailbox</a> : <a href="#town">
              <Map size={17} />
              Town
            </a>}
            <h1>{labels[destination]}</h1>
            {musicButton}
            {destination===2&&browsable("gallery")&&<a data-studio-door="" href="#gallery/studio">Studio</a>}
            {destination===2&&exhibition&&<a href={"#gallery/show/"+exhibition.id}>Exhibition</a>}
            {destination===0 && me && <a href="#profile/shelf">Shelf</a>}
          </div>
        ) : (
          <main
            hidden={!!modal}
            className={
              staffView
                ? "staffView"
                : reading
                  ? stationIndex === 1 && !id
                    ? "game-face"
                    : "stage-page"
                  : "wrap"
            }
            ref={room}
            key={page}
          >
            {!data ? (
              <div className="panel row">
                {sessionError || msg || "Opening Tofu Town…"}{" "}
                {sessionError && (
                  <button
                    onClick={async () => {
                      if (auth) await auth.auth.signOut({ scope: "local" });
                      else await request({ area: "core", op: "logout" });
                      go("town");
                      await refresh();
                    }}
                  >
                    Sign out
                  </button>
                )}
                <button onClick={refresh}>Refresh</button>
              </div>
            ) : admin ? (
              data.admin ? (
                <Admin
                  {...{
                    lang,
                    language,
                    data,
                    component,
                    core,
                    id,
                    go,
                    busy,
                    notify,
                  }}
                />
              ) : (
                <div className="panel">
                  <h2>Staff access</h2>
                  {me ? "This profile has no staff permissions." : profile}
                </div>
              )
            ) : area ? (
              component(area)
            ) : page==="profile" && id==="shelf" && me && data.shelf ? (
              <ShelfView key={me.id} data={data.shelf} entries={data.gallery?.entries||[]} busy={busy} refresh={refresh}
                resume={shelfReturn.item}
                origin={it => shelfOrigin(it,browsable("gallery") ? data.gallery?.entries || [] : [],
                  data.flags.collection ? closet.looks : [], events)}
                visit={(item,target) => {
                  shelfReturn.item = item;
                  shelfReturn.shell = target.shell;
                  journey.current.push({page,id});
                  go(target.page,target.id);
                }}
                save={(slots,revision,reject)=>act("core","shelf",{slots,revision},reject)}/>
            ) : page==="profile" && id.startsWith("album/") && me && data.gallery && browsable("gallery") ? (
              <AlbumView key={me.id} items={data.gallery.album||[]} entries={data.gallery.entries} busy={busy}
                index={Number(id.slice(6))}
                open={target=>{journey.current.push({page,id});go("gallery",target)}}
                turn={i=>go("profile","album/"+i)}
                remove={key=>act("gallery","unclip",{key})}/>
            ) : page === "profile" && id === "mail" && me ? (
              <MailboxView
                key={me.id}
                bookmark={mailBookmark}
                enabled={[1,2,3,4].map(available)}
                data={data}
                now={clock}
                open={(next, target) => {
                  journey.current.push({ page, id });
                  go(next, target);
                }}
              />
            ) : page === "profile" ? (
              me ? (
                <div className="stack">
                  <div className="panel row">
                    <button
                      className="journal-pet"
                      aria-label="Inspect your Tofu"
                      onClick={() =>
                        go("profile", data.flags.collection ? "shells" : "room")
                      }
                    >
                      <Pet shell={me.shell} />
                    </button>
                    <div>
                      <small>MY TOFU · {(closet.looks.find(l=>l.shell===closet.current)?.display || closet.current).toUpperCase()}</small>
                      <h1>{me.name}</h1>
                      {me.badges.map((b, i) => {
                        const badge = badgeLabel(b,cfg.badges);
                        return (
                          <span key={b} title={badge?.description}>
                            {i ? " · " : ""}
                            {badge.label}
                          </span>
                        );
                      })}
                    </div>
                    <button onClick={() => go("profile", "mail")}>
                      Mailbox
                    </button>
                    <button onClick={()=>go("profile","shelf")}>My shelf</button>
                    {data.gallery&&browsable("gallery")&&<button onClick={()=>go("profile","album/0")}>My album</button>}
                    <button onClick={login}>Edit name</button>
                    <button
                      onClick={async () => {
                        if (data.demo) {
                          if (data.interactive && !data.discordLinked && me.role === "member" &&
                              !confirm("This demo profile is saved only in this browser. Signing out will end access. Continue?")) return;
                          if (!(await core("logout"))) return;
                        } else if (auth) {
                          const { error } = await auth.auth.signOut();
                          if (error) {
                            say(error.message);
                            return;
                          }
                        }
                        setData(null);
                        go("town");
                        await refresh();
                      }}
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                  <div className="grid">
                    <div className="panel stack">
                      <h3>Community</h3>
                      {data.interactive ? (
                        <>
                          {data.discordLinked && <small>{me.discordMember ? "Discord membership verified" : "Discord connected · Join the server to verify membership"}</small>}
                          {data.discordLogin && me.role === "member" && <a className="btn" href="/api/hub?discord=start">
                            {data.discordLinked ? "Refresh Discord membership" : "Connect Discord"}
                          </a>}
                          {!data.discordLogin && <small>Discord sign-in is currently unavailable.</small>}
                        </>
                      ) : <>
                      {me.discordMember
                        ? "Discord verified"
                        : !data.demo &&
                          !me.discordMember && (
                            <button onClick={() => oauth("discord", true)}>
                              Connect Discord
                            </button>
                          )}
                      <button onClick={() => core("discord")}>
                        {data.demo
                          ? "Simulate Discord membership"
                          : "Verify membership"}
                      </button>
                      </>}
                      {waitEnabled && (wait.profile || existingLead) && (
                        <button onClick={() => open("wait")}>
                          {wait.title} · {existingLead ? data.lead : "Join"}
                        </button>
                      )}
                    </div>
                    {data.flags.gallery && (browsable("gallery") || (browsable("challenges")&&entries.some(e=>e.mine&&e.campaign))) && (
                      <div className="panel stack">
                        <h3 id="entries">My entries</h3>
                        {!entries.some((e) => e.mine) && (
                          <p className="muted">
                            Share a desk setup or shell design to see it here.
                          </p>
                        )}
                        {entries
                          .filter((e) => e.mine)
                          .map((e) => (
                            <a href={"#gallery/" + e.id} key={e.id}>
                              {e.title} · {e.status}
                            </a>
                          ))}
                        {browsable("gallery")&&<a href="#gallery">Explore gallery →</a>}
                      </div>
                    )}
                    {data.flags.events && (
                      <div className="panel stack">
                        <h3>My events</h3>
                        {!mine.length && (
                          <p className="muted">
                            Your next RSVP will appear here.
                          </p>
                        )}
                        {mine.map((e) => (
                          <a key={e.id} href={"#events/" + e.id}>
                            {e.title}
                          </a>
                        ))}
                        <a href="#events">All events →</a>
                      </div>
                    )}
                    {data.flags.arena && (
                      <a className="panel" href="#arena/history">
                        My battles →
                      </a>
                    )}
                  </div>
                  {data.flags.collection && (
                    <button
                      className="primary"
                      onClick={() => go("profile", "shells")}
                    >
                      Open shell wardrobe ·{" "}
                      {closet.looks.filter((l) => l.owned).length}
                    </button>
                  )}
                </div>
              ) : (
                <div className="row">{profile}{waitEnabled && wait.profile && <button onClick={()=>open("wait")}>{wait.title}</button>}</div>
              )
            ) : null}
            {!staffView && (
              <footer>
                <span>
                  {data?.sharedPreview
                    ? "Guest preview · Sample content"
                    : data?.interactive ? "Interactive demo · Test data only" : data?.demo
                    ? "Local preview · Sample content · Test accounts only"
                    : "Tofu Hub"}
                </span>
                <div className="row">
                  {waitEnabled && page === "town" && wait.town && (
                      <button onClick={() => open("wait")}>
                        <Mail size={16} />
                        {wait.title}
                      </button>
                    )}
                  {links.showWebsite && links.website && (
                    <a href={links.website} target="_blank" rel="noreferrer">
                      {links.websiteLabel} <ArrowUpRight size={16} />
                    </a>
                  )}

                </div>
              </footer>
            )}
          </main>
        )}
        {modal && (
          <section
            className={
              (stationIndex === 1 ? "game-face" : "stage-page") + " mission"
            }
            key={modal}
            aria-label={title}
          >
            <div className="stack task-content">
              {modal === "news" && (
                <>
                  <h2>Town news</h2>{" "}
                  <div className="news">
                    <span className="ticket">
                      <Ticket />
                    </span>
                    <div>
                      <small>
                        {news || data?.banner
                          ? "TOWN NEWS"
                          : featured
                            ? "FEATURED QUEST"
                            : "DISCOVER TOFU"}
                      </small>
                      <h3>
                        {news?.title ||
                          data?.banner ||
                          featured?.title ||
                          "Meet your little desk companion"}
                      </h3>
                      {news?.description && <p>{news.description}</p>}
                    </div>
                    {news ? (
                      news.href &&
                      (["guide", "wait"].includes(news.href) ? (
                        <button
                          className="primary"
                          onClick={() => open(news.href)}
                        >
                          {news.button}
                        </button>
                      ) : (
                        <a
                          className="btn"
                          href={news.href}
                          onClick={() => open("")}
                        >
                          {news.button} ↗
                        </a>
                      ))
                    ) : (
                      <button
                        className="primary"
                        onClick={() =>
                          featured && !data?.banner
                            ? go("challenges", featured.id)
                            : data?.flags.waitlist &&
                                wait.town &&
                                cfg.gates.registration
                              ? open("wait")
                              : open("guide")
                        }
                      >
                        {featured && !data?.banner
                          ? "View quest"
                          : data?.flags.waitlist &&
                              wait.town &&
                              cfg.gates.registration
                            ? wait.button
                            : "Explore"}{" "}
                        <ArrowRight size={17} />
                      </button>
                    )}
                  </div>
                  {showcase.length > 0 && (
                    <>
                      <div className="between">
                        <h2>Community showcase</h2>
                        <a href="#gallery">
                          View all <ArrowRight size={16} />
                        </a>
                      </div>
                      <div className="strip">
                        {showcase.map((e) => (
                          <a href={"#gallery/" + e.id} key={e.id}>
                            <img alt={e.title} src={e.image} />
                            {e.title}
                          </a>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
              {modal === "guide" && (
                <>
                  <h2>Town guide</h2>
                  <p>{cfg.guide?.intro}</p>
                  {links.showWebsite && links.website && (
                    <a href={links.website} target="_blank" rel="noreferrer">
                      {links.websiteLabel} <ArrowUpRight size={16} />
                    </a>
                  )}
                  {cfg.extraLinks?.map((x) => (
                    <a key={x.id} href={x.url} rel="noreferrer" target="_blank">
                      {x.name} <ArrowUpRight size={16} />
                    </a>
                  ))}
                  {cfg.guide?.help && (
                    <a href={cfg.guide.help} target="_blank" rel="noreferrer">
                      {cfg.guide.helpLabel || "Get help"} ↗
                    </a>
                  )}
                  {roomDetails.map((t, i) => (
                    <button
                      className="guideLink"
                      disabled={!available(i)}
                      key={i}
                      onClick={() => {
                        open("");
                        go(i ? tabs[i] : "profile", "room");
                      }}
                    >
                      <i>
                        {(() => {
                          const Icon = i ? icons[i] : UserRound;
                          return <Icon size={24} />;
                        })()}
                      </i>
                      <span>
                        <b>{labels[i]}</b>
                        <br />
                        {cfg.guide?.[rooms[i] + "Detail"] || t}
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                </>
              )}
              {modal === "profile" && (
                <>
                  <h2>{me ? "Edit profile" : "Meet your Tofu"}</h2>
                  {!me && data?.interactive && data.discordLogin && (
                    <a className="btn" href="/api/hub?discord=start">Continue with Discord</a>
                  )}
                  {data?.demo || data?.authenticated ? (
                    <form
                      className="stack"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const f = new FormData(e.currentTarget);
                        if (
                          await core("profile", {
                            name: f.get("name"),
                            source: source(),
                            localAdmin: f.has("owner"),
                            ownerKey: f.get("ownerKey"),
                          })
                        ) {
                          if (
                            !me &&
                            Number(sessionStorage.getItem("hubWaitUntil")) >
                              Date.now()
                          ) {
                            sessionStorage.removeItem("hubWaitUntil");
                            open("wait");
                          } else if (
                            !me &&
                            page === "town" &&
                            modal === "profile"
                          ) {
                            open("");
                            go("profile");
                          } else open("");
                        }
                      }}
                    >
                      {data?.demo && (
                        <small>{data.interactive
                          ? "Use a nickname and test data. Demo profiles stay in this browser until you sign out or clear cookies."
                          : "Local demo. Use test data only."}</small>
                      )}
                      <input
                        required
                        name="name"
                        aria-label="Display name"
                        placeholder="Display name"
                        maxLength={24}
                        defaultValue={me?.name}
                      />
                      {!me && data?.interactive && admin && (
                        <input type="password" name="ownerKey" placeholder="Demo owner key" autoComplete="off" required />
                      )}
                      {!me && data?.demo && !data.interactive && (
                        <label>
                          <input type="checkbox" name="owner" /> Preview as
                          local owner
                        </label>
                      )}
                      <button disabled={busy} className="primary">
                        {me ? "Save" : "Create profile"}
                      </button>
                    </form>
                  ) : auth ? (
                    <>
                      <button onClick={() => oauth("google")}>
                        Continue with Google
                      </button>
                      <button onClick={() => oauth("discord")}>
                        Continue with Discord
                      </button>
                      <form
                        className="stack"
                        onSubmit={async (e) => {
                          e.preventDefault();
                          sessionStorage.hubRoute = location.hash;
                          const { error } = await auth.auth.signInWithOtp({
                            email: String(
                              new FormData(e.currentTarget).get("email"),
                            ),
                            options: { emailRedirectTo: location.origin },
                          });
                          say(error?.message || "Check your email.");
                        }}
                      >
                        <input
                          type="email"
                          name="email"
                          required
                          placeholder="Email"
                        />
                        <button>Email sign-in link</button>
                      </form>
                    </>
                  ) : (
                    "Sign-in is not configured. Please contact the Hub team."
                  )}
                </>
              )}
              {modal === "wait" && (
                <>
                  <h2>{wait.title}</h2>
                  {!existingLead && wait.intro && <p>{wait.intro}</p>}
                  {!cfg.gates?.registration &&
                  (!data.lead || data.lead === "unsubscribed") ? (
                    <p>Registration is closed.</p>
                  ) : !me ? (
                    <button onClick={login}>Sign in to join</button>
                  ) : data.lead && data.lead !== "unsubscribed" ? (
                    <>
                      <p>
                        {data.demo ? "Test only. " : ""}Status ·{" "}
                        {data.lead}.{" "}
                        {data.lead === "submitted"
                          ? wait.pending
                          : wait.success}
                      </p>
                      <button disabled={busy} onClick={() => core("unsubscribe")}>
                        Unsubscribe
                      </button>
                    </>
                  ) : (
                    <form
                      className="stack"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await core("lead", {
                          consent: true,
                          email: new FormData(e.currentTarget).get("email"),
                          touch: page,
                          signupSource:
                            sessionStorage.getItem("tofuSignupSource") || "",
                        });
                      }}
                    >
                      {data.demo && <p>Demo only. Use a test address.</p>}
                      <input
                        type="email"
                        name="email"
                        required
                        readOnly={!data.demo}
                        key={data.demo ? "test" : me.email}
                        defaultValue={me.email}
                        aria-label="Waitlist email"
                        placeholder="you@example.com"
                      />
                      <label>
                        <input type="checkbox" required /> I agree to receive
                        Tofu launch news by email.
                      </label>
                      <button className="primary" disabled={busy}>{wait.button}</button>
                    </form>
                  )}
                </>
              )}
              {modal === "code" && (
                <form
                  className="stack"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      await core("redeem", {
                        code: new FormData(e.currentTarget).get("code"),
                      })
                    )
                      open("");
                  }}
                >
                  <h2>Redeem shell</h2>
                  <input name="code" placeholder="Activation code" required />
                  <button className="primary">Redeem</button>
                </form>
              )}
            </div>
          </section>
        )}
        {toast}
      </div>
    </StageFeed.Provider>
  );
}
