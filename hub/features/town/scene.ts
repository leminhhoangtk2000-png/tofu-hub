import {castleStand} from "./castleStand";
import { walkTheatre,usher } from "./walkTheatre";
import { lensReady } from "./loupe";
import { fanLens } from "./fanCamera";
import {bookLens} from "./rankBook";
import {trainLens} from "./playTrain";
import {wheelLens} from "./challengeWheel";
import { questFraming } from "./questRoll";
import { wallWalk, liftSpan } from "./wallWalk";
import { printBounds } from "./questPrint";
import { printView, type PrintMesh } from "./printView";
import { closetGesture } from "./shellPat";
import {pickSeat,seatView} from "./grandstand";
import { passage } from "./passage";
import {halfTurn} from "./turnShell";
import {nearestFlag} from "./pennant";
import {frameMeter,framePacing} from "./framePacing";
import { shellRail } from "./figurines";
import { photoSize, photoProps } from "./portrait";
import { workshop } from "./workshop";
import { costume } from "./cast";
import type { Signal } from "./signals";
import type { Outing } from "./cast";
import type { Feed, Duel } from "./feed";
import { pageBounds } from "./journal";
import { surfaceSize } from "./props";
import { studio } from "./finish";
import { sunlight } from "./daylight";
import {mailStep} from "./mail";
import * as T from "three";
import { interior } from "./interiors";
import { village } from "./model";
export function mount(
  canvas: HTMLCanvasElement,
  shell: string,
  ready: () => void,
  meet: (shell: string, mode?: Outing) => void,
  feed: { current: Feed | null },
  visit: (i: number) => void,
  credit: (id: string) => void,
  onBrook:(open:boolean)=>void=()=>{},
  onOpening:(state:string)=>void=()=>{},
  onShow:(state:string)=>void=()=>{},
  onBoat:(active:boolean)=>void=()=>{},
  onPaint:(state:string)=>void=()=>{},
  onAim:(side:number)=>void=()=>{},
  wallTurn:(step:number)=>void=()=>{},
  wallPick:(slot:number)=>void=()=>{},
  onHearts:(count:number)=>void=()=>{},
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const sun = new T.DirectionalLight("#fff1dc", 2.15);
  sun.position.set(6, 12, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    bottom: -14,
    top: 14,
    near: 0.1,
    far: 42,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.025;
  const sky = new T.HemisphereLight();
  scene.add(sun, sky);
  const finish = studio(renderer, scene, camera),
    cycle = sunlight(scene, sun, sky);
  let mode = 0,
    preview = shell;

  scene.background = new T.Color("#aada70");
  const pins = Array.from(
    canvas.parentElement!.querySelectorAll<HTMLButtonElement>(".spot"),
  );
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let world: ReturnType<typeof village>,
    compact: boolean,
    w = 0,
    h = 0,
    span = 0,
    zoom = 1,
    yaw = 0,
    liftOverRoof = 0,
    street = 0,
    stepIn = 0,
    lastDoor = -1,
    tx = 0,
    tz = 0,
    targetZoom = 1,
    targetYaw = 0,
    panX = 0,
    panZ = 0,
    active = -1,
    hover = -1,
    frame = 0,
    last = 0,
    lastShadow = 0,
    first = true,
    night = false;
  let inspected: PrintMesh | undefined;
  let detail: ReturnType<typeof printView> | undefined;
  let room: ReturnType<typeof interior> | undefined;
  const stroll=wallWalk();
  let outsideId="";
  function syncPorch(){
    if(!world)return;
    const recent=signs.find(s=>s.site===2)?.id;
    const selected=artIds.includes(outsideId)?outsideId:recent&&artIds.includes(recent)?recent:artIds[0];
    const i=pins[2]?.disabled?-1:artIds.indexOf(selected);
    world.flags.print.show(artIds[i]||"",artwork[i]||"");
    if(i<0||selected!==outsideId)outsideId="";
  }
  let wallId="", wallCredits:import("./wallLabel").WallCredit[]=[];
  let podiumSeen = false;
  let artIds: string[] = [],
    artwork: string[] = [],
    origin = 1,
    reading = false,
    approach = 0,
    owned = ["Original"],
    station = -1,
    orbit = 0,
    seatAngle = .32, seatPitch = .61, lastSeat = -1,
    galleryOrbit = 0,
    turn = 0,
    closeup = false,
    magnify = 0,
    spin = 0,
    patSide = 0,
    poseAt = -Infinity,
    arrival = 1;
  let crossing: ReturnType<typeof passage>;
  const stage = canvas.parentElement!;
  const due=framePacing();
  const coarse=matchMedia("(pointer: coarse)");
  const meter=process.env.NODE_ENV==="development"?frameMeter(stage):undefined;
  let theatre:ReturnType<typeof walkTheatre>|undefined,tourKey="";
  const railToys = shellRail(scene,stage);
  const aimPoint = new T.Vector3(),
    eye = new T.Vector3(),
    look = new T.Vector3();
  let followWidth = 0,
    artKey = "",
    panArt = 0,
    tiltArt = 0;
  const idle: Duel = {
    kind: "duel",
    key: "room",
    index: 0,
    game: "Chess",
    shells: [shell, "Lunar"],
    duration: 1,
  };
  let extraImage = "";
  const flakes = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial(),
    138,
  );
  flakes.frustumCulled = false;
  scene.add(flakes);
  const flake = new T.Object3D();
  let stand:ReturnType<typeof castleStand>|undefined;
  let notice:import("./arenaNotice").ArenaNotice|undefined;
  let dispatch:import("./dispatch").Dispatch|undefined;
  let bill:import("./billing").Billing|undefined;
  let signs: Signal[] = [],
    tracked = false;
  let lastShow="";
  let lastPainting="";
  let lastAim=0,lastHearts=-1;
  let dragBall=false;
  let lastOpening="";
  let atBrook=false, rippleTurn=0, waterRise=0;
  let brookSide = 1;
  let steering=false;
  const steerPoint=new T.Vector3();
  const waterPlane = new T.Plane(new T.Vector3(0, 1, 0), -0.009);
  function watchBrook(open:boolean, side = 1){
    if(open&&active!==-1)return;
    if(open)playOutside("visit","");
    if(!open){world?.brook.skiff.restore(null,0);onBoat(false)}
    steering=false;atBrook=open;
    brookSide = side;
    onBrook(open);
    if(open)hover=-1;
  }
  function floatBoat(){
    if(!atBrook)return;
    const t=reduce.matches?1:performance.now()/1000;
    const boat=world.brook.skiff;
    if(boat.root.visible){boat.blossom(t);return}
    else{boat.launch(brookSide,t);onBoat(true)}
    world.brook.touch(0,brookSide*world.brook.focus,t,reduce.matches);
  }
  function ripple(){
    if(!atBrook)return;
    const t=reduce.matches?1:performance.now()/1000;
    world.brook.touch((rippleTurn++%2?-.28:.28),brookSide * world.brook.focus,t,reduce.matches);
  }
  let season = 1;
  let patting = -1;
  function weather(t: number) {
    flakes.visible = !room && season !== 0;
    if (!flakes.visible) return;
    const winter = season === 2,
      rain = season === 4;
    flakes.material.color.set(
      rain
        ? "#c2efff"
        : winter
          ? "#fffaff"
          : season === 3
              ? "#ff7931"
              : night ? "#ffafc8" : "#ffc2d3",
    );
    for (let i = 0; i < flakes.count; i++) {
      const drift = i * 51.13 + t * 0.81;
      flake.position.set(
        ((i * 17.2) % 29) - 14.5 + 1.6 * Math.sin(drift),
        7 - ((i * 31.71 + t * (rain ? 7.1 : winter ? 0.97 : 0.64)) % 7),
        ((i * 13.41) % 25) - 12.5 + 0.57 * Math.sin(drift * 1.4),
      );
      flake.rotation.set(drift * 0.63, drift * 2, drift);
      flake.scale.set(winter ? 0.046 : 0.076, winter ? 0.046 : 0.029, 0.044);
      if (rain) {
        flake.rotation.set(0, 0, -0.16);
        flake.scale.set(0.014, 0.18, 0.014);
      }
      flake.updateMatrix();
      flakes.setMatrixAt(i, flake.matrix);
    }
    flakes.instanceMatrix.needsUpdate = true;
  }
  let portrait: ReturnType<typeof photoProps> | undefined,
    portraitKey = "";
  let reflection: ReturnType<typeof workshop> | undefined,
    reflected: T.Group | undefined,
    mirrorKey = "";
  let expose: ((value: string) => void) | undefined;
  function clearPortrait() {
    if (portrait) {
      scene.remove(portrait.root);
      portrait.dispose();
      portrait = undefined;
    }
    portraitKey = "";
    if (expose) {
      expose("");
      expose = undefined;
    }
  }
  function clearReflection() {
    if (reflection) {
      scene.remove(reflection.root);
      reflection.dispose();
      reflection = undefined;
      reflected = undefined;
    }
    mirrorKey = "";
  }
  let questName="",stop=-1, refreshLodge=false;
  function cheer(i?:number){
    if(!room?.concert||reading)return;
    room.concert.cheer(performance.now()/1000,reduce.matches,i);
  }
  function giveFlower(){
    if(!room?.friends || reading)return;
    const friends=room.friends;
    if(!friends.give(performance.now()/1000,reduce.matches))return;
    const note=stage.querySelector("[data-flower-note]");
    if(note)note.textContent="Yuki received a "+["coral","golden","violet"][friends.color]+" flower from Mochi.";
  }
  function askYuki(){
    if(!room?.lodge||reading)return;
    stop=stop===1?2:stop===2?0:1;
    room.lodge.point(stop,reduce.matches?1:performance.now()/1000);
    const target=stage.querySelector<HTMLButtonElement>("[data-guide-quest]");
    if(target)target.dataset.stop=String(stop);
  }
  function setRoom(resizing = false) {
    if (crossing?.waiting) return;
    const resizedPrints = resizing && room?.friends && active === 2
      ? new Map<string, HTMLImageElement>() : undefined;
    if (resizedPrints && room) {
      for (const print of room.prints.values()) {
        const map = print.material.map;
        if (map?.image?.width && map.name) resizedPrints.set(map.name, map.image);
      }
    }
    const butterflyId=resizing?room?.sketchbook?.wings.selected:undefined;
    const lesson=resizing?room?.court?.snapshot():undefined;
    const bloom = room?.friends?.color;
    const proof = room?.friends?.proof.selection;
    if (room) {
      scene.remove(room.root);
      room.dispose();
      room = undefined;
    }
    world.root.visible = active < 0;
    if (active >= 0) {
      const images = artwork.slice();
      if (active === 2 && extraImage) images[0] = extraImage;
      room = interior(active, compact, preview, images, owned, resizedPrints);
      if(butterflyId)room.sketchbook?.wings.restore(butterflyId);
      if(lesson)room.court?.restore(lesson);
      refreshLodge=false;
      if(bloom!==undefined)room.friends?.restore(bloom);
      if(proof) room.friends?.proof.remember(proof.id,proof.url);
      room.lodge?.title(questName);
      if(room.lodge&&stop>=0&&!reading)room.lodge.point(stop,(reduce.matches?1:performance.now()/1000)-2);
      scene.add(room.root);
    }
    lastShadow = -1000;
    stage.toggleAttribute("data-inside", !!room);
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const face = surfaceSize(w, h);
    const hud = stage.parentElement!;
    const page = pageBounds(w, h);
    for (const [key, value] of Object.entries(page))
      hud.style.setProperty("--folio-" + key, value + "px");

    hud.style.setProperty("--face-w", face.width + "px");
    hud.style.setProperty("--face-h", face.height + "px");
    hud.style.setProperty("--face-y", face.offset + "px");
    const portrait = w / h < 0.86;
    if (!world || compact !== portrait) {
      const visiting=world?.visit.selected??-1;
      patting=-1;
      const resizedAt=reduce.matches?1:performance.now()/1000;
      const guide=world?.outing.saveGuide(resizedAt);
      const sailing=world?.brook.skiff.snapshot();
      const show=world?.outing.saveShow();
      const painting=world?.outing.savePainting();
      const opening=world?.outing.saveOpening();
      const rally=world?.outing.rally.snapshot();
      dragBall=false;
      const sharing = world?.outing.saveRain();
      const playing = world?.outing.savePlay();
      if (world) {
        if (!guide && !show && !painting && !opening && !playing && !sharing && !rally && visiting<0) meet("");
        scene.remove(world.root);
        world.dispose();
      }
      compact = portrait;
      targetYaw = 0;
      panX = panZ = 0;
      world = village(compact, shell);
      if(guide){
        world.moves.forEach(move=>move(resizedAt));
        world.outing.resumeGuide(guide,resizedAt,reduce.matches);
      }
      if(atBrook&&sailing)world.brook.skiff.restore(sailing,reduce.matches?1:performance.now()/1000);
      if(visiting>=0){
        const time=reduce.matches?1:performance.now()/1000;
        world.moves.forEach(move=>move(time));
        world.visit.begin(visiting,time,reduce.matches);
      }
      if(show){
        const time=reduce.matches?1:performance.now()/1000;
        world.moves.forEach(move=>move(time));
        world.outing.resumeShow(show,time,reduce.matches);
      }
      if(painting){
        const time=reduce.matches?1:performance.now()/1000;
        world.moves.forEach(move=>move(time));
        world.outing.resumePainting(painting,time,reduce.matches);
      }
      if(opening){
        const time=reduce.matches?1:performance.now()/1000;
        world.moves.forEach(move=>move(time));
        world.outing.resumeOpening(opening,time,reduce.matches);
      }
      if (playing) {
        world.moves.forEach(move => move(reduce.matches ? 1 : performance.now()/1000));
        world.outing.resumePlay(playing);
      }
      world.outing.exhibit.setArt(artIds[0] || "", artwork[0] || "");
      world.flags.update(signs, tracked);
      syncPorch();
      world.scroll.set(dispatch);
      world.festivalRoof.show(bill);
      world.sunlight(!night);
      world.season(season);
      if(rally)world.outing.resumeCatch(rally,resizedAt,reduce.matches);
      if(sharing)world.outing.resumeRain(sharing,resizedAt,reduce.matches);
      scene.add(world.root);
      setRoom(true);
    }
    span = compact
      ? Math.max(10.1, (18.7 * w) / h)
      : Math.max(17, (13.1 * w) / h);
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.35, Math.sqrt(2600000 / (w * h))),
    );
    renderer.setSize(w, h, false);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const anchor = new T.Vector3();
  let gazeX=0,gazeY=0;
  let turning: ReturnType<typeof halfTurn> | undefined;
  function render(now: number) {
    frame = requestAnimationFrame(render);
    const dt = now - last;
    if (!w || !h || !due(now,stage.inert&&approach>.999,coarse.matches||reduce.matches)) return;
    last = now;
    const smooth = reduce.matches ? 1 : 1 - Math.exp(-dt * 0.008);
    if (reduce.matches && crossing) {
      crossing = undefined;
      if (!room && active >= 0) setRoom();
    }
    const cut = crossing?.frame(now);
    if (cut?.hold && crossing) {
      finish.close(cut.mask, crossing.place);
      return;
    }
    if (cut?.swap) setRoom();
    if (cut?.done) crossing = undefined;
    if (!crossing) stage.removeAttribute("data-crossing");
    const retreat = crossing?.leaving ? crossing.place : -1;
    const doorstep = retreat >= 0 ? retreat : active < 0 ? world.outing.arrived : active;
    const facade = !room && doorstep > 0;
    const focus = world.places[doorstep]?.position;
    const streetEase = reduce.matches ? 1 : 1 - Math.exp(-dt * 0.0055);
    if (facade) lastDoor = doorstep;
    const pullBack = retreat >= 0 && cut?.mask === 1;
    const travel = pullBack ? 1 : smooth;
    street += ((facade ? 1 : 0) - street) * (pullBack ? 1 : streetEase);
    stepIn = facade && cut ? cut.step : 0;
    const boardGame=!focus&&world.outing.chess;
    const catching = !focus && world.outing.mode === "catch";
    const shelter = !focus && world.outing.mode === "rain";
    const hanging = !focus && world.outing.mode === "hang";
    const visiting=!focus&&world.visit.selected>=0;
    const painting=!focus&&world.outing.mode==="paint";
    const rehearsal=!focus&&world.outing.mode==="rehearse";
    const playSpot=rehearsal?world.outing.play.spots[1]:painting?world.outing.play.spots[0]:visiting?world.visit.spot:!focus&&world.outing.mode==="play"?world.outing.play.target:null;
    const garden=!focus&&world.outing.mode==="play"&&world.outing.play.pair===0;
    const closePair = !!boardGame || atBrook || catching || shelter || hanging || !!playSpot;
    stage.toggleAttribute("data-greeting", closePair || facade || retreat >= 0);
    stage.toggleAttribute("data-petting",visiting);
    if(visiting)world.visit.motion(reduce.matches,reduce.matches?1:now/1000);
    stage.toggleAttribute("data-guiding", world.outing.mode === "guide");
    const facing = facade ? world.places[doorstep].rotation.y : 0;
    const distanceToDoor = facade ? 1.2 + stepIn * 0.49 : 0;
    const x = focus
        ? focus.x + Math.sin(facing) * distanceToDoor
        : boardGame?0:atBrook?0:playSpot?playSpot.x
        : hanging
          ? world.outing.exhibit.site.position.x
          : catching
            ? 0
            : shelter
              ? world.outing.duet.x
              : panX,
      z = focus
        ? focus.z + Math.cos(facing) * distanceToDoor
        : boardGame?boardGame.root.position.z-(compact?1.06:.23):atBrook?brookSide * world.brook.focus:playSpot?playSpot.z-(rehearsal?(compact?.73:.33):painting?(compact?.86:.36):garden?(compact?.84:1.01):compact?.85:playSpot.x? .59 :1.08)
        : hanging
          ? world.outing.exhibit.site.position.z - 1.08
          : catching
            ? world.outing.rally.stage.position.z - 0.92
            : shelter
              ? compact?-1.08:-1.26
              : panZ;
    const t = reduce.matches ? 1 : now / 1000;
    const dark = cycle(t, mode, smooth, !!room);
    night = dark > 0.55;
    world.sunlight(!night, dark);
    world.brook.lilies.light(dark);
    world.late(night);
    weather(t);
    const current = feed.current;
    const fitting =
      active === 0 && closeup && current?.kind === "fitting" ? current : null;
    const booth = fitting?.portrait;
    if (!fitting || booth) turning=undefined;
    if(turning){
      const sample=turning.sample(now,reduce.matches);
      spin=sample.angle;
      if(sample.done) turning=undefined;
    }
    const key = booth
      ? [preview, booth.pose, booth.sky, booth.border].join(":")
      : "";
    if (key !== portraitKey) {
      clearPortrait();
      if (booth) {
        portraitKey = key;
        portrait = photoProps(preview, booth);
        scene.add(portrait.root);
      }
    }
    const pinned = fitting?.pin || "";
    if (pinned !== mirrorKey) {
      clearReflection();
      if (pinned) {
        mirrorKey = pinned;
        reflection = workshop();
        reflected = reflection.companion(
          reflection.root,
          costume(pinned).color,
          0.456,
          0,
          pinned,
        ).actor;
        reflected.position.set(0, -0.279, 0.145);
        scene.add(reflection.root);
        reflection.finish();
      }
    }
    const withdrawn=active===2&&reading&&current?.kind==="art"&&!!current.vacant;
    const art =
      active === 2 && reading && current?.kind === "art" && current.id ? current : null;
    const match =
      active === 4 && reading && current?.kind === "duel" ? current : null;
    const film =
      active === 3 && reading && current?.kind === "projector" ? current : null;
    const jam=reading&&active===3&&current?.kind==="jam"?current:undefined;
    const train=reading&&active===3&&current?.kind==="train"?current:null;
    const challenge=reading&&active===3&&current?.kind==="wheel"?current:null;
    const session=reading&&active===3&&current?.kind==="hourglass"?current:undefined;
    const study=session?.clock;
    const lights =
      reading && active === 3 && current?.kind === "lights" ? current : null;
    const cup =
      reading && active === 4 && current?.kind === "cup" ? current : null;
    const podium =
      reading && active === 4 && current?.kind === "podium" ? current : null;
    const record=reading&&active===3&&current?.kind==="record"?current:null;
    const memory=reading&&active===3&&current?.kind==="keepsake"?current:null;
    const talk=reading&&active===3&&current?.kind==="ama"?current:null;
    const hunt=reading && current?.kind==="hunt"?current:null;
    const cart=reading&&active===2&&current?.kind==="artistCart"?current:null;
    const show=reading && active===2 && current?.kind==="carousel"?current:null;
    const fold=reading && active===1 && current?.kind==="fold"?current:null;
    const mosaic=reading && active===1 && current?.kind==="mosaic"?current:null;
    const display=reading && active===0 && current?.kind==="shelf"?current:null;
    const spread =
      reading && active === 0 && current?.kind === "album" ? current : null;
    const mail =
      reading && active === 0 && current?.kind === "mail" ? current : null;
    const notices =
      reading && active === 1 && current?.kind === "line" ? current : null;
    let paper =
      reading && active === 1 && current?.kind === "paper" ? current : null;
    const pickup=room?.notices?.pickup(notices,paper,t,reduce.matches,()=>{
      if(!room?.notices)return;
      room.board.position.set(0,2.52,1.65*approach);
      room.board.scale.setScalar(.81);
      room.notices.update(notices,t,true,w/h>=.68);
    });
    if(pickup?.returning)paper=pickup.returning;
    stage.toggleAttribute("data-rehang",!!pickup?.returning);
    stage.toggleAttribute("data-unpin",!!pickup && pickup.travel<.5);
    let galleryFocus=0;
    const extra = art && !artIds.includes(art.id) ? art.image : "";
    if (extra !== extraImage && room && active === 2) {
      extraImage = extra;
      setRoom();
    }
    if (room) {
      room.records?.update(record,t,reduce.matches);
      if(active===3)room.recall(memory,t,reduce.matches);
      if(active===3)room.broadcast(talk,t,reduce.matches);
      room.hunt(hunt,t,reduce.matches);
      const walk = room.procession?.frame(t, reading, !!podium, reduce.matches, !match && !cup && approach < .35, station === 3);
      const sweep = walk?.moving ? walk.arc : 0;
      if(active===2)room.rollCart(cart,t,reduce.matches);
      if(active===2)room.rotateShow(show,t,reduce.matches);
      room.atlas?.update(fold,t,reduce.matches);
      room.mural?.update(mosaic,t,reduce.matches);
      room.display?.update(display,t,reduce.matches);
      room.scrapbook?.update(spread, t, reduce.matches);
      room.post?.update(
        !!mail,
        mail?.id || "",
        mail?.pick ?? -1,
        t,
        reduce.matches,
        mail?.explore,
      );
      if (!pickup) room.notices?.update(notices, t, reduce.matches, w / h >= 0.68);
      stage.toggleAttribute("data-quest-signs",!!notices && !!room.notices?.signs.root.visible);
      room.yuki?.update(paper, t, reduce.matches);
      if (active === 4) {
        room.showPodium(podium, t, reduce.matches, podiumSeen);
        if (room.podium) {
          room.podium.root.visible = walk.rise > 0;
          room.podium.root.position.y = -1.1*(1-walk.rise);
        }
        if (podium?.lineup.length && !walk.moving) podiumSeen = true;
      }
      if (active === 4) room.showCup(cup, t, reduce.matches);
      const opening=room.court?.update(t,!reading&&!match&&!podium&&!cup&&approach<.21,reduce.matches);
      if (active === 4 && !podium && !cup)
        room.play(
          match || (opening?{...idle,...opening}:idle),
          t,
          reduce.matches,
          !!match && !match.seat && w / h < 0.78,
        );
      if (active === 3) room.projectFilm(film?.playing, t, reduce.matches,film?.ready,film?.pending);
      if(active===3)room.drawShell(jam,t,reduce.matches,w/h<.84);
      if(active===3)room.trainShow(train,t,reduce.matches);
      if(active===3)room.wheelShow(challenge,t,reduce.matches);
      if(active===3)room.study(study,t,reduce.matches,session?.enabled,session?.shot==="printed" || session?.shot==="posing",session?.poses,session?.paper);
      if (active === 3) room.lightShow(lights?.turns, t, reduce.matches,lights?.cue);
      if (active === 3)
        room.counter?.update(
          reading && current?.kind === "ticket" ? current : undefined,
          t,
          reduce.matches,
        );
      arrival += (1 - arrival) * smooth;
      orbit += (turn - orbit) * smooth;
      magnify += ((closeup ? 1 : 0) - magnify) * smooth;
      const width =
        Math.max(compact ? 9.55 : 15.5, ((room.court ? (compact?15.5:13.55) : room.concert ? (compact?15.2:13.55) : compact ? 12.8 : 10.25) * w) / h) *
        (1.28 - 0.28 * arrival);
      const galleryStep = active === 2 && (art || !reading) && !reduce.matches
        ? 1 - Math.exp(-dt * (art ? .0049 : .006))
        : smooth;
      if (walk?.moving) approach = walk.travel;
      else approach += ((reading ? 1 : 0) - approach) * galleryStep;
      stage.toggleAttribute("data-framed", reading && approach > 0.87);
      const { board, notes, host } = room;
      const stopFrame = active===2 && wallId ? room.frames[artIds.indexOf(wallId)-3] : undefined;
      stroll.frame(stopFrame,dt,reduce.matches,w,h);
      const amount = Math.max(approach, magnify,active===2?stroll.amount:0);
      host.visible = walk ? !reading || (walk.moving && walk.elapsed < .6) : amount < (active === 2 && (art || !reading) ? .83 : .28);
      room.foreground.forEach((g) => (g.visible = amount < 0.21));
      room.sketchbook?.pose(!reading && artIds.length>3,reduce.matches,t,stroll.amount);
      const zoomArt = art?.zoom;
      const selected =
        art && !extra ? artIds.indexOf(art.id) : art ? room.heroSlot : origin;
      const wall = art && room.frames[selected - 3];
      const source = room.places[selected] || room.places[1];
      const chosen = wall?.mount || source;
      room.pictureLights.forEach((light, mount)=>light.update(!!art && mount===chosen,t,reduce.matches,stopFrame?.mount===mount && !reading));
      room.caption?.display(stopFrame?.mount,stopFrame?.y,stopFrame?.height,stopFrame?.width+.08,wallId,wallCredits[artIds.indexOf(wallId)],t,reduce.matches,reading || (stopFrame && room.pictureLights.get(stopFrame.mount)?.lift>.015)?0:stroll.amount*(1-approach));
      if (art) galleryFocus = T.MathUtils.smootherstep(room.pictureLights.get(chosen)?.lift ?? 0,.68,1);
      for (const frame of room.frames) frame.mount.visible = !withdrawn && !cart && !show && !hunt;
      const zoomBoard = active === 1 && !paper && !fold && !mosaic && !hunt;
      room.bookmark?.update(
        art && art.clipped !== undefined && !art.lens && !art.zoom
          ? room.prints.get(wall ? wall.mount : source)
          : undefined,
        !!art?.clipped,
        t,
        reduce.matches,
        room.pictureLights.get(chosen)?.panel,
      );
      if (room.bookmark?.clip.visible) room.bookmark.clip.scale.setScalar(wall?.mount.scale.x ?? 1);
      inspected = art ? room.prints.get(wall?.mount ?? source) : undefined;
      detail = zoomArt && inspected?.material.map?.image ? printView(inspected,w,h) : undefined;
      room.places.forEach((prop, i) => {
        if(withdrawn){prop.visible=false;return;}
        if(active===0 && i!==1)prop.position.x=(i-1)*((compact?2.48:4.18)+magnify*(compact?.92:1.52));
        if (walk) prop.scale.setScalar(walk.moving ? Math.max(.001,1-walk.clear) : 1);
        if (active===2 && stroll.amount>.57 && (!art || wall)){
          prop.visible=false;
          return;
        }
        prop.visible = walk?.moving ? walk.clear < 1 :
          approach < 0.52 ||
          (!memory && !talk && !hunt && !cart && !show && !spread && !display && !fold && !mosaic &&
            !film &&
            !train && !challenge && !jam && !study && !lights &&
            !podium &&
            !cup &&
            !paper &&
            (record ? i===2 : art ? i === selected : zoomBoard || match ? i === 1 : true));
      });
      board.visible = zoomBoard || !!pickup;
      if(room.yuki){
        room.yuki.sheet.visible=!pickup||pickup.detached;
        if(!pickup&&!zoomBoard)board.position.set(0,2.52,0);
        if (paper?.print) room.places[1].visible=true;
        room.yuki.desk.position.y=pickup ? -1.85*(1-pickup.camera) : 0;
        if(pickup) board.position.set(0,2.52+pickup.clear*6,1.65*approach);
      }
      notes.visible = !notices && approach < 0.45;
      const baseZ = room.places[room.heroSlot].position.z;
      let targetWidth = width;
      let pitch = 0.28,
        angle = 0;
      aimPoint.set(source.position.x, 1.96, source.position.z);
      if(record){
        const wide=w/h>=1.12;
        const cabinet=room.places[2];
        angle=cabinet.rotation.y;
        pitch=.425;
        targetWidth=wide?Math.max(6.35,(h<541?5.33:4.94)*w/h):Math.max(4.16,8.11*w/h);
        const shift=wide?targetWidth*.226:0;
        aimPoint.set(cabinet.position.x+Math.cos(angle)*shift,wide?1.85:1.65-targetWidth*h/w*.199, cabinet.position.z-Math.sin(angle)*shift);
      }else if(memory){
        const readingCard=memory.step>=2;
        pitch=readingCard?.27:memory.step===1?.64:.62;
        angle=0;
        targetWidth=readingCard?Math.max(3.61,4.58*w/h):Math.max(5.68,6.09*w/h);
        aimPoint.set(readingCard?0:.21,readingCard?2.70:memory.step===1?2.04:1.79,readingCard?3.94:2.74);
      }else if(talk){
        const book=talk.view==="book";
        const writing=talk.view==="write"||talk.view==="reply";
        pitch=book?0:writing?.13:.291;
        angle=0;
        targetWidth=Math.max(book?3.8:6.39,(book?6.24:7.48)*w/h);
        aimPoint.set(0,book?2.04:writing?1.41:1.55,book?4.33:2.41);
        if(w/h>=1.23&&!book){
          if(writing)targetWidth=Math.max(targetWidth,11.1);
          aimPoint.x+=targetWidth*(writing?.207:.116);
        }else if(writing)aimPoint.y-=targetWidth*h/w*.114;
      }else if(hunt){
        pitch=hunt.step===3?.129:.186;
        angle=0;
        targetWidth=Math.max(hunt.step===3?5.03:5.65,6.25*w/h);
        aimPoint.set(0,1.86,2.66);
      }else if(cart){
        angle=0;pitch=.137;
        const wide=w/h>1.41;
        const span=cart.works.length*1.33+2.62;
        targetWidth=Math.max(span,(wide?5.14:6.92)*w/h,wide?span*1.46:0);
        aimPoint.set(wide?.19-.165*targetWidth:.21,wide?2.04:1.51,3.6);
      }else if(show&&room.ride){
        const {r,outer,root}=room.ride;
        angle=0;
        pitch=show.zoom?.014:.124;
        targetWidth=show.zoom?Math.max(2.58,4.54*w/h):Math.max(4.95,2*outer+.45,8.16*w/h);
        aimPoint.set(0,show.zoom?2.044:2.38,root.position.z+(show.zoom?r+.84:r*.51));
      } else if(fold){
        pitch=.84;
        angle=0;
        targetWidth=Math.max(6.46,6.25*w/h);
        aimPoint.set((fold.active-1)*.19,1.39,2.52);
      } else if(mosaic){
        const tile=room.mural?.cells[mosaic.active];
        pitch=tile?0:.115;
        targetWidth=tile?Math.max(1.29,2.25*w/h):Math.max(6.2,7.98*w/h);
        aimPoint.set(tile?.x??0,tile?.y??2.22,2.5);
      } else if(display){
        const stand = room.display?.stage;
        const focus = stand?.visible ? stand.scale.x : 0;
        galleryFocus = .88 * focus;
        pitch = .155 - .04 * focus;
        targetWidth = T.MathUtils.lerp(Math.max(5.38,7.62*w/h), Math.max(3.23,4.79*w/h), focus);
        aimPoint.set(0,1.91,2.45 + 2.02 * focus);
      } else if (spread) {
        pitch = 0.53;
        targetWidth = Math.max(5.6, (7.58 * w) / h);
        aimPoint.set(0, w / h > 0.7 ? 2.21 : 1.89, 2.45);
      } else if (mail) {
        pitch = 0.14;
        angle = source.rotation.y + orbit * 0.25;
        targetWidth = Math.max(3.23, (4.93 * w) / h);
        aimPoint.set(source.position.x - 0.13, 2.15, source.position.z + 0.6);
      } else if (film) {
        const focus=room.film?.zoom??0;
        angle = orbit * 0.22*(1-focus);
        pitch = 0.16*(1-focus);
        targetWidth = T.MathUtils.lerp(Math.max(5.84, (6.17 * w) / h),1.06,focus);
        aimPoint.set(-.69*focus, 1.88-.1*focus, 1.3+.91*focus);
      } else if(jam){
        if(jam.fitting){
          pitch=.16;angle=0;targetWidth=Math.max(4.18,5.75*w/h);aimPoint.set(0,2.98,1.24);
        }else{
        pitch=jam.open?1.36:1.02;
        angle=0;
        targetWidth=w/h<.84?Math.max(4.62,10.12*w/h):Math.max(7.73,6.54*w/h);
        aimPoint.set(0,1.48,1.24);
        }
      } else if(train){
        const view=trainLens(w,h);
        pitch=.105;angle=0;targetWidth=view.width;aimPoint.set(0,view.height,2.23);
      } else if(challenge){
        const view=wheelLens(w,h);
        pitch=.076;angle=0;targetWidth=view.width;
        aimPoint.set(view.x,view.y,1.86);
      } else if(study){
        pitch=.31;
        angle=.25*orbit;
        targetWidth=Math.max(7.1,6.3*w/h);
        aimPoint.set(0,1.55,1.19);
      } else if (lights) {
        angle = orbit * 0.16;
        pitch = 0.135;
        targetWidth = Math.max(6.87, (7.85 * w) / h);
        aimPoint.set(0, 2.16, 1.1);
      } else if (cup) {
        angle = orbit * 0.42;
        pitch = cup.champion ? 0.21 : 0.49;
        const tiered=cup.branch.nodes.length===3;
        targetWidth = Math.max(6.8, ((tiered?8.49:7.8) * w) / h);
        aimPoint.set(0, cup.champion ? 2.03 : tiered?1.59:1.42, 1.15);
      } else if(podium?.book){
        const frame=bookLens(w,h);
        angle=0;pitch=.4;targetWidth=frame.width;
        aimPoint.set(0,frame.y,5.16);
      } else if (podium) {
        pitch = 0.23;
        angle = orbit * 0.26;
        targetWidth = Math.max(6.34, (7.68 * w) / h);
        aimPoint.set(0, 1.81, 1.43);
      } else if (paper) {
        pitch = 0.61;
        angle = -0.08 + orbit * 0.32;
        const side = w / h > 1.12;
        targetWidth = side
          ? Math.max(7.81, (4.65 * w) / h)
          : Math.max(4.37, (7.2 * w) / h);
        aimPoint.set(
          side ? targetWidth * (paper.print ? .115 : .207) : paper.post ? 0.285 : 0,
          1.84 - (side ? 0 : ((targetWidth * h) / w) * 0.178),
          2.19,
        );
        if(pickup){
          const pan=pickup.camera, frame=questFraming(w,h,room.notices.roll.amount);
          angle*=pan;
          pitch*=pan;
          targetWidth=T.MathUtils.lerp(frame.width,targetWidth,pan);
          aimPoint.lerp(new T.Vector3(0,2.52+room.places[1].position.y+frame.offset,baseZ+1.65*approach),1-pan);
        }
      } else if (notices) {
        board.position.set(0, 2.52, 1.65 * approach);
        board.scale.setScalar(0.81);
        const frame = questFraming(w,h,room.notices.roll.amount);
        targetWidth = frame.width;
        aimPoint.set(
          0,
          2.52 + room.places[1].position.y + frame.offset,
          baseZ + 1.65 * approach,
        );
        pitch = 0;
      } else if (zoomBoard) {
        const { width: bw, height: bh, offset } = surfaceSize(w, h);
        const scale = 0.81,
          base = 2.52 + room.places[1].position.y;
        const cy = Math.max(base, (2 * scale * bh) / bw + 0.32);
        board.position.set(0, 2.52 + (cy - base) * approach, 1.65 * approach);
        board.scale.set(
          scale,
          scale * (1 + (((bh / bw) * 4) / 3 - 1) * approach),
          scale,
        );
        aimPoint.set(
          0,
          cy + (offset * 4 * scale) / bw,
          baseZ + 1.65 * approach,
        );
        targetWidth = (4 * scale * w) / bw;
        pitch = 0;
      } else if (active === 4 && match) {
        const chess = match.game === "Chess";
        const portrait = chess && w / h < 0.78;
        pitch = portrait ? 1.13 : chess ? 1.06 : 0.54;
        angle = orbit;
        targetWidth = portrait
          ? Math.max(4.12, (8.9 * w) / h) + Math.abs(Math.sin(2 * orbit)) * 1.6
          : Math.max(chess ? 6.14 : w/h<.78 ? 4.77 : 6.63, ((chess ? 5.65 : 4.9) * w) / h);
        aimPoint.set(0, chess ? 1.03 : 1.4, baseZ + (portrait ? -0.2 : 0.12));
        if (match.lesson) {
          angle=0;
          pitch=1.13;
          const short=h<=540 && w>h;
          targetWidth=portrait ? Math.max(4.38,9.22*w/h) : short ? Math.max(10.9,5.24*w/h) : Math.max(5.88,6.72*w/h);
          aimPoint.set(0,1.04,baseZ+(portrait?-.32:short?-.09:.25));
        } else if (match.reel) {
          pitch = 1.24;
          angle = 0;
          targetWidth = Math.max(4.13, 5.4*w/h);
          aimPoint.set(0, 2.24, baseZ + 0.05);
        } else if (match.seat) {
          const seat = match.spectator ?? -1;
          if (seat !== lastSeat) turn = 0;
          lastSeat = seat;
          const close=match.fanCam && seat>=0 ? fanLens(seat,chess,w/h) : undefined;
          const view = close ?? seatView(seat, orbit, w / h);
          seatAngle += (view.angle - seatAngle) * smooth;
          seatPitch += (view.pitch - seatPitch) * smooth;
          angle = seatAngle;
          pitch = seatPitch;
          targetWidth = view.width;
          if(close)aimPoint.set(close.x,close.y,baseZ+close.z);
          else aimPoint.set(0, 1.43, baseZ - 0.54);
        }
      } else if(active===3 && current?.kind==="ticket" && current.id && reading){
        const wide=w/h>=1.12;
        targetWidth=wide?Math.max(6.6,4.48*w/h):Math.max(3.65,5.35*w/h);
        pitch=.13;
        angle=source.rotation.y;
        const shift=wide?targetWidth*.272:0;
        aimPoint.set(source.position.x+Math.cos(angle)*shift,wide?1.69:1.69-targetWidth*h/w*.167,source.position.z-Math.sin(angle)*shift);
      } else if(withdrawn){
        aimPoint.copy(room.vacant.root.position);
        const short=w>h&&h<531;
        targetWidth=Math.max(3.85,(short?5.7:4.85)*w/h);
        angle=pitch=0;
        galleryFocus=.94;
      } else if (active === 2 && art) {
        if (artKey !== art.id || !zoomArt) {
          panArt = tiltArt = 0;
          artKey = art.id;
        }
        const center = selected === room.heroSlot;
        const mat = room.pictureLights.get(chosen)?.panel.scale;
        pitch = 0;
        angle = wall ? 0 : source.rotation.y;
        if (detail) {
          targetWidth = detail.span;
          ({u:panArt,v:tiltArt}=detail.focus(panArt,tiltArt));
          detail.aim(aimPoint,panArt,tiltArt);
        } else if (wall) {
          targetWidth = Math.max((wall.width * (mat?.x ?? 1) + 0.32) * 1.15, ((wall.height * (mat?.y ?? 1) + 0.36) * 1.58 * w) / h);
          wall.mount.getWorldPosition(aimPoint);
          aimPoint.y += wall.y * wall.mount.scale.y - (0.02 * targetWidth * h) / w;
        } else {
          targetWidth = Math.max(((center ? 2.8 : 1.99) * (mat?.x ?? 1) + 0.38) * 1.14, (((center ? 2.6 : 2.12) * (mat?.y ?? 1) * w) / h) * 1.63);
          aimPoint.set(
            source.position.x + Math.sin(angle) * 0.31,
            source.position.y + (center ? 2.2 : 1.96) - (0.024 * targetWidth * h) / w,
            source.position.z + 0.31,
          );
        }
        if (!detail) {
          const lift = room.pictureLights.get(chosen)?.lift ?? 0;
          aimPoint.y += .12 * lift;
          aimPoint.x += Math.sin(angle) * .53 * lift;
          aimPoint.z += Math.cos(angle) * .53 * lift;
        }
      } else {
        const side = w / h > 1.12;
        const show = active === 3 && origin === 1;
        pitch = show ? 0.16 : 0.27;
        angle = source.rotation.y + orbit;
        targetWidth = Math.max(show ? 5.6 : 4.75, ((show ? 5.6 : 4.7) * w) / h);
        aimPoint.y = active === 0 && origin === 1 ? 2.57 : show ? 1.83 : 1.98;
        aimPoint.x += side ? targetWidth * 0.19 : 0;
        aimPoint.y -= side ? 0 : ((targetWidth * h) / w) * 0.14;
        if (origin === 1) aimPoint.z = baseZ;
      }
      if (!reading && stopFrame && room.pictureLights.get(stopFrame.mount)?.lift>0) {
        // The art feed has closed but the print is still on its way home.
        aimPoint.copy(look);
        targetWidth=followWidth;
        angle=pitch=0;
      }
      if (approach < 0.01 || !followWidth) {
        look.copy(aimPoint);
        followWidth = targetWidth;
      }
      const followStep = reduce.matches ? 1 : 1 - Math.exp(-dt * 0.011);
      look.lerp(aimPoint, followStep);
      followWidth += (targetWidth - followWidth) * followStep;
      let yawRoom = T.MathUtils.lerp(orbit, angle, approach) - sweep * .29;
      let elev = T.MathUtils.lerp(
        active === 2
          ? compact
            ? 0.48
            : 0.31
          : Math.atan2((compact ? 18 : 13) - 1.64, 23),
        pitch,
        approach,
      );
      eye
        .set(0, (active === 2 ? 2.52 : 1.64) + 0.41 * magnify, baseZ * magnify)
        .lerp(look, active===2 && stroll.amount ? 0 : approach);
      eye.x -= sweep * .68;
      eye.z += sweep * .69;
      const shellWidth = Math.max(3.59, (6.4 * w) / h);
      let roomWidth=T.MathUtils.lerp(T.MathUtils.lerp(width, shellWidth, magnify),followWidth,approach);
      if(active===2 && stroll.amount){
        const view=stroll.apply(eye,orbit,compact?.48:.31,width);
        const onHook=stopFrame && (!reading || wall===stopFrame);
        const lift=onHook ? room.pictureLights.get(stopFrame.mount)?.lift ?? 0 : approach;
        const blend=onHook && !detail ? lift : approach;
        eye.lerp(look,blend);
        if(onHook && !detail && lift>0 && lift<1){
          // Track depth directly so the near plane never cuts through the moving print.
          eye.z=stopFrame.mount.position.z+.53*lift;
        }
        yawRoom=T.MathUtils.lerp(view.angle,angle,blend);
        elev=T.MathUtils.lerp(view.pitch,pitch,blend);
        roomWidth=onHook && !detail ? liftSpan(view.span,followWidth,stopFrame.mount.userData.restScale,lift) : T.MathUtils.lerp(view.span,followWidth,blend);
      }
      camera.position
        .set(
          Math.sin(yawRoom) * Math.cos(elev),
          Math.sin(elev),
          Math.cos(yawRoom) * Math.cos(elev),
        )
        .multiplyScalar(25)
        .add(eye);
      camera.lookAt(eye);
      camera.right = roomWidth/2;
      if(room.court?.body.visible){
        // Leave space below the medal and keep the dials facing the orbiting camera.
        const clock=room.court.body;
        const span=roomWidth*h/w;
        const level=compact?Math.min(5.94,span*.365):span*(h<500?.422:.396);
        const radius=(level-.65*Math.cos(elev))/Math.sin(elev);
        clock.position.set(radius*Math.sin(yawRoom),.99,radius*Math.cos(yawRoom));
        clock.quaternion.copy(camera.quaternion);
      }
    } else {
      tx += (x - tx) * travel;
      tz += (z - tz) * travel;
      // Look down the gap between the two houses.
      const overRoof=playSpot?.x&&!garden&&!compact?(visiting?.32:1):0;
      liftOverRoof+=(overRoof-liftOverRoof)*smooth;
      const bearing = facade ? (compact && doorstep % 2 ? facing * stepIn : facing) : overRoof ? -Math.sign(playSpot.x)*.325 : focus || closePair ? 0 : targetYaw;
      const delta = bearing - yaw;
      yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * travel;
      zoom +=
        ((facade
          ? span / Math.max(4.98, (doorstep===1?6.38:doorstep===3?6.74:5.95) * w / h)
          : focus
          ? 3.8
          : closePair
            ? span /
              Math.max(
                boardGame?(compact?2.83:4.94):atBrook?3.63:visiting?3.55:rehearsal?4.51:painting?4.68:garden?3.68:playSpot?3.96:hanging ? 4.18 : catching ? 4.16 : 3.82,
                ((boardGame?(compact?6.36:4.44):atBrook?(compact?5:3.94):visiting?4.34:rehearsal?4.88:painting?4.87:garden?4.36:playSpot?5.31:hanging ? 5.36 : 4.95) * w) / h,
              )
            : targetZoom) -
          zoom) *
        travel;
      const skyline=lastDoor===1?2.19:lastDoor===2?1.74:lastDoor===3?2.09:1.94;
      const level=street*T.MathUtils.lerp(skyline,.83,stepIn);
      const streetRise = compact && lastDoor % 2 === 1 ? 13 : lastDoor%2===0 ? 10 : 8;
      waterRise+=((boardGame?1.09:atBrook?1:0)-waterRise)*smooth;
      const rise = T.MathUtils.lerp(20 + liftOverRoof * 19+waterRise*26, T.MathUtils.lerp(streetRise, 3, stepIn), street);
      camera.position.set(tx + Math.sin(yaw) * 22, level + rise, tz + Math.cos(yaw) * 22);
      camera.lookAt(tx, level, tz);
      const fit = compact ? 1 : 1 + 0.11 * Math.abs(Math.sin(yaw));
      camera.right = (span * fit) / 2 / zoom * (1 - 0.72 * stepIn);
    }
    camera.left = -camera.right;
    camera.top = (camera.right * h) / w;
    camera.bottom = -camera.top;
    // The orthographic eye is 25 units from the subject. Cut away the
    // hanging lamps and front pillars while examining a wall print.
    camera.near = room && art && approach > 0.93 ? 24.4
      : room && active===2 && stroll.amount>.78 ? 23.91 : 0.1;
    const frameSize = photoSize(w, h);
    if (portrait) {
      camera.position.set(0, 0, 25);
      camera.lookAt(0, 0, 0);
      camera.right = (2 * w) / frameSize;
      camera.left = -camera.right;
      camera.top = (2 * h) / frameSize;
      camera.bottom = -camera.top;
      portrait.update(t, spin, !!booth?.printed, booth?.count);
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const parade=notice&&facade&&doorstep===4&&street>.82&&!cut&&retreat<0&&world.outing.mode==="guide";
    if(parade){
      if(!stand){stand=castleStand();scene.add(stand.root);stand.set(notice)}
      stand.draw(stage,world.places[4],camera,w,h,t,dt,reduce.matches);
    }else if(stand){
      scene.remove(stand.root);
      stand.dispose();
      stand=undefined;
      stage.querySelectorAll<HTMLButtonElement>("[data-arena-medal],[data-stand-fan]").forEach(b=>b.hidden=true);
    }
    const clockVisible=!!room?.duel?.score.present(camera,w,h,match,t,reduce.matches,stage.parentElement??undefined,canvas);
    stage.toggleAttribute("data-arena-clock",clockVisible);
    stage.toggleAttribute("data-film-controls",clockVisible&&!!room?.duel?.score.transport.body.visible);
    const walkFeed=active===2&&reading&&current?.kind==="art"&&current.stop?.tour?current:null;
    const tour=walkFeed?.stop?.tour||"";
    if(tour!==tourKey){
      theatre?.dispose();
      theatre=tour?walkTheatre(scene):undefined;
      tourKey=tour;
    }
    if(theatre && walkFeed){
      const show=!!art&&!art.zoom&&!art.note?.open;
      const trail=stage.parentElement?.querySelector<HTMLElement>("main:not([hidden]) [data-walk] .walk-trail");
      theatre.update(trail??null,camera,w,h,t,reduce.matches,approach>.95,show);
    }
    railToys.update(camera, w, t, !!fitting && !!room && !portrait, reduce.matches);
    if (room) {
      if(room.vacant){
        const pull=withdrawn?stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) [data-tag-pull]"):null;
        room.vacant.pose(withdrawn,t,reduce.matches,!!pull?.matches(":hover"));
        if(pull){
          room.vacant.tag.localToWorld(anchor.set(0,-.59,.12)).project(camera);
          pull.hidden=approach<.9;
          pull.style.left=(1+anchor.x)*50+"%";
          pull.style.top=(1-anchor.y)*50+"%";
          pull.style.width=pull.style.height=Math.max(44,.4*w/camera.right)+"px";
        }
      }
      room.podium?.present(camera,w,h);
      room.film?.present(stage.parentElement?.querySelector<HTMLElement>("main:not([hidden]) [data-project]")??undefined,camera,w,h);
      const offerLens=art && !art.zoom && !art.note?.open && art.clipped!==undefined && approach>.92;
      if(room.curator){
        const tour = (art && (art.clipped!==undefined || art.stop)) || (reading && active === 2 && current?.kind === "art" && !current.id)
          ? stage.parentElement?.querySelector<HTMLElement>("main:not([hidden]) [data-artist-tour]:not(:has(input[readonly]))")
          : null;
        room.curator.mount(tour ?? null,canvas);
        room.curator.update(camera,w,t,reduce.matches);
      }
      if(room.artist || room.lens){
        const slot=art && !extra ? artIds.indexOf(art.id) : room.heroSlot;
        const target=room.frames[slot-3]?.mount || room.places[slot] || room.places[1];
        if(art?.onLensReady){
          const texture=inspected?.material.map;
          const ready=texture?.name===art.image && lensReady(texture?.image);
          if(ready!==art.lensReady)art.onLensReady(ready);
        }
        room.lens?.update(offerLens ? inspected : undefined,camera,w,h,t,reduce.matches,!!art?.lens,room.pictureLights.get(target)?.panel);
        room.artist?.update(art && (!theatre || art.note?.open || usher(theatre.age,reduce.matches).revealed) && approach>.92 && ((!art.lens&&!art.zoom)||art.note?.open)?art.note:undefined,room.prints.get(target),camera,w,h,t,reduce.matches);
      }
      room.root.visible = !portrait;
      if (room.tools) {
        const { mirror, camera: mini } = room.tools;
        const scale = (2 * camera.right) / w;
        const size = Math.min(90, Math.max(53, w * 0.146), h * 0.13);
        for (const tool of [mini, mirror]) {
          tool.visible = !!fitting && !portrait && magnify > 0.93;
          if (!tool.visible) continue;
          const dx =
            h <= 570 && w > h ? w * 0.38 : Math.min(w * 0.374, h * 0.41);
          const dy = h <= 570 && w > h ? 0.216 : 0.235;
          tool.position
            .set((tool === mirror ? -dx : dx) * scale, dy * h * scale, -11)
            .applyMatrix4(camera.matrixWorld);
          tool.quaternion.copy(camera.quaternion);
          tool.scale.setScalar(size * scale);
        }
        if (reflection && reflected) {
          reflection.root.visible = mirror.visible;
          reflection.root.position.copy(mirror.position);
          reflection.root.quaternion.copy(mirror.quaternion);
          reflection.root.scale.copy(mirror.scale);
          reflected.rotation.y = spin;
          reflection.moves.forEach((f) => f(t));
        }
      } else if (reflection) reflection.root.visible = false;
      if (active === 2)
        room
          .tourGuide(
            art?.following !== undefined && !art.zoom && !art.note?.open && approach > 0.95,
          )
          ?.update(art.id, art.following, camera, w, h, t, reduce.matches, art.stop,theatre?.age);
      room.talk?.stationery(camera,w,h,t,reduce.matches);
      room.records?.present(camera,w,h,t,reduce.matches);
      room.counter?.present(camera,w,h,t,reduce.matches);
      room.yuki?.letter.present(camera,w,h,t,reduce.matches,pickup);
      if(room.stationery){
        const full=paper?.print && !paper.print.entry && !pickup?.returning &&
          (!pickup||pickup.travel>.5) && w>=320 && h>=560;
        const page=full?stage.parentElement?.querySelector<HTMLElement>(
          'main:not([hidden]) [data-quest-reading=yes][data-entries-open=no]:not(:has(.quest-winners button,.quest-letter .row button:not([data-prop])))'
        ):null;
        room.stationery.present(page??null,canvas,camera,w,h,t,reduce.matches,room.yuki?.letter.ribbon);
      }
      room.yuki?.bench.present(paper,camera,w,h,t,reduce.matches);
      room.book?.(!!paper && !paper.print && !paper.bench, camera, w, h, t, reduce.matches);
      room.fitting?.sample(now,reduce.matches || !fitting || !!portrait);
      room.moves.forEach((move) => move(t));
      const court=room.court;
      if(court)stage.querySelectorAll<HTMLButtonElement>("[data-opening]").forEach((button,i)=>{
        button.hidden=!court.body.visible;
        const unit=w/(camera.right*2);
        button.style.width=Math.max(44,(i===1?2.92:1.49)*unit)+"px";
        button.style.height=Math.max(44,1.62*unit)+"px";
        court.hubs[i].getWorldPosition(anchor).project(camera);
        button.style.left=(1+anchor.x)*50+"%";
        button.style.top=(1-anchor.y)*50+"%";
        if(i===1&&button.title!==court.description){
          button.title=court.description;
          button.setAttribute("aria-label",court.description);
        }
      });
      if(room.concert){
        room.concert.update(t,!reading && approach<.21);
        const cue=stage.querySelector<HTMLElement>("[data-cheer]");
        if(cue){
          room.concert.emblem.getWorldPosition(anchor).project(camera);
          cue.hidden=!room.concert.hall.visible;
          cue.toggleAttribute("data-cheering",room.concert.hall.userData.cheering);
          cue.style.left=(1+anchor.x)*50+"%";
          cue.style.top=(1-anchor.y)*50+"%";
        }
      }
      if(mail && room.post){
        const buttons=stage.parentElement?.querySelectorAll<HTMLElement>("main:not([hidden]) [data-seal]");
        room.post.seals.forEach((seal,i)=>{
          const button=buttons?.[i];
          if(!button)return;
          seal.getWorldPosition(anchor).project(camera);
          button.style.left=(1+anchor.x)*50+"%";
          button.style.top=(1-anchor.y)*50+"%";
        });
      }
      if (room.friends) {
        const wings=room.sketchbook!.wings;
        wings.update(t,reduce.matches,!reading&&!wallId&&stroll.amount<.01,artIds,room.places);
        const cart=stage.querySelector<HTMLButtonElement>("[data-paint-cart]");
        const butterfly=stage.querySelector<HTMLButtonElement>("[data-butterfly]");
        if(cart&&butterfly){
          cart.hidden=!wings.moth.visible;
          butterfly.hidden=cart.hidden||wings.ready<0;
          for(const button of [cart,butterfly]){
            if(button.hidden)continue;
            (button===cart?wings.handle:wings.perch).getWorldPosition(anchor).project(camera);
            button.style.left=(1+anchor.x)*50+"%";
            button.style.top=(1-anchor.y)*50+"%";
          }
          const title=butterfly.hidden?"":"View "+(wallCredits[wings.ready]?.title||"painting "+(wings.ready+1));
          if(butterfly.title!==title){
            butterfly.title=title;
            butterfly.setAttribute("aria-label",title||"Follow the butterfly");
            const status=stage.querySelector("[data-wing-note]");
            if(status)status.textContent=title?"Butterfly landed. "+title:"";
          }
        }
        const proof = room.friends.proof;
        if (reading) {
          if (art && !extra && approach > .87 && !art.following) proof.remember(art.id, art.image);
          else proof.clear();
        } else if (room.host.visible && proof.pending && !room.friends.exchanging(t)) {
          const slot = proof.validate(artIds, artwork);
          const mount = room.places[slot] || room.frames[slot-3]?.mount;
          if (mount) proof.display(room.prints.get(mount), t);
        }
        room.friends.update(t,station>=0&&station<3?1+Math.sign(room.places[station].position.x):station,reduce.matches,room.host.visible,art || !reading ? Math.max(approach,stroll.amount) : 0,artIds.length>3,wings);
        const firstFrame=stage.querySelector<HTMLButtonElement>("[data-first-frame]");
        if(firstFrame){
          const frame=room.friends.assembly?.prop;
          firstFrame.hidden=!(frame?.visible&&room.host.visible&&!reading&&!cut);
          if(!firstFrame.hidden){
            frame.getWorldPosition(anchor).project(camera);
            firstFrame.style.left=(1+anchor.x)*50+"%";
            firstFrame.style.top=(1-anchor.y)*50+"%";
            firstFrame.style.width=Math.max(44,w*.56/camera.right)+"px";
          }
        }
        const shortcut = stage.querySelector<HTMLButtonElement>("[data-proof]");
        if (shortcut) {
          const slot = proof.ready;
          shortcut.hidden = slot < 0 || !room.host.visible;
          if (!shortcut.hidden) {
            proof.card.getWorldPosition(anchor).project(camera);
            shortcut.dataset.proof = artIds[slot];
            shortcut.style.left = (1 + anchor.x) * 50 + "%";
            shortcut.style.top = (1 - anchor.y) * 50 + "%";
            shortcut.style.width = Math.max(44, w * .68 / camera.right) + "px";
          }
        }
      }
      if(room.lodge){
        room.lodge.update(t,station,reduce.matches,!reading && room.host.visible);
        const guide=stage.querySelector<HTMLElement>("[data-guide-quest]");
        if(guide){
          room.lodge.compass.getWorldPosition(anchor);
          anchor.z+=1.11;anchor.project(camera);
          guide.style.left=(1+anchor.x)*50+"%";
          guide.style.top=Math.min(h-56,(1-anchor.y)*h*.5)+"px";
        }
      }
      const viewAngle=spin+(room.fitting?.angle??0);
      if (room.model)
        room.model.rotation.y =
          room.model.rotation.y * (1 - magnify) + viewAngle * magnify;
      if (room.showLook) {
        if (!fitting || portrait) poseAt = -Infinity;
        if(fitting && !portrait) room.showLook.face.rotation.x += .29*(1-Math.cos(viewAngle))*magnify;
        const age = poseAt === -Infinity ? -1 : reduce.matches ? .91 : (now-poseAt)/1000;
        const atRest=!!fitting && !portrait && !pinned && !reduce.matches &&
          !room.fitting?.revealing && !room.fitting?.changing && !turning && !start && magnify>.97 &&
          Math.cos(viewAngle)>.54 && (age<0 || age>=(patSide?1.85:2.38));
        if(!fitting || portrait)gazeX=gazeY=0;
        const reacting=room.showLook.craft.apply(now,reduce.matches,!!fitting && !portrait && !turning && !(start && gesture) && !room.fitting?.changing && age<0);
        room.showLook.idle.apply(t,!reacting && atRest,gazeX,gazeY,night);
        room.showLook.apply(patSide ? -1 : age, compact);
        room.showLook.pat.apply(patSide ? age : -1, patSide);
        room.fitting?.compare(fitting?.together && !portrait ? pinned : "",spin,2*camera.right,now,t,reduce.matches,patSide?-1:age);
      }
      const buttons = stage.querySelectorAll<HTMLElement>("[data-station]");
      if (buttons[3] && room.badge) {
        anchor.copy(room.badge.position);
        anchor.y = -0.12;
        anchor.z += 0.46;
        anchor.project(camera);
        buttons[3].style.left = (1 + anchor.x) * 50 + "%";
        buttons[3].style.top = (1 - anchor.y) * 50 + "%";
      }
      room.places.forEach((place, i) => {
        place.position.y +=
          ((station === i ? 0.24 : 0.08) - place.position.y) * smooth;
        anchor.copy(place.position);
        anchor.y = 0;
        if(room.concert && !compact && i!==1){
          const beside=w/h>1.28;
          anchor.y=beside?1.38:.35;
          anchor.z+=beside?0:.26;
          if(beside)anchor.x+=(i-1)*(1.66+Math.min(2.8,(buttons[i]?.offsetWidth||114)*camera.right/w));
          buttons[i]?.toggleAttribute("data-beside",beside);
        } else if (room.friends && i===room.heroSlot) {
          anchor.y = .91;
          anchor.z += .42;
        } else if (room.friends && h<=530 && w>h) {
          anchor.y=.86;
          anchor.z+=.28;
        } else if (room.lodge && i === 1) anchor.y = 3.85;
        else if (room.procession && i === 1 && !compact) {
          anchor.y = 2.35;
          anchor.z -= .73;
        }
        else anchor.z += i === room.heroSlot ? (compact ? 1.55 : 0.9) : 1.05;
        const label=room.signatures[i];
        const btn = buttons[i];
        const labelWidth=i===room.heroSlot?2.12:1.96;
        label?.display(place,.94,0,labelWidth,artIds[i],wallCredits[i],t,reduce.matches,
          btn && !reading && place.visible && !room.friends?.exchanging(t) && stroll.amount<.1 ? 1 : 0);
        const signed=!!label?.hook.visible;
        if(signed)label.plate.getWorldPosition(anchor);
        anchor.project(camera);
        if(btn){
          btn.toggleAttribute("data-signature",signed);
          if(signed)btn.style.setProperty("--tag-size",Math.max(72,labelWidth*w/(2*camera.right))+"px");
        }
        if (btn) {
          btn.toggleAttribute("data-gifting",!!room.friends?.exchanging(t));
          btn.toggleAttribute("data-guided",room.lodge?.selected===i);
          btn.style.left = (1 + anchor.x) * 50 + "%";
          btn.toggleAttribute("data-above-board",!!room.procession && i === 1 && !compact);
          btn.style.top = room.procession && i === 1 && !compact
            ? Math.max(Math.min(h*.30,115), (1-anchor.y)*h/2-btn.offsetHeight-8)+"px"
            : room.lodge && i === 1
            ? Math.max(66, (1 - anchor.y) * h / 2 - btn.offsetHeight - 8) + "px"
            : (1 - anchor.y) * 50 + "%";
        }
      });
    } else {
      world.outing.play.frame(camera);
      world.moves.forEach((move) => move(t));
      world.visit.bell.show(visiting?world.visit.selected:-1,t,reduce.matches,camera,w,h);
      const bellButton=stage.querySelector<HTMLElement>("[data-paw-bell]");
      if(bellButton)bellButton.toggleAttribute("data-five",world.visit.bell.active(t));
      const hearts=world.outing.mode==="play"?world.outing.play.toy.lit:0;
      if(hearts!==lastHearts){lastHearts=hearts;onHearts(hearts)}
      const aim=catching?world.outing.rally.aim:0;
      if(aim!==lastAim){lastAim=aim;onAim(aim)}
      if(rehearsal){
        const show=world.outing.play.stage;
        const next=show.path+(show.busy?"!":"");
        if(next!==lastShow){lastShow=next;onShow(next)}
      }
      if(painting){
        const card=world.outing.play.paint;
        const next=card.path+(card.busy?"!":card.close?"+":"");
        if(next!==lastPainting){lastPainting=next;onPaint(next)}
      }
      if(boardGame){
        const next=boardGame.turn.path+(boardGame.busy?"!":"");
        if(next!==lastOpening){lastOpening=next;onOpening(next)}
      }
      world.grove.update(t,reduce.matches,camera);
      world.animateRoofs(t, facade ? doorstep : hover, smooth, reduce.matches);
      world.scroll.draw(stage,t,dt,reduce.matches,facade&&doorstep===1&&street>.94&&!cut&&retreat<0&&world.outing.mode==="guide",camera,w,h);
      const easel=world.flags.print;
      const nearPrint=facade&&doorstep===2;
      const artSlot=artIds.indexOf(easel.id);
      const ready=easel.pose(t,reduce.matches,nearPrint,artIds.length,wallCredits[artSlot],nearPrint?street:0,w<h);
      const invite=stage.querySelector<HTMLButtonElement>("[data-bridge-practice]");
      if(invite){
        const table=world.outing.play.practice.root;
        let inviting=false;
        if(table.visible&&table.scale.x>.85&&!cut&&!closePair&&!facade&&retreat<0&&world.outing.mode==="visit"){
          table.getWorldPosition(anchor).project(camera);
          if(Math.abs(anchor.x)<1&&Math.abs(anchor.y)<1){
            inviting=true;
            invite.style.left=(1+anchor.x)*50+"%";
            invite.style.top=(1-anchor.y)*50+"%";
            const side=w/(2*camera.right)*1.34;
            invite.style.width=Math.max(44,side)+"px";
            invite.style.height=Math.max(44,side*.77)+"px";
          }
        }
        invite.hidden=!inviting;
      }
      const print=stage.querySelector<HTMLButtonElement>("[data-porch-print]");
      const crank=stage.querySelector<HTMLButtonElement>("[data-porch-turn]");
      if(print){
        const front=nearPrint&&street>.94;
        const unit=w/(2*camera.right);
        const enabled=!cut&&!closePair&&retreat<0&&artSlot>=0&&!pins[2].disabled;
        const canView=enabled&&ready&&(front||(!facade&&world.outing.mode!=="guide"&&unit>=49&&Math.abs(yaw-world.places[2].rotation.y)<.68));
        print.hidden=!canView;
        if(canView){
          easel.panel.getWorldPosition(anchor).project(camera);
          print.style.left=(1+anchor.x)*50+"%";
          print.style.top=(1-anchor.y)*50+"%";
          print.style.width=Math.max(44,unit*easel.panel.scale.x*.92)+"px";
          print.style.height=Math.max(44,unit*easel.panel.scale.x*.72)+"px";
          print.dataset.porchPrint=easel.id;
          const credit=wallCredits[artSlot];
          const title="View painting"+(credit?" · "+(credit.sample?"Sample · ":"")+credit.title+" · @"+credit.name:"");
          if(print.title!==title){print.title=title;print.setAttribute("aria-label",title)}
        }
        if(crank){
          crank.hidden=!(enabled&&front);
          if(!crank.hidden){
            easel.handle.getWorldPosition(anchor).project(camera);
            crank.style.left=(1+anchor.x)*50+"%";
            crank.style.top=(1-anchor.y)*50+"%";
            crank.style.height=crank.style.width=Math.max(44,unit*.52)+"px";
          }
        }
      }
      const ticket=stage.querySelector<HTMLButtonElement>("[data-festival]");
      const roof=world.festivalRoof;
      roof.update(t,facade&&doorstep===3||ticket?.matches(":hover,:focus-visible")?1:0,reduce.matches);
      if(ticket){
        roof.pedestal.localToWorld(anchor.set(0,.75,0)).project(camera);
        const px=(1+anchor.x)*w/2,py=(1-anchor.y)*h/2;
        const visible=roof.pedestal.visible&&!closePair&&retreat<0&&!cut&&
          (world.outing.mode!=="guide"||doorstep===3&&street>.93)&&px>18&&px<w-18&&py>48&&py<h-24;
        ticket.hidden=!visible;
        if(visible){
          ticket.style.left=px+"px";
          ticket.style.top=py+"px";
          ticket.style.width=ticket.style.height=Math.max(44,.67*w/camera.right)+"px";
        }
      }
      world.openDoors(retreat >= 0 ? retreat : active, world.outing.arrived, reduce.matches ? -1 : hover, travel);

      world.places[0].rotation.y = yaw;
      world.places.forEach((g, i) => {
        if (compact && i) g.position.x = g.userData.homeX + Math.sign(g.userData.homeX) * 0.88 * waterRise;
        // Lower the whole foreground miniature out of frame instead of
        // slicing its walls, the guide and the river with a near plane.
        const nearPair=visiting && !!playSpot.x && !compact;
        const nearHouse=rehearsal||shelter?(i===0||i===4):(painting||garden)?(i===0||i===2):nearPair && (i===0 || i===(playSpot.x<0?2:4));
        const inFront = facade && doorstep % 2 === 1 && i === doorstep + 1;
        const y = nearHouse ? -4.6 : inFront ? -4.6 * T.MathUtils.smoothstep(street, 0.16, 0.72)
          : hover === i && active < 0 && !reduce.matches ? 0.15 : 0;
        g.position.y += (y - g.position.y) * (inFront ? 1 : smooth);
        anchor.copy(g.position);
        const isGoal = i === world.outing.destination;
        pins[i].toggleAttribute("data-goal", isGoal);
        if (isGoal) anchor.y = 3.5;
        else if (!compact && i) {
          // Lift distant labels onto their doorway as the town rotates.
          const depth = anchor.z * Math.cos(yaw) + anchor.x * Math.sin(yaw);
          anchor.y += 0.92 * T.MathUtils.smoothstep(-depth, 1, 3.35);
        }
        const hasEasel = i === 2 && world.outing.exhibit.site.visible;
        const offset = isGoal ? 0 : hasEasel ? 0.47 : i ? 1.98 : 1.58;
        anchor.z += offset * Math.cos(yaw);
        anchor.x += offset * Math.sin(yaw);
        anchor.project(camera);
        if (i === 1 && tracked) {
          const shortcut =
            stage.querySelector<HTMLElement>("[data-quest-trail]");
          if (shortcut && !closePair && !facade && retreat<0 && world.outing.mode!=="guide") {
            const {x,y}=world.flags.letter.frame(camera,g,w,h,t,reduce.matches,
              Number(shortcut.dataset.pull||0),shortcut.matches(":hover,:focus-visible"));
            shortcut.style.left = x+"px";
            shortcut.style.top = y+"px";
          } else world.flags.letter.hide();
        }
        const pin = pins[i];
        pin.style.left = (1 + anchor.x) * 50 + "%";
        pin.style.top = (1 - anchor.y) * 50 + "%";
      });
    }
    if(active>=0) world.flags.letter.hide();
    // Cache the expensive shadow pass between updates.
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = first || now - lastShadow > 120;
    if (renderer.shadowMap.needsUpdate) lastShadow = now;
    finish.render(portrait ? 0 : dark, !room && facade ? street*(1-stepIn) : 0, portrait ? 0 : cut?.mask, crossing?.place,galleryFocus,room||portrait?undefined:world.places);
    if(session?.enabled && session.clock.phase==="done" && session.shot==="posing")
      room?.studyDesk?.machine.shoot(renderer,t,reduce.matches,session.finish);
    meter?.frame(now);
    if (expose && portrait) {
      // Read only the closed studio on its render frame. Never capture DOM or the bedroom.
      const done = expose;
      expose = undefined;
      const ratio = renderer.getPixelRatio();
      const previous = renderer.getSize(new T.Vector2());
      try {
        // Render a square negative independent of device size and restore the live view before paint.
        renderer.setDrawingBufferSize(1024, 1024, 1);
        camera.left = camera.bottom = -2;
        camera.right = camera.top = 2;
        camera.updateProjectionMatrix();
        finish.render(0);
        done(canvas.toDataURL("image/png"));
      } catch {
        done("");
      } finally {
        renderer.setDrawingBufferSize(previous.x, previous.y, ratio);
        camera.right = (2 * w) / frameSize;
        camera.left = -camera.right;
        camera.top = (2 * h) / frameSize;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        finish.render(0);
      }
    }
    if (first) {
      first = false;
      ready();
    }
  }
  frame = requestAnimationFrame(render);
  const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v));
  function scale(d: number) {
    targetZoom = Math.max(0.82, Math.min(2.15, targetZoom + d));
  }
  let strokeSide = 0;
  let gesture: ReturnType<typeof closetGesture>;
  let start: number[] | undefined;
  let wavingAt: {room: NonNullable<typeof room>, index:number, local?:boolean} | undefined;
  const pointers = new Map<number, T.Vector2>();
  function distance() {
    const [a, b] = Array.from(pointers.values());
    return a.distanceTo(b);
  }
  let pinch = 0;
  const ray = new T.Raycaster();
  let checking: number | undefined;
  function moveLamp(e: PointerEvent) {
    const rail = room?.yuki?.rail;
    if (
      !rail?.root.visible ||
      !reading ||
      feed.current?.kind !== "paper" ||
      feed.current.status !== "prepare"
    )
      return;
    ray.setFromCamera(
      new T.Vector2((e.offsetX * 2) / w - 1, 1 - (e.offsetY * 2) / h),
      camera,
    );
    if (checking === undefined && !ray.intersectObject(rail.root, true).length)
      return;
    const leaf = rail.target(ray);
    if (leaf < 0 || leaf === checking) return;
    checking = leaf;
    stage.parentElement
      ?.querySelector<HTMLButtonElement>("[data-leaf='" + leaf + "']")
      ?.click();
  }
  // Raycast only on taps. Dragging remains possible across roofs.
  let lifting=-1, shelfX=0;
  let drawing:number|undefined;
  let recordDrag:"disc"|"sleeve"|undefined;
  let passDrag:"ticket"|"gear"|undefined;
  function shelfRay(e:PointerEvent){
    ray.setFromCamera(new T.Vector2(e.offsetX*2/w-1,1-e.offsetY*2/h),camera);
    return ray;
  }
  function catchObject(e:PointerEvent){
    return world.outing.rally.pick(shelfRay(e),44*camera.right/w);
  }
  function aimBall(){
    const rally=world.outing.rally;
    if(world.outing.mode==="catch")rally.tap(reduce.matches?1:performance.now()/1000);
  }
  function pullCorner(e:PointerEvent){
    const corner=room?.yuki?.letter.corner;
    if(!start || !corner?.held)return;
    corner.move(e.clientX-start[0],e.clientY-start[1],printBounds(w,h).height);
  }
  function wallHit(e:PointerEvent){
    if(!room)return -1;
    const ray=shelfRay(e);
    if(room.caption?.hook.visible && ray.intersectObject(room.caption.hook,true).length)return artIds.indexOf(wallId)-3;
    const frames=room.frames.slice(0,Math.max(0,artIds.length-3));
    const first=ray.intersectObjects(frames.map(f=>f.mount),true)[0];
    return first ? frames.findIndex(f=>!!f.mount.getObjectById(first.object.id)) : -1;
  }
  function benchAction(e:PointerEvent,event:"down"|"move"|"up"){
    const bench=room?.yuki?.bench;
    const paper=feed.current;
    if(!bench?.root.visible || !reading || paper?.kind!=="paper" || !paper.bench)return false;
    const r=shelfRay(e);
    if(event==="down"){
      bench.end();
      if(start)bench.begin(r);
    }
    if(bench.dragging){
      const value=bench.slide(r);
      if(value!==undefined && value!==paper.reveal)paper.bench.adjust(value);
      canvas.style.cursor="grabbing";
    }else{
      const sample=bench.hit(r);
      canvas.style.cursor=sample===4?"grab":sample>=0?"pointer":"default";
      if(event==="up" && start && bench.onPhoto && Math.abs(e.clientX-start[0])>Math.max(35,Math.abs(e.clientY-start[1]))){
        if(paper.bench.compare)paper.bench.compare.flip();
        else paper.bench.browseSample?.(e.clientX<start[0]?1:-1);
      }else if(event==="up" && sample>=0 && start && Math.hypot(e.clientX-start[0],e.clientY-start[1])<8){
        if(sample===7)paper.bench.compare?.flip();
        else if(sample===5)paper.bench.adjust(paper.reveal>.5?0:1);
        else if(sample===6)paper.bench.choose(-1);
        else if(sample<4)paper.bench.choose(sample);
      }
    }
    if(event==="up")bench.end();
    return true;
  }
  let rewind:ReturnType<typeof import("./traceDrag").traceDrag>;
  canvas.onpointerup = (e) => {
    if(reading&&room?.film&&feed.current?.kind==="projector"){
      const booth=room.film;
      const tapped=!!start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<8;
      const r=shelfRay(e);
      if(start&&booth.release(r,tapped)){
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) [data-project]")?.click();
      }else if(tapped&&booth.hit(r)==="pop")booth.pop();
      return;
    }
    if(room?.duel?.score.held && feed.current?.kind==="duel"){
      room.duel.score.release(feed.current,!!start && Math.hypot(e.clientX-start[0],e.clientY-start[1])<8);
      return;
    }
    if(start&&reading&&room?.post&&feed.current?.kind==="mail"){
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){
        const step=dx<0?1:-1;
        const selector=mailStep(feed.current.pick,feed.current.count??0,step);
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) "+selector)?.click();
        return;
      }
    }
    const drag=rewind;
    rewind=undefined;
    if(drag && start && reading && feed.current?.kind==="duel" && drag(e.clientX-start[0],e.clientY-start[1],feed.current))return;
    if(reading&&room?.trolley&&feed.current?.kind==="artistCart"){
      if(start)room.trolley.release(feed.current,shelfRay(e),e.clientX-start[0],e.clientY-start[1]);
      return;
    }
    if(reading&&room?.ledger&&feed.current?.kind==="podium"&&feed.current.book){
      if(start)room.ledger.release(feed.current.book,shelfRay(e),e.clientX-start[0],e.clientY-start[1]);
      return;
    }
    if(reading&&room?.express&&feed.current?.kind==="train"){
      if(start)room.express.release(feed.current,shelfRay(e),e.clientX-start[0],e.clientY-start[1]);
      return;
    }
    if(benchAction(e,"up"))return;
    if(reading&&room?.challenge&&feed.current?.kind==="wheel"){
      if(start)room.challenge.release(shelfRay(e),Math.hypot(e.clientX-start[0],e.clientY-start[1])<8,feed.current,e.timeStamp,reduce.matches);
      return;
    }
    if(active===2 && wallId && !reading && start){
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      stroll.drag(0);
      if(Math.abs(dx)>Math.max(34,Math.abs(dy)))wallTurn(dx<0?1:-1);
      else if(Math.hypot(dx,dy)<8){
        const i=wallHit(e);
        if(i>=0 && artIds[3+i]===wallId)visit(3+i);
        else if(i>=0)wallPick(3+i);
      }
      return;
    }
    const corner=room?.yuki?.letter.corner;
    if(corner?.held){
      pullCorner(e);
      const tapped=start && Math.hypot(e.clientX-start[0],e.clientY-start[1])<7;
      if(corner.release(!!tapped) && start && reading && feed.current?.kind==="paper" && feed.current.print && !feed.current.print.entry)
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) [data-turn-paper]")?.click();
      return;
    }
    if(room?.duel?.curtain.held){
      const tap=start && Math.hypot(e.clientX-start[0],e.clientY-start[1])<8;
      if(start && reading && feed.current?.kind==="duel" && feed.current.lesson &&
        room.duel.curtain.release(shelfRay(e),!!tap))
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) [data-lesson-rail]")?.click();
      room.duel.curtain.cancel();
      return;
    }
    if(active<0&&world.outing.mode==="catch"){
      if(!start)return;
      const target=catchObject(e);
      const tap=Math.hypot(e.clientX-start[0],e.clientY-start[1])<10;
      if(target===2 && tap)aimBall();
      else if((dragBall||tap)&&target>=0&&target<2)throwTo(target+4);
      else if(dragBall&&!tap){
        if(world.outing.rally.aim)aimBall();
      }else if(tap&&target<0){
        if(world.outing.rally.aim)world.outing.rally.preview(0,reduce.matches?1:performance.now()/1000);
        else playOutside("visit","");
      }
      dragBall=false;
      return;
    }
    if(active<0&&world.outing.mode==="rain"){
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<12)
        playRain(world.outing.duet.pick(shelfRay(e)));
      return;
    }
    if (closeup && gesture) return;
    if(atBrook&&steering){
      steering=false;
      const point=shelfRay(e).ray.intersectPlane(waterPlane,steerPoint);
      if(point)world.brook.touch(point.x,point.z,reduce.matches?1:performance.now()/1000,reduce.matches);
      return;
    }
    if(active<0&&world.outing.mode==="rehearse"){
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<13)
        cue(world.outing.play.stage.hit(shelfRay(e)));
      start=undefined;
      return;
    }
    if(active<0&&world.outing.mode==="paint"){
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<13)
        pickPaint(world.outing.play.paint.hit(shelfRay(e)));
      return;
    }
    if(active<0&&world.outing.chess){
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<12)
        moveChess(world.outing.chess.hit(shelfRay(e)));
      return;
    }
    if(reading&&feed.current?.kind==="jam"&&room?.easel){
      room.easel.fitting?.release(e.pointerId,e.clientX,e.clientY);
      if(drawing===e.pointerId){feed.current.pad?.end();drawing=undefined}
      return;
    }
    if(recordDrag&&start&&room?.records&&feed.current?.kind==="record"){
      const dx=e.clientX-start[0],dy=e.clientY-start[1], d=feed.current;
      const tap=Math.hypot(dx,dy)<10;
      room.records.drag(0);
      if(recordDrag==="disc"){
        if(tap||(!d.page&&dy>26)||(d.page&&dy< -26))d.select(d.page?0:1);
      }else if(tap||Math.abs(dx)>35){
        d.select(!tap&&dx>0?Math.max(0,d.page-1):(d.page+1)%(d.pages.length+1));
      }
      recordDrag=undefined;
      return;
    }
    if(passDrag&&start&&feed.current?.kind==="ticket"&&room?.counter){
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      const back=feed.current.back;
      const prev=back?"[data-pass-prev]":"[data-prev-ticket]";
      const next=back?"[data-pass-next]":"[data-next-ticket]";
      const action=passDrag==="gear"?(dx < -18||dy < -18?prev:next):
        Math.abs(dx)>Math.max(36,Math.abs(dy))?(dx<0?next:prev):
        (Math.hypot(dx,dy)<10||Math.abs(dy)>38)?"[data-flip-ticket]":"";
      room.counter.drag(0);
      passDrag=undefined;
      if(action)stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) "+action)?.click();
      return;
    }
    if (room?.artist?.holder.visible && feed.current?.kind==="art" && start) {
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      const note=feed.current.note;
      if(note?.open&&Math.hypot(dx,dy)<8&&room.artist.signature(shelfRay(e))){
        const open=stage.parentElement?.querySelector<HTMLButtonElement>("[data-artist-cart]");
        if(open){open.click();return}
      }
      if(Math.hypot(dx,dy)<8 && shelfRay(e).intersectObject(room.artist.holder,true).some(hit=>{
        const face=room!.artist!.paper.visible?room!.artist!.paper:room!.artist!.plate;
        return !!face.getObjectById(hit.object.id);
      })){
        stage.parentElement?.querySelector<HTMLElement>("[data-read-note]")?.click();
        return;
      }
      if(note?.open){
        if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy))stage.parentElement?.querySelector<HTMLButtonElement>(dx<0?"[data-note-next]":"[data-note-prev]")?.click();
        return;
      }
    }
    if(patting>=0){
      patting=-1;
      return;
    }
    if(wavingAt){
      const seat=wavingAt;
      wavingAt=undefined;
      if(start && seat.room===room && reading && feed.current?.kind==="duel" && (seat.local ? room?.duel?.wings.root.visible : feed.current.seat) && !feed.current.reel){
        const dx=e.clientX-start[0],dy=e.clientY-start[1];
        if(Math.hypot(dx,dy)<7 || (dy < -18 && -dy>Math.abs(dx))){
          if(seat.local){seat.room.duel?.wings.raise(seat.index);return}
          const control=stage.parentElement?.querySelector<HTMLButtonElement>("[data-wave]");
          if(control?.hasAttribute("data-exhibition"))seat.room.duel?.beginWave(seat.index);
          control?.click();
        }
      }
      return;
    }
    if(world.outing.play.release(true))return;
    if(reading&&room?.memory&&feed.current?.kind==="keepsake"){
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<10)room.memory.hit(shelfRay(e),feed.current);
      return;
    }
    if(reading&&room?.talk&&feed.current?.kind==="ama"){
      if(start)room.talk.release(shelfRay(e),feed.current,Math.hypot(e.clientX-start[0],e.clientY-start[1])<10);
      return;
    }
    if(reading&&room?.trail&&feed.current?.kind==="hunt"){
      if(start)room.trail.release(shelfRay(e),feed.current,Math.hypot(e.clientX-start[0],e.clientY-start[1])<10);
      return;
    }
    if(reading&&room?.ride&&feed.current?.kind==="carousel"){
      if(!start)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      if(Math.abs(dx)>Math.max(37,Math.abs(dy)))feed.current.turn(dx<0?1:-1);
      else if(Math.hypot(dx,dy)<8)room.ride.hit(shelfRay(e),feed.current,reduce.matches?1:performance.now()/1000);
      return;
    }
    if(reading && room?.atlas && feed.current?.kind==="fold"){
      if(start){
        const dx=e.clientX-start[0],dy=e.clientY-start[1],d=feed.current;
        if(Math.hypot(dx,dy)<9)room.atlas.hit(shelfRay(e),d);
        else if(Math.abs(dx)>Math.max(36,Math.abs(dy)))d.select((d.active+(dx<0?1:2))%3);
      }
      return;
    }
    if(reading && room?.mural && feed.current?.kind==="mosaic"){
      if(!start)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      const rotation=room.mural.stop();
      if(rotation && Math.hypot(dx,dy)>8)feed.current.cycle(rotation);
      else if(Math.abs(dx)>Math.max(37,Math.abs(dy)))feed.current.cycle(dx<0?1:-1);
      else if(Math.hypot(dx,dy)<8)room.mural.hit(shelfRay(e),feed.current);
      return;
    }
    if(reading && room?.display && feed.current?.kind==="shelf"){
      if(start){
        const dx=e.clientX-start[0],dy=e.clientY-start[1],to=room.display.target(shelfRay(e));
        if (feed.current.inspect) { if (Math.hypot(dx,dy)<8) feed.current.pick(-1); }
        else if(Math.hypot(dx,dy)<8)feed.current.pick(to);
        else if(lifting>=0)feed.current.drop(lifting,to);
        else if(Math.abs(dx)>Math.max(40,Math.abs(dy)))feed.current.cycle(dx<0?1:-1);
      }
      room.display.end();lifting=-1;return;
    }
    if (reading && feed.current?.kind === "duel" && feed.current.reel) {
      if (!start || !room?.duel) return;
      const dx=e.clientX-start[0], dy=e.clientY-start[1];
      ray.setFromCamera(new T.Vector2((e.offsetX*2)/w-1,1-(e.offsetY*2)/h), camera);
      const reel=feed.current.reel;
      const pick=room.duel.reel.strip(ray,reel.marks);
      if(pick>=0 && Math.hypot(dx,dy)<8){reel.select(pick);return;}
      const action=Math.abs(dx)>Math.max(34,Math.abs(dy))
        ? dx<0?"next":"prev"
        : Math.hypot(dx,dy)<8 ? room.duel.reel.hit(ray) : undefined;
      if(action) stage.parentElement?.querySelector<HTMLButtonElement>("[data-reel='"+action+"']")?.click();
      return;
    }
    if (start && world.outing.mode === "hang" && artIds.length > (world.outing.exhibit.id ? 1 : 0)) {
      const dx = e.clientX - start[0];
      if (Math.abs(dx) > Math.max(43, Math.abs(e.clientY - start[1]))) {
        swapPrint(dx < 0 ? 1 : -1);
        return;
      }
    }
    if (start && reading && feed.current?.kind === "line" && room?.notices) {
      const dx = e.clientX - start[0];
      const roll=room.notices.roll;
      const cord=room.notices.cord;
      if(cord.held){
        const dy=e.clientY-start[1];
        cord.move(dy,.81*w/(2*camera.right));
        const step=cord.release(Math.hypot(dx,dy)<9);
        if(step)stage.parentElement?.querySelector<HTMLButtonElement>(step>0?"[data-line-next]":"[data-line-prev]")?.click();
        return;
      }
      if(roll.held){
        if(roll.release(reduce.matches?1:performance.now()/1000,Math.hypot(dx,e.clientY-start[1])<9))
          stage.parentElement?.querySelector<HTMLButtonElement>("[data-pull-kit]")?.click();
        return;
      }
      if (Math.abs(dx) > Math.max(36, Math.abs(e.clientY - start[1]))) {
        stage.parentElement
          ?.querySelector<HTMLButtonElement>(
            dx < 0 ? "[data-line-next]" : "[data-line-prev]",
          )
          ?.click();
        return;
      }
      if (Math.hypot(dx, e.clientY - start[1]) > 6) return;
      ray.setFromCamera(
        new T.Vector2((e.offsetX * 2) / w - 1, 1 - (e.offsetY * 2) / h),
        camera,
      );
      if(roll.hit(ray)==="toy"){
        stage.parentElement?.querySelector<HTMLButtonElement>("[data-toy-action]")?.click();
        return;
      }
      const sign=room.notices.signs.hit(ray);
      if(sign){
        stage.parentElement?.querySelector<HTMLButtonElement>(sign==="gallery"?"[data-line-gallery]":"[data-line-open]")?.click();
        return;
      }
      const charm=room.notices.charms.hit(ray);
      if(charm){
        stage.parentElement?.querySelector<HTMLButtonElement>("[data-line-route='"+charm+"']")?.click();
        return;
      }
      const c = room.notices.pick(ray);
      if (c)
        stage.parentElement
          ?.querySelector<HTMLButtonElement>(
            "[data-line-item='" + c.index + "']",
          )
          ?.click();
      return;
    }
    if(start && feed.current?.kind==="paper" && feed.current.print){
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      if(Math.abs(dx)>Math.max(39,Math.abs(dy))){
        stage.parentElement?.querySelector<HTMLButtonElement>(dx<0?"[data-quest-next]":"[data-quest-prev]")?.click();
        return;
      }
    }
    if (checking !== undefined) {
      moveLamp(e);
      checking = undefined;
      return;
    }
    if (start && reading && feed.current?.kind === "album") {
      const dx = e.clientX - start[0];
      if (Math.abs(dx) > Math.max(38, Math.abs(e.clientY - start[1]))) {
        stage.parentElement
          ?.querySelector<HTMLButtonElement>(
            dx < 0 ? "[data-page-next]" : "[data-page-prev]",
          )
          ?.click();
        return;
      }
    }
    if (
      start &&
      active === 2 &&
      reading &&
      feed.current?.kind === "art" &&
      !feed.current.zoom &&
      !feed.current.lens &&
      Math.abs(e.clientX - start[0]) > Math.abs(e.clientY - start[1]) &&
      Math.abs(e.clientX - start[0]) > 48
    ) {
      stage.parentElement
        ?.querySelector<HTMLButtonElement>(
          e.clientX < start[0] ? "[data-next-art]" : "[data-prev-art]",
        )
        ?.click();
      return;
    }
    if (!start || Math.hypot(start[0] - e.clientX, start[1] - e.clientY) > 6)
      return;
    ray.setFromCamera(
      new T.Vector2((e.offsetX / w) * 2 - 1, 1 - (e.offsetY / h) * 2),
      camera,
    );
    if(reading&&room?.counter&&feed.current?.kind==="ticket"&&!feed.current.back&&ray.intersectObject(room.counter.boba.actor,true).length){
      stage.parentElement?.querySelector<HTMLButtonElement>("[data-train]")?.click();
      return;
    }
    if (closeup && portrait) {
      const dial = portrait.knobs.findIndex(
        (knob) => ray.intersectObject(knob, true).length > 0,
      );
      if (dial >= 0)
        stage
          .querySelector<HTMLButtonElement>(
            dial ? "[data-shutter]" : "[data-setting=pose]",
          )
          ?.click();
      return;
    }
    if (closeup && room?.tools && !portrait) {
      const { mirror, camera: mini } = room.tools;
      const code =
        mirror.visible && (room.fitting?.hitPinned(ray) || ray.intersectObject(mirror, true).length)
          ? "mirror"
          : mini.visible && ray.intersectObject(mini, true).length
            ? "photo"
            : "";
      if (code)
        stage
          .querySelector<HTMLButtonElement>("[data-tool='" + code + "']")
          ?.click();
      else if (room.showLook) {
        const hit=room.showLook.hit(ray);
        if(hit){
          const joint=room.showLook.craft.joint(hit.object);
          if(joint>=0) detailShell(joint);
          else poseShell();
        } else if(room.showLook.craft.haloHit(ray))detailShell();
      }
      return;
    }
    if (
      reading &&
      room?.bookmark?.clip.visible &&
      feed.current?.kind === "art" &&
      ray.intersectObject(room.bookmark.clip, true).length
    ) {
      stage.parentElement
        ?.querySelector<HTMLButtonElement>("[data-clip-art]")
        ?.click();
      return;
    }
    if (reading && room?.scrapbook && feed.current?.kind === "album") {
      room.scrapbook.sides.some(({ page, tab }, i) => {
        const selector = ray.intersectObject(tab, true).length
          ? i
            ? "[data-page-next]"
            : "[data-page-prev]"
          : ray.intersectObject(page, true).length
            ? "[data-open-print='" + i + "']"
            : "";
        if (selector)
          stage.parentElement
            ?.querySelector<HTMLButtonElement>(selector)
            ?.click();
        return !!selector;
      });
      return;
    }
    if (reading && room?.post && feed.current?.kind === "mail") {
      const { seals, folders } = room.post;
      if(ray.intersectObject(room.post.crank,true).length){
        const target=mailStep(feed.current.pick,feed.current.count??0,1);
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) "+target)?.click();
        return;
      }
      if(feed.current.explore && room.post.hit(ray)){
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) [data-visit-mail]")?.click();
        return;
      }
      const index = seals.findIndex(
        (seal) => ray.intersectObject(seal, true).length > 0,
      );
      const selector =
        index >= 0
          ? "[data-seal='" + index + "']"
          : feed.current.id &&
              (ray.intersectObject(folders[feed.current.pick], true).length || ray.intersectObject(room.post.tab,true).length)
            ? "[data-open-letter]"
            : "";
      if (selector)
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("main:not([hidden]) " + selector)
          ?.click();
      return;
    }
    if (
      reading &&
      active === 0 &&
      room?.model &&
      ray.intersectObject(room.model, true).length
    ) {
      stage.parentElement
        ?.querySelector<HTMLButtonElement>("main:not([hidden]) .journal-pet")
        ?.click();
      return;
    }
    if (room?.yuki && reading && feed.current?.kind === "paper") {
      const y = room.yuki;
      const click = (selector: string) =>
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("main:not([hidden]) " + selector)
          ?.click();
      const postAction = y.post.action(feed.current,ray);
      if(postAction){
        if(postAction==="guide") feed.current.draft?.guide?.();
        else click(postAction);
        return;
      }
      if (y.draft.root.visible && feed.current.draft) {
        if(feed.current.leaf===1 && (ray.intersectObject(y.pic,true).length || (y.draft.tray.visible && ray.intersectObject(y.draft.tray,true).length))){
          click("[data-open-bench]");
          return;
        }
        const tap = y.draft.hit(ray);
        if (tap === "photo") {
          click("[data-leaf='1']");
          return;
        }
        if (tap === "guide" || ray.intersectObject(y.pet.actor,true).length) {
          feed.current.draft.guide?.();
          return;
        }
      }
      if(feed.current.print && y.letter.root.visible){
        if(feed.current.status==="read" && feed.current.print.prepare && y.letter.hitPencil(ray))click("[data-prepare-entry]");
        else if(feed.current.status==="read" && y.letter.hitSeal(ray))click(".tie-ribbon");
        else if(ray.intersectObject(y.sheet,true).length)click(feed.current.print.entry?"[data-open-entry]":"[data-turn-paper]");
        return;
      }
      if (
        y.ballot.root.visible &&
        ray.intersectObject(y.ballot.root, true).length
      )
        click("[data-place-ballot]");
      else if (ray.intersectObject(y.sheet, true).length)
        click("[data-turn-paper]");
      return;
    }
    if (
      room?.duel &&
      reading &&
      feed.current?.kind === "duel" &&
      feed.current.lesson
    ) {
      const lesson=feed.current.lesson;
      const block=room.duel.blocks.pick(ray);
      if(block>=0){
        lesson.select?.(block===4?lesson.round+1:block);
        return;
      }
      if(lesson.revealed)return;
      if (room.duel.switchKnight(ray, lesson.source)) {
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("[data-knight]")
          ?.click();
        return;
      }
      const index = room.duel.select(ray);
      if (index >= 0)
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("[data-guess='" + index + "']")
          ?.click();
      return;
    }
    if (reading && room?.duel?.wings.root.visible && feed.current?.kind==="duel") {
      const seat = room.duel.wings.hit(ray);
      if (seat >= 0) { feed.current.joinSeat?.(seat); return; }
    }
    if (
      room?.duel &&
      reading &&
      feed.current?.kind === "duel" &&
      feed.current.seat && !feed.current.reel
    ) {
      if(room.duel.souvenir.hit(ray)){feed.current.greetFan?.();return}
      if(room.duel.relay.hit(ray)){
        const selected = feed.current.spectator ?? -1;
        feed.current.chooseSeat?.(((selected<0?2:selected)+1)%room.duel.fans.length);
        return;
      }
      const index = pickSeat(room.duel.fans,ray);
      if (index >= 0) {
        if(feed.current.spectator===index)feed.current.focusFan?.(index);
        else feed.current.chooseSeat?.(index);
        return;
      }
    }
    if (
      room?.duel &&
      reading &&
      feed.current?.kind === "duel" &&
      feed.current.paused &&
      feed.current.game === "Chess" &&
      room.duel.inspectHit(ray)
    ) {
      stage.parentElement
        ?.querySelector<HTMLButtonElement>("[data-inspect-move]")
        ?.click();
      return;
    }
    if(room?.studyDesk&&reading){
      const {body,print}=room.studyDesk.machine;
      if(print.visible && ray.intersectObject(print,true).length){
        stage.parentElement?.querySelector<HTMLAnchorElement>("[data-save-study]")?.click();
        return;
      }
      if(ray.intersectObject(body,true).length){
        const page=stage.parentElement;
        (page?.querySelector<HTMLElement>("[data-study-shutter],[data-save-study]") ?? page?.querySelector<HTMLElement>(".quiet-room [data-turn-glass]"))?.click();
        return;
      }
      if(!print.visible){
        const friend=room.studyDesk.friends.findIndex(f=>ray.intersectObject(f.pet.actor,true).length);
        if(friend>=0){
          stage.parentElement?.querySelector<HTMLButtonElement>('[data-pose-study="'+friend+'"]')?.click();
          return;
        }
      }
    }
    if(room?.studyDesk&&reading&&ray.intersectObject(room.studyDesk.axis,true).length){
      stage.parentElement?.querySelector<HTMLButtonElement>("[data-turn-glass]")?.click();
      return;
    }
    if (room?.lights && reading) {
      const encore=stage.parentElement?.querySelector<HTMLButtonElement>("[data-duet]");
      if(encore){
        const {lumi,boba,duet}=room.lights;
        const targets=[lumi.actor,boba.actor,duet.gem].filter(g=>g.visible);
        if(ray.intersectObjects(targets,true).length)encore.click();
        return;
      }
      const dials = room.lights.lamps.map((l) => l.dial);
      const hit = ray.intersectObjects(dials, true)[0];
      const n = dials.findIndex((g) => hit && g.getObjectById(hit.object.id));
      if (n >= 0)
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("[data-lamp='" + n + "']")
          ?.click();
      return;
    }
    if (room?.bracket && reading) {
      if (room.bracket.cup && ray.intersectObject(room.bracket.cup, true).length) {
        stage.parentElement?.querySelector<HTMLButtonElement>("[data-cup-encore]")?.click();
        return;
      }
      const n = room.bracket.hit(ray);
      if (n >= 0)
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("[data-branch='" + n + "']")
          ?.click();
      return;
    }
    if (room?.podium && reading) {
      if (!room.podium.root.visible) return;
      if(room.podium.register.visible&&ray.intersectObject(room.podium.register,true).length){
        stage.parentElement?.querySelector<HTMLButtonElement>("[data-rank-book]")?.click();
        return;
      }
      if (room.bell?.hit(ray)) {
        stage.parentElement?.querySelector<HTMLButtonElement>("[data-preview-bell]")?.click();
        return;
      }
      const seats = room.podium.seats.map((s) => s.seat);
      const hit = ray.intersectObjects(seats, true).find(({object}) => {
        for(let node:T.Object3D|null=object;node;node=node.parent) if(!node.visible)return false;
        return true;
      });
      const banner = ray.intersectObjects(room.podium.flags.map(f=>f.flag),true)[0];
      if(banner && (!hit || banner.distance < hit.distance)){
        stage.parentElement?.querySelector<HTMLButtonElement>("[data-change-game]")?.click();
        return;
      }
      const i = seats.findIndex((s) => hit && s.getObjectById(hit.object.id));
      if (
        i >= 0 &&
        hit &&
        room.podium.seats[i].reel.visible &&
        room.podium.seats[i].reel.getObjectById(hit.object.id)
      ) {
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("[data-podium-replay]")
          ?.click();
        return;
      }
      if (i >= 0)
        stage.parentElement
          ?.querySelector<HTMLButtonElement>('[data-podium="' + i + '"]')
          ?.click();
      return;
    }
    if (reading && active === 2) {
      if (room?.lens?.hit(ray)) {
        stage.parentElement?.querySelector<HTMLButtonElement>("main:not([hidden]) .pick-lens")?.click();
        return;
      }
      if (room?.guide && ray.intersectObject(room.guide.root, true).length) {
        stage.parentElement
          ?.querySelector<HTMLButtonElement>("[data-lantern]")
          ?.click();
        return;
      }
      if (feed.current?.kind === "art" && feed.current.lens) {
        room?.lens?.move(
          (e.offsetX * 2) / w - 1,
          1 - (e.offsetY * 2) / h,
          camera,
        );
        return;
      }
      if (feed.current?.kind === "art" && !feed.current.zoom) {
        const uv = inspected && ray.intersectObject(inspected,false)[0]?.uv;
        if (!uv || !inspected?.material.map?.image || artKey !== feed.current.id) return;
        if (feed.current.stop && feed.current.note) {
          stage.parentElement?.querySelector<HTMLButtonElement>("[data-walk] [data-read-note]")?.click();
          return;
        }
        panArt = uv.x - .5;
        tiltArt = uv.y - .5;
      }
      stage.parentElement
        ?.querySelector<HTMLButtonElement>("main:not([hidden]) [data-zoom]")
        ?.click();
      return;
    }
    if (reading || closeup || (active >= 0 && !room)) return;
    if (room) {
      const fan=room.concert?.pick(ray)??-1;
      if(fan>=0){cheer(fan===room.concert?.fans.length?undefined:fan);return}
      const print = room.friends?.proof.pick(ray) ?? -1;
      if (print >= 0) { visit(print); return; }
      if(room.friends?.guide.hit(ray)||room.sketchbook?.hit(ray)){
        stage.querySelector<HTMLButtonElement>(".walk-wall")?.click();
        return;
      }
      if(room.friends?.hit(ray)){giveFlower();return}
      if(room.lodge?.hit(ray)){askYuki();return}
      if (room.procession?.hit(ray)) {
        stage.querySelectorAll<HTMLButtonElement>("[data-station]")[3]?.click();
        return;
      }
      const walls = room.frames
        .slice(0, Math.max(0, artwork.length - 3))
        .map((f) => f.mount);
      const reliefs = room.reliefs.filter(r=>r.mount.visible);
      let obj = ray.intersectObjects([...room.places, ...walls,...reliefs.map(r=>r.mount)], true)[0]
        ?.object;
      if(obj){
        const toy = reliefs.find(r=>r.mount.getObjectById(obj!.id));
        if(toy){toy.wind(reduce.matches?1:performance.now()/1000,reduce.matches);return}
      }
      while (obj && obj.parent !== room.root && !walls.includes(obj as T.Group))
        obj = obj.parent;
      const picture = walls.indexOf(obj as T.Group);
      if (picture >= 0) {
        visit(picture + 3);
        return;
      }
      while (obj && obj.parent !== room.root) obj = obj.parent;
      if (obj)
        stage
          .querySelectorAll<HTMLButtonElement>("[data-station]")
          [room.places.indexOf(obj as T.Group)]?.click();
      return;
    }
    if (
      world.flags.ribbon.visible &&
      ray.intersectObject(world.flags.ribbon, true).length
    ) {
      stage.querySelector<HTMLButtonElement>("[data-quest-trail]")?.click();
      return;
    }
    if(atBrook){
      if(world.brook.skiff.hit(ray)){world.brook.skiff.blossom(reduce.matches?1:performance.now()/1000);return}
      const point=ray.ray.intersectPlane(waterPlane,new T.Vector3());
      if(point)world.brook.touch(point.x,point.z,reduce.matches?1:performance.now()/1000,reduce.matches);
      return;
    }
    const outing = world.outing;
    if (season===4 && outing.mode==="visit" && world.visit.selected<0 &&
      (ray.intersectObject(outing.shade,true).length || ray.intersectObject(outing.stand,true).length)) {
      playOutside("rain","Bubble");
      return;
    }
    if(outing.mode==="visit"&&outing.play.stage.root.visible&&ray.intersectObject(outing.play.stage.root,true).length){
      playOutside("rehearse","Bubble");return;
    }
    if(outing.mode==="visit"&&outing.play.paint.root.visible&&ray.intersectObject(outing.play.paint.root,true).length){
      playOutside("paint","Sprout");return;
    }
    if(outing.mode==="visit"||outing.mode==="play"){
      if(outing.mode==="play"&&(outing.play.toy.hit(ray)||outing.play.affection.archHit(ray))){
        windToy();
        return;
      }
      const side=outing.play.gift.pick(ray);
      if(side && (outing.mode==="visit"||outing.play.pair===0)){
        if(outing.mode==="visit")playOutside("play","Sprout");
        shareBouquet(side);
        return;
      }
      const j=outing.play.hit(ray);
      if(j>=0){
        if(outing.play.pair!==j)playOutside("play",world.residents[2*j].userData.shell);
        else playTogether();
        return;
      }
      if(outing.mode==="play"){
        const pair=outing.play.pair;
        const side = [0,1].find(n => ray.intersectObject(world.residents[2*pair+n],true).length > 0);
        if (side !== undefined) {
          sendHeart(side);
          return;
        }
      }
    }
    if (
      outing.mode === "visit" &&
      outing.exhibit.site.visible &&
      !pins[2]?.disabled &&
      ray.intersectObject(outing.exhibit.frame, true).length
    ) {
      playOutside("hang", "Sprout");
      return;
    }
    if (outing.mode === "hang") {
      if (
        artIds.length > (outing.exhibit.id ? 1 : 0) &&
        ray.intersectObject(outing.exhibit.shelf, true).length
      ) {
        swapPrint(1);
        return;
      }
      const t = reduce.matches ? 1 : performance.now() / 1000;
      for (let n = 0; n < 2; n++)
        if (ray.intersectObject(world.residents[n], true).length) {
          outing.exhibit.greet(n, t);
          return;
        }
      if (ray.intersectObject(outing.exhibit.frame, true).length) {
        const index = artIds.indexOf(outing.exhibit.id);
        if (index >= 0 && !pins[2]?.disabled) visit(index);
        else if (artIds.length) swapPrint(1);
        return;
      }
    }
    if (outing.toy.visible && ray.intersectObject(outing.toy, true).length) {
      playOutside("catch",outing.toy.position.x<0?"Ember":"Volt");
      return;
    }
    let person = ray.intersectObjects(world.residents, true)[0]?.object;
    if (person) {
      while (person.parent && person.parent !== world.root)
        person = person.parent;
      playOutside("visit",person.userData.shell);
      return;
    }
    playOutside("visit", "");
    let hit = ray.intersectObjects(world.places.filter(g => g.position.y > -0.35), true)[0]?.object;
    while (hit && hit.parent !== world.root) hit = hit.parent;
    if (hit) pins[world.places.indexOf(hit as T.Group)]?.click();
    else {
      const point = ray.ray.intersectPlane(waterPlane, new T.Vector3());
      if (point && world.brook.touch(point.x, point.z, reduce.matches ? 1 : performance.now()/1000, reduce.matches))
        watchBrook(true, Math.sign(point.z));
      else {
        const tree=world.grove.pick(ray);
        if(tree)world.grove.shake(tree,reduce.matches?1:performance.now()/1000,reduce.matches);
      }
    }
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    start =
      pointers.size === 1
        ? [
            e.clientX,
            e.clientY,
            closeup
              ? spin
              : reading && active === 2
                ? panArt
                : room
                  ? turn
                  : panX,
            reading && active === 2 ? tiltArt : panZ,
          ]
        : undefined;
    if(reading&&room?.talk&&feed.current?.kind==="ama"){
      room.talk.cancel();
      if(start)room.talk.begin(shelfRay(e),feed.current);
      return;
    }
    if(reading&&room?.trail&&feed.current?.kind==="hunt"){
      room.trail.cancel();
      if(start)room.trail.begin(shelfRay(e),feed.current);
      return;
    }
    if(reading&&room?.film&&feed.current?.kind==="projector"){
      room.film.cancel();
      if(start)room.film.begin(shelfRay(e));
      return;
    }
    if(start&&reading&&room?.duel&&feed.current?.kind==="duel"&&room.duel.score.begin(shelfRay(e),e.clientX,feed.current))return;
    if(reading&&room?.trolley&&feed.current?.kind==="artistCart"){
      room.trolley.drag(0);
      return;
    }
    if(reading&&room?.ledger&&feed.current?.kind==="podium"&&feed.current.book){
      if(start)room.ledger.begin(shelfRay(e));else room.ledger.cancel();
      return;
    }
    if(reading&&room?.express&&feed.current?.kind==="train"){
      room.express.cancel();
      return;
    }
    if(benchAction(e,"down"))return;
    if(reading&&room?.challenge&&feed.current?.kind==="wheel"){
      room.challenge.cancel();
      if(start&&!feed.current.decision)room.challenge.begin(shelfRay(e),e.timeStamp);
      return;
    }
    if (room?.notices && reading && feed.current?.kind==="line"){
      if(start){
        const ray=shelfRay(e);
        if(!room.notices.cord.begin(ray))room.notices.roll.begin(ray,e.clientY);
      }
      else room.notices.roll.cancel(reduce.matches?1:performance.now()/1000);
    }
    if (start && room?.friends && !reading && !reduce.matches) {
      const pick = shelfRay(e);
      const hit = pick.intersectObjects([...room.pictureLights.keys()], true)[0];
      if (hit && !room.friends.hit(pick) && room.friends.proof.pick(pick) < 0) {
        let item: T.Object3D | null = hit.object;
        while (item && !room.pictureLights.has(item as T.Group)) item = item.parent;
        if (item) room.pictureLights.get(item as T.Group)?.touch(hit.point, performance.now()/1000);
      }
    }
    rewind=start && reading && feed.current?.kind==="duel"?room?.duel?.dragMove(shelfRay(e),camera,w,h,feed.current):undefined;
    if(room?.duel){
      room.duel.curtain.cancel();
      if(start && reading && feed.current?.kind==="duel" && feed.current.lesson)
        room.duel.curtain.begin(shelfRay(e));
    }
    if(room?.yuki){
      const corner=room.yuki.letter.corner;
      corner.cancel();
      if(start && reading && feed.current?.kind==="paper" && feed.current.print && !feed.current.print.entry)
        corner.begin(shelfRay(e));
    }
    dragBall=!!start && active<0 && world.outing.mode==="catch" && catchObject(e)===2;
    gesture=undefined;
    strokeSide=0;
    if(start && closeup && !portrait && room?.showLook){
      const hit=room.showLook.hit(shelfRay(e));
      if(hit)strokeSide=room.showLook.face.worldToLocal(hit.point.clone()).x<0?-1:1;
    }
    if(reading&&feed.current?.kind==="jam"&&room?.easel){
      if(pointers.size>1)return;
      const jam=feed.current,desk=room.easel,r=shelfRay(e);
      if(jam.fitting){desk.fitting?.begin(e.pointerId,e.clientX,e.clientY);return}
      if(jam.tryOn&&r.intersectObject(desk.artist.actor,true).length){jam.tryOn();return}
      if(!jam.open){if(r.intersectObject(desk.tin,true).length)jam.unlock();return}
      if(r.intersectObject(desk.stamp,true).length){jam.pad?.stencil(jam.ink);return}
      if(r.intersectObject(desk.eraser,true).length){jam.pad?.undo();return}
      const i=desk.pens.findIndex(p=>r.intersectObject(p,true).length);
      if(i>=0){jam.pick(i);return}
      const point=desk.point(r);
      if(point&&jam.pad){drawing=e.pointerId;jam.pad.begin(jam.ink,point)}
      return;
    }
    patting=-1;
    if(start && active<0 && world.visit.selected>=0){
      const i=world.visit.selected;
      if(shelfRay(e).intersectObject(world.residents[i],true).length){
        patting=i;
        pat();
      }
    }
    wavingAt=undefined;
    if(start && reading && room?.duel?.wings.root.visible){
      const index=room.duel.wings.flagAt(shelfRay(e));
      if(index>=0)wavingAt={room,index,local:true};
    }
    if(start && reading && room?.duel && feed.current?.kind==="duel" && feed.current.seat && !feed.current.reel){
      const pick=shelfRay(e);
      const passing=room.duel.relay.hit(pick)||room.duel.souvenir.hit(pick);
      let index=passing?-1:room.duel.fans.findIndex(({flag})=>pick.intersectObject(flag,true).length);
      if(!passing && index<0 && (compact || e.pointerType==="touch") && pickSeat(room.duel.fans,pick)<0)
        index=nearestFlag(room.duel.fans,camera,e.offsetX,e.offsetY,w,h);
      if(index>=0)wavingAt={room,index};
    }
    if(world.outing.mode==="play"){
      if(start)world.outing.play.hold(shelfRay(e));
      else world.outing.play.release();
    }
    if(reading && room?.display && feed.current?.kind==="shelf"){
      shelfX=e.clientX;
      lifting=start && !feed.current.inspect?room.display.target(shelfRay(e)):-1;
      if(!feed.current.objects[lifting])lifting=-1;
      room.display.end();
    }
    if(reading && room?.mural && feed.current?.kind==="mosaic" && feed.current.compare && feed.current.active<0 && start)room.mural.start(shelfRay(e));
    passDrag=undefined;
    recordDrag=start&&reading&&feed.current?.kind==="record"?room?.records?.hit(shelfRay(e)):undefined;
    if(start&&reading&&room?.counter&&feed.current?.kind==="ticket"&&feed.current.id){
      const r=shelfRay(e);
      if(r.intersectObject(room.counter.ticket,true).length)passDrag="ticket";
      else if(!feed.current.back && r.intersectObject(room.counter.gear,true).length)passDrag="gear";
    }
    if (pointers.size === 1 && active === 1) moveLamp(e);
    if (pointers.size === 2) pinch = distance() / targetZoom;
  };
  canvas.onlostpointercapture = (e) => {
    room?.talk?.cancel();
    room?.trail?.cancel();
    room?.film?.cancel();
    room?.duel?.score.cancel();
    rewind=undefined;
    room?.trolley?.drag(0);
    room?.ledger?.cancel();
    room?.express?.cancel();
    room?.challenge?.cancel();
    room?.yuki?.bench.end();
    room?.notices?.cord.cancel();
    room?.notices?.roll.cancel(reduce.matches?1:performance.now()/1000);
    room?.yuki?.letter.corner.cancel();
    room?.duel?.curtain.cancel();
    steering=false;
    room?.easel?.fitting?.cancel(e.pointerId);
    if(drawing===e.pointerId){if(feed.current?.kind==="jam")feed.current.pad?.end();drawing=undefined}
    recordDrag=undefined;room?.records?.drag(0);
    passDrag=undefined;room?.counter?.drag(0);
    world.outing.play.release();
    room?.ride?.release();
    room?.mural?.stop();
    room?.display?.end();lifting=-1;
    checking = undefined;
    wavingAt=undefined;
    patting=-1;
    dragBall=false;
    pointers.delete(e.pointerId);
    start = undefined;
    stroll.drag(0);
  };
  canvas.onpointerleave = () => {
    room?.film?.hover();
    room?.bracket?.hover(-1);
    gazeX=gazeY=0;
    room?.ledger?.hover(-1);
    room?.friends?.guide.hover(false);
    room?.notices?.hover();
    room?.yuki?.letter.corner.aimOutside();
    room?.yuki?.letter.hoverPencil(false);
    world?.outing.chess?.highlight(-1);
    if (active < 0) {
      hover = -1;
      canvas.style.cursor = "";
    }
  };
  canvas.onpointermove = (e) => {
    pointers.get(e.pointerId)?.set(e.clientX, e.clientY);
    if(reading && room?.bracket && !start && feed.current?.kind==="cup" && !feed.current.champion){
      const n=room.bracket.hit(shelfRay(e));
      room.bracket.hover(n);
      canvas.style.cursor=n>=0?"pointer":"grab";
      return;
    }
    if(reading&&room?.talk&&feed.current?.kind==="ama"){
      canvas.style.cursor=room.talk.move(shelfRay(e),feed.current);
      return;
    }
    if(reading&&room?.trail&&feed.current?.kind==="hunt"){
      canvas.style.cursor=room.trail.move(shelfRay(e),start?e.clientX-start[0]:0,start?e.clientY-start[1]:0,Math.min(w,h)*.155,feed.current);
      return;
    }
    if(reading&&room?.film&&feed.current?.kind==="projector"){
      const booth=room.film,r=shelfRay(e);
      if(booth.held)booth.pull(r);
      else booth.hover(r);
      const pick=booth.hit(r);
      canvas.style.cursor=booth.held?"grabbing":pick==="ticket"?"grab":pick?"pointer":"";
      return;
    }
    if(reading&&room?.duel&&feed.current?.kind==="duel"){
      const clock=room.duel.score;
      if(clock.held || (!start&&clock.hit(shelfRay(e)))){
        if(clock.held&&start)clock.move(e.clientX,feed.current);
        canvas.style.cursor=feed.current.score?.replay?(clock.held?"grabbing":"grab"):"";
        return;
      }
    }
    if(reading && room?.post && feed.current?.kind==="mail"){
      const post=room.post;
      const data=feed.current;
      canvas.style.cursor=start?"grabbing":shelfRay(e).intersectObject(post.crank,true).length || post.hit(shelfRay(e)) || (data.id && shelfRay(e).intersectObject(post.folders[data.pick],true).length)?"pointer":"grab";
      return;
    }
    if(reading && feed.current?.kind==="duel" && feed.current.scrub && room?.duel){
      if(start && rewind){
        rewind(e.clientX-start[0],e.clientY-start[1],feed.current);
        canvas.style.cursor="grabbing";
        return;
      }
      if(!start){
        canvas.style.cursor=room.duel.dragMove(shelfRay(e),camera,w,h,feed.current)?"grab":"";
        return;
      }
    }
    if(reading&&room?.trolley&&feed.current?.kind==="artistCart"){
      if(start&&!reduce.matches)room.trolley.drag((e.clientX-start[0])*camera.right/w);
      canvas.style.cursor=start?"grabbing":room.trolley.hit(shelfRay(e))===-1?"grab":"pointer";
      return;
    }
    if(reading&&room?.ledger&&feed.current?.kind==="podium"&&feed.current.book){
      if(start)room.ledger.drag(e.clientY-start[1]);
      const slot=room.ledger.hit(shelfRay(e));
      room.ledger.hover(!start&&e.pointerType==="mouse"?slot:-1);
      canvas.style.cursor=slot===-2?"grab":feed.current.book.rows[slot]?"pointer":"";
      return;
    }
    if(reading&&room?.express&&feed.current?.kind==="train"){
      const dx=start?e.clientX-start[0]:0;
      if(start&&!feed.current.leaving&&!reduce.matches)room.express.drag(Math.abs(dx)>6?-dx*2*camera.right/w/2.45:0);
      canvas.style.cursor=feed.current.leaving?"default":start?"grabbing":room.express.hit(shelfRay(e))!==-1?"pointer":"grab";
      return;
    }
    if(reading&&room?.podium?.register.visible&&!start){
      canvas.style.cursor=shelfRay(e).intersectObject(room.podium.register,true).length?"pointer":"";
      return;
    }
    if(benchAction(e,"move"))return;
    if(reading&&room?.challenge&&feed.current?.kind==="wheel"){
      if(start&&room.challenge.held&&!reduce.matches)room.challenge.move(shelfRay(e),e.timeStamp);
      canvas.style.cursor=feed.current.decision?room.challenge.printer.hit(shelfRay(e))?"pointer":"default":room.challenge.held?"grabbing":"grab";
      return;
    }
    if(active===2 && wallId && !reading){
      if(start&&!reduce.matches)stroll.drag((e.clientX-start[0])/w);
      canvas.style.cursor=start?"grabbing":wallHit(e)>=0?"pointer":"grab";
      return;
    }
    if(room?.notices && reading && feed.current?.kind==="line"){
      const roll=room.notices.roll;
      if(start && room.notices.cord.held){
        room.notices.cord.move(e.clientY-start[1],.81*w/(2*camera.right));
        canvas.style.cursor="grabbing";
        return;
      }
      if(start && roll.held){
        roll.drag(e.clientY,1.56*w/(2*camera.right));
        canvas.style.cursor="grabbing";
        return;
      }
      const over=room.notices.hover(start?undefined:shelfRay(e));
      canvas.style.cursor=start?"grabbing":over?"pointer":"grab";
      return;
    }
    if(room?.yuki && reading && feed.current?.kind==="paper" && feed.current.print){
      const corner=room.yuki.letter.corner;
      if(corner.held)pullCorner(e);
      room.yuki.letter.hoverPencil(!corner.held && room.yuki.letter.hitPencil(shelfRay(e)));
      canvas.style.cursor=corner.held?"grabbing":corner.aim(shelfRay(e))?"grab":"pointer";
      return;
    }
    if(room?.duel && reading && feed.current?.kind==="duel" && feed.current.lesson){
      const curtain=room.duel.curtain;
      if(curtain.held)curtain.pull(shelfRay(e));
      canvas.style.cursor=curtain.held?"grabbing":curtain.hit(shelfRay(e))?"grab":"pointer";
      return;
    }
    if(active<0 && world.outing.mode==="catch"){
      if(start&&dragBall&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>=10){
        const side=e.offsetX/w-.5;
        world.outing.rally.preview(Math.abs(side)<.029?0:Math.sign(side),reduce.matches?1:performance.now()/1000);
      }
      const pick=catchObject(e);
      canvas.style.cursor=dragBall?"grabbing":pick===2?"grab":pick>=0?"pointer":"";
      return;
    }
    if(active<0&&world.outing.mode==="rain"){
      canvas.style.cursor=world.outing.duet.pick(shelfRay(e))>=0?"pointer":"";
      return;
    }
    if(active<0&&world.outing.mode==="rehearse"){
      canvas.style.cursor=world.outing.play.stage.hit(shelfRay(e))>=0?"pointer":"";
      return;
    }
    if(active<0&&world.outing.mode==="paint"){
      canvas.style.cursor=world.outing.play.paint.hit(shelfRay(e))>=0?"pointer":"";
      return;
    }
    if(active<0&&world.outing.chess){const i=world.outing.chess.hit(shelfRay(e));world.outing.chess.highlight(i);canvas.style.cursor=i>=0?"pointer":"";return}
    if(atBrook){
      const r=shelfRay(e);
      const p=r.ray.intersectPlane(waterPlane,steerPoint);
      if(start&&world.brook.skiff.root.visible&&p&&p.z*brookSide>0&&Math.abs(p.x)<1.12&&
         (steering||Math.hypot(e.clientX-start[0],e.clientY-start[1])>10)){
        steering=true;
        world.brook.skiff.steer(p.x,p.z,reduce.matches);
        canvas.style.cursor="grabbing";
        return;
      }
      canvas.style.cursor=world.brook.skiff.hit(r)?"pointer":p&&Math.abs(p.x)<1?"crosshair":"";
      return;
    }
    if(reading&&feed.current?.kind==="jam"&&room?.easel){
      if(feed.current.fitting){
        room.easel.fitting?.move(e.pointerId,e.clientX,Math.min(w,h));
        canvas.style.cursor=e.buttons?"grabbing":"grab";return;
      }
      const r=shelfRay(e),jam=feed.current,point=jam.open&&room.easel.point(r);
      canvas.style.cursor=point?"crosshair":r.intersectObjects([room.easel.tin,room.easel.stamp,room.easel.eraser,...(jam.tryOn?[room.easel.artist.actor]:[])],true).length?"pointer":"";
      if(drawing===e.pointerId){
        if(point)jam.pad?.move(point);
        else {jam.pad?.end();drawing=undefined}
      }
      return;
    }
    if(reading&&feed.current?.kind==="record"&&room?.records){
      if(start&&recordDrag==="disc")room.records.drag((e.clientY-start[1])/125);
      if(!start)canvas.style.cursor=room.records.hit(shelfRay(e))?"pointer":"";
      return;
    }
    if(reading&&feed.current?.kind==="ticket"&&feed.current.id&&room?.counter){
      if(passDrag&&start){
        const dx=e.clientX-start[0],dy=e.clientY-start[1];
        room.counter.drag((Math.abs(dx)>Math.abs(dy)?dx:dy)/108);
      }else if(!start){
        const r=shelfRay(e);
        canvas.style.cursor=!feed.current.back&&r.intersectObject(room.counter.boba.actor,true).length?"pointer":r.intersectObject(room.counter.ticket,true).length||(!feed.current.back&&r.intersectObject(room.counter.gear,true).length)?"grab":"";
      }
      return;
    }
    if(feed.current?.kind==="art" && feed.current.note?.open){
      if(room?.artist?.paper.visible&&!start)canvas.style.cursor=shelfRay(e).intersectObject(room.artist.paper,true).length?"pointer":"";
      return;
    }
    if(patting>=0&&start){
      if(!reduce.matches && world.visit.selected===patting)
        world.visit.drag((e.clientX-start[0])/Math.min(92,w*.19));
      return;
    }
    if(active<0&&world.visit.selected>=0){
      if(!start)canvas.style.cursor=world.residents.some(a=>shelfRay(e).intersectObject(a,true).length)?"pointer":"default";
      return;
    }
    if(reading&&feed.current?.kind==="carousel"){
      if(start&&room?.ride&&!feed.current.zoom&&feed.current.prints.length>1){
        const dx=e.clientX-start[0];
        if(Math.abs(dx)>Math.max(6,Math.abs(e.clientY-start[1])))room.ride.drag(dx/w);
      }
      return;
    }
    if(reading&&(feed.current?.kind==="fold"||feed.current?.kind==="keepsake"))return;
    if(reading&&feed.current?.kind==="mosaic"){
      if(start)room?.mural?.move(shelfRay(e));
      return;
    }
    if(wavingAt || (reading && feed.current?.kind==="duel" && feed.current.reel)) return;
    if(reading && room?.display && feed.current?.kind==="shelf"){
      if (start && feed.current.inspect) {
        feed.current.inspect.rotate((e.clientX - shelfX) * 2 * Math.PI / Math.min(550,w));
        shelfX = e.clientX;
        return;
      }
      if(start && lifting>=0 && Math.hypot(e.clientX-start[0],e.clientY-start[1])>=8){
        room.display.begin(lifting);
        room.display.move(shelfRay(e));
      }
      return;
    }
    if(world.outing.mode==="play"){
      if(!start)canvas.style.cursor=(world.outing.play.toy.hit(shelfRay(e))||world.outing.play.affection.archHit(ray)||(world.outing.play.pair===0&&world.outing.play.gift.pick(shelfRay(e))))?"pointer":"";
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)world.outing.play.drag(shelfRay(e));
      return;
    }
    if (world.outing.mode === "hang") return;
    if (checking !== undefined) {
      moveLamp(e);
      return;
    }
    if (
      reading &&
      (feed.current?.kind === "album" || feed.current?.kind === "line")
    )
      return;
    if (reading && active === 2) {
      if (feed.current?.kind === "art" && feed.current.lens) {
        if (start || e.pointerType === "mouse")
          room?.lens?.move(
            (e.offsetX * 2) / w - 1,
            1 - (e.offsetY * 2) / h,
            camera,
          );
        return;
      }
      if (start && feed.current?.kind === "art" && feed.current.zoom) {
        if(detail) {
          panArt = start[2] + (start[0] - e.clientX) * detail.du;
          tiltArt = start[3] + (e.clientY - start[1]) * detail.dv;
        }
      }
      return;
    }
    if (closeup) {
      if (!start) {
        if(e.pointerType==="mouse"&&!portrait&&room?.showLook){
          gazeX=(e.offsetX-w*.5)/Math.min(w*.42,h*.38);
          gazeY=(h*.48-e.offsetY)/Math.min(w*.42,h*.36);
        }
        return;
      }
      if (!gesture) {
        gesture=closetGesture(!!strokeSide,e.clientX-start[0],e.clientY-start[1]);
        if(gesture==="pat")petShell(strokeSide);
      }
      if (gesture==="spin") {
        room?.fitting?.finish();
        poseAt = -Infinity;
        turning=undefined;
        spin = start[2] + ((e.clientX - start[0]) / w) * Math.PI * 2;
      }
      return;
    }
    if (room) {
      if (!start && e.pointerType === "mouse") {
        ray.setFromCamera(
          new T.Vector2((e.offsetX / w) * 2 - 1, 1 - (e.offsetY / h) * 2),
          camera,
        );
        if(room.friends && !reading){
          const over=room.friends.guide.hit(ray)||!!room.sketchbook?.hit(ray);
          room.sketchbook?.hover(over);
          room.friends.guide.hover(over);
          if(over){station=-1;canvas.style.cursor="pointer";return;}
        }
        if (reading && room.bell?.hit(ray)) {
          canvas.style.cursor = "pointer";
          return;
        }
        if (room.yuki && reading && feed.current?.kind==="paper" && room.yuki.post.action(feed.current,ray)) {
          canvas.style.cursor="pointer";
          return;
        }
        if (room.yuki?.draft.root.visible && feed.current?.kind==="paper") {
          const tap = room.yuki.draft.hit(ray);
          if ((feed.current.leaf===1 && ray.intersectObject(room.yuki.pic,true).length) || tap==="photo" || (feed.current.draft?.guide && (tap==="guide" || ray.intersectObject(room.yuki.pet.actor,true).length))) {
            canvas.style.cursor="pointer";
            return;
          }
        }
        if (reading && room.duel?.wings.root.visible && room.duel.wings.hit(ray)>=0) {
          canvas.style.cursor=room.duel.wings.flagAt(ray)>=0?"grab":"pointer";
          return;
        }
        if (room.duel && feed.current?.kind==="duel" && feed.current.seat && !feed.current.reel) {
          const fans=room.duel.fans;
          canvas.style.cursor = room.duel.souvenir.hit(ray)||room.duel.relay.hit(ray) ? "pointer" : fans.some(({flag})=>ray.intersectObject(flag,true).length) ? "grab"
            : pickSeat(fans,ray)>=0 ? "pointer" : "move";
          return;
        }
        if(!reading && room.reliefs.some(r=>r.mount.visible && ray.intersectObject(r.mount,true).length)){
          canvas.style.cursor="pointer";
          return;
        }
        let obj = ray.intersectObjects(room.places, true)[0]?.object;
        while (obj && obj.parent !== room.root) obj = obj.parent;
        station = !reading && room.procession?.hit(ray) ? 3 : room.places.indexOf(obj as T.Group);
        canvas.style.cursor = station < 0 && (room.concert?.pick(ray)??-1)<0 && (room.friends?.proof.pick(ray) ?? -1) < 0 && !room.friends?.hit(ray) && !room.lodge?.hit(ray) ? "grab" : "pointer";
      }
      if (start)
        turn = clamp(
          start[2] + ((start[0] - e.clientX) / w) * 0.85,
          reading && active === 4 ? 1.36 : compact ? 0.18 : 0.32,
        );
      return;
    }
    if (!start && active < 0 && e.pointerType === "mouse" && world.outing.mode === "visit") {
      const pick = shelfRay(e);
      let target = pick.intersectObjects(world.places, true)[0]?.object;
      while (target && target.parent !== world.root) target = target.parent;
      hover = world.places.indexOf(target as T.Group);
      canvas.style.cursor = hover < 0 && !world.grove.pick(pick) ? "grab" : "pointer";
    }
    if (pointers.size === 2 && pinch) scale(distance() / pinch - targetZoom);
    if (!start) return;
    const dx = ((start[0] - e.clientX) * span) / w / zoom,
      dz = (((start[1] - e.clientY) * span) / w / zoom) * 1.49;
    panX = clamp(
      start[2] + dx * Math.cos(yaw) + dz * Math.sin(yaw),
      compact ? 3 : 6,
    );
    panZ = clamp(start[3] + dz * Math.cos(yaw) - dx * Math.sin(yaw), 6);
  };
  function openPrint() {
    const i = artIds.indexOf(world.outing.exhibit.id);
    if (i >= 0 && !pins[2]?.disabled) visit(i);
  }
  function swapPrint(direction: number) {
    if (world.outing.mode !== "hang" || !artIds.length) return;
    const e = world.outing.exhibit;
    const current = artIds.indexOf(e.id);
    const next = current < 0
      ? (direction < 0 ? artIds.length - 1 : 0)
      : (current + direction + artIds.length) % artIds.length;
    credit(artIds[next]);
    e.change(
      artIds[next],
      artwork[next],
      reduce.matches ? 1 : performance.now() / 1000,
    );
  }
  function petShell(side=1) {
    if (!closeup || !room?.showLook || portrait) return;
    room.fitting?.finish();
    turning=undefined;
    poseAt=reduce.matches && patSide && poseAt!==-Infinity ? -Infinity : performance.now();
    patSide=side;
  }
  function detailShell(joint?:number) {
    if (!closeup || !room?.showLook || portrait || room.fitting?.changing) return;
    turning=undefined;
    poseAt=-Infinity;
    patSide=0;
    room.fitting?.cancelReveal();
    room.showLook.craft.touch(performance.now(),joint);
  }
  function poseShell() {
    if (!closeup || !room?.showLook || portrait) return;
    room.fitting?.finish();
    turning=undefined;
    poseAt = reduce.matches && !patSide && poseAt !== -Infinity ? -Infinity : performance.now();
    patSide=0;
  }
  function windToy(){
    const toy=world.outing.play.toy;
    if(toy.lit<3)return sendHeart();
    return world.outing.play.encore(reduce.matches?1:performance.now()/1000);
  }
  function sendHeart(side?:number) {
    return world.outing.play.sendHeart(reduce.matches?1:performance.now()/1000,side);
  }
  function shareBouquet(side=0){
    return world.outing.play.giveFlowers(reduce.matches?1:performance.now()/1000,side);
  }
  function playTogether(){
    return world.outing.play.tap(reduce.matches?1:performance.now()/1000);
  }
  function playRain(i:number){
    if(active!==-1 || world.outing.mode!=="rain")return;
    const time=reduce.matches?1:performance.now()/1000;
    if(i===2)world.outing.duet.spin(time,reduce.matches);
    if(i===0||i===1)world.outing.duet.splash(i,time,reduce.matches);
  }
  function throwTo(i: number) {
    return world.outing.pass(i, reduce.matches ? 1 : performance.now() / 1000);
  }
  function pat(){
    world?.visit.stroke(reduce.matches?1:performance.now()/1000,0);
  }
  function cue(i:number){world?.outing.play.stage.pick(i,reduce.matches?1:performance.now()/1000)}
  function pickPaint(i:number){
    const t=reduce.matches?1:performance.now()/1000;
    if(i===3)world?.outing.play.paint.inspect(t);
    else world?.outing.play.paint.pick(i,t);
  }
  function moveChess(i:number){
    world?.outing.chess?.choose(i,reduce.matches?1:performance.now()/1000,reduce.matches);
  }
  function playOutside(action: Outing, name: string) {
    if (!world || active !== -1) return;
    const t=reduce.matches?1:performance.now()/1000;
    patting=-1;
    world.endGreeting();
    if(action!=="visit"||!name)world.visit.end(t,!name);
    world.outing.reset();
    if (action === "hang") world.outing.exhibit.sync(artIds, artwork);
    if (name) {
      if (action === "visit") {
        const i=world.residents.findIndex(a=>a.userData.shell===name);
        if(i<0)return;
        world.visit.begin(i,t,reduce.matches);
      } else if (!world.outing.begin(action, name, t, reduce.matches)) return;
    }
    if(action==="rehearse"){lastShow="";onShow("")}
    if(action==="paint"){lastPainting="";onPaint("")}
    if(action==="chess"){lastOpening="";onOpening("")}
    if (action === "hang") credit(world.outing.exhibit.id);
    meet(name, action);
  }
  function nudge(e: KeyboardEvent) {
    if(atBrook&&world.brook.skiff.root.visible&&e.key.startsWith("Arrow")&&!stage.inert&&
      !e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.defaultPrevented&&
      !(e.target instanceof Element&&e.target.closest("input, textarea, select, [contenteditable], dialog"))){
      const point=world.brook.skiff.destination(e.key==="ArrowLeft"?-.22:e.key==="ArrowRight"?.22:0,
        e.key==="ArrowUp"?-.48:e.key==="ArrowDown"?.48:0);
      if(point){
        e.preventDefault();
        world.brook.touch(point.x,point.z,reduce.matches?1:performance.now()/1000,reduce.matches);
      }
      return;
    }
    if (reading && feed.current?.kind === "carousel" &&
        (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
        !e.altKey && !e.ctrlKey && !e.metaKey && !e.defaultPrevented &&
        !(e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable], dialog"))) {
      e.preventDefault();
      feed.current.turn(e.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (e.key === "Escape" && active === -1) {
      if(atBrook)watchBrook(false);else playOutside("visit", "");
      return;
    }
    if (
      !reading ||
      feed.current?.kind !== "art" ||
      (!feed.current.lens && !feed.current.zoom) ||
      e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented ||
      (e.target instanceof Element && e.target.closest("select, [contenteditable], dialog")) ||
      !e.key.startsWith("Arrow") ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    )
      return;
    e.preventDefault();
    if(feed.current.zoom && detail){
      const dx=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0;
      const dy=e.key==="ArrowDown"?-1:e.key==="ArrowUp"?1:0;
      panArt+=dx*w*.12*detail.du;
      tiltArt+=dy*h*.09*detail.dv;
      return;
    }
    room?.lens?.nudge(
      e.key === "ArrowLeft" ? -0.05 : e.key === "ArrowRight" ? 0.05 : 0,
      e.key === "ArrowDown" ? -0.05 : e.key === "ArrowUp" ? 0.05 : 0,
    );
  }
  window.addEventListener("keydown", nudge);
  canvas.onwheel = (e) => {
    if (!room && !e.ctrlKey) {
      e.preventDefault();
      scale(-clamp(e.deltaY * 0.002, 0.2));
    }
  };
  return {
    takePhoto() {
      return new Promise<string>((resolve) => {
        if (!portrait || !closeup || active !== 0 || expose) resolve("");
        else expose = resolve;
      });
    },
    cue,pickPaint,
    highFive(){world?.visit.highFive(reduce.matches?1:performance.now()/1000)},
    pullBell(value:number){world?.visit.bell.pull(value)},
    traceMove(i:number){world?.outing.chess?.highlight(i)},moveChess,playOutside,watchBrook,ripple,floatBoat,
    turnShell(){
      if (!closeup || portrait || !room?.showLook || turning) return;
      poseAt=-Infinity;
      room.fitting?.finish();
      turning=halfTurn(spin,performance.now());
    },
    poseShell, petShell, detailShell,
    swapPrint,
    openPrint,
    windToy,shareBouquet,playTogether,playRain,aimBall,throwTo,sendHeart,pat,
    enter(i: number) {
      if (!pins[i]?.disabled) pins[i]?.click();
    },
    giveFlower,askYuki,cheer,clockStep:(dir:number)=>room?.court?.step(dir,reduce.matches),
    questTitle(value:string){questName=value;room?.lodge?.title(value)},
    focus(i: number) {
      if(i!==active)stop=-1;
      station = -1;
      if (i === active) return;
      if(atBrook)watchBrook(false);
      world?.outing.reset();
      world?.visit.end(0);
      world?.endGreeting();
      const from = room ? active : -1;
      crossing = passage(from, i, performance.now(), first || reduce.matches);
      stage.toggleAttribute("data-crossing", !!crossing);
      if (crossing?.leaving) stage.setAttribute("data-greeting", "");
      stage.removeAttribute("data-framed");
      approach = galleryOrbit = 0;
      closeup = false;
      magnify = 0;
      extraImage = "";
      followWidth = 0;
      active = i;
      hover = station = -1;
      canvas.style.cursor = "";
      turn = 0;
      arrival = 0;
      setRoom();
    },
    flutter(on:boolean){room?.sketchbook?.wings.hover(on)},
    sendButterfly(){
      if(!reading&&!wallId)room?.sketchbook?.wings.launch(artIds,reduce.matches?1:performance.now()/1000);
    },
    followButterfly(){
      const wings=room?.sketchbook?.wings;
      if(!reading&&!wallId&&wings&&wings.ready>=0&&artIds[wings.ready]===wings.selected)visit(wings.ready);
    },
    guideWall(over:boolean){room?.friends?.guide.hover(over);room?.sketchbook?.hover(over)},
    walkWall(id:string){wallId=id;stroll.drag(0);station=-1},
    herald(next?:import("./arenaNotice").ArenaNotice){notice=next;stand?.set(next)},
    flagWave(i:number){stand?.wave(i)},
    dispatch(next?:import("./dispatch").Dispatch){
      dispatch=next;
      world?.scroll.set(next);
    },
    walkMap(u:number){world.scroll.walk(u)},
    unroll(){if(active<0&&world.outing.arrived===1&&!pins[1].disabled)world.scroll.toggle()},
    openPorch(id:string){
      const i=artIds.indexOf(id);
      if(active<0&&!pins[2].disabled&&i>=0&&world.flags.print.ready&&world.flags.print.id===id)visit(i);
    },
    turnPorch(){
      if(active>=0||world.outing.arrived!==2||pins[2].disabled||artIds.length<2)return;
      outsideId=artIds[(artIds.indexOf(world.flags.print.id)+1)%artIds.length];
      syncPorch();
    },
    artwork(urls: string[], ids: string[], labels:import("./wallLabel").WallCredit[]=[]) {
      wallCredits=labels;
      room?.friends?.proof.validate(ids, urls);
      artIds = ids;
      const selected = world?.outing.exhibit.sync(ids, urls);
      if (world?.outing.mode === "hang") credit(selected || "");
      const same=artwork.length===urls.length&&artwork.every((v,i)=>v===urls[i]);
      artwork = urls;
      syncPorch();
      if(same)return;
      refreshLodge = active === 1 && reading;
      if ((active === 2 || (active===1&&!reading)) && room) setRoom();
    },
    highlight(i: number) {
      station = i;
    },
    hover(i: number) {
      hover = i;
    },
    signals(values: Signal[], hasRibbon: boolean,event?:import("./billing").Billing) {
      bill=event;
      world?.festivalRoof.show(bill);
      signs = values;
      tracked = hasRibbon;
      world?.flags.update(signs, tracked);
      syncPorch();
    },
    theme(weather: number, light: number) {
      season = weather;
      mode = light;
      world.season(season);
    },
    command(action: string) {
      world.endGreeting();
      if(world.visit.selected>=0)playOutside("visit","");
      if (action === "in" || action === "out")
        scale(action === "in" ? 0.23 : -0.23);
      if (action === "reset") {
        targetZoom = 1;
        panX = panZ = targetYaw = 0;
      }
      if (action === "rotate") targetYaw += compact ? Math.PI : Math.PI / 2;
    },
    inventory(names: string[]) {
      if (names.join() === owned.join()) return;
      owned = names;
      if (active === 0 && room) setRoom();
    },
    read(on: boolean, source: number) {
      if(on)stop=-1;
      if (active === 2 && on && !reading) galleryOrbit = turn;
      if (on) origin = source;
      if (!on) stage.removeAttribute("data-framed");
      reading = on;
      if (!on && refreshLodge && active === 1) setRoom();
      station = -1;
      turn = active === 2 && !on ? galleryOrbit : 0;
    },
    inspect(on: boolean) {
      poseAt = -Infinity;
      turning=undefined;
      closeup = on;
      if(!on && active===0 && room?.fitting && room.homeShell!==preview) setRoom();
      spin = 0;
      turn = 0;
      station = -1;
    },
    preview(value: string) {
      if (value === preview) return;
      poseAt = -Infinity;
      preview = value;
      if (active === 0 && room) {
        turning=undefined;
        if(closeup && room.fitting)
          room.fitting.choose(value,spin,performance.now(),reduce.matches || !!portrait);
        else setRoom();
      }
    },
    dispose() {
      stand?.dispose();
      theatre?.dispose();
      railToys.clear();
      clearPortrait();
      clearReflection();
      window.removeEventListener("keydown", nudge);
      room?.dispose();
      stage.removeAttribute("data-inside");
      stage.removeAttribute("data-crossing");
      meter?.dispose();
      cancelAnimationFrame(frame);
      observer.disconnect();
      world?.dispose();
      flakes.geometry.dispose();
      flakes.material.dispose();
      flakes.dispose();
      sun.shadow.dispose();
      finish.dispose();
      renderer.dispose();
      canvas.onpointerup =
        canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerleave =
        canvas.onlostpointercapture =
        canvas.onwheel =
          null;
      pins.forEach((p) => {
        p.style.left = p.style.top = "";
      });
    },
  };
}
