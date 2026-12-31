import assert from "node:assert/strict";
import { resolve } from "node:path";

// Three independent demo sessions. Only the first successful submission loses its reply.
export async function contribution({ browser, base, check, errors, click, field, see }) {
  const api = base + "api/hub";
  const owner = await browser.newContext();
  const author = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const voter = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  for (const p of [author, voter]) {
    p.setDefaultTimeout(15000);
    p.on("pageerror", e => errors.push(e.message));
  }
  async function post(client, op, body) {
    const r = await client.request.post(api, {
      data: { area: op === "profile" ? "core" : "gallery", op, ...body },
    });
    const json = await r.json();
    assert.equal(r.status(), 200, op + " " + json.error);
    return json.result;
  }
  const gallery = async client => (await (await client.request.get(api)).json()).gallery;
  const title = "Mint tea by the window";
  const entries = async client => (await gallery(client)).entries.filter(e => e.title === title);
  const visit = async (p, path) => {
    await p.goto(base + "#" + path);
    await p.reload();
  };
  await post(owner, "profile", { name: "Host", localAdmin: true });
  await post(author, "profile", { name: "Cam" });
  await post(voter, "profile", { name: "Mint" });
  let key, submissions = 0;
  await author.route(api, async route => {
    const req = route.request();
    const data = req.method() === "POST" && req.postDataJSON();
    if (data?.op !== "submit") return route.continue();
    submissions++;
    if (submissions !== 1) return route.continue();
    key = data.submissionKey;
    const r = await route.fetch();
    if (!r.ok()) return route.fulfill({ response: r });
    await route.abort("failed");
  });
  async function send(revision) {
    await field(author, "title").fill(title);
    await click(author, "Framing desk →");
    if (!revision) await field(author, "image").setInputFiles(resolve("public/a.webp"));
    await click(author, "The story →");
    if (revision) await field(author, "caption").fill("A warm cup for two");
    await click(author, "Final check →");
    await field(author, "consent").check();
    await click(author, "Submit for review");
    if (!revision) await click(author, "Check receipt");
    await see(author, "Sent for review");
    const [entry] = await entries(author);
    assert.equal(entry.status, "pending");
    await see(author, "Received · " + entry.id.slice(0, 8));
    assert.equal(await author.locator(".toast").count(), 0);
    await click(author, "Lift receipt");
    await see(author, "Return receipt");
    if (!revision) {
      await author.waitForTimeout(1950);
      await check(author, "contribution-receipt");
    }
    await click(author, "Return receipt");
    if (revision) {
      await click(author, "Open my mailbox");
      await see(author, "Entries · In review");
      await click(author, title + " →");
    } else await click(author, "View my entry");
    await see(author, "Awaiting moderation");
    assert.ok(author.url().endsWith("#gallery/" + entry.id));
    assert.deepEqual(await entries(voter), []);
    return entry.id;
  }
  try {
    await visit(author, "challenges/desk");
    await click(author, "Submit entry");
    const id = await send(false);
    assert.equal(submissions, 1);
    assert.ok(key);
    assert.equal((await post(voter, "receipt", { submissionKey: key })).id, "");
    console.log("PASS lost reply recovered by author alone");
    const note = "Please add a story";
    await post(owner, "review", { id, status: "changes", note });
    await author.reload();
    await see(author, note);
    await click(author, "Update entry");
    assert.equal(await send(true), id);
    assert.equal(submissions, 2);
    const pending = await entries(owner);
    assert.equal(pending.length, 1);
    assert.equal(pending[0].caption, "A warm cup for two");
    await post(owner, "review", { id, status: "published" });
    assert.equal((await post(author, "receipt", { submissionKey: key })).id, id);
    console.log("PASS revised entry keeps original receipt");
    await author.reload();
    const vote = p => p.locator("[data-art-vote]:visible").first();
    await vote(author).waitFor();
    assert.ok(await vote(author).isDisabled());
    await visit(voter, "gallery/" + id);
    await click(voter, "Like " + title);
    await voter.locator('[data-art-like][aria-pressed=true]').first().waitFor();
    for (const cast of [true, false, true]) {
      await vote(voter).click();
      await click(voter, cast ? "Place ballot" : "Lift ballot");
      await click(voter, cast ? "Cast vote" : "Withdraw vote");
      await see(voter, cast ? "Vote recorded" : "Vote removed");
      await click(voter, "Back to artwork");
      await vote(voter).waitFor();
      await voter.reload();
      await vote(voter).waitFor();
      assert.equal(await vote(voter).getAttribute("aria-pressed"), String(cast));
      const state = await gallery(voter);
      const art = state.entries.find(e => e.id === id);
      assert.ok(art.liked);
      assert.equal(art.votes, Number(cast));
      assert.equal(state.campaigns.find(q => q.id === "desk").used, Number(cast));
    }
    await check(voter, "contribution-voted");
    console.log("PASS vote, withdrawal and recast persisted across reload");
  } catch (error) {
    for (const p of [author, voter]) console.error(p.url(), (await p.locator("body").innerText()).slice(-550));
    throw error;
  }
}
