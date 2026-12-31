import { WallGuide } from "./WallGuide";
import { recoverStop, wallStep } from "./wallStops";
import type { Signal } from "./signals";
import { StageFeed } from "./feed";
import { useContext } from "react";
import Wardrobe, { type Closet } from "./Wardrobe";
import {steps,colors as cueColors} from "./gardenShow";
import {captions,palettes,cardPaper} from "./postcard";
import {opening} from "./openings";
import { pairs, costume, routesByShell, walkers, type Outing } from "./cast";
import { Sunrise, Sunset, Clock } from "lucide-react";
import { useMemo, useEffect, useRef, useState, type ReactNode } from "react";
import {
  CloudRain,
  PawPrint, Fish, Waves,
  Heart, RotateCw,
  X,
  ChevronRight,
  Snowflake,
  Leaf,
  Flower2,
  Cloud,
  Plus,
  Minus,
  Rotate3d,
  LocateFixed,
  Moon,
  Sun,
} from "lucide-react";
import type { mount } from "./scene";
export default function World({
  index,
  origin,
  questTitle,questLine, hunt, ama,
  reading,
  dressing,
  closet,
  shell,
  children,
  art,
  artIds,
  onPicture,
  credits,
  artLabels,wallCredits,
  stations,
  sites,
  signals,bill,dispatch,herald,openArena,
  tracked,
  exploring,
}: {
  index: number;
  origin: number;
  questTitle?:string;
  questLine?: boolean;
  hunt?: boolean;
  ama?: boolean;
  reading: boolean;
  dressing: boolean;
  closet: Closet;
  shell: string;
  children: ReactNode;
  art: string[];
  artIds: string[];
  onPicture: (index: number) => void;
  credits: string[];
  artLabels?: string[];
  wallCredits?: import("./wallLabel").WallCredit[];
  signals: Signal[];
  herald?:import("./arenaNotice").ArenaNotice;
  openArena?:(path:string)=>void;
  dispatch?:import("./dispatch").Dispatch;
  bill?:import("./billing").Billing;
  tracked: boolean;
  sites: { title: string; enabled: boolean }[];
  stations: { title: string; run: () => void }[];
  exploring: boolean;
}) {
  const override = useRef({ weather: false, light: false });
  const feed = useContext(StageFeed);
  const visit = useRef(onPicture);
  visit.current = onPicture;
  const canvas = useRef<HTMLCanvasElement>(null),
    engine = useRef<ReturnType<typeof mount>>(null);
  const view = useRef({ reading, origin, dressing });
  view.current = { reading, origin, dressing };
  const destination = useRef(index),
    pictures = useRef(art),
    ids = useRef(artIds);
  const [live, setLive] = useState(false),
    [season, seasonTo] = useState(1),
    [light, changeLight] = useState(0),
    [selection, select] = useState(shell),
    [friend, meet] = useState("");
  const [generation, rebuilt] = useState(0);
  const [wallId, setWallId] = useState("");
  const wallSelection=live && index===2 ? recoverStop(ids.current,artIds,wallId) : "";
  const wallActive=!!wallSelection;
  useEffect(()=>{
    if(wallId!==wallSelection)setWallId(wallSelection);
    engine.current?.walkWall(wallSelection);
  },[wallSelection,wallId,live,shell,generation]);
  useEffect(() => {
    engine.current?.signals(signals, tracked,bill);
  }, [generation, signals, tracked,bill]);
  const [show,setShow]=useState("");
  const acting=show.endsWith("!");
  const score=show.replace("!","");
  const sequence=score.slice(1).split("").map(Number);
  const routine=score.length===4 ? (
    <span className="rehearsal-stars">
      {sequence.map((n,i)=><button key={i} aria-disabled={acting} style={{background:cueColors[n]}}
        aria-label={`Change beat ${i+1} from ${steps[n]} to ${steps[(n+1)%3]}`}
        onClick={()=>{if(!acting)engine.current?.cue(5+i)}}>★ {steps[n]}</button>)}
    </span>
  ) : sequence.map(n=>steps[n]).join(" · ");
  const [painting,setPainting]=useState("");
  const paintingNow=painting.endsWith("!");
  const layer=painting.replace(/[!+]/,"").length;
  const [hearts,setHearts]=useState(0);
  const [aim,setAim]=useState(0);
  const [chess,setChess]=useState("");
  const turn=opening(chess.replace("!",""));
  const replying=chess.endsWith("!");
  const [sailing,setSailing]=useState(false);
  const [brook,watchBrook]=useState(false);
  const [outing, play] = useState<Outing>("visit");
  const [print, setPrint] = useState("");
  const hasPrint = !!print && artIds.includes(print);
  const pair=pairs.findIndex(x=>x.shells.some(shell=>shell===friend));
  const activity=pairs[pair];
  useEffect(()=>{engine.current?.herald(herald)},[herald,generation]);
  useEffect(()=>{engine.current?.dispatch(dispatch)},[dispatch,generation]);
  const label = artLabels?.[artIds.indexOf(print)];
  const guideSite = routesByShell[friend];
  const destinationSite = sites[guideSite];
  function outdoor(action: Outing, name = friend) {
    engine.current?.playOutside(action, name);
  }
  function nextFriend() {
    outdoor("visit", walkers[(walkers.indexOf(friend) + 1) % walkers.length]);
  }
  const display = (key: string) =>
    closet.looks.find((x) => x.shell === key)?.character || costume(key).name;
  useEffect(() => {
    if (!live || !engine.current) return;
    const preset = closet.theme;
    const nextSeason = override.current.weather
      ? season
      : Math.max(
          0,
          ["Clear", "Petals", "Snow", "Autumn", "Rain"].indexOf(
            preset?.weather || "Petals",
          ),
        );
    const nextLight = override.current.light
      ? light
      : Math.max(
          0,
          ["Auto", "Sunset", "Night", "Dawn", "Day"].indexOf(
            preset?.light || "Auto",
          ),
        );
    engine.current.theme(nextSeason, nextLight);
    seasonTo(nextSeason);
    changeLight(nextLight);
  }, [
    generation,
    live,
    closet.theme?.weather,
    closet.theme?.light,
    shell,
    season,
    light,
  ]);
  const selectedFriend = closet.looks.find((x) => x.shell === friend);
  useEffect(() => {
    select(shell);
    meet("");
  }, [shell, index]);
  useEffect(() => {
    if (dressing && closet.fromShelf && closet.looks.some(l => l.shell === closet.fromShelf && l.owned))
      select(closet.fromShelf);
  }, [dressing, closet.fromShelf]);
  const owned = closet.looks
    .filter((l) => l.owned)
    .map((l) => l.shell)
    .join(",");
  useEffect(() => {
    engine.current?.inventory(owned.split(","));
  }, [generation, live, owned]);
  useEffect(() => {
    if (!dressing) select(shell);
    engine.current?.preview(dressing ? selection : shell);
  }, [generation, selection, live, dressing, shell]);
  useEffect(() => {
    if (
      (outing === "guide" && !destinationSite?.enabled) ||
      (outing === "hang" && !sites[2]?.enabled) ||
      (outing === "rain" && season !== 4)
    )
      engine.current?.playOutside("visit", "");
  }, [destinationSite?.enabled, sites[2]?.enabled, season, outing]);
  useEffect(() => {
    const node = canvas.current!;
    let closed = false;
    function fallback() {
      closed = true;
      watchBrook(false);setSailing(false);
      engine.current?.dispose();
      engine.current = null;
      setLive(false);
    }
    node.addEventListener("webglcontextlost", fallback);
    import("./scene")
      .then(({ mount }) => {
        if (!closed) {
          engine.current = mount(
            node,
            shell,
            () => {
              setLive(true);
              rebuilt((n) => n + 1);
            },
            (name, action = "visit") => {
              meet(name);
              play(action);
            },
            feed,
            (i) => visit.current(i),
            setPrint,watchBrook,setChess,setShow,setSailing,setPainting,setAim,
            (step)=>setWallId(id=>id ? wallStep(ids.current,id,step) : ""),
            (slot)=>setWallId(ids.current[slot]||""),setHearts,
          );
          engine.current.artwork(pictures.current, ids.current);
          engine.current.focus(destination.current);
          engine.current.read(view.current.reading, view.current.origin);
          engine.current.inspect(view.current.dressing);
        }
      })
      .catch(fallback);
    return () => {
      node.removeEventListener("webglcontextlost", fallback);
      fallback();
    };
  }, [shell]);
  useEffect(() => {
    destination.current = index;
    engine.current?.focus(index);
  }, [index]);
  useEffect(() => {
    pictures.current = art;
    ids.current = artIds;
    engine.current?.artwork(art, artIds,wallCredits);
  }, [art, artIds,wallCredits, live,generation]);
  useEffect(()=>{engine.current?.questTitle(questTitle||"")},[questTitle,live,generation]);
  useEffect(() => {
    engine.current?.read(reading, origin);
    engine.current?.inspect(dressing);
  }, [index, origin, reading, dressing, live]);
  return (
    <div
      className={"map " + (live ? "live" : "fallback")}
      inert={reading && index === 1 && origin === 1 && !questLine && !hunt}
      onMouseOver={(e) =>
        engine.current?.hover(
          Number(
            (e.target as HTMLElement).closest("button")?.dataset.site ?? -1,
          ),
        )
      }
      onMouseLeave={() => engine.current?.hover(-1)}
    >
      {!live && (
        <picture>
          <source media="(max-width:680px)" srcSet="/mobile.webp" />
          <img src="/town.webp" alt="A tiny toy village on a sunlit desk" />
        </picture>
      )}
      <canvas
        ref={canvas}
        aria-label={
          dressing
            ? "3D shell. Tap to pose, stroke vertically to pet or drag sideways to spin."
            : brook ? (sailing?"Koi brook. Tap, drag or use arrow keys to steer. Tap boat to change the flower.":"Koi brook. Tap the water to call koi and open lilies.") : ama ? "Founder AMA. Tap the mailbox to write, a spectator to cheer or the books to read. Swipe to turn pages. In rehearsal, drag the microphone between speakers."
            : hunt ? "Treasure hunt. Tap a hiding place or choose its position below. Tap the revealed object to collect a stamp. Tap or swipe the postcard to turn it over."
            : questLine
              ? "Quest board. Tap a poster or swipe to browse."
              : reading && index === 2
                ? "Gallery. Tap to zoom, drag to inspect, swipe to change artwork."
                : reading && index === 4
                  ? "3D Arena. Drag to orbit the match."
                  : wallActive ? "Wall walk. Swipe or use arrow keys to move. Tap the picture to inspect." : exploring
                    ? "3D room. Drag horizontally to look around."
                    : "Tofu Town 3D map"
        }
      />
      {children}
      {live&&index<0&&!friend&&<button hidden data-bridge-practice="" aria-label="Join chess picnic" onClick={()=>outdoor("chess","Ember")}/>}
      {live&&index<0&&outing==="guide"&&guideSite===4&&herald&&<>
        <button hidden key={herald.path} data-arena-medal={herald.kind} aria-label={herald.label} title={herald.label} onClick={()=>openArena?.(herald.path)}/>
        {["Fox","Bee"].map((name,i)=><button hidden key={name} data-stand-fan={i} aria-label={name+" flag wave"} onClick={()=>engine.current?.flagWave(i)}/>)}
      </>}
      {live&&index<0&&outing==="guide"&&guideSite===1&&dispatch&&<>
        <span hidden data-scroll-paper="" aria-hidden="true"/>
        <input hidden type="range" data-scroll-path="" min="0" max="100" defaultValue="0" aria-label="Walk Tofu along the flower trail" onInput={e=>engine.current?.walkMap(e.currentTarget.valueAsNumber/100)}/>
        <button hidden data-satchel="" aria-label="Unroll quest map" onClick={()=>engine.current?.unroll()}/>
        <button hidden data-scroll-close="" aria-label="Roll up quest map" onClick={()=>engine.current?.unroll()}/>
      </>}
      {live && index<0 && sites[2]?.enabled && artIds.length>0 && <>
        <button hidden data-porch-print="" aria-label="View painting" onClick={e=>engine.current?.openPorch(e.currentTarget.dataset.porchPrint||"")}/>
        {outing==="guide"&&guideSite===2&&artIds.length>1&&<button hidden data-porch-turn="" aria-label="Turn to next painting" onClick={()=>engine.current?.turnPorch()}/>}
      </>}
      {dressing && (
        <Wardrobe
          closet={closet}
          selection={selection}
          select={select}
          live={live}
          pet={() => engine.current?.petShell()}
          detail={() => engine.current?.detailShell()}
          pose={() => engine.current?.poseShell()}
          turnAround={() => engine.current?.turnShell()}
          capture={() => engine.current?.takePhoto() ?? Promise.resolve("")}
        />
      )}
      {live && brook && index<0 && <div className="neighbor play-outside" data-activity="brook">
        <div aria-live="polite"><b>Koi brook</b><small>{sailing?"Tap or drag to steer · Tap boat to bloom":"Tap water to call koi and open lilies"}</small></div>
        <div className="outing-choices">
          <button className="primary" onClick={()=>engine.current?.floatBoat()}>{sailing?"Change flower":"Float a boat"}</button>
          <button onClick={()=>engine.current?.ripple()}><Waves size={18}/> Ripples</button>
          <button aria-label="Leave the brook" onClick={()=>engine.current?.watchBrook(false)}><X size={18}/></button>
        </div>
      </div>}
      {live&&friend&&index<0&&outing==="visit"&&<PawBell key={friend}
        pull={v=>engine.current?.pullBell(v)} ring={()=>engine.current?.highFive()}/>}
      {live && friend && index < 0 && (
        <div className="neighbor play-outside" data-activity={outing}>
          <div aria-live="polite">
            <b>
              {outing==="rehearse"?"Boba & Lumi":outing==="paint"?display("Sprout")+" & "+display("Frost"):outing==="chess"?(replying?"Pip & Zig":turn.title):outing==="play"?activity.shells.map(display).join(" & "):outing === "hang"
                ? display("Sprout") + " & " + display("Frost")
                : outing === "catch"
                  ? display("Ember")+" & "+display("Volt")
                  : outing === "rain"
                    ? display("Bubble")+" & "+display("Lunar")
                    : display(friend) +
                      " · " +
                      (selectedFriend?.display || friend)}
            </b>
            {outing === "hang" && label && (
              <strong className="outdoor-credit">{label}</strong>
            )}
            <small>
              {outing==="rehearse"?(!score?"Tap the rehearsal ticket":score.length===1?(acting?"Curtains up…":"Pick three moves"):routine):outing==="paint"?(paintingNow?"Painting together…":captions[layer]):outing==="chess"?(replying?"Zig is thinking…":turn.options.length?"Tap a circle · "+(1+turn.path.length)+" / 3":turn.history.map(m=>m.slice(0,2)+"–"+m.slice(2)).join(" ")):outing==="play"?(hearts===3?"Tap the toy for an encore":hearts?hearts+" / 3 hearts · Tap either Tofu":activity.hint):outing === "hang"
                ? hasPrint
                  ? artIds.length > 1
                    ? "Tap to open · Swipe for another print"
                    : "Tap the frame to see the artwork"
                  : artIds.length
                    ? "Tap the frame to hang a new print"
                    : "Polishing the gallery glass"
                : outing === "guide"
                  ? "Follow the paw prints to " + destinationSite?.title
                  : outing === "catch"
                    ? aim?"Pass to "+display(aim<0?"Ember":"Volt")+" · Tap ball to throw":"Drag the ball or tap a friend"
                    : outing === "rain"
                      ? "Tap the umbrella to spin · Tap a friend to splash"
                      : (closet.theme?.character === friend &&
                          closet.theme.greeting) ||
                        selectedFriend?.description ||
                        costume(friend).trait}
            </small>
          </div>
          <div className="outing-choices">
            {outing === "visit" && (
              <>
                <button aria-label={"Pet "+display(friend)} title="Pet or stroke your friend" onClick={()=>engine.current?.pat()}><Heart size={18} fill="#ff8b86" stroke="#943c40"/> Pet</button>
                {pair===1&&<button onClick={()=>outdoor("rehearse")}>Dress rehearsal</button>}
                {pair===0&&<button onClick={()=>outdoor("paint")}>Paint together</button>}
                <button onClick={()=>outdoor("play")}>{activity.title}</button>
                {destinationSite?.enabled && (
                  <button className="primary" onClick={() => outdoor("guide")}>
                    Show me
                  </button>
                )}
                {sites[2]?.enabled &&
                  (friend === "Sprout" || friend === "Frost") && (
                    <button onClick={() => outdoor("hang")}>
                      {artIds[0] ? "Hang a print" : "Polish the glass"}
                    </button>
                  )}
                {(friend === "Ember" || friend === "Volt") && (
                  <><button onClick={() => outdoor("catch")}>Play catch</button><button onClick={()=>outdoor("chess")}>Chess picnic</button></>
                )}
                {season === 4 &&
                  (friend === "Bubble" || friend === "Lunar") && (
                    <button onClick={() => outdoor("rain")}>
                      Share umbrella
                    </button>
                  )}
                <button aria-label="Meet next resident" onClick={nextFriend}>
                  <ChevronRight size={18} />
                </button>
              </>
            )}
            {outing==="rehearse"&&<>
              {!score?<button className="primary" onClick={()=>engine.current?.cue(3)}>Stamp ticket</button>:score.length===4?<><button disabled={acting} className="primary" onClick={()=>engine.current?.cue(4)}>{acting?"On stage…":"Encore"}</button><button disabled={acting} onClick={()=>outdoor("rehearse")}>New show</button></>:steps.map((name,i)=><button key={name} style={{background:cueColors[i]}} disabled={acting} onClick={()=>engine.current?.cue(i)}>{name}</button>)}
              <button onClick={()=>outdoor("visit")}>Visit</button>
            </>}
            {outing==="paint"&&<>
              {palettes[paintingNow?layer-1:layer]?.map(([title,color],i)=><button key={title} disabled={paintingNow} onClick={()=>engine.current?.pickPaint(i)}><span style={{background:color}}/>{title}</button>)}
              {layer===3&&!paintingNow&&<><button onClick={()=>engine.current?.pickPaint(3)}>{painting.endsWith("+")?"Put back":"Look closer"}</button><SavePostcard path={painting.slice(0,3)}/><button onClick={()=>outdoor("paint")}>New card</button></>}
              <button onClick={()=>outdoor("visit")}>Visit</button>
            </>}
            {outing==="chess"&&<>
              {!replying && turn.options.map((m,i)=><button key={m} data-choice={i}
                onFocus={()=>engine.current?.traceMove(i)}
                onBlur={()=>engine.current?.traceMove(-1)}
                onMouseEnter={()=>engine.current?.traceMove(i)}
                onMouseLeave={()=>engine.current?.traceMove(-1)}
                onClick={()=>engine.current?.moveChess(i)}>{m.slice(0,2)} → {m.slice(2)}</button>)}
              {!replying && !turn.options.length&&<button className="primary" onClick={()=>outdoor("chess")}>Play again</button>}
              <button onClick={()=>outdoor("visit")}>Visit</button>
            </>}
            {outing==="play"&&<>
              <button className="primary" onClick={()=>engine.current?.playTogether()}>{activity.action}</button>
              {pair===0&&<button aria-label="Give flowers" title="Give flowers" onClick={()=>engine.current?.shareBouquet()}><Flower2 size={19} color="#b63c52"/></button>}
              <button title={hearts===3?"Wind up the toy":"Send three hearts to reveal a toy"} aria-label={hearts===3?"Encore":"Send a heart"} onClick={()=>engine.current?.windToy()}>{hearts===3?<RotateCw size={18}/>:<Heart size={18} fill="#f8657f" />}</button>
              <button onClick={()=>outdoor("play",pairs[(pair+1)%pairs.length].shells[0])}>Next pair</button>
              <button onClick={()=>outdoor("visit")}>Visit</button>
            </>}
            {outing === "hang" && (
              <>
                {hasPrint && (
                  <button
                    className="primary"
                    onClick={() => engine.current?.openPrint()}
                  >
                    See artwork
                  </button>
                )}
                {artIds.length > (hasPrint ? 1 : 0) && (
                  <button
                    aria-label="Next print"
                    onClick={() => engine.current?.swapPrint(1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                )}
                <button onClick={() => engine.current?.enter(2)}>
                  Enter Gallery
                </button>
              </>
            )}
            {outing === "guide" && destinationSite?.enabled && (
              <button
                className="primary"
                onClick={() => engine.current?.enter(guideSite)}
              >
                Enter {destinationSite.title}
              </button>
            )}
            {outing === "rain" && <>
              <button onClick={()=>engine.current?.playRain(0)}>{display("Bubble")}</button>
              <button className="primary" onClick={()=>engine.current?.playRain(2)}>Spin umbrella</button>
              <button onClick={()=>engine.current?.playRain(1)}>{display("Lunar")}</button>
            </>}
            {outing === "catch" && <>
              <button onClick={()=>engine.current?.throwTo(4)}>{display("Ember")}</button>
              <button className="primary" onClick={()=>engine.current?.aimBall()}>{aim?"Throw":"Aim ball"}</button>
              <button onClick={()=>engine.current?.throwTo(5)}>{display("Volt")}</button>
            </>}
            <button aria-label="End visit" onClick={() => outdoor("visit", "")}>
              <X size={18} />
            </button>
          </div>
        </div>
      )}
      {live && exploring && !reading && index === 2 && <>
        <WallGuide ids={artIds} labels={artLabels} selected={wallSelection} hover={on=>engine.current?.guideWall(on)} choose={setWallId} open={onPicture}/>
        <button className="give-flower" onClick={()=>engine.current?.giveFlower()}><Flower2 size={18}/>Give flower</button>
        <button hidden data-paint-cart="" aria-label="Release a butterfly from the paint cart" title="Let a butterfly pick a painting"
          onPointerEnter={()=>engine.current?.flutter(true)} onPointerLeave={()=>engine.current?.flutter(false)}
          onClick={()=>engine.current?.sendButterfly()} />
        <button hidden data-butterfly="" aria-label="Follow the butterfly" onClick={()=>engine.current?.followButterfly()}/>
        <span data-wing-note="" role="status"/>
        <span data-flower-note="" role="status" />
        {!artIds.length&&<button hidden data-first-frame="" aria-label={"Mochi’s frame · "+stations[1].title} onClick={stations[1].run} />}
        <button hidden data-proof="" aria-label="Reopen the print held by Mochi and Yuki"
          onClick={(e)=>{
            const slot = artIds.indexOf(e.currentTarget.dataset.proof || "");
            if (slot >= 0) onPicture(slot);
          }} />
      </>}
      {live&&exploring&&!reading&&index===4&&["Previous move","Opening practice","Next move"].map((title,i)=><button key={title} data-opening={i} aria-label={title} title={title} onClick={()=>engine.current?.clockStep(i-1)}/>)}
      {live&&exploring&&!reading&&index===3&&<button className="station" data-cheer="" title="Tap a spectator to start the wave" onClick={()=>engine.current?.cheer()}>Cheer</button>}
      {live&&exploring&&!reading&&index===1&&<button className="station" data-guide-quest="" onClick={()=>engine.current?.askYuki()}>Ask Yuki</button>}
      {exploring &&
        !reading &&
        stations.map(({ title, run }, i) => (
          <button
            key={i}
            className="station"
            data-station={i}
            onClick={run}
            onFocus={()=>engine.current?.highlight(i)}
            onBlur={()=>engine.current?.highlight(-1)}
            onMouseEnter={() => engine.current?.highlight(i)}
            onMouseLeave={() => engine.current?.highlight(-1)}
          >
            {title}
            {credits[i] && (
              <small className="artist-credit">@{credits[i]}</small>
            )}
          </button>
        ))}
      {live && (
        <div className="camera" hidden={(!!friend||brook) && index < 0}>
          {index < 0 && (
            <button
              title="Meet residents"
              aria-label="Meet residents"
              onClick={nextFriend}
            >
              <PawPrint size={19} />
            </button>
          )}
          {index<0&&<button title="Koi brook" aria-label="Koi brook" onClick={()=>engine.current?.watchBrook(true)}><Fish size={19}/></button>}
          {(
            [
              [
                "light",
                [
                  "Auto · switch to sunset",
                  "Sunset · switch to night",
                  "Night · switch to dawn",
                  "Dawn · switch to day",
                  "Day · resume cycle",
                ][light],
                [Clock, Sunset, Moon, Sunrise, Sun][light],
              ],
              [
                "weather",
                [
                  "Show petals",
                  "Show snow",
                  "Autumn leaves",
                  "Show rain",
                  "Clear weather",
                ][season],
                [Flower2, Snowflake, Leaf, CloudRain, Cloud][season],
              ],
              ["rotate", "Rotate town", Rotate3d],
              ["in", "Zoom in", Plus],
              ["out", "Zoom out", Minus],
              ["reset", "Recenter", LocateFixed],
            ] as const
          ).map(([key, name, Icon]) => (
            <button
              key={key}
              title={name}
              aria-label={name}
              onClick={() => {
                if (key === "light" || key === "weather")
                  override.current[key] = true;
                else engine.current?.command(key);
                if (key === "weather") seasonTo((season + 1) % 5);
                if (key === "light") changeLight((light + 1) % 5);
              }}
            >
              <Icon size={19} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SavePostcard({path}: {path: string}) {
  const png = useMemo(() => {
    const print = cardPaper(3);
    print.update(path, 1);
    return print.canvas?.toDataURL("image/png");
  }, [path]);
  return <a className="primary" download="Tofu-Town-postcard.png" href={png}>Save PNG</a>;
}

function PawBell({pull,ring}:{pull:(amount:number)=>void;ring:()=>void}){
  const start=useRef<{id:number;y:number}|null>(null);
  function release(id:number){
    if(start.current?.id!==id)return;
    start.current=null;
    pull(0);
  }
  return <button data-paw-bell="" aria-label="High five" title="Pull for a high five"
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      start.current={id:e.pointerId,y:e.clientY};
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
      if(start.current?.id===e.pointerId)pull((e.clientY-start.current.y)/62)
    }}
    onPointerCancel={e=>release(e.pointerId)}
    onLostPointerCapture={e=>release(e.pointerId)}
    onClick={ring}
    onPointerUp={e=>release(e.pointerId)}/>
}
