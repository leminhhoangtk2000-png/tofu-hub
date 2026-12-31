import {Studio} from "../studio/Studio";
import {VacantHook} from "./VacantHook";
import {ArtistTrolley} from "./ArtistTrolley";
import {cartSelection} from "./artistCart";
import {measureQuest,questPages,type QuestPrint} from "./questPages";
import {paginate, type ArtistNote} from "./notePages";
import { TrailView } from "./TrailView";
import { ExhibitionView } from "./ExhibitionView";
import { MosaicView } from "./MosaicView";
import { QuestLine } from "./QuestLine";
import { Ballot } from "./Ballot";
import { CheckDesk, chapters } from "./CheckDesk";
import { Walk } from "./Walk";
import { Bookmark } from "lucide-react";
import { inspectEntry } from "./inspection";
import { useFeed, matColors } from "../town/feed";
import Dial from "../town/Dial";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  Stamp,
  ArrowRight,
  ArrowLeft,
  Heart,
  Star,
  Trophy,
  Plus,
  Clock3,
  Share2,
  Vote,
  Flag,
  Link,
} from "lucide-react";
import type { Props } from "../contract";

import { phase } from "./types";
import Admin from "./admin";
import g from "./gallery.module.css";

import {
  Check,
  Evidence,
  useEntryImage,
  Dates,
  file,
  date,
  type Post,
  type Quest,
} from "./shared";
function acceptsEntries(data:any, q?: Quest, editing?:string) {
  if (!data.permit[q?"questPost":"galleryPost"] || !data.permit[q?"questBrowse":"galleryBrowse"]) return false;
  if (!data.categories.some(x=>x.active&&x.submit&&(!q||q.category==="Any"||q.category===x.id)))return false;
  if(!q)return true;
  return phase(q)==="Open" && data.entries.filter(e=>e.mine&&e.campaign===q.id&&e.id!==editing&&e.status!=="rejected").length < (q.maxEntries||1);
}
function voting(q: Quest) {
  return (
    q.mode !== "off" &&
    !q.resultsAt &&
    Date.now() >= q.voteFrom &&
    Date.now() < q.voteUntil
  );
}
function Submission({
  ctx,
  edit,
  campaign,draft,
  close,
}: {
  ctx: Props;
  edit?: Post;
  campaign: string;draft?:File;
  close: () => void;
}) {
  const [selected, pick] = useState(campaign);
  useEffect(()=>{
    if(!draft||!formRef.current)return;
    const input=formRef.current.querySelector<HTMLInputElement>('input[name="image"]');
    if(!input)return;
    const transfer=new DataTransfer();
    transfer.items.add(draft);
    input.files=transfer.files;
    preview(URL.createObjectURL(draft));
  },[draft]);
  const { src: original, failed } = useEntryImage(edit);
  const attempt = useRef("");
  const [problem, explain] = useState("");
  const [uncertain, verify] = useState(false);
  const [snapshot, review] = useState({
    title: "",
    caption: "",
    url: "",
    category: "",
  });
  const [, pulse] = useState(0);
  const { data, me, act, notify, busy, go } = ctx;
  const open: Quest[] = data.campaigns.filter(
    (q: Quest) => acceptsEntries(data,q,edit?.id),
  );
  const chosen:Quest|undefined=data.campaigns.find((x:Quest)=>x.id===selected&&x.live);
  // A host can extend the same quest. Keep the native file input mounted
  // while time is up so drafts survive both expiry and reopening.
  const [refused,setRefused]=useState("");
  const deadlineKey=chosen ? chosen.id+"/"+chosen.ends : "";
  const expired=!!chosen&&(Date.now()>=chosen.ends||refused===deadlineKey);
  const q = expired?chosen:open.find((x) => x.id === selected);
  const timeLeft=chosen?Math.max(0,chosen.ends-Date.now()):Infinity;
  const secondsLeft=expired?0:timeLeft<=60000?Math.ceil(timeLeft/1000):undefined;
  const blocked = !!q?.discord && !me?.discordMember;
  useEffect(() => {
    if(!chosen||expired)return;
    let timer: ReturnType<typeof setTimeout>;
    function schedule(){
      clearTimeout(timer);
      const remaining=chosen!.ends-Date.now();
      if(remaining<=0)return;
      const delay=remaining>60000?remaining-60000:remaining%1000||1000;
      timer=setTimeout(tick,Math.min(2147483647,delay+3));
    }
    function tick(){pulse(v=>v+1);schedule()}
    schedule();
    document.addEventListener("visibilitychange",tick);
    return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",tick)};
  },[deadlineKey,expired]);
  const [saving, save] = useState(false);
  const [receipt, received] = useState("");
  const [raised, liftReceipt] = useState(false);
  const [photo, preview] = useState("");
  const [before,showBefore]=useState(false);
  const [badOriginal,markBad]=useState("");
  const compare=edit&&photo&&original&&original!==badOriginal?{
    source:original,before,flip:()=>showBefore(v=>!v),
    failed:()=>{markBad(original);showBefore(false)}
  }:undefined;
  const [tint, frame] = useState(matColors[0]);
  const [reveal, slide] = useState(1);
  const book = ctx.page === "challenges";
  const [leaf, turn] = useState(0);
  const [fitting, fit] = useState(false);
  const [example, setExample] = useState(0);
  const sampleNames=["Postcard","Portrait","Panorama"];
  const samplePath=["","/mobile.webp","/hero.webp"];
  const browseSample=photo||original ? undefined : (dir:number)=>setExample(i=>(i+dir+samplePath.length)%samplePath.length);
  const framing = fitting && !expired && book && leaf===1 && !blocked && !saving && !uncertain && !receipt;
  const materials = ["Walnut","Jade","Plum","Honey"];
  function chooseMat(i:number){
    const next = i < 0 ? (matColors.indexOf(tint)+1)%matColors.length : i;
    frame(matColors[next]);
    slide(1);
  }
  const openBench=useRef<HTMLButtonElement>(null);
  const finishBench=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(framing)finishBench.current?.focus();
  },[framing]);
  function finishFrame(){
    showBefore(false);
    fit(false);
    requestAnimationFrame(()=>openBench.current?.focus());
  }
  const formRef = useRef<HTMLFormElement>(null);
  const [issues, mark] = useState<ReturnType<typeof inspectEntry>>([]);
  const titles = chapters;
  function inspect() {
    const values = new FormData(formRef.current!);
    const field = (key: string) => String(values.get(key) || "").trim();
    review({
      title: field("title"),
      caption: field("caption"),
      url: field("url"),
      category: field("category"),
    });
    const next = inspectEntry(values, q, !!edit?.image);
    mark(next);
    return next;
  }
  function findIssue(issue: ReturnType<typeof inspectEntry>[number]) {
    turn(issue.page);
    requestAnimationFrame(() =>
      formRef.current
        ?.querySelector<HTMLElement>('[name="' + issue.field + '"]')
        ?.focus(),
    );
  }
  useEffect(() => {
    if (!book || !formRef.current) return;
    formRef.current.closest("main")?.scrollTo(0, 0);
    formRef.current.scrollTo(0, 0);
    inspect();
  }, [leaf, selected, book]);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );
  useEffect(()=>{
    if(!expired)return;
    fit(false);
    showBefore(false);
    formRef.current?.scrollTo(0,0);
  },[expired]);
  function saveText(){
    const form=formRef.current;
    if(!form)return;
    const data=new FormData(form);
    const text=["title","caption","url"].map(key=>String(data.get(key)||"")).filter(Boolean).join("\n\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    a.download="tofu-draft.txt";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  const guide = book && !expired && !saving && !blocked && !uncertain && !busy && issues.length
    ? () => findIssue(issues.find(issue => issue.page === leaf) || issues[0])
    : undefined;
  useFeed({
    kind: "paper",
    receipt: receipt ? { code: receipt.slice(0, 8), raised } : undefined,
    secondsLeft:book?secondsLeft:undefined,
    post: !book ? undefined : receipt ? "filed" : uncertain ? (saving ? "checking" : "verify")
      : expired ? "closed" : leaf === 3 && !busy && !blocked && !issues.length && !problem ? "ready" : "rest",
    draft: book && !receipt && (selected ? !!q : acceptsEntries(data)) ? {title:snapshot.title, guide} : undefined,
    id: selected,
    cover: photo || original || (book ? "" : q?.cover) || "",
    leaf: book && (!selected || q) ? leaf : undefined,
    checked: titles.map(
      (_, i) => !blocked && !issues.some((x) => x.page === i),
    ),
    revision: !!edit,
    bench: framing ? {
      tint, choose:chooseMat, adjust:slide,compare,
      sample:browseSample ? samplePath[example] : undefined,
      browseSample,
    } : undefined,
    mat: (photo || edit?.image) && !receipt ? tint : undefined,
    reveal: leaf === 1 ? reveal : 1,
    status: receipt ? "received" : saving && !uncertain ? "sending" : "prepare",
  });
  if (receipt)
    return (
      <div className="quest-file quest-receipt stack" role="status">
        <strong>Received · {receipt.slice(0, 8)}</strong>
        <button data-lift-receipt aria-pressed={raised} data-form-back={raised || undefined}
          onClick={() => liftReceipt(!raised)}>
          {raised ? "Return receipt" : "Lift receipt"}
        </button>
        <button data-open-receipt onClick={() => {
          if (ctx.mailBookmark) {
            ctx.mailBookmark.pick = 1;
            ctx.mailBookmark.selected = receipt;
          }
          go("profile", "mail");
        }}>Open my mailbox</button>
        <h2>Sent for review</h2>
        <p>Only you and moderators can see this entry until approval.</p>
        <button
          data-form-back
          onClick={() => {
            close();
            go("gallery", receipt);
          }}
        >
          View my entry
        </button>
      </div>
    );

  if (edit && edit.status !== "changes" && !saving && !uncertain)
    return (
      <div className="quest-file">
        <p>
          {edit.status === "rejected"
            ? "This entry was rejected."
            : "This entry is no longer open for revision."}
        </p>
        <button data-form-back onClick={close}>
          Back to mailbox
        </button>
      </div>
    );
  if ((selected ? !q : !acceptsEntries(data)) && !uncertain && !saving)
    return (
      <div className={book ? "quest-file stack" : "panel stack"}>
        Submissions are closed.
        <button data-form-back onClick={close}>
          Back
        </button>
      </div>
    );
  return (
    <form
      ref={formRef}
      data-framing={framing || undefined}
      className={book ? "quest-file entry-book stack" : "panel stack " + g.form}
      noValidate={book}
      onChange={book ? () => { explain(""); inspect(); } : undefined}
      onSubmit={async (e) => {
        e.preventDefault();
        if (framing || saving || busy || (blocked && !uncertain)) return;
        explain("");
        if (uncertain) {
          save(true);
          try {
            const result = await act("receipt", {
              submissionKey: attempt.current,
            });
            if (!result) return;
            if (result.id) {
              notify("");
              if (book) received(result.id);
              else go("gallery", result.id);
            } else {
              verify(false);
              notify("No receipt yet. Check the draft before you send again.");
            }
          } finally {
            save(false);
          }
          return;
        }
        if(expired||(chosen&&Date.now()>=chosen.ends)){pulse(v=>v+1);return}
        if (book) {
          if (leaf < 3) {
            turn(leaf + 1);
            return;
          }
          const issue = inspect()[0];
          if (issue) {
            findIssue(issue);
            return;
          }
          if (!e.currentTarget.reportValidity()) return;
        }
        save(true);
        try {
          const f = new FormData(e.currentTarget),
            image = await file(f, notify);
          if (image === false) return;
          if(chosen&&Date.now()>=chosen.ends){pulse(v=>v+1);return}
          attempt.current ||= crypto.randomUUID();
          let rejected = false;
          const r = await act(
            "submit",
            {
              submissionKey: attempt.current,
              ...Object.fromEntries(f),
              consent: f.has("consent"),
              campaign: selected,
              id: edit?.id,
              image,
            },
            (message) => {
              rejected = true;
              if(chosen&&message==="Submissions are closed."){
                setRefused(deadlineKey);
                void ctx.refresh();
              }else explain(message);
            },
          );
          if (r) {
            if (!book) notify(
              "Sent for review. Only you and moderators can see your entry until approval.",
            );
            if (book) received(r.id);
            else {
              close();
              go("gallery", r.id);
            }
          } else if (!rejected) verify(true);
          if (!r) formRef.current?.scrollTo(0, 0);
        } finally {
          save(false);
        }
      }}
    >
      {framing && <div className="frame-tools">
        {browseSample && <button type="button" aria-label={"Next sample · "+sampleNames[example]} onClick={()=>browseSample(1)}>{sampleNames[example]} ↻</button>}
        {compare&&<button type="button" data-flip-print="" aria-pressed={before} onClick={compare.flip}>{before?"View new":"View original"}</button>}
        <span role="status">{compare?(before?"Original":"New photo"):browseSample ? "Sample" : "Preview only"} · {materials[matColors.indexOf(tint)]} · {Math.round(reveal*100)}%</span>
        <div className="frame-keys">
          {materials.map((label,i)=><button type="button" key={label} aria-pressed={matColors[i]===tint} onClick={()=>chooseMat(i)}>{label}</button>)}
          <input type="range" aria-label="Frame reveal" min="0" max="1" step=".01" value={reveal} onChange={e=>slide(+e.target.value)}/>
        </div>
        <button type="button" ref={finishBench} data-form-back onClick={finishFrame}>Back to draft</button>
      </div>}
      <div className={"row " + g.spread}>
        <h2 aria-live="polite">
          {book ? titles[leaf] : edit ? "Update entry" : "Share your creation"}
        </h2>
        <button type="button" data-form-back={framing?undefined:""} disabled={saving} onClick={close}>
          Cancel
        </button>
      </div>
      {!saving&&!uncertain&&expired&&<div role="alert" className="revision-note closed-draft">
        <strong>Entries closed · Draft not sent</strong>
        <small>Keep this desk open to retain your edits. Save a copy before leaving.</small>
        <div className="row">
          <button type="button" onClick={saveText}>Save text</button>
          {photo&&<a href={photo} download={formRef.current?.querySelector<HTMLInputElement>('input[name="image"]')?.files?.[0]?.name||"tofu-photo"}>Save photo</a>}
        </div>
      </div>}
      {!saving&&!uncertain&&!expired&&(!book||leaf!==3)&&secondsLeft!==undefined&&<small className="entry-time">Entries close in {secondsLeft}s</small>}
      {book && (
        <CheckDesk closed={expired}
          guide={guide}
          leaf={leaf}
          turn={turn}
          issues={issues}
          q={q}
          blocked={blocked}
          busy={saving || uncertain}
        />
      )}
      {problem && (
        <p role="alert" className="revision-note">
          {problem}
        </p>
      )}
      {uncertain && (
        <div className="check-receipt" role="alert">
          <b>Receipt not confirmed</b>
          <p>
            Your draft is still here. Check for a receipt before sending again.
          </p>
          <button data-check-receipt type="submit" formNoValidate disabled={saving || busy}>
            {saving ? "Checking…" : "Check receipt"}
          </button>
        </div>
      )}
      {edit?.note && (
        <aside className="revision-note">
          <b>Revision requested · Private note</b>
          <p>{edit.note}</p>
        </aside>
      )}
      <fieldset className="entry-fields" disabled={saving || uncertain}>
        <div className="leaf stack" hidden={book && leaf !== 0}>
          <label>
            Challenge
            <select
              disabled={!!edit || expired}
              value={selected}
              onChange={(e) => pick(e.target.value)}
            >
              {acceptsEntries(data) && (
                <option value="">Gallery only</option>
              )}
              {expired&&<option value={selected}>{chosen?.title}</option>}
              {open.filter(x=>!expired||x.id!==selected).map((x) => (
                <option value={x.id} key={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
          {q && (
            <details className={g.notice} open={!book}>
              <summary>{book ? "Review rules" : q.title}</summary>
              <p>{q.rules}</p>
              <small>
                {(q.maxEntries || 1) === 1
                  ? "One entry per member."
                  : q.maxEntries + " entries per member."}{" "}
                {q.platforms?.join(", ")}{" "}
                {q.showGallery
                  ? "Approved entries also appear in the gallery."
                  : "Published in the challenge only."}
              </small>
            </details>
          )}
        </div>
        {blocked && (
          <p>
            Link Discord and join the Tofu server before entering this
            challenge.
          </p>
        )}
        <fieldset hidden={blocked} disabled={blocked} className="draft-fields">
          <div className="leaf stack" hidden={book && leaf !== 0}>
            <label>
              Entry title
              <input
                name="title"
                placeholder="Give your piece a name"
                required
                maxLength={80}
                defaultValue={edit?.title}
              />
            </label>
            <label>
              Category
              <select
                name="category"
                key={selected}
                defaultValue={edit?.category || (draft?"Shell":undefined)}
              >
                {data.categories
                  .filter(
                    (x) =>
                      x.active &&
                      x.submit &&
                      (!q || q.category === "Any" || q.category === x.id),
                  )
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.icon} {x.name}
                    </option>
                  ))}{" "}
              </select>
            </label>
          </div>
          <div className="leaf stack" hidden={book && leaf !== 1}>
            <label>
              Photo or concept {q && !q.needsImage ? "(optional)" : ""}
              <input
                name="image"
                onChange={(e) => {
                  showBefore(false);
                  const f = e.target.files?.[0];
                  preview(
                    f &&
                      f.size <= 5 * 1024 * 1024 &&
                      /^image\/(png|jpeg|webp)$/.test(f.type)
                      ? URL.createObjectURL(f)
                      : "",
                  );
                }}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required={(!q || q.needsImage) && !edit?.image}
              />
            </label>
            <small>
              {edit?.image ? "Leave blank to keep your photo. " : ""}JPG, PNG or
              WebP · up to 5 MB and 25 MP. Keep personal details out of frame.
            </small>
            {edit?.image&&photo&&<button type="button" data-restore-print="" onClick={()=>{
              const input=formRef.current?.querySelector<HTMLInputElement>('input[name="image"]');
              if(!input)return;
              input.value="";
              preview("");showBefore(false);explain("");inspect();
            }}>Keep original photo</button>}
            {book && !expired && <button type="button" ref={openBench} data-open-bench onClick={()=>fit(true)}>
              {photo || original ? "Fit my frame" : "Try frames on a sample"}
            </button>}
            {photo&&edit?.image&&(failed||badOriginal===original&&!!original)&&<small>Original preview unavailable. Your new photo is selected.</small>}
            {failed && !photo && (
              <small>
                Preview unavailable. The original is still attached.
              </small>
            )}
            {(photo || original) && (
              <div className="mat-samples">
                <img
                  style={{ borderColor: tint, borderWidth: 9 * reveal }}
                  src={photo || original}
                  alt="Framing preview"
                />
                <small>Try a frame · preview only</small>
                <div className="frame-fallback">
                <div className="row">
                  {matColors.map((c, i) => (
                    <button
                      type="button"
                      aria-label={materials[i]}
                      aria-pressed={c === tint}
                      key={c}
                      style={{ background: c }}
                      onClick={() => {
                        frame(c);
                        slide(1);
                      }}
                    />
                  ))}
                </div>
                <label>
                  Original ↔ Framed
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={reveal}
                    onChange={(e) => slide(+e.target.value)}
                  />
                </label>
                </div>
              </div>
            )}
          </div>
          <div className="leaf stack" hidden={book && leaf !== 2}>
            {q?.needsUrl && (
              <label>
                Public social post URL
                <input
                  required
                  name="url"
                  maxLength={800}
                  type="url"
                  placeholder="https://"
                  defaultValue={edit?.url}
                />
              </label>
            )}
            <label>
              Story {q?.needsCaption ? "" : "(optional)"}
              <textarea
                name="caption"
                rows={3}
                maxLength={1000}
                required={q?.needsCaption}
                defaultValue={edit?.caption}
              />
            </label>
          </div>
          <div className="leaf stack" hidden={book && leaf !== 3}>
            {book && (
              <>
                <strong>{q?.title || "Gallery only"}</strong>
                <div className="entry-proof">
                  {(photo || original) && (
                    <img alt="Entry preview" src={photo || original} />
                  )}
                  <b>
                    {snapshot.title} · {snapshot.category}
                  </b>
                  {snapshot.caption && <p>{snapshot.caption}</p>}
                  {snapshot.url && <small>{snapshot.url}</small>}
                </div>
                <p role="status">
                  {expired?"Draft only":issues.length
                    ? "Still needed · " + issues.length
                    : "Ready for review"}
                </p>
                {issues
                  .filter((x) => x.field !== "consent")
                  .map((issue) => (
                    <button
                      key={issue.field}
                      type="button"
                      onClick={() => findIssue(issue)}
                    >
                      {issue.hint} →
                    </button>
                  ))}
                <small>
                  Only you and moderators can see your entry until approval.
                </small>
              </>
            )}
            <Check required name="consent">
              I own this work and agree to public display on Tofu Hub.
            </Check>
            <button
              className="primary"
              data-send-paper={!expired&&(!book || leaf === 3) ? "" : undefined}
              disabled={busy || saving || expired || (book && issues.length > 0)}
            >
              <Stamp size={18} />
              {book&&!saving&&!expired&&!uncertain&&secondsLeft!==undefined&&<span aria-hidden="true">{secondsLeft}s · </span>}
              {saving ? "Sending…" : expired?"Entries closed":"Submit for review"}
            </button>
          </div>
          {book && leaf < 3 && (
            <button
              type="button"
              className="primary"
              onClick={() => turn(leaf + 1)}
            >
              {titles[leaf + 1]} →
            </button>
          )}
        </fieldset>
      </fieldset>
    </form>
  );
}
function Exhibit({
  note,
  image,
  id,
  clipped,
}: {
  image: string;
  id: string;
  clipped: boolean;
  note: ArtistNote;
}) {
  const [tool, set] = useState<"fit" | "zoom" | "lens">("fit");
  const [readyImage, ready] = useState("");
  const lensReady = !!image && readyImage === image;
  const zoom = tool === "zoom",
    lens = tool === "lens" && lensReady;
  useFeed({ kind: "art", id, image, zoom, lens, clipped, note, lensReady,
    onLensReady(ok) {
      ready(ok ? image : "");
      if (!ok && tool==="lens") set("fit");
    },
  });
  return (
    <>
      <button
        data-zoom
        data-form-back={zoom ? true : undefined}
        aria-pressed={zoom}
        onClick={() => set(zoom ? "fit" : "zoom")}
      >
        {zoom ? "Fit artwork" : "Zoom in"}
      </button>
      <button
        className="pick-lens"
        data-form-back={lens ? true : undefined}
        aria-pressed={lens}
        disabled={!lensReady}
        title={lensReady ? "Move over the print or use the arrow keys" : "Lens needs a loaded print at least 256 px on each side. Zoom in is still available."}
        onClick={() => set(lens ? "fit" : "lens")}
      >
        <Search size={17} />
        {lens ? "Return lens" : "Lens"}
      </button>
      {lens && (
        <small className="lens-hint">
          Drag on the artwork or use the arrow keys
        </small>
      )}
    </>
  );
}
function Reading({ q, flipped, print }: { q: Quest; flipped: boolean; print?:QuestPrint }) {
  useFeed({
    kind: "paper",
    id: q.id,
    cover: print?.entry?.image??q.cover,print,
    status: flipped ? "rules" : "read",
  });
  return null;
}
export default function UI(ctx: Props) {
  const { page, id, data, me, busy, act, notify, login, go, admin } = ctx;
  const lastPrint=useRef<{route:string;id:string;order:string[]}|undefined>(undefined);
  const [cart,setCart]=useState<{origin:string;focus:string;viewing:boolean}>();
  useEffect(()=>{
    if(cart&&(page!=="gallery"||id!==cart.focus&&id!==cart.origin))setCart(undefined);
  },[id,page]);
  const [readingNote,readNote]=useState("");
  const [notePage,turnNote]=useState(0);
  const caption = data?.entries?.find((x:Post)=>x.id===id)?.caption;
  const pages=useMemo(()=>paginate(caption||""),[caption]);
  const [notice, selectNotice] = useState("");
  const [selection, choose] = useState("");
  const filter =
    selection ||
    data?.categories?.find(
      (x) => x.active && x.gallery && x.id.toLowerCase() === id.toLowerCase(),
    )?.name ||
    "All";
  const [entriesOpen, openEntries] = useState(false);
  const [flipped, flip] = useState(false);
  const [shownEntry,selectEntry]=useState("");
  const [leaf,setLeaf]=useState(0);
  const [shortDesk,resizeDesk]=useState(false);
  useEffect(()=>{
    if(page!=="challenges")return;
    const media=matchMedia("(max-height:540px) and (orientation:landscape)");
    const resize=()=>{resizeDesk(media.matches);setLeaf(0)};
    resize();
    media.addEventListener("change",resize);
    return ()=>media.removeEventListener("change",resize);
  },[page]);
  const currentQuest:Quest|undefined=page==="challenges"?data?.campaigns?.find((q:Quest)=>q.id===id&&q.live):undefined;
  const stage=currentQuest?phase(currentQuest):"";
  const leaves=useMemo(()=>currentQuest?questPages(currentQuest,flipped,date,Date.now(),measureQuest(),shortDesk):[],[currentQuest,flipped,stage,shortDesk]);
  const [copyLink, setCopyLink] = useState("");
  const [sort, order] = useState("Latest");
  const [form, show] = useState<{ campaign: string; edit?: Post; draft?:File } | null>(null);
  useEffect(() => {
    show(prev=>page==="challenges"&&prev?.campaign===id&&prev.draft?prev:null);
    const jam=ctx.jamDraft?.current;
    if(jam){
      ctx.jamDraft.current=null;
      if(page==="challenges"&&jam.quest===id&&me?.id===jam.member&&currentQuest&&stage==="Open"&&data.permit.questPost)
        show({campaign:id,draft:jam.file});
    }
    readNote("");
    turnNote(0);
    flip(false);
    setLeaf(0);
    const saved=ctx.questReturn?.current;
    const resume=page==="challenges" && saved?.quest===id && data?.entries?.some((p:Post)=>p.id===saved.entry&&p.campaign===id&&p.status==="published");
    openEntries(!!resume);
    selectEntry(resume?saved.entry:"");
    if(page==="challenges"&&saved?.quest===id)ctx.questReturn.current=null;
    setCopyLink("");
  }, [page, id]);
  useEffect(() => {
    document.querySelector(".game-face,.stage-page")?.scrollTo(0, 0);
  }, [form]);
  useEffect(() => {
    if (!me || admin) return;
    const intent = sessionStorage.getItem("tofuPost");
    if (!intent) return;
    sessionStorage.removeItem("tofuPost");
    const [route, quest, until] = JSON.parse(intent);
    if (route === location.hash && until > Date.now()) {
      if (page === "gallery" && data.permit.questBrowse && !quest)
        go("challenges", "frame/" + id);
      else show({ campaign: quest });
    }
  }, [me?.id, admin]);
  useEffect(()=>{
    if(page!=="gallery"||admin||!data||form||id.includes("/")){
      lastPrint.current=undefined;
      return;
    }
    const previous=lastPrint.current;
    if(previous?.route===id&&!data.entries.some(p=>p.id===previous.id&&p.status==="published"&&p.image&&p.showGallery))return;
    const active=shown?.showGallery&&shown.status==="published"&&shown.image;
    if(active){
      const list=gallery.some(p=>p.id===shown.id)?gallery:published.filter(p=>p.showGallery);
      lastPrint.current={route:id,id:shown.id,order:list.filter(p=>p.image).map(p=>p.id)};
    }else if(lastPrint.current?.route!==id)lastPrint.current=undefined;
  });
  if (!data) return null;
  if (admin)
    return (
      <div className={g.wrap}>
        <Admin {...ctx} />
      </div>
    );
  const entries: Post[] = data.entries,
    campaigns: Quest[] = data.campaigns.filter((q: Quest) => q.live);
  const detail =
    page === "gallery" ? entries.find((x) => x.id === id) : undefined;
  const quest =
    page === "challenges" ? campaigns.find((x) => x.id === id) : undefined;
  const selectedCategory = data.categories.find(
    (x) => x.active && x.gallery && x.name === filter,
  );
  const filters = [
    "All",
    ...data.categories.filter((x) => x.active && x.gallery).map((x) => x.name),
    "Featured",
  ];
  const published = entries.filter((p) => p.status === "published");
  const gallery = published
    .filter(
      (p) =>
        p.showGallery &&
        (filter === "All" ||
          p.categoryName === filter ||
          (filter === "Featured" && p.featured)),
    )
    .sort((a, b) =>
      sort === "Trending"
        ? b.likes - a.likes || b.created - a.created
        : b.created - a.created,
    );
  const shown =
    detail || (!id || id === "desk" || id === "shell" ? gallery[0] : undefined);
  const submit = (campaign = "", edit?: Post) =>
    me
      ? page === "gallery" && data.permit.questBrowse && !campaign
        ? go("challenges", edit ? "retouch/" + edit.id : "frame/" + id)
        : show({ campaign, edit })
      : (sessionStorage.setItem(
          "tofuPost",
          JSON.stringify([location.hash, campaign, Date.now() + 900000]),
        ),
        login());
  const share = async (url: string) => {
    const full = location.origin + location.pathname + "#" + url;
    try {
      await navigator.clipboard.writeText(full);
      notify("Share link copied");
    } catch {
      setCopyLink(full);
    }
  };
  function actions(p: Post, q?: Quest, beforeVote?:()=>void) {
    if (p.status !== "published") return null;
    return (
      <div className={g.more} data-art-actions>
        <button
          className={g.tiny + " " + (p.liked ? g.pink : "")}
          disabled={busy || !data.permit.like}
          data-art-like
          aria-label={"Like " + p.title}
          aria-pressed={p.liked}
          onClick={() => (me ? act("like", { id: p.id }) : login())}
        >
          <Heart fill={p.liked ? "currentColor" : "none"} />
          {p.likes}
        </button>
        {q && data.permit.vote && voting(q) && (
          <button
            className={g.tiny + " " + (p.voted ? g.chosen : "")}
            data-art-vote
            aria-pressed={!!p.voted}
            disabled={
              busy || (p.voted && !q.voteChange) || (!q.voteSelf && p.mine) || (!p.voted && q.mode!=="unlimited" && q.used>=q.limit)
            }
            title={
              !q.voteSelf && p.mine
                ? "Self-voting is off"
                : p.voted
                  ? "Review your ballot"
                  : "Vote for this entry"
            }
            onClick={()=>{
              if(!me)return login();
              beforeVote?.();
              go("challenges",(page==="gallery"?"ballot/":"vote/")+p.id);
            }}
          >
            <Vote />
            {p.voted ? "Voted" : "Vote"} {p.votes ?? ""}
          </button>
        )}
        {q && (!voting(q)||!data.permit.vote) && p.votes !== null && <small>{p.votes} votes</small>}
        <button
          className={g.tiny}
          data-art-share
          aria-label={"Share " + p.title}
          onClick={() => share("gallery/" + p.id)}
        >
          <Share2 />
        </button>
      </div>
    );
  }
  function votingInfo(q: Quest) {
    if(!data.permit.vote && voting(q)) return <small>Voting is unavailable.</small>;
    return voting(q) ? (
      <div className={g.notice}>
        <b>
          {q.mode === "unlimited"
            ? "One vote per entry"
            : (me ? Math.max(0, q.limit - q.used) : q.limit) +
              " vote" +
              (q.limit === 1 ? "" : "s") +
              (me ? " left" : " per member")}
        </b>
        {q.mode === "daily" && (
          <p>Daily reset at {String(q.resetHour).padStart(2, "0")}:00 UTC.</p>
        )}
        <p>
          {q.voteChange
            ? "Choose Voted to review or withdraw your ballot."
            : "Votes are final."}{" "}
          {!q.voteSelf && "No self-voting."}{" "}
          {q.visibility !== "public" && "Tallies hidden during voting."}
        </p>
      </div>
    ) : null;
  }
  function tiles(posts: Post[]) {
    if (!posts.length)
      return (
        <div className="panel">
          <p>No entries here yet.</p>
        </div>
      );
    return (
      <div className={g.tiles}>
        {posts.map((p) => {
          const q = campaigns.find((x) => x.id === p.campaign);
          return (
            <div key={p.id} className={g.tile + " art-print"}>
              <button
                className={g.photo}
                onClick={() => go("gallery", p.id)}
                aria-label={"Open " + p.title}
              >
                {p.image ? (
                  <img
                    src={p.image}
                    className={p.category === "Shell" ? g.shell : ""}
                    loading="lazy"
                    alt={p.title}
                  />
                ) : (
                  <Link size={40} />
                )}
                <span className={g.pill}>
                  {p.featured ? (
                    <Star size={14} fill="currentColor" />
                  ) : q ? (
                    <Trophy size={14} />
                  ) : null}
                  {p.sample ? "Sample" : p.categoryName}
                </span>
              </button>
              <div className={g.caption}>
                <button className={g.title} onClick={() => go("gallery", p.id)}>
                  <strong>{p.title}</strong>
                  <small>@{p.name}</small>
                </button>
                {actions(p, q)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  function report(p: Post) {
    if (!data.permit.report) return null;
    return (
      <>
        {" "}
        {p.status === "published" && (
          <details>
            <summary>Report entry</summary>
            <form
              className="stack"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!me) return login();
                const el = e.currentTarget;
                if (
                  await act("report", {
                    id: p.id,
                    reason: new FormData(el).get("reason"),
                  })
                ) {
                  el.reset();
                  notify("Sent to moderation");
                }
              }}
            >
              <input
                name="reason"
                required
                maxLength={300}
                placeholder="What should a moderator check?"
              />
              <button disabled={busy}>
                <Flag size={15} />
                Send report
              </button>
            </form>
          </details>
        )}
      </>
    );
  }
  function tour(p: Post) {
    const callCart=()=>{
      readNote("");turnNote(0);
      const first=cartSelection(published,p.id,data.artistLinks)[0];
      if(first)setCart({origin:p.id,focus:first.id,viewing:false});
    };
    const works=cart?cartSelection(published,cart.origin,data.artistLinks):[];
    const selected=works.findIndex(e=>e.id===cart?.focus);
    const inCart=cart&&works.length>0&&(!cart.viewing||selected>=0);
    if(inCart&&!cart.viewing){
      const index=Math.max(0,selected);
      return <ArtistTrolley works={works} index={index} sample={!!works[index].sample}
        select={i=>setCart({...cart,focus:works[(i+works.length)%works.length].id})}
        open={()=>{const focus=works[index].id;setCart({...cart,viewing:true,focus});go("gallery",focus)}}
        back={()=>{setCart(undefined);if(cart.origin!==p.id)go("gallery",cart.origin)}}/>;
    }

    const leaves = p.caption===caption ? pages : paginate(p.caption || "");
    const note:ArtistNote={title:p.title,author:p.name,sample:!!p.sample,pages:leaves,page:Math.min(notePage,leaves.length-1),open:readingNote===p.id};
    const clip = data.album?.find((x) => x.id === p.id);
    const collection = gallery.some((e) => e.id === p.id)
      ? gallery
      : published.filter((e) => e.showGallery);
    const pos = collection.findIndex((e) => e.id === p.id);
    const q = campaigns.find((c) => c.id === p.campaign);
    function advance(by: number) {
      go(
        "gallery",
        collection[(pos + by + collection.length) % collection.length].id,
      );
    }
    return (
      <div className="art-tour" data-artist-tour>
        <div className="art-tools">
          <Dial
            label="collection"
            items={filters}
            value={filter}
            onChange={(v) => {
              choose(v);
              go("gallery");
            }}
          />
          <Dial
            label="order"
            items={["Latest", "Trending"]}
            value={sort}
            onChange={order}
          />
          <button disabled={!acceptsEntries(data)} onClick={() => submit()}>
            <Plus size={16} />
            Post
          </button>
        </div>
        <img className="flat-print" alt={p.title} src={p.image} />
        {collection.length > 1 && (
          <>
            <button
              data-prev-art
              aria-label="Previous artwork"
              onClick={() => advance(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              data-next-art
              aria-label="Next artwork"
              onClick={() => advance(1)}
            >
              <ArrowRight />
            </button>
          </>
        )}
        <div className="art-caption">
          <div>
            <small>
              {pos + 1} / {collection.length} · {p.sample ? "Sample · " : ""}@
              {p.name}
            </small>
            <h2>{p.title}</h2>
          </div>
          <div className="row">
            {p.studio&&<button onClick={()=>go("gallery","studio/"+p.id)}>Open {p.studio.kind}</button>}
            <Exhibit key={p.id} note={note} image={p.image} id={p.id} clipped={!!clip} />
            {inCart&&cart.viewing&&p.id===cart.focus&&<button data-back-cart data-form-back onClick={()=>{
              setCart({...cart,viewing:false});readNote("");go("gallery",cart.origin);
            }}>Back to cart</button>}
            <button
              data-clip-art
              aria-label={clip ? "Unclip from my album" : "Clip to my album"}
              aria-pressed={!!clip}
              disabled={busy}
              onClick={async () => {
                if (!me) return login();
                if (
                  await (clip
                    ? act("unclip", { key: clip.key })
                    : act("clip", { id: p.id }))
                )
                  notify(
                    clip
                      ? "Removed from my album"
                      : "Clipped to My Tofu · Album",
                  );
              }}
            >
              <Bookmark size={17} fill={clip ? "currentColor" : "none"} />
            </button>
            {actions(p, q)}
          </div>
          <details key={p.id} className="artist-card" onToggle={e=>{readNote(e.currentTarget.open?p.id:"");turnNote(0)}}>
            <summary data-read-note>{note.open?"Return to artwork":"Artist notes & voting"}</summary>
            <button data-artist-cart onClick={callCart}>{p.sample?"Sample collection":"Artist’s cart"}</button>
            {leaves.length>1 && <div className="note-pages">
            <button data-note-prev aria-label="Previous note page" disabled={!note.page} onClick={()=>turnNote(note.page-1)}>←</button>
            <span>{note.page+1}/{leaves.length}</span>
            <button data-note-next aria-label="Next note page" disabled={note.page+1>=leaves.length} onClick={()=>turnNote(note.page+1)}>→</button>
            </div>}
            {me && (
              <button data-note-album
                onClick={() =>
                  go(
                    "profile",
                    "album/" +
                      Math.max(
                        0,
                        Math.floor((data.album || []).indexOf(clip) / 2),
                      ),
                  )
                }
              >
                My album
              </button>
            )}
            <p>{p.caption}</p>
            {p.url && (
              <a href={p.url} rel="nofollow noreferrer ugc" target="_blank">
                Visit artwork ↗
              </a>
            )}
            {q && (
              <>
                <button data-note-quest onClick={() => go("challenges", q.id)}>
                  {q.title}
                </button>
                {votingInfo(q)}
              </>
            )}
            {report(p)}
          </details>
          {copyLink && (
            <input
              readOnly
              aria-label="Copy link"
              value={copyLink}
              onFocus={(e) => e.target.select()}
            />
          )}
        </div>
      </div>
    );
  }
  function entry(p: Post) {
    const q = campaigns.find((x) => x.id === p.campaign);
    return (
      <section className={"stack " + g.detail}>
        <div className="row">
          {data.permit.galleryBrowse && <button onClick={() => go("gallery")}>
            <ArrowLeft size={17} />
            Gallery
          </button>}
          {q && (
            <button onClick={() => go("challenges", q.id)}>
              <Trophy size={17} />
              {q.title}
            </button>
          )}
        </div>
        <div className="panel stack">
          <div className={"row " + g.spread}>
            <div>
              <h2>{p.title}</h2>
              <small>
                @{p.name} · {p.categoryName}
                {p.sample ? " · Sample" : ""}
              </small>
            </div>
            {actions(p, q)}
          </div>
          {p.status !== "published" && (
            <div className={g.notice}>
              {p.status === "pending"
                ? "Awaiting moderation"
                : p.status === "rejected"
                  ? "Rejected"
                  : "Changes requested"}
              <p>{p.note}</p>
              {p.mine && p.status === "changes" && (!p.campaign || q) && acceptsEntries(data,q,p.id) && (
                <button
                  onClick={() =>
                    p.campaign
                      ? go("challenges", "revise/" + p.id)
                      : p.studio?go("gallery","studio/edit/"+p.id):submit(p.campaign, p)
                  }
                >
                  Update entry
                </button>
              )}
            </div>
          )}
          <Evidence p={p} />
          <p>{p.caption}</p>
          {q && votingInfo(q)}
          {report(p)}
        </div>
      </section>
    );
  }
  function hero(q: Quest) {
    const step = phase(q);
    const mine = entries.filter(
      (e) => e.mine && e.campaign === q.id && e.status !== "rejected",
    );
    const own = mine[0];
    return (
      <div className={g.hero + " quest-letter"} key={q.id}>
        <img src={q.cover} alt="" />
        <div className="stack">
          <span className={g.pill}>
            <Trophy size={16} />
            {q.kind === "creative" ? "Creative" : "Social"} · {step}
          </span>
          <h2>{q.title}</h2>
          <p>{q.about}</p>
          {step === "Open" && (
            <span className={g.date}>
              <Clock3 size={16} />
              Enter by {date(q.ends)}
            </span>
          )}
          <div className="row">
            {own && (
              <button className="primary" onClick={() => go("gallery", own.id)}>
                {mine.length>1 ? "Latest entry · "+mine.length+"/"+q.maxEntries : "My entry"} · {own.status}
              </button>
            )}
            {acceptsEntries(data,q) && (
                <button data-prepare-entry data-prop="write" data-label="Prepare" aria-label="Submit entry" className="primary" onClick={() => submit(q.id)}>
                  Submit entry
                </button>
              )}
            {step === "Open" && ctx.ribbon && (
              <button
                className="tie-ribbon" data-prop="tie"
                title="Tap or drag the stamp to the top right of the letter"
                data-label={ctx.ribbon.quest?.id === q.id ? "Unpin" : "Pin"}
                aria-label={ctx.ribbon.quest?.id === q.id ? "Unpin quest" : "Pin to Town"}
                aria-pressed={ctx.ribbon.quest?.id === q.id}
                onClick={() => ctx.ribbon.toggle(q.id)}
              >
                <Bookmark
                  size={16}
                  fill={ctx.ribbon.quest?.id === q.id ? "currentColor" : "none"}
                />
                {ctx.ribbon.quest?.id === q.id ? "Unpin quest" : "Pin to Town"}
              </button>
            )}
            <button data-prop="send" data-label="Share" aria-label="Share" onClick={() => share("challenges/" + q.id)}>
              <Share2 size={16} />
              Share
            </button>
          </div>
        </div>
      </div>
    );
  }
  function challenge(q: Quest) {
    const pageIndex=Math.min(leaf,leaves.length-1);
    const print:QuestPrint={...leaves[pageIndex],
      prepare:!flipped && acceptsEntries(data,q),
      pinned:ctx.ribbon&&stage==="Open"?ctx.ribbon.quest?.id===q.id:undefined,
      submission:entries.find(e=>e.campaign===q.id&&e.mine)?.status
    };
    const posts = published.filter((p) => p.campaign === q.id);
    if (
      q.leaderboard &&
      posts.every((p) => p.votes !== null) &&
      q.visibility !== "admin"
    )
      posts.sort((a, b) => b.votes - a.votes);
    const n=Math.max(0,posts.findIndex(p=>p.id===shownEntry));
    const current=posts[n];
    const browse=entriesOpen&&!!current;
    const remember=()=>{
      if(ctx.questReturn&&current)ctx.questReturn.current={quest:q.id,entry:current.id};
    };
    const turnEntry=(step:number)=>selectEntry(posts[(n+step+posts.length)%posts.length].id);
    const photo:QuestPrint=browse?{
      entry:{id:current.id,image:current.image,author:current.name},
      title:current.title,heading:current.sample?"Sample entry":"Community entry",
      deadline:"@"+current.name,lines:[],compact:shortDesk,page:n,count:posts.length
    }:undefined;
    return (
      <>
        <div className="folio-head">
          <span>Yuki’s field journal</span>
          <button data-prop="board" data-label="All quests" aria-label="All quests" onClick={() => go("challenges")}>All quests</button>
        </div>
        <Reading q={q} flipped={!browse&&flipped} print={photo||print}/>
        {!entriesOpen&&leaves.length>1&&<div className="quest-leaves">
          <button aria-label="Previous page" data-quest-prev disabled={pageIndex<=0} onClick={()=>setLeaf(pageIndex-1)}>←</button>
          <span aria-live="polite">{pageIndex+1} / {leaves.length}</span>
          <button aria-label="Next page" data-quest-next disabled={pageIndex+1>=leaves.length} onClick={()=>setLeaf(pageIndex+1)}>→</button>
        </div>}
        <button
          className="turn-paper"
          data-prop="turn" data-label={flipped ? "Front" : "Rules"}
          aria-label={flipped ? "↶ Front of letter" : "Turn over · Rules & awards ↷"}
          data-turn-paper
          data-form-back={flipped ? true : undefined}
          onClick={() => {
            setLeaf(0);
            flip(!flipped);
            openEntries(false);
          }}
        >
          {flipped ? "↶ Front of letter" : <><span className="turn-hint">Turn over · </span>Rules &amp; awards ↷</>}
        </button>
        {!flipped ? (
          hero(q)
        ) : (
          <div className={g.split + " letter-back"}>
            <div className="panel stack">
              <h3>How to enter</h3>
              <p>{q.rules}</p>
              <small>
                {(q.maxEntries || 1) === 1
                  ? "One entry per member."
                  : q.maxEntries + " entries per member."}{" "}
                {q.platforms?.join(", ")}{" "}
                {q.discord ? "Linked Discord server membership required." : ""}
              </small>
              <Dates q={q} />
            </div>
            {q.awards.length > 0 && (
              <div className="panel stack">
                <h3>{q.resultsAt ? "Winners" : "Awards"}</h3>
                {q.awards.map((a, i) => (
                  <div key={i}>
                    <b>
                      {a.name} × {a.count}
                    </b>
                    <p>{a.prize}</p>
                    <small>
                      {a.method === "admin"
                        ? "Team selection"
                        : "Community vote"}
                    </small>
                    {q.resultsAt &&
                      a.winners.map((id) => (
                        <button key={id} onClick={() => go("gallery", id)}>
                          <Trophy size={16} />
                          {posts.find((p) => p.id === id)?.title}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {flipped&&!entriesOpen&&q.resultsAt>0&&<div className="quest-winners">
          {q.awards.flatMap(a=>a.winners).map(id=>posts.find(p=>p.id===id)).filter(Boolean).map(p=><button key={p.id} onClick={()=>go("gallery",p.id)}>{p.title}</button>)}
        </div>}
        <details
          className="folio-entries"
          open={entriesOpen}
          onToggle={(e) => openEntries(e.currentTarget.open)}
        >
          <summary data-prop="basket"
            data-label={(data.permit.vote&&voting(q)?"Vote":"Art")+" · "+posts.length}
            aria-label={entriesOpen?"Return to quest":"Community entries · "+posts.length+(data.permit.vote&&voting(q)?" · Vote":"")}>
            {entriesOpen?"Return to quest":"Community entries · "+posts.length+(data.permit.vote&&voting(q)?" · Vote":"")}
          </summary>
          <div className="quest-deck">
            {browse ? <>
              <button aria-label="Previous entry" data-quest-prev disabled={posts.length<2} onClick={()=>turnEntry(-1)}>←</button>
              <button aria-label={"Open "+current.title+" by "+current.name} data-open-entry onClick={()=>{remember();go("gallery", current.id)}}>View entry</button>
              <button aria-label="Next entry" data-quest-next disabled={posts.length<2} onClick={()=>turnEntry(1)}>→</button>
              {actions(current,q,remember)}
              {voting(q)&&<details className="vote-terms"><summary>Voting rules</summary>{votingInfo(q)}</details>}
            </> : <strong>No entries here yet.</strong>}
          </div>
          <div className="quest-list-fallback">{votingInfo(q)}{tiles(posts)}</div>
        </details>
      </>
    );
  }
  if(page==="challenges"&&id.startsWith("retouch/")&&entries.some(p=>p.mine&&p.studio&&p.id===id.slice(8)))
    return <button onClick={()=>go("gallery","studio/edit/"+id.slice(8))}>Revise in Tofu Studio</button>;
  if (
    page === "challenges" &&
    /^(frame|retouch)\//.test(id) &&
    me &&
    data.permit.galleryPost
  ) {
    const target = id.slice(id.indexOf("/") + 1);
    const editing = id.startsWith("retouch/");
    const post = editing
      ? entries.find((e) => e.mine && !e.campaign && e.id === target)
      : undefined;
    if (!editing || post)
      return (
        <Submission
          key={id}
          ctx={ctx}
          campaign=""
          edit={post}
          close={() => go("gallery", target)}
        />
      );
  }
  if(page==="challenges" && id.startsWith("trail/") && data.permit.questBrowse)
    return <TrailView key={id} ctx={ctx}/>;
  if(page==="challenges" && id.startsWith("mosaic/") && data.permit.questBrowse){
    const q=campaigns.find(x=>x.id===id.slice(7));
    if(q)return <MosaicView key={id} quest={q} entries={published} ctx={ctx}/>;
  }
  if (page === "challenges" && /^(ballot|vote)\//.test(id)) {
    const p = published.find((e) => e.id === id.split("/")[1]);
    const q = campaigns.find((c) => c.id === p?.campaign);
    if (!p || !q)
      return (
        <div className="quest-file stack">
          This ballot is unavailable.
          <button data-form-back onClick={() => go("challenges")}>
            Quest board
          </button>
        </div>
      );
    return (
      <Ballot
        key={id}
        p={p}
        q={q}
        ctx={ctx}
        back={() =>
          id.startsWith("ballot/")
            ? go("gallery", p.id)
            : go("challenges", q.id)
        }
      />
    );
  }
  if(page==="gallery" && data.permit.galleryBrowse && (id==="studio"||id.startsWith("studio/")))return <Studio key={id+":"+me?.id} ctx={ctx}/>;
  if(page==="gallery" && id.startsWith("show/"))return <ExhibitionView key={id} ctx={ctx}/>;
  if (page === "gallery" && id.startsWith("walk/"))
    return <Walk key={id} p={ctx} />;
  if (page === "challenges" && id.startsWith("revise/")) {
    const target = entries.find(
      (e) => e.id === id.slice(7) && e.mine && e.campaign,
    );
    if (!target)
      return (
        <div className="quest-file">
          <p>This letter is unavailable.</p>
          <button data-form-back onClick={() => go("profile", "mail")}>
            Back to mailbox
          </button>
        </div>
      );
    return (
      <Submission
        key={target.id}
        ctx={ctx}
        campaign={target.campaign}
        edit={target}
        close={() => go("profile", "mail")}
      />
    );
  }
  const previous=lastPrint.current;
  const lost=previous?.route===id&&!published.some(p=>p.id===previous.id&&p.image&&p.showGallery);
  if(page==="gallery"&&!form&&data.permit.galleryBrowse&&(
    lost||
    (id&&!detail&&!["desk","shell"].includes(id)&&!id.includes("/"))
  )){
    const prints=published.filter(p=>p.showGallery&&p.image);
    return <VacantHook key={id} removed={lost?previous.id:id} order={previous?.route===id?previous.order:[]} prints={prints} go={go}/>;
  }
  if (
    page === "gallery" &&
    !form &&
    shown?.status === "published" &&
    shown.showGallery &&
    shown.image
  )
    return <div className={g.wrap}>{tour(shown)}</div>;
  return (
    <div className={"stack " + g.wrap}>
      {copyLink && (
        <div className="row">
          <input
            aria-label="Copy this link"
            readOnly
            value={copyLink}
            autoFocus
            onFocus={(e) => e.target.select()}
          />
          <button onClick={() => setCopyLink("")}>Done</button>
        </div>
      )}
      {form ? (
        <Submission ctx={ctx} {...form} close={() => show(null)} />
      ) : detail ? (
        entry(detail)
      ) : quest ? (
        <div className="quest-file stack" data-quest-reading="yes" data-entries-open={entriesOpen?"yes":"no"}>{challenge(quest)}</div>
      ) : id && !(page === "gallery" && ["desk", "shell"].includes(id)) ? (
        <div className="panel stack">
          This page is unavailable.
          <button onClick={() => go(page)}>Back</button>
        </div>
      ) : page === "challenges" ? (
        <QuestLine
          gallery={data.permit.galleryBrowse}
          pinned={ctx.ribbon?.quest?.id}
          campaigns={campaigns}
          posts={published}
          go={go}
          initial={notice}
          select={selectNotice}
        />
      ) : (
        <>
          <div className={"row " + g.spread + " " + g.heading}>
            <h1>Community Gallery</h1>
            <button onClick={()=>go("gallery","studio")}>Tofu Studio</button>
            <button
              className="primary"
              disabled={!acceptsEntries(data)}
              onClick={() => submit()}
            >
              <Plus size={18} />
              Post
            </button>
          </div>
          <div className={"row " + g.spread}>
            <Dial
              label="collection"
              items={filters}
              value={filter}
              onChange={choose}
            />
            <Dial
              label="order"
              items={["Latest", "Trending"]}
              value={sort}
              onChange={order}
            />
          </div>
          {selectedCategory && (
            <div className="row">
              {selectedCategory.cover && (
                <img width={72} src={selectedCategory.cover} alt="" />
              )}
              {selectedCategory.description}
            </div>
          )}
          {tiles(gallery)}
          <div className="row">
            {data.permit.questBrowse && (
              <button onClick={() => go("challenges")}>
                <Trophy size={17} />
                Explore challenges
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
