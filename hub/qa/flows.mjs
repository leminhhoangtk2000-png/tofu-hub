import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, cpSync, rmSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
mkdirSync(".data", { recursive: true });
const tmp = mkdtempSync(resolve(".data/flow-")),
  out = resolve(".data/review");
mkdirSync(out, { recursive: true });
for (const f of [
  "features",
  "pages",
  "public",
  "tsconfig.json",
  "style.css",
  "package.json",
  "next.config.mjs",
])
  cpSync(resolve(process.env.HUB_QA_FIXTURE || ".", f), tmp + "/" + f, { recursive: true });
writeFileSync(
  tmp + "/next.config.mjs",
  (await import("node:fs"))
    .readFileSync(tmp + "/next.config.mjs", "utf8")
    .replace("root:process.cwd()", "root:" + JSON.stringify(process.cwd())),
);
if(process.argv.includes("--league-day"))(await import("./league-day.mjs")).seedLeague(tmp);
const port = 3217,
  base = "http://127.0.0.1:" + port + "/";
const srv = spawn(
  process.execPath,
  [
    resolve("node_modules/next/dist/bin/next"),
    "dev",
    "-H",
    "127.0.0.1",
    "-p",
    String(port),
  ],
  {
    cwd: tmp,
    stdio: "inherit",
    env: {
      ...process.env,
      HUB_DEMO: "1",
      HUB_DATA_DIR: tmp + "/data",
      DATABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
);
let browser,
  errors = [],
  pages = [];
const btn = (p, name) =>
    p.getByRole("button", { name, exact: typeof name === "string" }),
  click = (p, n) => btn(p, n).first().click(),
  see = (p, t) => p.getByText(t, { exact: false }).first().waitFor(),
  field = (p, n) => p.locator('[name="' + n + '"]').first();
async function visit(p, h) {
  await p.goto(base + "#" + h);
  await p.reload();
  await p.locator(h.startsWith("admin") ? "[data-admin]" : "footer").waitFor({state:"attached"});
  await p.evaluate(() => document.fonts.ready);
}
async function check(p, label) {
  await p.evaluate(() => document.fonts.ready);
  const issue = await p.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    bad: [...document.images]
      .filter((i) => i.complete && !i.naturalWidth && i.loading !== "lazy")
      .map((i) => i.src),
  }));
  if (issue.overflow > 1 || issue.bad.length) errors.push([label, issue]);
  await p.screenshot({ path: out + "/" + label + ".png", fullPage: true });
}
async function account(name, w, owner = false) {
  const p = await browser.newPage({
    viewport: { width: w, height: w < 700 ? 844 : 920 },
    isMobile: w < 700,
    hasTouch: w < 700,
  });
  p.setDefaultTimeout(6500);
  pages.push(p);
  p.on("pageerror", (e) => errors.push(e.message));
  await visit(p, "town");
  await check(p, name + "-town");
  await click(p, "Sign in");
  await p.getByPlaceholder("Display name").fill(name);
  if (owner) await field(p, "owner").check();
  await click(p, "Create profile");
  await see(p, "My entries");
  return p;
}
async function test(name, fn) {
  try {
    await fn();
    console.log("PASS", name);
  } catch (e) {
    console.error("FAIL", name, e.message.slice(0, 500));
    errors.push(name);
    for (const p of pages)
      console.log(p.url(), (await p.locator("body").innerText()).slice(-350));
  }
}
try {
  for (let i = 0; i < 90; i++) {
    if (srv.exitCode !== null) throw Error("QA server exited");
    try {
      const r = await fetch(base + "api/hub");
      assert.equal((await r.json()).demo, true);
      break;
    } catch {
      await sleep(400);
      if (i === 89) throw Error("QA server not ready");
    }
  }
  browser = await chromium.launch({ channel: "chrome" });
  if(process.argv.includes("--keep-day")){
    const {keepDay}=await import("./keep-day.mjs");
    await keepDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--porches")){
    const {porches}=await import("./porches.mjs");
    await porches({browser,base,check,errors,click});
  }else if(process.argv.includes("--lamplight")){
    const {lamplight}=await import("./lamplight.mjs");
    await lamplight({browser,base,check,errors,click});
  }else if(process.argv.includes("--paw-day")){
    const {pawDay}=await import("./paw-day.mjs");
    await pawDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--tide-day")){
    await (await import("./tide-day.mjs")).tideDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--duet-day")){
    const {duetDay}=await import("./duet-day.mjs");
    await duetDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--withdrawn-day")){
    await (await import("./withdrawn-day.mjs")).withdrawnDay({browser,base,check,errors});
  }else if(process.argv.includes("--first-frame")){
    await (await import("./first-frame.mjs")).firstFrame({browser,base,check,errors});
  }else if(process.argv.includes("--league-day")){
    await (await import("./league-day.mjs")).leagueDay({browser,base,check,errors});
  }else if(process.argv.includes("--bridge-day")){
    const {bridgeDay}=await import("./bridge-day.mjs");
    await bridgeDay({browser,base,check,errors});
  }else if(process.argv.includes("--try-on")){
    const {tryOn}=await import("./try-on.mjs");
    await tryOn({browser,base,check,errors,click});
  }else if(process.argv.includes("--woven-day")){
    const {wovenDay}=await import("./woven-day.mjs");
    await wovenDay({browser,base,check,errors,click,see});
  }else if(process.argv.includes("--wheel-day")){
    const {wheelDay}=await import("./wheel-day.mjs");
    await wheelDay({browser,base,check,errors,click,see});
  }else if(process.argv.includes("--ama-day")){
    const {amaDay}=await import("./ama-day.mjs");
    await amaDay({browser,base,check,errors,click,see});
  }else if(process.argv.includes("--hunt-day")){
    const {huntDay}=await import("./hunt-day.mjs");
    await huntDay({browser,base,check,errors,click,see});
  }else if(process.argv.includes("--jam-day")){
    const {jamDay} = await import("./jam-day.mjs");
    await jamDay({browser,base,check,errors,click,see});
  }else if(process.argv.includes("--cinema-day")){
    const {cinemaDay} = await import("./cinema-day.mjs");
    await cinemaDay({browser,base,check,errors,click,see});
  }else if(process.argv.includes("--quiet-schedule")){
    const {scheduledFocus} = await import("./quiet-day.mjs");
    await scheduledFocus({browser,base,check,errors});
  }else if(process.argv.includes("--quiet-day")){
    const {quietDay} = await import("./quiet-day.mjs");
    await quietDay({browser,base,check,errors});
  }else if(process.argv.includes("--letter-day")){
    const {letterDay} = await import("./letter-day.mjs");
    await letterDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--salon-day")){
    const { salonDay } = await import("./salon-day.mjs");
    await salonDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--score-day")){
    const { scoreDay } = await import("./score-day.mjs");
    await scoreDay({ browser, base, check, errors, click });
  }else if(process.argv.includes("--fan-day")){
    const { fanDay } = await import("./fan-day.mjs");
    await fanDay({ browser, base, check, errors, click });
  }else if(process.argv.includes("--cord-day")){
    const { cordDay } = await import("./cord-day.mjs");
    await cordDay({ browser, base, check, errors, click });
  }else if(process.argv.includes("--garden-day")){
    const { gardenDay } = await import("./garden-day.mjs");
    await gardenDay({ browser, base, check, errors, click, see });
  }else if(process.argv.includes("--shelf-day")){
    const { shelfDay } = await import("./shelf-day.mjs");
    await shelfDay({ browser, base, check, errors, click, see });
  }else if(process.argv.includes("--castle-day")){
    const {castleDay}=await import("./castle-day.mjs");
    await castleDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--trail-scroll")){
    const {trailScroll}=await import("./trail-scroll.mjs");
    await trailScroll({browser,base,check,errors,click});
  }else if(process.argv.includes("--porch-print")){
    const {porchPrint}=await import("./porch-print.mjs");
    await porchPrint({browser,base,check,errors,click});
  }else if(process.argv.includes("--festival-day")){
    const {festivalDay}=await import("./festival-day.mjs");
    await festivalDay({browser,base,check,errors,click});
  }else if(process.argv.includes("--plaza-day")){
    const { plazaDay } = await import("./plaza-day.mjs");
    await plazaDay({ browser, base, check, errors, click, see });
  }else if(process.argv.includes("--cup-day")){
    const { cupDay } = await import("./cup-day.mjs");
    await cupDay({ browser, base, check, errors, click, see });
  }else if(process.argv.includes("--deadline-day")){
    await (await import("./deadline-day.mjs")).deadlineDay({browser,base,check,errors,field,click,see});
  }else if(process.argv.includes("--revision-day")){
    await (await import("./revision-day.mjs")).revisionDay({browser,base,check,errors,field,click,see});
  }else if(process.argv.includes("--contribution")){
    const { contribution } = await import("./contribution.mjs");
    await contribution({ browser, base, check, errors, click, field, see });
  }else if(process.argv.includes("--studio")){
    const {studio}=await import("./studio.mjs");
    await studio({browser,base,errors,check,click,see});
  }else if(process.argv.includes("--ambience")){
    const {ambience}=await import("./ambience.mjs");
    await ambience({browser,base,errors,click,check,allowed:true});
    await ambience({browser,base,errors,click,check});
  }else if(process.argv.includes("--live")){
    const {liveCheck}=await import("./live-check.mjs");
    await liveCheck({browser,base,errors,click,field,check,see});
  }else if(process.argv.includes("--parity")){
    const {parity}=await import("./parity.mjs");
    await parity({browser,base,errors,click,field,check});
  }else if(process.argv.includes("--config")){
 const {configCheck}=await import("./config-check.mjs");
 await configCheck({browser,base,errors,check,field,click,see});
 }else if (process.argv.includes("--admin")) {
    const { adminCheck } = await import("./admin-check.mjs");
    await adminCheck({browser, base, errors, check, field, click, see});
  } else {
  const a = await account("Owner", 1440, true),
    m = await account("Neighbor", 390),
    v = await account("Voter", 360);
  await test("profile, discord, waitlist, persistence and export", async () => {
    await check(m, "member-before");
    await click(m, "Simulate Discord membership");
    await see(m, "Discord verified");
    await click(m, /waitlist · Join/i);
    await field(m, "email").fill("neighbor@example.test");
    await m.locator("section.mission input[type=checkbox]").check();
    await click(m, "Join the waitlist");
    await see(m, "Awaiting confirmation");
    await m.reload();
    await click(m, /waitlist · submitted/i);
    await click(m, "Unsubscribe");
    await see(m, "Join the waitlist");
    await click(m, "Back");
    await visit(a, "admin");
    await click(a, "English");
    const download = a.waitForEvent("download");
    await click(a, /Export waitlist/);
    const csv = await (await download).path();
    assert.match(
      (await import("node:fs")).readFileSync(csv, "utf8"),
      /unsubscribed/,
    );
  });
  await test("campaign draft and publish", async () => {
    await visit(a, "admin/gallery");
    await click(a, "Tạo chiến dịch");
    for (const [k, val] of Object.entries({
      title: "QA Showcase",
      about: "Show your workspace",
      rules: "One photo per member",
    }))
      await field(a, k).fill(val);
    await check(a, "new-quest");
    await click(a, "Lưu nháp");
    await see(a, "QA Showcase");
    await a
      .getByRole("heading", { name: "QA Showcase" })
      .locator("..")
      .locator("..")
      .getByRole("button", { name: "Sửa", exact: true })
      .first()
      .click();
    await click(a, "Xuất bản");
    await see(a, "Đã lưu chiến dịch");
    await btn(a, "Xuất bản").waitFor({ state: "hidden" });
    await visit(m, "challenges");
    await see(m, "QA Showcase");
  });
  await test("upload, private moderation, changes, approval, likes and votes", async () => {
    await visit(m, "challenges/desk");
    await click(m, "Submit entry");
    await field(m, "title").fill("Tea desk");
    await click(m, "Framing desk →");
    await field(m, "image").setInputFiles(resolve("public/a.webp"));
    await click(m, "The story →");
    await click(m, "Final check →");
    await field(m, "consent").check();
    await click(m, "Submit for review");
    await click(m, "View my entry");
    await see(m, "Awaiting moderation");
    await m.locator('img[alt="Tea desk"]').waitFor();
    const link = m.url().split("#")[1];
    await visit(v, link);
    assert.equal(await v.getByText("Tea desk", { exact: true }).count(), 0);
    await visit(a, "admin/gallery");
    await see(a, "Tea desk");
    await a.getByLabel(/Phản hồi/).fill("Please add a story");
    await click(a, "Yêu cầu sửa");
    await see(a, "Đã lưu kết quả duyệt");
    await visit(m, link);
    await click(m, "Update entry");
    await click(m, "Framing desk →");
    await click(m, "The story →");
    await field(m, "caption").fill("My little corner");
    await click(m, "Final check →");
    await field(m, "consent").check();
    await click(m, "Submit for review");
    await click(m, "View my entry");
    await see(m, "Awaiting moderation");
    await visit(a, "admin/gallery");
    await click(a, "Duyệt");
    await see(a, "Đã lưu kết quả duyệt");
    await visit(v, link);
    await click(v, "Like Tea desk");
    await v
      .locator('[aria-label="Like Tea desk"][aria-pressed=true]')
      .waitFor();
    const voted = async () => {
      const vote = btn(v, "Voted 1");
      await vote.waitFor();
      assert.equal(await vote.getAttribute("aria-pressed"), "true");
      await v.locator(".artist-card summary").first().click();
      await see(v, "2 votes left");
      await v.locator(".artist-card summary").first().click();
      assert.equal(
        await btn(v, "Like Tea desk").getAttribute("aria-pressed"),
        "true",
      );
    };
    await click(v, "Vote 0");
    await click(v, "Place ballot");
    await click(v, "Cast vote");
    await see(v, "Vote recorded");
    await click(v, "Back to artwork");
    await voted();
    await visit(v, link);
    await voted();
    await click(v, "Voted 1");
    await click(v, "Lift ballot");
    await click(v, "Withdraw vote");
    await see(v, "Vote removed");
    await click(v, "Back to artwork");
    await v.locator(".artist-card summary").first().click();
    await see(v, "3 votes left");
    await v.locator(".artist-card summary").first().click();
    await click(v, "Vote 0");
    await click(v, "Place ballot");
    await click(v, "Cast vote");
    await see(v, "Vote recorded");
    await click(v, "Back to artwork");
    await voted();
    await visit(m, link);
    assert.equal(await btn(m, "Vote 1").isDisabled(), true);
    await check(v, "entry");
    await v.locator(".artist-card summary").first().click();
    await v.getByText("Report entry").click();
    await field(v, "reason").fill("QA report");
    await click(v, "Send report");
    await see(v, "Sent to moderation");
    await visit(a, "admin/gallery");
    await a
      .locator("select")
      .filter({ has: a.locator('option[value="reports"]') })
      .selectOption("reports");
    await see(a, "QA report");
    await click(a, "Đặt nổi bật");
    await see(a, "Đã lưu kết quả duyệt");
    await visit(m, "gallery");
    await click(m, "Previous collection");
    await see(m, "Tea desk");
  });
  await test("RSVP, cancellation, check in, host review and reload", async () => {
    await visit(m, "events/sample-2");
    await click(m, "RSVP");
    await click(m, "Cancel RSVP");
    await click(m, "RSVP");
    await field(m, "code").fill("202612");
    await field(m, "code").fill("000000");
    await click(m, "Check in");
    await see(m, "Code incorrect or expired");
    await field(m, "code").fill("202612");
    await click(m, "Check in");
    await see(m, "Awaiting host review");
    await visit(a, "admin/events");
    await a
      .locator("summary")
      .filter({ hasText: "Điểm danh và xét" })
      .first()
      .click();
    await click(a, "Xác nhận tham dự");
    await btn(a, "Xác nhận tham dự").waitFor({ state: "hidden" });
    await visit(m, "events/sample-2");
    await see(m, "Attendance confirmed");
  });
  await test("create event, publish and cancel", async () => {
    await visit(a, "admin/events");
    await click(a, "Tạo sự kiện");
    for (const [k, val] of Object.entries({
      title: "QA event",
      description: "Local preview only",
      url: "https://example.test/event",
    }))
      await field(a, k).fill(val);
    await click(a, "Công bố");
    await see(a, "Đã lưu sự kiện");
    await visit(v, "events");
    await btn(v, "Next ticket").waitFor();
    for(let n=0; n<3 && !(await v.getByText("QA event", {exact:true}).isVisible()); n++)
      await click(v,"Next ticket");
    await see(v, "QA event");
    const box = a.getByRole("heading", { name: "QA event" }).locator("../..");
    await click(box, "Hủy sự kiện");
    await click(box, "Xác nhận hủy");
    await btn(box, "Xác nhận hủy").waitFor({ state: "hidden" });
  });
  await test("training and both games", async () => {
    await visit(m, "arena/coach");
    await field(m, "prompt").fill("Play aggressively and control the center");
    await click(m, "Preview training");
    await click(m, "Apply changes");
    await btn(m, "Apply changes").waitFor({ state: "hidden" });
    for (const game of ["Chess", "Shell Battle"]) {
      await visit(m, "arena");
      const toggle = m.locator(".switch-game");
      await toggle.waitFor();
      if ((await toggle.innerText()).trim() !== game) await toggle.click();
      await click(m, "Play");
      await click(m, "Practice · Chili");
      await click(m, "Match info");
      await see(m, game + " · ");
      await see(m, "Copy match link");
      await check(m, "replay-" + game);
    }
  });
  await test("member search, Pioneer, suspended account recovery, public flags", async () => {
    await visit(a, "admin/members");
    const search = a.locator("[type=search]");
    await search.fill("Voter");
    const voter = a.locator("details").filter({ hasText: "Voter" });
    await voter.locator("summary").click();
    await field(voter, "pioneer").check();
    await field(voter, "blocked").check();
    await click(voter, "Lưu");
    await voter.locator("summary").filter({ hasText: "Đã khóa" }).waitFor();
    await v.reload();
    await see(v, "Account suspended");
    await field(voter, "blocked").uncheck();
    await click(voter, "Lưu");
    await voter
      .locator("summary")
      .filter({ hasText: "Đã khóa" })
      .waitFor({ state: "hidden" });
    await visit(v, "profile");
    await see(v, "Pioneer");
    await visit(a, "admin/settings");
    const flag = a.locator("select[name=gallery]");
    const change = async (value) => {
      const ready = a.waitForResponse(
        (r) => r.url().endsWith("/api/hub") && r.request().method() === "POST",
      );
      await flag.selectOption(value);
      assert.ok((await ready).ok());
      await a.waitForFunction(
        (value) =>
          document.querySelector("select[name=gallery]")?.value === value,
        value,
      );
    };
    await change("beta");
    await visit(m, "gallery");
    await see(m, "This area is closed");
    await visit(v, "gallery");
    await btn(v, "Post").waitFor();
    await change("public");
    await visit(m, "gallery");
    await btn(m, "Post").waitFor();
  });
  await test("guest entry intent, public browsing and embed", async () => {
    const guest = await browser.newPage({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    });
    guest.setDefaultTimeout(7000);
    await guest.goto(base + "?embed=app#gallery");
    await click(guest, "Post");
    await guest.getByPlaceholder("Display name").fill("New guest");
    await click(guest, "Create profile");
    await field(guest, "title").waitFor();
    await check(guest, "guest-embed");
    await click(guest, "Cancel");
    await guest.goto(base + "?embed=app#town");
    await click(guest, "New guest");
    await click(guest, "Sign out");
    await btn(guest, "Sign in").first().waitFor();
    await guest.goto(base + "?embed=app#town");
    await click(guest, "Tofu waitlist");
    await click(guest, "Sign in to join");
    await guest.getByPlaceholder("Display name").fill("Waitlist guest");
    await click(guest, "Create profile");
    await btn(guest, "Join the waitlist").waitFor();
    await guest.close();
  });
  await test("Shell redemption, equip, persistence and duplicate refusal", async () => {
    await visit(a, "admin/shells");
    await click(a, "Tạo mã");
    const code = await a.getByText(/^[A-F0-9]{20}$/).innerText();
    await visit(m, "profile/shells");
    await click(m, "Redeem code");
    await field(m, "code").fill(code);
    await click(m, "Redeem");
    await btn(m,"Next shell").waitFor();
    await click(m,"Next shell");
    await click(m,"Equip Ember");
    await btn(m,"Equipped").waitFor();
    await visit(m, "profile");
    await see(m, "MY TOFU · EMBER");
    await visit(v, "profile/shells");
    await click(v, "Redeem code");
    await field(v, "code").fill(code);
    await click(v, "Redeem");
    await see(v, "Code unavailable");
  });
  await test("Cup creation, registration and result confirmation", async () => {
    await visit(a, "admin/arena");
    await field(a, "name").fill("QA cup");
    await field(a, "game").selectOption("Shell Battle");
    await field(a, "limit").selectOption("2");
    await click(a, "Mở đăng ký");
    await see(a, "QA cup");
    for (const p of [m, v]) {
      await visit(p, "arena/cups");
      await click(p, "Enter with current build");
      await btn(p, "Withdraw").waitFor();
    }
    await visit(a, "admin/arena");
    await click(a, "Bắt đầu");
    await btn(a, "Xác nhận & công bố").waitFor({ timeout: 90000 });
    await click(a, "Xác nhận & công bố");
    await see(a, "Champion");
    await visit(m, "arena/cups");
    await see(m, "Champion");
  });
  await test("open gallery, photo rejection, admin report and moderation", async () => {
    await visit(v, "gallery");
    await click(v, "Post");
    await field(v, "title").fill("Open gallery QA");
    await click(v, "Framing desk →");
    await field(v, "image").setInputFiles(resolve("public/b.webp"));
    await click(v, "The story →");
    await click(v, "Final check →");
    await field(v, "consent").check();
    await click(v, "Submit for review");
    await click(v, "View my entry");
    await see(v, "Awaiting moderation");
    const route = v.url().split("#")[1];
    await visit(a, "admin/gallery");
    await see(a, "Open gallery QA");
    const box = a
      .getByRole("heading", { name: "Open gallery QA" })
      .locator("..");
    await box.getByLabel(/Phản hồi/).fill("Please hide your address");
    await click(box, "Từ chối");
    await see(a, "Đã lưu kết quả duyệt");
    await visit(v, route);
    await see(v, "Rejected");
    await see(v, "Please hide your address");
    await visit(m, route);
    await see(m, "This print is no longer on display");
    assert.equal(await m.getByText("Please hide your address").count(), 0);
  });
  await test("Town announcement, profile edit and event calendar", async () => {
    await visit(a, "admin/settings");
    await field(a, "banner").fill("Preview meeting");
    await click(a, "Lưu");
    await see(a, "Đã lưu");
    await visit(m, "town");
    await click(m, "Town news");
    await see(m, "Preview meeting");
    await click(m, "Back");
    await click(m, "Neighbor");
    await click(m, "Edit name");
    await m.getByPlaceholder("Display name").fill("Neighbor 2");
    await click(m, "Save");
    await m.getByRole("heading", { name: "Neighbor 2", exact: true }).waitFor();
    await visit(m, "profile");
    await m.getByRole("heading", { name: "Neighbor 2", exact: true }).waitFor();
    await visit(m, "events/sample-0");
    const [file] = await Promise.all([
      m.waitForEvent("download"),
      m.getByText("Add to calendar").click(),
    ]);
    assert.match(
      (await import("node:fs")).readFileSync(await file.path(), "utf8"),
      /BEGIN:VEVENT/,
    );
  });
  await test("mobile admin navigation and desktop tabs", async () => {
    await a.setViewportSize({ width: 375, height: 812 });
    await visit(a, "admin");
    const section = a.getByRole("combobox", { name: "Khu vực quản trị" });
    await section.selectOption("events");
    await btn(a, "Tạo sự kiện").waitFor();
    await section.selectOption("gallery");
    await btn(a, "Tạo chiến dịch").waitFor();
    await a.setViewportSize({ width: 1366, height: 800 });
    await click(a, "Thành viên");
    await a.locator("input[type=search]").waitFor();
  });
  await test("responsive screens", async () => {
    for (const width of [320, 390, 768, 1440]) {
      await a.setViewportSize({ width, height: 870 });
      for (const path of [
        "town",
        "profile",
        "gallery",
        "challenges",
        "events",
        "admin",
        "admin/gallery",
        "admin/events",
        "admin/settings",
        "admin/members",
        "admin/arena",
        "admin/shells",
        "admin/ai",
      ]) {
        await visit(a, path);
        await check(a, width + "-" + path.replace("/", "-"));
        if (path === "town") {
          const boxes = await a
            .locator(".spot span")
            .evaluateAll((nodes) =>
              nodes.map((node) => node.getBoundingClientRect().toJSON()),
            );
          assert.equal(boxes.length, 5);
          for (const [i, box] of boxes.entries()) {
            assert.ok(box.left >= 0 && box.right <= width);
            for (const b of boxes.slice(i + 1))
              assert.ok(
                b.left >= box.right ||
                  b.right <= box.left ||
                  b.bottom <= box.top ||
                  b.top >= box.bottom,
              );
          }
          await a.screenshot({ path: out + "/" + width + "-viewport.png" });
        }
      }
    }
  });
  }
  console.log("REPORT", JSON.stringify(errors));
  if (errors.length) process.exitCode = 1;
} finally {
  await browser?.close();
  if (srv.exitCode === null) {
    const done = once(srv, "exit");
    srv.kill("SIGTERM");
    await done;
  }
  rmSync(tmp, { force: true, recursive: true });
}
