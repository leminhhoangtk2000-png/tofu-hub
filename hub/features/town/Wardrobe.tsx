import { useFeed } from "./feed";
import { poses, skies, borders, type Portrait } from "./photoOptions";
import { Camera, Pin, PinOff, ArrowLeftRight, Download } from "lucide-react";
import { type collection } from "./inventory";
import { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  Check,
  Rotate3d,
  KeyRound,
} from "lucide-react";
export type Closet = {
  fromShelf?: string;
  looks: ReturnType<typeof collection>;
  current: string;
  busy: boolean;
  preview?: boolean;
  store?: string;
  storeLabel?: string;
  theme?: any;
  gates?: any;
  redeem: () => void;
  act: (op: string, body: object) => Promise<unknown>;
};
export default function Wardrobe({
  closet,
  selection,
  select,
  live,
  capture,
  pose, pet, detail, turnAround,
}: {
  closet: Closet;
  selection: string;
  select: (name: string) => void;
  live: boolean;
  capture: () => Promise<string>;
  detail: () => void;
  pose: () => void;
  pet: () => void;
  turnAround: () => void;
}) {
  const { looks, current, busy, store, redeem, act, preview } = closet;
  const drag = useRef<{pointer: number; x: number; moved: boolean} | null>(null);
  const [discover, browse] = useState(false);
  const owned = looks.filter((l) => l.owned);
  const available = preview || discover ? looks : owned;
  const item = available.find((l) => l.shell === selection) ?? available[0];
  const previous=useRef({selection,current,owned});
  const [lost,reportLoss]=useState<{shell:string;fallback:string;message:string}>();
  useEffect(()=>{
    const prior=previous.current;
    previous.current={selection,current,owned};
    const removed=prior.owned.find(l=>(l.shell===prior.selection||l.shell===prior.current)&&!owned.some(o=>o.shell===l.shell));
    if(removed&&!preview){
      const ended=removed.expires&&removed.expires<=Date.now();
      reportLoss({shell:removed.shell,fallback:current,message:removed.display+(ended?" trial ended":" no longer available")});
      if(removed.shell===prior.selection)select(current);
    }else if(lost&&(lost.fallback!==selection||owned.some(l=>l.shell===lost.shell)))reportLoss(undefined);
  },[looks,selection,current,preview,lost,select]);
  const [together, pair] = useState(true);
  const [anchor, pin] = useState("");
  const pinned = available.find((x) => x.shell === anchor);
  const [photo, setPhoto] = useState<Portrait>();
  const [print, develop] = useState("");
  useEffect(() => {
    setPhoto(undefined);
    develop("");
    fail(false);
  }, [item.shell]);
  const [error, fail] = useState(false);
  const paired = pinned && pinned.shell !== item.shell;
  useFeed({
    kind: "fitting",
    together: !!paired && together && !photo,
    pin: pinned?.shell || "",
    portrait: photo ? { ...photo, printed: !!print } : undefined,
  });
  function compare() {
    if (paired) {
      pin(item.shell);
      select(pinned.shell);
    } else if (pinned) pin("");
    else {pair(true);pin(item.shell);}
  }
  useEffect(() => {
    if (anchor && !pinned) pin("");
  }, [anchor, pinned]);
  useEffect(() => {
    if (!photo || !photo.count) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (photo.count === 1) {
        const output = await capture();
        if (cancelled) return;
        develop(output);
        fail(!output);
      }
      setPhoto({ ...photo, count: photo.count - 1 });
    }, 700);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [photo]);
  function exitPhoto() {
    if (print) {
      develop("");
      return;
    }
    fail(false);
    setPhoto(undefined);
  }
  useEffect(() => {
    if (!photo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        exitPhoto();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [photo, print]);
  useEffect(() => {
    if (item.shell !== selection) select(current);
  }, [selection, item.shell, select,current]);
  function step(n: number) {
    select(
      available[
        (available.indexOf(item) + n + available.length) % available.length
      ].shell,
    );
  }
  if (photo) {
    const cycle = (key: "pose" | "sky" | "border", options: string[]) => (
      <button
        data-setting={key}
        disabled={!!photo.count}
        onClick={() =>
          setPhoto({ ...photo, [key]: (photo[key] + 1) % options.length })
        }
      >
        <small>{{ pose: "Pose", sky: "Weather", border: "Frame" }[key]}</small>
        {options[photo[key]]}
      </button>
    );
    return (
      <div className="wardrobe photo-mode">
        <div className="wardrobe-tools">
          <button data-exit-photo onClick={exitPhoto}>
            {print ? "Retake" : "Wardrobe"}
          </button>
          <strong>
            {item.display}
            {!item.owned ? " · Preview only" : ""}
          </strong>
        </div>
        {print ? (
          <img
            className="photo-print"
            src={print}
            alt={
              item.display +
              " · " +
              poses[photo.pose] +
              " · " +
              skies[photo.sky]
            }
          />
        ) : null}
        {!!photo.count && (
          <div className="flash-light" key={photo.count} role="status">
            {photo.count}
          </div>
        )}
        <div className="closet-label">
          {print ? (
            <>
              <span>1024 × 1024 · Preview only</span>
              <a
                className="btn"
                href={print}
                download={"Tofu-" + item.shell + ".png"}
              >
                <Download size={18} />
                Save photo
              </a>
            </>
          ) : (
            <>
              <div className="photo-options">
                {cycle("pose", poses)}
                {cycle("sky", skies)}
                {cycle("border", borders)}
              </div>
              {error && <span>Photo unavailable. Try again.</span>}
              <button
                className="primary"
                data-shutter
                disabled={!!photo.count}
                onClick={() => {
                  fail(false);
                  setPhoto({ ...photo, count: 3 });
                }}
              >
                <Camera size={18} />
                Take photo
              </button>
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="wardrobe" data-paired={live && paired && together || undefined}>
      {!preview && (
        <div className="wardrobe-tools">
          <button
            onClick={() => {
              if (discover) select(current);
              browse(!discover);
            }}
          >
            {discover
              ? "My shells · " + owned.length
              : "Browse all · " + looks.length}
          </button>
          <button
            onClick={redeem}
            disabled={
              closet.gates?.redeem === false ||
              !looks.some((look) => look.redeem && !look.coming && !look.archived && look.shell !== "Original")
            }
          >
            <KeyRound size={16} />
            Redeem code
          </button>
        </div>
      )}
      {live && (
        <div className="dressing-tools">
          <button data-tool="mirror" title={paired ? "Swap with " + pinned.display : undefined} onClick={compare}>
            {paired ? (
              <ArrowLeftRight size={15} />
            ) : pinned ? (
              <PinOff size={15} />
            ) : (
              <Pin size={15} />
            )}
            {paired ? pinned.display : pinned ? "Unpin" : "Pin look"}
          </button>
          {paired && <button data-pair-toggle onClick={()=>pair(!together)}>
            {together?"Solo":"Side by side"}
          </button>}
          <button
            data-tool="photo"
            onClick={() => setPhoto({ pose: 0, sky: 0, border: 0, count: 0 })}
          >
            Photo
          </button>
        </div>
      )}
      {!live && (
        <img className={"pet " + item.shell} src="/4.png" alt={item.display} />
      )}
      {available.length > 1 && (
        <>
          {[-1, 1].map((n) => (
            <button
              key={n}
              className={"turn-shell " + (n < 0 ? "prev" : "next")}
              aria-label={n < 0 ? "Previous shell" : "Next shell"}
              onClick={() => step(n)}
            >
              {n < 0 ? <ChevronLeft /> : <ChevronRight />}
            </button>
          ))}
        </>
      )}
      <div className="closet-label" aria-live="polite">
        <div className={live?"cloth-tag":"flat-tag"}>
        <strong>
          {item.display} <small>· {item.look}</small>
        </strong>
          <span className="look-status">{(pinned || current!==item.shell) && !preview && <b>Wearing {looks.find(l=>l.shell===current)?.display||current}{item.expires && item.owned ? "" : " · "}</b>}
          {lost && item.shell===lost.fallback ? lost.message+" · Wearing "+item.display : preview ? "Guest preview" : item.owned
            ? item.expires
              ? "Trial ends " + new Date(item.expires).toLocaleString()
              : "My shells · " + owned.length
            : "Preview only · " +
              (item.expires ? "Trial ended" : "Locked")}</span>
        </div>
          {live && <span className="pose-actions">
            <button className="pose-cue" onClick={pet} title="Stroke Tofu up or down">Pet</button> ·{" "}
            <button className="pose-cue" onClick={pose} title="Tap Tofu to pose">Pose</button> ·{" "}
            <button className="pose-cue" onClick={detail} title="Tap a moving detail on the shell">Touch</button>
            {(!pinned || paired) && (
              <> · <button className="pose-cue" onClick={turnAround} title="Drag to spin freely"><Rotate3d size={16} /> Turn</button></>
            )}
          </span>}
        <div className="shell-rail" data-looks={available.map(l => l.shell).join("|")} data-models={live || undefined}
          style={{touchAction:"none"}}
          onPointerDown={e=>{
            if(!e.isPrimary || e.button!==0)return;
            const button=(e.target as Element).closest("button");
            drag.current=null;
            if(!button)return;
            button.setPointerCapture(e.pointerId);
            drag.current={pointer:e.pointerId,x:e.clientX,moved:false};
          }}
          onPointerMove={e=>{
            const press=drag.current;
            if(!press || press.pointer!==e.pointerId || !e.buttons)return;
            if(!press.moved && Math.abs(e.clientX-press.x)<8)return;
            press.moved=true;
            let best=Infinity, next="";
            for(const toy of e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-figure]")){
              const rect=toy.getBoundingClientRect();
              const distance=Math.abs(e.clientX-rect.left-rect.width/2);
              if(distance<best){best=distance;next=toy.dataset.figure||""}
            }
            if(next && next!==item.shell)select(next);
          }}
          onPointerCancel={()=>{drag.current=null}}
          onClickCapture={e=>{
            if(e.detail && drag.current?.moved)e.stopPropagation();
            drag.current=null;
          }}
        >
          {available.map((l) => (
            <button
              key={l.shell}
              data-figure={l.shell}
              aria-label={l.display + (preview || l.owned ? "" : " locked")}
              aria-pressed={item === l}
              onClick={() => select(l.shell)}
              style={live ? undefined : { background: l.color }}
            >
              {preview ? null : !l.owned ? (
                <LockKeyhole size={15} />
              ) : l.shell === current ? (
                <Check size={18} />
              ) : null}
            </button>
          ))}
        </div>
        {preview ? null : item.owned ? (
          <button
            className="primary"
            disabled={
              busy || current === item.shell || closet.gates?.equip === false
            }
            onClick={() => act("equip", { shell: item.shell })}
          >
            {current === item.shell ? "Equipped" : "Equip " + item.display}
          </button>
        ) : item.trial ? (
          <button
            className="primary"
            disabled={busy}
            onClick={() => act("claim", { id: item.trial.id })}
          >
            Claim trial ·{" "}
            {item.trial.activation
              ? item.trial.days + " days"
              : "until " + new Date(item.trial.until).toLocaleString()}
          </button>
        ) : item.coming ? (
          <span>Coming soon</span>
        ) : item.url || store ? (
          <a className="btn" href={item.url || store}>
            {closet.storeLabel || "Explore physical shells ↗"}
          </a>
        ) : (
          item.redeem &&
          closet.gates?.redeem !== false && (
            <button onClick={redeem}>Unlock with code</button>
          )
        )}
      </div>
    </div>
  );
}
