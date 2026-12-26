/* Rooms: Boss raid and Tug of War between real browsers and the account
   service, run on this machine (plans/games.md, section 7). The rules are
   check-together.mjs's and the room's own refusals are workers/api/test/
   play.test.ts's; this is what people see.

     A. Making a room, its link, asking a friend, and the friend's inbox.
     B. A guest joins by the link under a codename made for the visit, and
        a signed-out visitor is asked before one is made.
     C. A round starts for everyone at once; a hit by one shows for all; a
        seat not ready is the game's until its person joins; a page
        reloaded in mid-round is back in its seat.
     D. The end: every card tells the same story, and the room plays again.
     E. Tug of War from the other side: yours is always on the left.
     G. A camp: its row on Camps, the room its members see, and the way in.
     J. Keep the Fire with two people by a link: each on a side, the same
        night in both browsers, a word typed by one gone for the other, a
        page reloaded, and a whole night to one end on both cards.
     I. The day's rounds used up: Start says so, the room stays, and
        playing alone still works.
     F. No text is cut and nothing scrolls sideways, on a phone or a
        computer, in either theme.

   Needs a build with accounts whose service is http://localhost:8791, and
   BASE_URL on localhost (127.0.0.1 is another site to a cookie).
     GT_PLAY_ROOMS=1 when building, while PLAY_ON is "0" (rooms-switch.mjs).
     BASE_URL=http://localhost:8765 npm run rooms
     SHOTS=<folder> also keeps pictures. */
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { localService, signIn } from "./lib/local-service.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B || !existsSync(join(ROOT, "_site", "games", "together", "index.html"))) { console.log("SKIP  rooms needs BASE_URL and a build with accounts and rooms: GT_ACCOUNTS=1, and GT_PLAY_ROOMS=1 while PLAY_ON is \"0\""); process.exit(0); }
let passed = 0, failed = 0;
const chk = (ok, what, seen = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}${!ok && seen !== "" ? `: ${typeof seen === "string" ? seen : JSON.stringify(seen)}` : ""}`); };
/* The day's rounds, for section I: two raids and a match, and a night of the fire, which counts as two. */
const service = await localService(ROOT, B, ["PLAY_ON:1", "LIVE_ON:1", "PLAY_ROUNDS_DAILY:5"]);
const browser = await chromium.launch(), errors = [], faults = new Set(), open = [];
async function person(name, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", ...o }), p = await ctx.newPage();
  open.push(ctx);
  p.on("pageerror", (e) => errors.push(`${name}: ${e}`));
  /* What a screen reader is given to say. */
  await p.addInitScript(() => { window.__heard = []; document.addEventListener("DOMContentLoaded", () => { const l = document.getElementById("tg-live"); if (l) new MutationObserver(() => { if (l.textContent) window.__heard.push(l.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); }); });
  p.name = name;
  return p;
}
const snap = (p) => p.evaluate(() => window.__ttRaid.snapshot());
const seats = (p) => p.$$eval(".tg-seat", (l) => l.map((e) => [e.querySelector(".tg-seat__name").textContent.trim(), e.querySelector(".tg-seat__note").textContent]));
const wait = (p, fn, arg, ms = 12000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
/* What the rest of the gate stands on: without it, it stops and says where. */
const must = async (p, fn, ms) => { if (!(await wait(p, fn, null, ms))) throw new Error(`${p.name} waited in vain for ${String(fn).slice(6, 160)}`); };
async function look(p, label) {
  const out = await p.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth) out.push("scrolls sideways");
    for (const e of document.querySelectorAll("#tg button, .grp .glist__row span, #tg p, #tg th, #tg td, #tg dd, #tg h1, #tg h2, #tg li span")) {
      if (!e.getClientRects().length || e.closest(".visually-hidden") || !e.textContent.trim()) continue;
      const r = e.getBoundingClientRect();
      if ((getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 1) || r.right > innerWidth + 1 || r.left < -1) out.push(`"${e.textContent.trim().slice(0, 30)}"`);
    }
    return out;
  });
  out.forEach((x) => faults.add(`${p.name}, ${label}: ${x}`));
  if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, `${label}-${p.name}.png`) });
}
const typeWord = async (p) => { const s = await snap(p); if (s.word) for (const ch of [...s.word].slice(s.typed)) await p.keyboard.type(ch, { delay: 60 }); };

async function raid() {
  const A = await person("maker", { viewport: { width: 1440, height: 900 }, colorScheme: "dark" }), F = await person("friend"), G = await person("guest", { colorScheme: "dark" });
  const [a, f] = [await signIn(A, B, service.api, "room-a@example.com"), await signIn(F, B, service.api, "room-b@example.com")];
  for (const [p, h] of [[A, f.handle], [F, a.handle]]) await p.evaluate(async ([u]) => { await fetch(u, { method: "POST", credentials: "include" }); }, [`${service.api}/friends/${h}`]);

  /* The friend chooses a body, as a person does on their picture's page: the room is to carry it to the maker's page. */
  const BODY = "b1:oak:kkkkk:moss:-:-:ready";
  await F.evaluate(async ([u, body]) => { await fetch(u, { method: "PUT", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ body }) }); }, [`${service.api}/me/body`, BODY]);

  await G.goto(`${B}/games/together/?room=ZZZZ-ZZZ2`);
  chk(await wait(G, () => document.getElementById("tg-note").textContent === "This room is not open."), "A. a link to no room says so");
  await A.goto(`${B}/games/together/`);
  await A.click('[data-tg-seats="3"]');
  await A.click("#tg-make");
  await A.waitForSelector("#tg-invite:not([hidden])", { timeout: 15000 });
  const code = new URL(A.url()).searchParams.get("room");
  chk(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code || "") && (await A.textContent("#tg-link")).endsWith(`/games/together/?room=${code}`), "A. Invite friends makes a room with a link", A.url());
  await A.click("#tg-ask-friend");
  await A.waitForSelector(`[data-ask="${f.handle}"]`);
  await look(A, "1-ask");
  await A.click(`[data-ask="${f.handle}"]`);
  chk(await wait(A, (h) => document.getElementById("tg-note").textContent === `${h} has been asked.`, f.handle), "A. a friend is asked", await A.textContent("#tg-note"));
  await F.goto(`${B}/you/inbox/`);
  await F.waitForSelector('#inbox-list [data-kind="play_ask"]', { timeout: 15000 });
  const line = await F.textContent('#inbox-list [data-kind="play_ask"] .inbox__line');
  chk(line.trim() === `${a.handle} asks you to play Boss raid now.`, "A. the friend's inbox says who asks, and to what", line);
  await F.click('#inbox-list [data-kind="play_ask"] .inbox__head');
  await Promise.all([F.waitForURL(/together/), F.click('#inbox-list [data-kind="play_ask"] [data-action="join"]')]);

  /* Held before it can know who is there, a link offers nothing to press. */
  /* Seen at every change of the page, not at every frame: a page that is not in front may be given no
     frames at all, and then nothing was seen and the check failed for no fault of the page (two runs in
     five, December 26, 2026). A change of the page is what could offer a button, so each one is looked at. */
  await G.addInitScript(() => {
    window.__offered = [];
    const see = () => { const b = document.getElementById("tg-go"), t = document.getElementById("tg-go-text"); if (b && t && b.getClientRects().length && window.__offered.at(-1) !== t.textContent) window.__offered.push(t.textContent); };
    new MutationObserver(see).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  });
  await G.goto(`${B}/games/together/?room=${code}`);
  await wait(G, () => document.getElementById("tg-go-text").textContent === "Join as a guest");
  /* The recorder looks once a frame, and the first thing it saw is judged. */
  await wait(G, () => window.__offered.length > 0);
  const offered = await G.evaluate(() => [window.__offered[0], document.getElementById("tg-note").textContent]);
  chk(offered[0] === "Join as a guest" && /or sign in/.test(offered[1]), "B. a link offers nothing to press until the page knows who opened it", offered);
  await look(G, "2-asked");
  await must(A, () => document.querySelectorAll(".tg-seat__note").length === 3 && [...document.querySelectorAll(".tg-seat__note")].filter((e) => e.textContent !== "Played by the game").length === 2);
  /* How a seat looks comes in a message of its own before the room (workers/api/src/play/seats.ts), and the page remembers it where every place reads a person's look. */
  const bodies = await A.evaluate(async ([h, mine]) => { const v = new URL(document.querySelector('script[src*="/assets/js/main.js"]').src).search, w = await import(`/assets/js/social/worn.js${v}`); return [w.bodyBy(h), w.bodyBy(mine)]; }, [f.handle, a.handle]);
  chk(bodies[0] === BODY && bodies[1] === "", "A. the room tells the maker's page the body its friend chose, and names no body for a person who chose none", bodies);
  const before = (await seats(A)).filter((x) => x[1] !== "Played by the game").length;
  await G.click("#tg-go");
  const all = await wait(A, () => ![...document.querySelectorAll(".tg-seat__note")].some((e) => e.textContent === "Played by the game"));
  const list = await seats(A);
  chk(all && before === 2 && list[0][0] === "You" && list[1][0] === f.handle && / Guest$/.test(list[2][0]), "B. the friend and a guest are seated, and the guest is asked first and marked", list);
  await F.click("#tg-go");
  chk(await wait(A, () => document.querySelectorAll(".tg-seat__note")[1].textContent === "Ready") && /Not ready yet/.test(await A.textContent("#tg-note")), "B. the maker sees who is ready and who is not", await A.textContent("#tg-note"));
  await F.click("#tg-say-btn"); await look(F, "3-say"); await F.click("#tg-say-btn-k1");
  chk(await wait(A, () => document.querySelector('[data-seat="1"] .tg-seat__said').textContent === "Good luck."), "B. a phrase shows by the seat of whoever said it");
  await Promise.all([look(A, "4-room"), look(F, "4-room"), look(G, "4-room")]);

  /* Lines are said in turn, a fifth of a second apart. */
  await wait(A, (x) => window.__heard.join(" ").includes(x), `${f.handle}: Good luck.`, 3000);
  const heard = (await A.evaluate(() => window.__heard)).join(" ");
  chk([`${f.handle} has joined.`, `${f.handle} is ready.`, `${f.handle}: Good luck.`].every((x) => heard.includes(x)), "B. who comes, who is ready and what is said are read out in the lobby", heard);

  await A.click("#tg-go");
  chk((await wait(A, () => window.__ttRaid.state === "play")) && (await wait(F, () => window.__ttRaid.state === "play")), "C. the round starts for everyone who is ready");
  chk(await wait(G, () => document.getElementById("tg-go-text").textContent === "Join the round"), "C. a person not ready is offered the round under way");
  await Promise.all([wait(A, () => window.__ttRaid.snapshot().phase === "fight" && window.__ttRaid.snapshot().word), wait(F, () => window.__ttRaid.snapshot().phase === "fight")]);
  const hp = (await snap(F)).room.hp;
  await typeWord(A);
  chk(await wait(F, (h) => window.__ttRaid.snapshot().room.hp < h, hp, 5000), "C. a hit by one shows for all");
  const was = (await snap(A)).room.seats.map((x) => x[1]);
  await G.click("#tg-go");
  chk(was[2] === 1 && (await wait(A, () => window.__ttRaid.snapshot().room.seats[2][1] === 0)) && (await wait(G, () => window.__ttRaid.state === "play")), "C. the game plays the seat until its person joins, in mid-round", was);
  await F.reload();
  const seen = await wait(A, () => window.__ttRaid.snapshot().room.seats[1][1] === 0);
  chk(seen && (await wait(F, () => window.__ttRaid && window.__ttRaid.state === "play" && window.__ttRaid.snapshot().room)), "C. a page reloaded in mid-round is back in its seat, playing");
  await wait(G, () => window.__ttRaid.snapshot().phase === "fight");
  await Promise.all([look(A, "5-raid"), look(F, "5-raid"), look(G, "5-raid")]);
  const same = await Promise.all([A, F, G].map(async (p) => (await snap(p)).room.at));
  chk(new Set(same).size === 1, "C. everyone fights the same boss", same);

  const over = await Promise.all([A, F, G].map((p) => wait(p, () => window.__ttRaid.state === "end", null, 60000)));
  const cards = await Promise.all([A, F, G].map((p) => p.$$eval("#tg-end-card tbody tr", (l) => l.map((r) => [...r.querySelectorAll("td")].map((c) => c.textContent).join()))));
  chk(over.every(Boolean) && new Set(cards.map((c) => c.join("|"))).size === 1 && cards[0].length === 3, "D. left alone the raid is lost, and every card tells the same story", cards);
  await Promise.all([look(A, "6-end"), look(F, "6-end"), look(G, "6-end")]);
  await wait(F, () => /starts the round/.test(document.getElementById("tg-end-note").textContent));
  await F.click("#tg-again"); await A.click("#tg-again");
  chk((await wait(F, () => window.__ttRaid.state === "play")) && (await wait(A, () => window.__ttRaid.state === "play")), "D. the room plays again");
  await A.keyboard.press("Escape"); await A.click("#tg-quit");
  chk(await wait(F, () => window.__ttRaid.snapshot().room && window.__ttRaid.snapshot().room.seats[0][1] === 1), "D. the game takes the seat of a person who leaves the round");
  await A.click("#tg-change"); await A.click("#tg-out");
  chk((await wait(A, () => !document.getElementById("tg-make").hidden)) && !/room=/.test(A.url()), "D. Leave room goes back to the start");

}
/* Two others, at the same time, on the rope. */
async function tug() {
  const A = await person("puller", { viewport: { width: 1440, height: 900 } }), F = await person("rival", { colorScheme: "dark" });
  const [a, f] = [await signIn(A, B, service.api, "room-c@example.com"), await signIn(F, B, service.api, "room-d@example.com")];
  const ask = (p, method, path, body) => p.evaluate(async ([u, m, b]) => { const r = await fetch(u, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined }), j = await r.json(); if (!r.ok) throw new Error(`${m} ${u}: ${r.status} ${JSON.stringify(j)}`); return j; }, [service.api + path, method, body]);
  await ask(A, "POST", `/friends/${f.handle}`); await ask(F, "POST", `/friends/${a.handle}`);
  const made = await ask(A, "POST", "/groups", {}), camp = made.id;
  await ask(A, "POST", `/groups/${camp}/invite`, { to: f.handle }); await ask(F, "POST", `/groups/${camp}/join`, {});
  await A.goto(`${B}/camps/`);
  await Promise.all([A.waitForURL(/together/), A.click('[data-group-action="play"]')]);
  await must(A, () => document.getElementById("tg-make-text").textContent === "Invite the camp" && !document.getElementById("tg-make").hidden);
  chk(/^Everyone in .+ will see the room you open\.$/.test(await A.textContent("#tg-note")), "G. from a camp's page, the room is offered to the camp", await A.textContent("#tg-note"));
  await A.click("#tg-game"); await A.click('[data-tg-game="tug"]'); await look(A, "8-camp"); await A.click("#tg-make"); await A.waitForSelector("#tg-invite:not([hidden])");
  await F.goto(`${B}/camps/`);
  const open = await wait(F, () => { const v = document.querySelector('[data-group-action="play"] .glist__value'); return v && v.textContent === "A room is open"; });
  await look(F, "8-camp"); await Promise.all([F.waitForURL(/together/), F.click('[data-group-action="play"]')]);
  await must(F, () => document.getElementById("tg-go-text").textContent === "I am ready" && !document.getElementById("tg-go").hidden);
  chk(open && new URL(F.url()).searchParams.get("room") === new URL(A.url()).searchParams.get("room"), "G. another member sees that a room is open, and goes straight in", [open, F.url()]);
  await F.click("#tg-go"); await must(A, () => document.querySelectorAll(".tg-seat__note")[1].textContent === "Ready"); await A.click("#tg-go");
  await Promise.all([A, F].map((p) => must(p, () => window.__ttRaid.state === "play" && window.__ttRaid.snapshot().pair, 20000)));
  /* The friend lands every word and the maker none: the rope goes the
     friend's way, which on the friend's own screen is left. */
  for (const end = Date.now() + 26000; Date.now() < end;) {
    const s = await snap(F);
    if (s.state !== "play" || (s.room && s.room.rope <= -2)) break;
    if (s.pair && !s.typed) for (const ch of s.pair[0]) await F.keyboard.press(ch, { delay: 90 }); else await F.waitForTimeout(40);
  }
  /* Where each painted stage holds the rope (games/bout/tug-stage.js), in the
     rope's own steps, since a phone's stage is smaller than a computer's:
     less than nothing is to the left. Each eases to the room's rope in its own
     time, so the two are read until both have come to rest at one place. */
  const x = (p) => p.evaluate(() => -window.__ttRaid.snapshot().art.rope);
  let xa, xf;
  for (const end = Date.now() + 10000; Date.now() < end;) { [xa, xf] = await Promise.all([x(A), x(F)]); if (xf <= -1 && Math.abs(xa + xf) < 0.1) break; await F.waitForTimeout(100); }
  chk(xf <= -1 && Math.abs(xa + xf) < 0.1, "E. each person's own side is on the left, on one rope", [xa, xf]);
  await Promise.all([look(A, "7-tug"), look(F, "7-tug")]);
}

/* The raid was started twice and the rope once: three, all this service
   allows in a day. */
/* Keep the Fire, one fire side by side: two people by a link, a whole night. */
/* An orangutan in a teal bandana (og/picture.js, pictureId). */
const PIC = "m:head:original:teal:orangutan";
async function fire() {
  const A = await person("keeper", { viewport: { width: 1440, height: 900 }, colorScheme: "dark" }), F = await person("other");
  await signIn(A, B, service.api, "room-f@example.com");
  const friend = await signIn(F, B, service.api, "room-g@example.com");
  /* The friend is an orangutan in a teal bandana and a cap, with a copper coat: as themselves at the fire. The
     cap is held by the account, as it is once it is bought. */
  const LOOK = { pic: PIC, worn: ["head-cap"], body: "b1:oak:kkkkk:russet:-:-:ready" };
  const held = spawnSync(process.execPath, [join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js"), "d1", "execute", "guerillatype", "--local", "--persist-to", service.state, "--command",
    `INSERT OR IGNORE INTO trade_holdings (user_id, item, serial, got_at, how) VALUES ('${friend.id}', 'head-cap', NULL, '2026-11-01T00:00:00.000Z', 'buy')`], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" } });
  const put = (path, body) => F.evaluate(async ([u, b]) => (await fetch(u, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })).status, [service.api + path, body]);
  const dressed = [held.status, await put("/me/picture", { pic: LOOK.pic }), await put("/me/worn", { worn: LOOK.worn }), await put("/me/body", { body: LOOK.body })];
  /* The keeper has a walnut coat of their own, and the plain picture. */
  await A.evaluate(async ([u, b]) => { await fetch(u, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }); }, [service.api + "/me/body", { body: "b1:oak:kkkkk:chestnut:-:-:ready" }]);
  chk(dressed.join() === "0,200,200,200", "J. the friend has a picture, a cap the account holds, and a body of their own", dressed.join() + " " + (held.stderr || "").slice(-200));
  await A.goto(`${B}/games/together/?game=fire`);
  await A.click("#tg-make"); await A.waitForSelector("#tg-invite:not([hidden])", { timeout: 15000 });
  const code = new URL(A.url()).searchParams.get("room");
  await F.goto(`${B}/games/together/?room=${code}`);
  await must(F, () => document.getElementById("tg-go-text").textContent === "I am ready");
  chk((await F.textContent("#tg-game-text")) === "Keep the Fire" && (await F.textContent("#tg-rule")).startsWith("Keep one fire together."), "J. a link to a room of Keep the Fire opens that game", await F.textContent("#tg-game-text"));
  await F.click("#tg-go");
  await must(A, () => document.querySelectorAll(".tg-seat__note")[1].textContent === "Ready");
  await Promise.all([look(A, "10-fire-room"), look(F, "10-fire-room")]);
  await A.click("#tg-go");
  await Promise.all([must(A, () => window.__ttRaid.state === "play" && (window.__ttRaid.snapshot().creatures || []).length >= 2, 30000), must(F, () => window.__ttRaid.state === "play" && (window.__ttRaid.snapshot().creatures || []).length >= 2, 30000)]);
  const [sa, sf] = [await snap(A), await snap(F)];
  chk(sa.side === "the left" && sf.side === "the right" && sa.creatures.some((c) => c.seat === 1) && sf.creatures.some((c) => c.seat === 0), "J. each has a side of the wood, and sees the other's creatures", [sa.side, sf.side]);
  chk(sa.creatures.filter((c) => c.seat === 1 && c.p > 0.5).every((c) => c.dim) && sa.creatures.filter((c) => c.seat === 0).every((c) => !c.dim), "J. another side's creatures are dim among the trees, and one's own are plain");
  const same = (x, y) => { const mine = new Map(x.creatures.map((c) => [c.id, c.text])); return y.creatures.filter((c) => mine.has(c.id)).every((c) => mine.get(c.id) === c.text); };
  /* The friends themselves at the fire: the keeper's page draws the friend from their picture, in what it wears and in their own body. */
  chk(sa.people && sa.people[1] && sa.people[1].pic === LOOK.pic && sa.people[1].worn.join() === LOOK.worn.join() && sa.people[1].body === LOOK.body && sa.people[0].me && !sf.people[0].me && sa.sitters.length === 2, "J. each sits by the fire as themselves: the friend's picture, what it wears, and their own body reach the other's page", JSON.stringify(sa.people && sa.people[1]));
  chk(same(sa, sf) && sa.room.from === sf.room.from, "J. both browsers lay out the same night: the same words on the same creatures, from the same moment");
  await Promise.all([look(A, "11-fire"), look(F, "11-fire")]);
  /* The keeper types one of its own: the other sees it gone, and counted. */
  const mine = sa.creatures.filter((c) => c.seat === 0).sort((x, y) => x.p - y.p)[0];
  for (const ch of mine.text) await A.keyboard.type(ch, { delay: 40 });
  chk(await wait(F, (id) => { const s = window.__ttRaid.snapshot(); return s.room.seats[0][1] >= 1 && !s.creatures.some((c) => c.id === id); }, mine.id, 6000), "J. a word typed by one is gone for the other, and counted to its seat");
  /* A page reloaded in mid-night is back on its side, in the same wave. */
  await F.reload();
  chk((await wait(F, () => window.__ttRaid && window.__ttRaid.state === "play" && (window.__ttRaid.snapshot().creatures || []).length > 0, null, 20000)) && (await snap(F)).side === "the right", "J. a page reloaded in mid-night is back on its side, playing");
  /* Back in the middle of a wave, it holds what the other holds: the logs, the count, and a word the other has half typed. */
  await must(A, () => window.__ttRaid.snapshot().creatures.some((c) => c.seat === 1 && !c.dim && !c.held && c.text.length >= 4), 60000);
  const half = (await snap(A)).creatures.filter((c) => c.seat === 1 && !c.dim && !c.held && c.text.length >= 4).sort((x, y) => y.p - x.p)[0];
  for (const ch of half.text.slice(0, 2)) await A.keyboard.type(ch, { delay: 40 });
  const seen = await wait(F, (id) => { const c = window.__ttRaid.snapshot().creatures.find((x) => x.id === id), el = [...document.querySelectorAll(".gx-fire__plate.is-held")]; return !!c && c.held && el.some((e) => e.querySelector(".tg-mark")); }, half.id, 5000);
  const [ha, hf] = [await snap(A), await snap(F)];
  chk(seen && (ha.creatures.find((c) => c.id === half.id) || {}).done === 2, "J. a word half typed by one is shown to the other as begun, with the beginner's mark, and is not the other's to take", JSON.stringify({ seen, word: half.text }));
  chk(ha.room.logs === hf.room.logs && ha.room.wave === hf.room.wave && JSON.stringify(ha.room.seats.map((x) => x.slice(0, 4))) === JSON.stringify(hf.room.seats.map((x) => x.slice(0, 4))), "J. the page that came back holds the same logs, wave and counts as the other", JSON.stringify([ha.room.logs, hf.room.logs, ha.room.seats, hf.room.seats]));
  await Promise.all([look(A, "11b-fire-held"), look(F, "11b-fire-held")]);
  for (const ch of half.text.slice(2)) await A.keyboard.type(ch, { delay: 40 });
  /* Both type to the end of the night: the nearest the fire that is theirs to type. */
  /* With SHOTS, a picture of each page at a moment when the other sits facing out of the picture, which is where a person's own body is drawn. */
  const shot = new Set();
  /* The first rest: the cards between waves. The keeper takes a card for the fire that the other has begun;
     the other is told at once and takes another. What each page showed is kept for the checks below. */
  const rest = { seen: false, done: false };
  async function cardsOf(p) {
    return p.evaluate(() => { const st = document.querySelector(".gx-fire"), box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }, cards = [...document.querySelectorAll(".gx-fire__rest.is-shared .gx-fire__card")]; return { stage: box(st), cards: cards.map(box), lines: cards.map((c) => Math.round(c.getBoundingClientRect().height)), cut: [...document.querySelectorAll(".gx-fire__rest.is-shared *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" && !e.classList.contains("visually-hidden")).length, text: document.querySelector(".gx-fire__ask").textContent }; });
  }
  async function firstRest() {
    rest.seen = true;
    /* One page may be a frame ahead of the other: both are in the rest before either is read. */
    await Promise.all([A, F].map((p) => wait(p, () => !!window.__ttRaid.snapshot().rest)));
    const sa = await snap(A), fire = sa.rest.cards.findIndex((c) => c.fire), other = sa.rest.cards.findIndex((c, i) => i !== fire), word = sa.rest.cards[fire].word, second = sa.rest.cards[other].word;
    rest.same = JSON.stringify(sa.rest.cards.map((c) => c.word)) === JSON.stringify(((await snap(F)).rest || { cards: [] }).cards.map((c) => c.word));
    rest.open = await Promise.all([cardsOf(A), cardsOf(F)]);
    const was = sa.room.logs + sa.room.flares + sa.room.has.join("");
    await F.keyboard.type(word.slice(0, 2), { delay: 40 });
    rest.begun = await wait(A, (i) => { const r = window.__ttRaid.snapshot().rest; return !!r && r.cards[i].begun.length === 1; }, fire);
    await A.keyboard.type(word, { delay: 40 });
    rest.told = await wait(F, (w) => { const r = window.__ttRaid.snapshot().rest; return !!r && r.note.includes(`took ${w}. Take another.`) && !window.__ttRaid.snapshot().card; }, word);
    rest.spent = await wait(F, (i) => { const r = window.__ttRaid.snapshot().rest; return !!r && r.cards[i].spent && r.cards[i].takers.length === 1; }, fire);
    await F.keyboard.type(second.slice(0, 2), { delay: 40 });
    await Promise.all([look(A, "14-fire-rest"), look(F, "14-fire-rest")]);
    rest.mid = await Promise.all([cardsOf(A), cardsOf(F)]);
    await F.keyboard.type(second.slice(2), { delay: 40 });
    rest.both = await wait(A, () => { const s = window.__ttRaid.snapshot(); return !!s.rest && s.rest.cards.filter((c) => c.takers.length).length === 2 && s.rest.left <= 3; });
    const sb = await snap(A);
    rest.changed = sb.room.logs + sb.room.flares + sb.room.has.join("") !== was;
    rest.word = word; rest.done = true;
  }
  const play = async (p, other) => {
    for (const t0 = Date.now(); Date.now() - t0 < 330000;) {
      const s = await snap(p);
      if (s.state === "end") return true;
      if (s.phase === "rest" && s.rest) {
        if (!rest.seen) await firstRest();
        else if (rest.done && !s.rest.chosen) { const c = s.rest.cards.find((x) => !x.spent && !x.takers.length) || s.rest.cards.find((x) => !x.fire); if (c) await p.keyboard.type(c.word, { delay: 30 }); }
        await p.waitForTimeout(80);
        continue;
      }
      if (process.env.SHOTS && !shot.has(p) && s.phase === "wave" && s.sitters && s.sitters[other] && /^front/.test(s.sitters[other].way)) { await p.screenshot({ path: join(process.env.SHOTS, `13-fire-front-${p.name}.png`) }); const q = ((await snap(p)).sitters || [])[other]; if (q && /^front/.test(q.way)) shot.add(p); /* else it turned as the picture was taken: the next time it faces out is tried */ }
      const all = s.creatures || [], held = all.find((c) => c.id === s.target), next = held || all.filter((c) => !c.dim && !c.held).sort((x, y) => x.p - y.p)[0];
      if (s.phase === "wave" && next) { await p.keyboard.press([...next.text][next.done]); await p.waitForTimeout(40); } else await p.waitForTimeout(60);
    }
    return false;
  };
  const ended = await Promise.all([play(A, 1), play(F, 0)]);
  await Promise.all([A, F].map((p) => p.waitForSelector("#tg-end-card tbody tr", { timeout: 10000 }).catch(() => {})));
  const cards = await Promise.all([A, F].map((p) => p.evaluate(() => ({ title: document.getElementById("tg-end-title").textContent, big: document.getElementById("tg-end-big").textContent, cells: [...document.querySelectorAll("#tg-end-card tbody td")].map((c) => c.textContent).join(), again: document.getElementById("tg-again-text").textContent, played: document.querySelectorAll("#tg-end-card .tg-played").length }))));
  chk(rest.seen && rest.same && rest.open.every((o) => o.cards.length === 3), "J. between waves both are offered the same three cards", JSON.stringify(rest.open && rest.open.map((o) => o.cards.length)));
  chk(rest.begun && rest.spent && rest.changed, "J. a card for the fire that one takes is spent for the other, with the taker's name on it, and the fire has what it gives", JSON.stringify([rest.word, rest.begun, rest.spent, rest.changed]));
  chk(rest.told, "J. the one who had begun that card is told at once, and may take another");
  chk(rest.both, "J. with a card each, the wave does not wait out the rest");
  chk(rest.done && [...rest.open, ...rest.mid].every((o) => o.cut === 0) && rest.open.every((o, k) => JSON.stringify(o.lines) === JSON.stringify(rest.mid[k].lines) && JSON.stringify(o.cards) === JSON.stringify(rest.mid[k].cards)), "J. no card's words are cut, and no card moves or grows when somebody takes one", JSON.stringify(rest.mid && rest.mid.map((o, k) => [o.cut, rest.open[k].lines, o.lines])));
  chk(rest.done && rest.mid.every((o) => o.cards[0][0] > o.stage[0] + (o.stage[1] - o.stage[0]) * 0.45), "J. the cards sit in the lower half of the stage, under the fire and the friends above it", JSON.stringify(rest.mid && rest.mid.map((o) => [o.stage, o.cards[0]])));
  chk(ended.every(Boolean) && /till dawn|fire is out/.test(cards[0].title) && cards[0].title === cards[1].title && cards[0].big === cards[1].big, "J. the night ends for both at once, and both are told the same end", cards.map((c) => `${c.title}, ${c.big}`));
  chk(cards[0].cells === cards[1].cells && cards[0].cells.split(",").slice(0, 1).every((x) => Number(x) > 10) && cards.every((c) => c.played === 0 && /^(Again, together|Play again|Ready)$/.test(c.again)), "J. both end cards hold the same figures, and name no seat as the game's", JSON.stringify(cards.map((c) => [c.cells, c.played, c.again])));
  await Promise.all([look(A, "12-fire-end"), look(F, "12-fire-end")]);
}

async function spent() {
  const A = await person("late"), line = /^There are no more rounds with friends today\. Try again tomorrow\. You can still play alone\.$/;
  await signIn(A, B, service.api, "room-e@example.com");
  await A.goto(`${B}/games/together/`); await A.click("#tg-make"); await A.waitForSelector("#tg-invite:not([hidden])"); await A.click("#tg-go");
  const told = await wait(A, (s) => new RegExp(s).test(document.getElementById("tg-note").textContent), line.source);
  chk(told && (await A.evaluate(() => window.__ttRaid.state)) === "start" && /room=/.test(A.url()), "I. with the day's rounds used up, Start says so and the room stays", await A.textContent("#tg-note"));
  await look(A, "9-spent");
  await A.click("#tg-out"); await must(A, () => !document.getElementById("tg-make").hidden); await A.click("#tg-go");
  chk(await wait(A, () => window.__ttRaid.state === "play"), "I. and alone, the game still starts");
}

try {
  /* ROOMS_ONLY=fire runs the fire's night alone, and ROOMS_ONLY=raid the raid's sections alone, when that is what is being mended. */
  if (process.env.ROOMS_ONLY === "raid") await raid();
  else if (process.env.ROOMS_ONLY !== "fire") await Promise.all([raid(), tug()]);
  /* The pages of the raid and the match are closed first: eight pages that
     each still draw leave the night's two too little of the machine to draw in. */
  await Promise.all(open.splice(0).map((c) => c.close().catch(() => {})));
  if (process.env.ROOMS_ONLY !== "raid") await fire();
  if (!process.env.ROOMS_ONLY) await spent();
  chk(!faults.size, "F. no text is cut and nothing scrolls sideways", [...faults].slice(0, 8));
  chk(!errors.length, "no page error", errors.slice(0, 4));
} catch (e) { chk(false, "the gate ran to its end", String(e).slice(0, 700) + " | " + errors.slice(0, 3).join(" | ")); }
await browser.close();
service.stop();
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
