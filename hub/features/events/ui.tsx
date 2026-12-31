import {PlayTrain} from "./PlayTrain";
import {WheelRoom,WheelHost} from "./WheelRoom";
import {sleevePages} from "./sleeve";
import {ticketInfo,paginateTicket} from "./ticket";
import { MemoryBox, MemoryEditor } from "./MemoryBox";
import {Studio} from "./Studio";
import {AmaView} from "./AmaView";
import {JamRoom} from "./JamRoom";
import {FocusRoom} from "./FocusRoom";
import { Projection } from "./Projection";
import { ProgramEditor } from "./ProgramEditor";
import { message, reminders } from "./notifications";
import { Template } from "../config/Template";
import Dial from "../town/Dial";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarPlus,
  Clock,
  Users,
  Plus,
  ArrowLeft,
  Share2,
  MapPin,
  CheckCircle2,
  Radio,
  Ticket,
  ChevronRight,
} from "lucide-react";
import type { Props } from "../contract";
import styles from "./events.module.css";

function local(ms: number) {
  const d = new Date(ms);
  return new Date(ms - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function when(ms: number, vi = false) {
  return new Date(ms).toLocaleString(vi ? "vi-VN" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}
function ics(e: any) {
  const stamp = (ms: number) =>
    new Date(ms).toISOString().split(".")[0].replace(/[-:]/g, "") + "Z";
  const text = (s: string) =>
    s.replace(/([\\;,])/g, "\\$1").replace(/[\r\n]+/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tofu Hub//Event Plaza//EN",
    "BEGIN:VEVENT",
    "UID:" + e.id + "@hub.tofuchan.ai",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(e.start),
    "DTEND:" + stamp(e.end),
    "SUMMARY:" + text((e.sample ? "[Sample] " : "") + e.title),
    "LOCATION:" + text(e.place),
    ...(e.url ? ["URL:" + e.url] : []),
    "DESCRIPTION:" + text(e.description),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return (
    "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"))
  );
}
function phase(e: any, now: number) {
  return e.cancelled
    ? "Cancelled"
    : !e.published
      ? "Draft"
      : now >= e.end
        ? "Past"
        : now >= e.start
          ? "Live"
          : "Upcoming";
}
const translated: Record<string, string> = {
  Cancelled: "Đã hủy",
  Draft: "Nháp",
  Past: "Đã kết thúc",
  Live: "Đang diễn ra",
  Upcoming: "Sắp tới",
};
function left(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  return minutes > 1440
    ? Math.floor(minutes / 1440) +
        "d " +
        Math.floor((minutes % 1440) / 60) +
        "h"
    : minutes >= 60
      ? Math.floor(minutes / 60) + "h " + (minutes % 60) + "m"
      : minutes + "m";
}
import {Hunt} from "./Hunt";
import { useFeed } from "../town/feed";
function Public({ p, now }: { p: Props; now: number }) {
  const { data, id, go, notify, me, act, busy, login } = p;
  const [duetCue, setDuetCue] = useState(0);
  const [turns, rotate] = useState([3, 2, 1]);
  const [ticket, turn] = useState(id==="mine"?"":id||p.trainBookmark?.ticket||"");
  const [reserving,reserve]=useState("");
  async function register(){
    reserve(id);
    try {await act("rsvp",{id})} finally {reserve("")}
  }
  const [leaf,read]=useState(0);
  useEffect(()=>read(0),[id]);
  const [filter, choose] = useState(id === "mine" ? "My events" : !id && p.trainBookmark?.filter || "All");
  const all = data.items.filter((a: any) => a.published);
  const list = all
    .filter(
      (a: any) =>
        filter === "All" ||
        (filter === "My events" && a.mine) ||
        filter === phase(a, now),
    )
    .sort((a, b) => {
      const rank = (x: any) =>
        ["Live", "Upcoming", "Past", "Cancelled"].indexOf(phase(x, now));
      return (
        rank(a) - rank(b) ||
        (a.end <= now ? b.start - a.start : a.start - b.start)
      );
    });
  const at = Math.max(0,list.findIndex(a=>a.id===ticket));
  const selected = all.find((a) => a.id === id);
  const displayed = selected || list[at];
  const past = selected && phase(selected, now) === "Past";
  const pages=useMemo(()=>past?sleevePages(selected,when):[],[past,selected]);
  const [record,place]=useState({id:"",page:0});
  const page=record.id===id?Math.min(record.page,pages.length):0;
  const cue=(page:number)=>place({id,page});
  const status=displayed?phase(displayed,now):"";
  const print=useMemo(()=>{
    if(!displayed || past || (id && id!=="mine"&&!selected))return;
    const info=ticketInfo(displayed,status,when,at,list.length);
    const pages=paginateTicket(info),page=selected?Math.min(leaf,pages.length-1):0;
    return {...info,lines:pages[page],page,pages:pages.length};
  },[displayed,status,at,list.length,leaf,selected,id,past]);
  useFeed(
    id.split("/")[0] === "lights"
      ? { kind: "lights", turns, cue:duetCue }
      : past ? {kind:"record",id,title:selected.title,sample:!!selected.sample,date:when(selected.start),pages,page,select:cue}
      : {
          kind: "ticket",
          id: print ? displayed.id : "",print,
          back: !!selected,
          reserved: !!displayed?.mine && !displayed.cancelled,
          pending: !!selected && reserving===id && !selected.mine,
        },
  );
  if (id.split("/")[0] === "lights") {
    const origin = id.split("/")[1] || "";
    const event =
      all.find((e) => e.id === origin) ||
      list.find((e) => phase(e, now) === "Live");
    const lit = turns.filter((n) => n % 4 === 0).length;
    return (
      <section className="laurels light-show">
        <div className="hall-heading">
          <strong>
            {lit === 3 ? "Lumi’s curtain call" : "Light the stage"}
          </strong>
          <small aria-live="polite">
            {lit === 3
              ? duetCue ? "Star duet · Tap either friend for an encore" : "Tap Lumi or Boba for a star duet"
              : "Turn each lamp towards its star · " + lit + "/3"}
          </small>
        </div>
        <div className="hall-actions">
          {event && phase(event, now) === "Live" && (
            <button className="primary" data-live-ticket onClick={() => go("events", event.id)}>
              Live · {event.title}
            </button>
          )}
          {lit === 3 ? (
            <>
            <button data-duet className="primary" onClick={()=>setDuetCue(n=>n+1)}>{duetCue?"Encore":"Star duet"}</button>
            <button onClick={() => {setDuetCue(0);rotate([1, 3, 2])}}>Play again</button>
            </>
          ) : (
            turns.map((n, i) => (
              <button
                disabled={n % 4 === 0}
                data-lamp={i}
                key={i}
                onClick={() =>
                  rotate((v) => v.map((x, j) => x + (i === j ? 1 : 0)))
                }
              >
                {["Left", "Middle", "Right"][i]} {["★", "→", "↓", "←"][n % 4]}
              </button>
            ))
          )}
          {lit === 3 && !origin && p.plaza?.previewArena && (
            <button onClick={() => go("events", "projector/preview")}>
              Preview Watch Party
            </button>
          )}
          {lit === 3 && !origin && p.plaza?.previewArt && (
            <button onClick={() => go("gallery", "walk/preview")}>
              Preview Gallery Walk
            </button>
          )}
          <button data-form-back onClick={() => go("events", origin)}>
            {p.trainBookmark?.returning ? "Back to train" : "Back to ticket"}
          </button>
        </div>
      </section>
    );
  }
  if (id && id !== "mine" && !selected)
    return (
      <div className="panel stack">
        This event isn’t available.
        <button onClick={() => go("events")}>All events</button>
      </div>
    );
  if (selected) {
    const a = selected,
      status = phase(a, now),
      live = status === "Live",
      active = live || status === "Upcoming",
      full = a.capacity > 0 && a.going >= a.capacity;
    const needGuild = a.discord && !me?.discordMember;
    return (
      <div data-festival={past?"archive":"back"} className={styles.detail + " stack"}>
        <div className="row">
          <button data-flip-ticket data-form-back onClick={() => {turn(a.id);go("events")}}>
            <ArrowLeft />
            Event Plaza
          </button>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  location.origin + location.pathname + "#events/" + a.id,
                );
                notify("Event link copied.");
              } catch {
                notify("Copy the event URL from the address bar.");
              }
            }}
          >
            <Share2 />
            Share
          </button>
        </div>
        {past && <div className="record-tools">
          <span className="archive-transcript" aria-live="polite">{selected.title} · {selected.sample?"Sample · ":""}{page?pages[page-1].heading+" · "+pages[page-1].lines.join(" "):when(selected.start)}</span>
          <button className="primary" onClick={()=>cue(page?0:1)}>{page?"Lift record":"Place record"}</button>
          {page>0&&<>
            <button aria-label="Previous sleeve page" onClick={()=>cue(page-1)}>←</button>
            <span role="status">{page} / {pages.length}</span>
            <button aria-label="Next sleeve page" disabled={page===pages.length} onClick={()=>cue(page+1)}>→</button>
          </>}
          {a.mine && a.wheel?.decision && <button onClick={()=>go("events","wheel/"+a.id)}>Wheel recap</button>}
          {a.keepsake&&<button onClick={()=>go("events","memory/"+a.id)}>Open memory box</button>}
          {!!a.ama?.book?.length&&<button onClick={()=>go("events","ama/"+a.id)}>Q&A book</button>}
          {a.mine?.postcard&&<button onClick={()=>go("events","hunt/"+a.id+"/3")}>My postcard</button>}
        </div>}
        <article
          key={a.id}
          className={"event-stub stack " + (past ? "record-sleeve" : "")}
        >
          <div className={styles.banner}>
            <span>
              {a.sample ? "Sample · " : ""}
              {status}
              {status === "Upcoming" ? " in " + left(a.start - now) : ""}
            </span>
            <h1>{a.title}</h1>
            {past && a.mine && a.wheel?.decision && <button onClick={()=>go("events","wheel/"+a.id)}>Wheel recap</button>}
            {past && a.ama?.book?.length>0&&<button onClick={()=>go("events","ama/"+a.id)}>Q&A book</button>}
            {a.mine?.postcard && !a.cancelled && <button onClick={()=>go("events","hunt/"+a.id+"/3")}>My postcard</button>}
            {a.program && (
              <b>
                {a.program.type==="wheel"?"Challenge Wheel":a.program.type==="jam"?"Shell Sketch Jam":a.program.type==="focus"?"Focus Friday":a.program.type==="ama"?"Founder AMA":a.program.type==="hunt"?"Town Treasure Hunt":a.program.type === "walk" ? "Gallery Walk" : "Cup Watch Party"}
              </b>
            )}
          </div>
          <div className="row">
            <Clock size={18} />
            <span>
              {when(a.start)} –{" "}
              {new Date(a.end).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          </div>
          <div className="row">
            <MapPin size={18} />
            {a.place} <Users size={18} />
            {a.going}
            {a.capacity ? " / " + a.capacity : ""} going
          </div>
          <div className={styles.text}>{a.description}</div>
          {print?.pages>1&&<div className="row pass-pages">
            <button data-pass-prev aria-label="Previous ticket page" disabled={!print.page} onClick={()=>read(print.page-1)}>←</button>
            {print.page+1} / {print.pages}
            <button data-pass-next aria-label="Next ticket page" disabled={print.page+1>=print.pages} onClick={()=>read(print.page+1)}>→</button>
          </div>}
          {status === "Upcoming" && (
            <button onClick={() => go("events", "lights/" + a.id)}>
              Light the stage
            </button>
          )}
          {a.discord && <b>Linked Discord server membership required.</b>}
          {a.badge && (
            <div className="row">
              <Ticket />
              {a.badge} · Requires host verification
            </div>
          )}
          {past && a.keepsake && <button className="primary" onClick={()=>go("events","memory/"+a.id)}>Open memory box</button>}
          {status === "Past" && a.recap && (
            <>
              <h3>Recap</h3>
              <div className={styles.text}>{a.recap}</div>
            </>
          )}
          {a.mine && !a.cancelled && (
            <b className="row">
              <CheckCircle2 />
              {a.mine.verified
                ? "Attendance confirmed"
                : a.mine.checked
                  ? "Checked in · Awaiting host review"
                  : active
                    ? "You’re going"
                    : "RSVP recorded"}
            </b>
          )}
          {active && (
            <div className="row">
              {!a.mine ? (
                <button
                  className="primary"
                  disabled={busy || full || !data.permit.rsvp}
                  onClick={() =>
                    !me
                      ? login()
                      : needGuild
                        ? notify("Link Discord in My Tofu before registering.")
                        : register()
                  }
                >
                  {full
                    ? "Fully booked"
                    : me && needGuild
                      ? "Discord required"
                      : "RSVP"}
                </button>
              ) : (
                <>
                  {live && !needGuild && a.program && (
                    <button
                      className="primary"
                      disabled={busy || !a.program.stops?.some(Boolean)}
                      onClick={async () => {
                        if(a.program.type==="wheel"){go("events","wheel/"+id);return;}
                        if(a.program.type==="ama"){go("events","ama/"+id);return;}
                        if(a.program.type==="hunt"){go("events","hunt/"+id+"/"+(a.mine?.stamps||0));return;}
                        if (a.program.type === "watch") {
                          go("events", "projector/" + id);
                          return;
                        }
                        const joined = await act("join", {
                          id,
                          activity: true,
                        });
                        if (joined) {if(a.program.type==="jam")go("events","jam/"+id);else if(a.program.type==="focus")go("events","focus/"+id);else go("gallery", "walk/" + id);}
                      }}
                    >
                      {!a.program.stops?.some(Boolean)
                        ? "Route unavailable"
                        : a.program.type==="wheel"?"Visit the wheel":a.program.type==="jam"?"Open sketchbook":a.program.type==="focus"?"Join quiet time":a.program.type==="ama"?"Visit the stage":a.program.type==="hunt" ? (a.mine?.postcard?"View postcard": "Find stamps · "+(a.mine?.stamps||0)+"/3") : a.program.type === "walk"
                          ? "Follow the lantern"
                          : "Watch in Arena"}
                    </button>
                  )}
                  {live && !needGuild && (
                    <a
                      className="btn"
                      target="_blank"
                      rel="noreferrer"
                      href={a.url}
                      onClick={() => void act("join", { id })}
                    >
                      Join {a.place} ↗
                    </a>
                  )}
                  {!a.mine.checked && !a.mine.verified && (
                    <button
                      disabled={busy}
                      onClick={() => act("withdraw", { id })}
                    >
                      {a.ama?.mine ? "Cancel RSVP and remove my question" : a.mine.stamps ? "Cancel RSVP and clear stamp ticket" : "Cancel RSVP"}
                    </button>
                  )}
                </>
              )}
              <a className="btn" href={ics(a)} download="tofu-event.ics">
                <CalendarPlus size={17} />
                Add to calendar
              </a>
            </div>
          )}
          {live &&
            a.mine &&
            a.voiceEnabled &&
            (!a.mine.voiceAt ? (
              <button disabled={busy} onClick={() => act("voice", { id })}>
                Confirm my presence in the Discord voice channel
              </button>
            ) : (
              <small>Discord presence recorded · {when(a.mine.voiceAt)}</small>
            ))}
          {live &&
            a.mine &&
            a.checkIn &&
            data.permit.check &&
            !a.mine.checked &&
            !a.mine.verified && (
              <form
                className="row"
                onSubmit={async (ev) => {
                  ev.preventDefault();
                  const code = new FormData(ev.currentTarget).get("code");
                  if (await act("check", { id, code }))
                    notify("Checked in. Your host will review attendance.");
                }}
              >
                <label className={styles.grow}>
                  Check-in code
                  <input
                    name="code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="6 digits from your host"
                    required
                  />
                </label>
                <button className="primary" disabled={busy}>
                  Check in
                </button>
              </form>
            )}
        </article>
      </div>
    );
  }
  return (
    <div data-festival="front" className="ticket-book stack">
      <div className="booth-turn">
        <Dial
          label="schedule"
          items={["All", "Upcoming", "Live", "Past", "My events"]}
          value={filter}
          onChange={(f) => {
            turn("");
            if (f === "My events" && !me) login();
            else choose(f);
          }}
        />
        <button className="ride-train" data-train onClick={()=>{
          if(p.trainBookmark)Object.assign(p.trainBookmark,{filter,ticket:displayed?.id});
          go("events","train");
        }}>Play Express</button>
      </div>
      {!list.length && (
        <div className="panel">
          {filter === "My events"
            ? "RSVP to save events here."
            : "No events here yet."}
        </div>
      )}
      {list.length > 1 && (
        <div className="row stubs">
          <button
            data-prev-ticket aria-label="Previous ticket"
            onClick={() => turn(list[(at + list.length - 1) % list.length].id)}
          >
            ←
          </button>
          <b>
            Ticket {at + 1} / {list.length}
          </b>
          <button
            data-next-ticket
            aria-label="Next ticket"
            onClick={() => turn(list[(at + 1) % list.length].id)}
          >
            →
          </button>
        </div>
      )}

      <div className={styles.cards}>
        {list.slice(at, at + 1).map((a) => {
          const i = at;
          const status = phase(a, now);
          return (
            <article
              key={a.id}
              className={"panel stack admission " + styles.card}
              style={
                { "--tile": ["#ffe4c6", "#d8eddd", "#e5e0fc"][i % 3] } as any
              }
            >
              <div className={styles.banner}>
                <div className="row">
                  {status === "Live" ? (
                    <Radio size={18} />
                  ) : (
                    <Clock size={16} />
                  )}{" "}
                  {a.sample ? "Sample · " : ""}
                  {status} {a.mine ? "· RSVP ✓" : ""}
                </div>
                <h2>{a.title}</h2>
              </div>
              <b>{when(a.start)}</b>
              <div className="row muted">
                <MapPin size={16} />
                {a.place} · {a.going} going
              </div>
              <button
                data-flip-ticket
                className={i === 0 ? "primary" : ""}
                onClick={() => go("events", a.id)}
              >
                {status === "Live"
                  ? "Join session"
                  : status === "Past"
                    ? "View recap"
                    : "View event"}
                <ChevronRight size={18} />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Admin({ p, now }: { p: Props; now: number }) {
  const { data, act, lang, busy, notify } = p;
  const [edit, select] = useState("");
  const [confirm, ask] = useState("");
  const vi = lang === "vi",
    t = (en: string, vn: string) => (vi ? vn : en);
  const existing = data.items.find((e) => e.id === edit);
  const a = existing;
  const locked = a?.going > 0;
  const [preview, setPreview] = useState("");
  if (edit)
    return (
      <div className="panel stack">
        <div className="row">
          <button onClick={() => select("")}>
            <ArrowLeft />
            {t("Events", "Sự kiện")}
          </button>
          <h2>
            {a
              ? t("Edit event", "Sửa sự kiện")
              : t("Create event", "Tạo sự kiện")}
          </h2>
        </div>
        <Template vi={vi} items={existing ? [] : data.templates}>
          {(preset) => {
            const a = existing || preset;
            return (
              <form
                className={"stack " + styles.form}
                onInput={() => setPreview("")}
                onSubmit={async (ev) => {
                  ev.preventDefault();
                  const vals = Object.fromEntries(
                    new FormData(ev.currentTarget),
                  );
                  const published =
                    (ev.nativeEvent as SubmitEvent).submitter?.getAttribute(
                      "value",
                    ) === "publish";
                  if (
                    (ev.nativeEvent as SubmitEvent).submitter?.getAttribute(
                      "value",
                    ) === "preview"
                  ) {
                    try {
                      const offsets = reminders(vals.reminders);
                      const start = Date.parse(String(vals.start));
                      const templates = a?.messages ?? data.messages;
                      setPreview(
                        [
                          message(
                            templates.announcement,
                            vals,
                            when(start, vi),
                            "#events/" + (existing?.id || "…"),
                          ),
                          ...offsets.map(
                            (n) =>
                              when(start - n * 60000, vi) +
                              " · " +
                              message(
                                templates.reminder,
                                vals,
                                when(start, vi),
                                "#events/" + (existing?.id || "…"),
                              ),
                          ),
                        ].join(" | "),
                      );
                    } catch (err) {
                      notify(err.message);
                    }
                    return;
                  }
                  const result = await act("save", {
                    ...vals,
                    id: existing?.id,
                    start: Date.parse(String(vals.start)),
                    end: Date.parse(String(vals.end)),
                    published,
                    checkIn: locked ? a.checkIn : !!vals.checkIn,
                    discord: locked ? a.discord : !!vals.discord,
                    sync: !!vals.sync,
                  });
                  if (result) {
                    select("");
                    setPreview("");
                    notify(t("Event saved", "Đã lưu sự kiện"));
                  }
                }}
              >
                <ProgramEditor
                  catalogue={data.catalogue}
                  vi={vi}
                  locked={locked}
                  program={a?.program}
                />
                <label>
                  {t("Event name", "Tên sự kiện")}
                  <input
                    name="title"
                    required
                    minLength={2}
                    maxLength={90}
                    defaultValue={a?.title}
                  />
                </label>
                <label>
                  {t("Description", "Mô tả")}
                  <textarea
                    rows={3}
                    name="description"
                    maxLength={900}
                    required
                    defaultValue={a?.description}
                  />
                </label>
                <div className="grid">
                  <label>
                    {t("Start · local time", "Bắt đầu · giờ địa phương")}
                    <input
                      type="datetime-local"
                      required
                      name="start"
                      defaultValue={local(a?.start || now + 3600000)}
                    />
                  </label>
                  <label>
                    {t("End · local time", "Kết thúc · giờ địa phương")}
                    <input
                      type="datetime-local"
                      required
                      name="end"
                      defaultValue={local(
                        a?.end ||
                          now + 3600000 + (preset?.duration || 60) * 60000,
                      )}
                    />
                  </label>
                  <label>
                    {t("Venue", "Nơi tổ chức")}
                    <input
                      name="place"
                      maxLength={80}
                      required
                      defaultValue={a?.place || "Discord"}
                    />
                  </label>
                  <label>
                    {t("Join URL", "Link tham gia")}
                    <input
                      type="url"
                      name="url"
                      required
                      placeholder="https://"
                      maxLength={500}
                      defaultValue={a?.url}
                    />
                  </label>
                  <label>
                    {t(
                      "Capacity · 0 for unlimited",
                      "Số chỗ · 0 nếu không giới hạn",
                    )}
                    <input
                      type="number"
                      min={0}
                      required
                      name="capacity"
                      defaultValue={a?.capacity || 0}
                    />
                  </label>
                  <label>
                    {t("Optional badge", "Huy hiệu tùy chọn")}
                    <input
                      name="badge"
                      maxLength={40}
                      readOnly={locked}
                      defaultValue={a?.badge}
                    />
                  </label>
                </div>
                <label className="row">
                  <input
                    type="checkbox"
                    name="checkIn"
                    disabled={locked}
                    defaultChecked={a?.checkIn ?? true}
                  />
                  {t("Check-in by code", "Điểm danh bằng mã")}
                </label>
                <label>
                  {t("Code lifetime (minutes)", "Hiệu lực mã (phút)")}
                  <input
                    name="codeMinutes"
                    type="number"
                    min={1}
                    max={60}
                    defaultValue={a?.codeMinutes ?? 10}
                    required
                  />
                </label>
                <label className="row">
                  <input
                    type="checkbox"
                    name="discord"
                    disabled={locked}
                    defaultChecked={a?.discord}
                  />
                  {t(
                    "Require Discord membership",
                    "Yêu cầu thành viên Discord",
                  )}
                </label>
                <label>
                  {t(
                    "Recap · visible after event",
                    "Tóm tắt · hiển thị khi kết thúc",
                  )}
                  <textarea
                    name="recap"
                    maxLength={1200}
                    defaultValue={a?.recap}
                  />
                </label>
                {data.manage && !a?.sample && (
                  <>
                    <label className="row">
                      <input
                        type="checkbox"
                        name="sync"
                        defaultChecked={a?.sync}
                      />
                      {t(
                        "Sync schedule and announcement to Discord",
                        "Đồng bộ lịch và thông báo lên Discord",
                      )}
                    </label>
                    <label className="row">
                      <input
                        type="checkbox"
                        name="grantRole"
                        defaultChecked={a?.grantRole}
                      />
                      {t(
                        "With sync on, grant the configured Discord event role after host confirmation",
                        "Khi đồng bộ, cấp vai trò Discord đã cấu hình sau khi host xác nhận",
                      )}
                    </label>
                    {!data.configured && (
                      <small>
                        {t(
                          "Delivery disabled. Jobs stay queued until a worker is configured.",
                          "Chưa bật gửi. Tác vụ chờ cấu hình worker.",
                        )}
                      </small>
                    )}
                    <label>
                      {t(
                        "Approved channel and role",
                        "Kênh và vai trò đã duyệt",
                      )}
                      <select
                        name="destination"
                        defaultValue={a?.destination || ""}
                      >
                        <option value="">
                          {t("Server default", "Mặc định máy chủ")}
                        </option>
                        {a?.destination &&
                          !data.targets?.some(
                            (x) => x.id === a.destination,
                          ) && (
                            <option value={a.destination}>
                              {t("Original channel", "Kênh gốc")}
                            </option>
                          )}
                        {data.targets?.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <input type="hidden" name="remind" value="0" />
                    <label>
                      {t(
                        "Minutes before · separate with commas, 0 for none",
                        "Nhắc trước (phút) · cách bằng dấu phẩy, 0 để tắt",
                      )}
                      <input
                        name="reminders"
                        defaultValue={
                          a?.offsets?.join(",") ??
                          a?.reminders ??
                          a?.remind ??
                          60
                        }
                        placeholder="1440,60,10"
                      />
                    </label>
                    <button value="preview">
                      {t("Preview announcement", "Xem trước thông báo")}
                    </button>
                    {preview && <p>{preview}</p>}
                  </>
                )}
                {a?.sample && <input type="hidden" name="remind" value="0" />}
                {!data.manage && (
                  <input type="hidden" name="remind" value="60" />
                )}
                <div className="row">
                  {!a?.published && (
                    <button value="draft" disabled={busy}>
                      {t("Save draft", "Lưu nháp")}
                    </button>
                  )}
                  {data.manage && (
                    <button className="primary" value="publish" disabled={busy}>
                      {a?.published
                        ? t("Save event", "Lưu thay đổi")
                        : t("Publish", "Công bố")}
                    </button>
                  )}
                </div>
              </form>
            );
          }}
        </Template>
      </div>
    );
  return (
    <div className="stack">
      <div className="between">
        <h2>{t("Event calendar", "Lịch sự kiện")}</h2>
        {data.canDraft && (
          <button
            className="primary"
            onClick={() => {
              setPreview("");
              select("new");
            }}
          >
            <Plus />
            {t("Create event", "Tạo sự kiện")}
          </button>
        )}
      </div>
      {data.manage && (
        <small>
          {data.configured
            ? t("Discord delivery enabled", "Đã bật gửi Discord")
            : t("Discord delivery disabled", "Chưa bật gửi Discord")}
        </small>
      )}
      {data.items.map((e) => {
        const status = phase(e, now);
        return (
          <article key={e.id} className="panel stack">
            <div>
              <small>
                {vi ? translated[status] : status} · {when(e.start, vi)}
              </small>
              <h3>{e.title}</h3>
              {data.manage && (status==="Past" || e.hasKeepsake) && <MemoryEditor key={JSON.stringify(e.keepsake) || String(e.hasKeepsake)} p={p} event={e}/>}
              {data.manage && (status==="Live" || e.wheel?.decision) && e.wheel && <WheelHost p={p} e={e}/>}
              {e.ama?.queue && <Studio p={p} e={e} live={status==="Live"}/>}
            </div>
            <div className="row">
              {(data.manage || (data.canDraft && !e.published)) &&
                !e.cancelled && (
                  <button
                    onClick={() => {
                      setPreview("");
                      select(e.id);
                    }}
                  >
                    {t("Edit", "Chỉnh sửa")}
                  </button>
                )}
              {data.manage && ["Live", "Upcoming"].includes(status) && (
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm === e.id ? act("cancel", { id: e.id }) : ask(e.id)
                  }
                >
                  {confirm === e.id
                    ? t("Confirm cancellation", "Xác nhận hủy")
                    : t("Cancel event", "Hủy sự kiện")}
                </button>
              )}
              {data.staff && status === "Live" && e.checkIn && (
                <>
                  {e.open && (
                    <b>
                      {e.code} · {left(e.expires - now)}
                    </b>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => act("code", { id: e.id })}
                  >
                    {t(
                      "Issue " + (e.codeMinutes ?? 10) + " min code",
                      "Tạo mã " + (e.codeMinutes ?? 10) + " phút",
                    )}
                  </button>
                  {e.open && (
                    <button
                      disabled={busy}
                      onClick={() => act("code", { id: e.id, close: true })}
                    >
                      {t("Close check-in", "Đóng điểm danh")}
                    </button>
                  )}
                </>
              )}
            </div>
            <div>
              {e.going} RSVP{" "}
              {e.participants && (
                <>
                  {" "}
                  · {e.participants.filter((p) => p.clicked).length}{" "}
                  {t("clicked Join", "nhấn tham gia")} ·{" "}
                  {e.participants.filter((p) => p.checked).length}{" "}
                  {t("checked in", "check-in")} ·{" "}
                  {e.participants.filter((p) => p.verified).length}{" "}
                  {t("verified", "xác nhận")}
                </>
              )}
            </div>
            {e.participants?.length > 0 && (
              <details>
                <summary>
                  {t(
                    "Attendance & giveaway review",
                    "Điểm danh và xét điều kiện giveaway",
                  )}
                </summary>
                {data.manage && (
                  <a
                    download={"attendance-" + e.id + ".csv"}
                    className="btn"
                    href={
                      "data:text/csv;charset=utf-8," +
                      encodeURIComponent(
                        [
                          "member_id,registered,clicked,checked,discord_presence,confirmed,eligible_for_review",
                          ...e.participants.map((m) =>
                            [
                              m.id,
                              ...[
                                m.at,
                                m.clicked,
                                m.checked,
                                m.voiceAt,
                                m.verified,
                              ].map((t) =>
                                t ? new Date(t).toISOString() : "",
                              ),
                              m.eligible,
                            ].join(","),
                          ),
                        ].join("\r\n"),
                      )
                    }
                  >
                    {t("Export attendance", "Xuất điểm danh")} CSV
                  </a>
                )}
                {e.participants.map((m) => (
                  <div key={m.id} className="row">
                    <b>{m.name}</b>
                    {m.checked ? " · Check-in ✓" : ""}
                    {m.voiceAt && (
                      <small>Discord ✓ {when(m.voiceAt, vi)}</small>
                    )}
                    {m.eligible
                      ? t(
                          " · Eligible for review",
                          " · Đủ điều kiện xét thưởng",
                        )
                      : ""}
                    {data.manage &&
                      !e.cancelled &&
                      !m.verified &&
                      now >= e.start && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            act("verify", { id: e.id, member: m.id })
                          }
                        >
                          {t("Confirm attendance", "Xác nhận tham dự")}
                        </button>
                      )}
                  </div>
                ))}
              </details>
            )}
            {e.jobs?.length > 0 && (
              <details>
                <summary>Discord · {e.jobs.length}</summary>
                {e.jobs.map((j) => (
                  <div className="row" key={j.id}>
                    {j.kind} · {when(j.at, vi)} · {j.status} {j.error}
                    {j.status === "failed" && j.until > now && (
                      <button
                        disabled={busy}
                        onClick={() => act("retry", { id: e.id, job: j.id })}
                      >
                        {t("Retry", "Thử lại")}
                      </button>
                    )}
                  </div>
                ))}
              </details>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default function Events(p: Props) {
  const [now, set] = useState(() => p.data.now || Date.now());
  useEffect(() => {
    const drift = (p.data.now || Date.now()) - Date.now();
    set(Date.now() + drift);
    const interval = setInterval(
      () => set(Date.now() + drift),
      p.admin ? 10000 : 1000,
    );
    return () => clearInterval(interval);
  }, [p.data.now, p.admin]);
  useEffect(() => {
    if (p.admin || p.busy || !p.id) return;
    const timer = setInterval(() => {
      if (!document.hidden) void p.refresh();
    }, /^(ama|wheel)\//.test(p.id) ? 4500 : 15000);
    return () => clearInterval(timer);
  }, [p.admin, p.busy, p.id]);
  if(!p.admin && p.id==="train")return <PlayTrain p={p}/>;
  if(!p.admin && p.id.startsWith("wheel/"))return <WheelRoom key={p.id+p.me?.id} p={p} now={now}/>;
  if(!p.admin && p.id.startsWith("jam/"))return <JamRoom key={p.id+p.me?.id} p={p} now={now}/>;
  if(!p.admin && p.id.startsWith("focus/"))return <FocusRoom key={p.id} p={p} now={now}/>;
  if(!p.admin && p.id.startsWith("memory/")) return <MemoryBox key={p.id} p={p}/>;
  if(!p.admin && p.id.startsWith("ama/")) return <AmaView key={p.id+"/"+p.me?.id} p={p} now={now}/>;
  if(!p.admin && p.id.startsWith("hunt/")) return <Hunt key={p.id.split("/")[1]} p={p} now={now}/>;
  if (!p.admin && p.id.startsWith("projector/")) {
    const key = p.id.split("/")[1];
    return (
      <Projection
        key={key}
        p={p}
        event={p.data.items.find((e) => e.id === key && e.published)}
        preview={key === "preview" && p.plaza?.previewArena}
        now={now}
      />
    );
  }
  return p.admin ? <Admin p={p} now={now} /> : <Public p={p} now={now} />;
}
