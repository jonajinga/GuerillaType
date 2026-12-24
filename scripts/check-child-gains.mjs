#!/usr/bin/env node
/* check-child-gains: the one letter a family's page may name, and the
   counts behind it (src/assets/js/key-weeks.js, src/families-family.njk;
   plans/families.md, F6; the owner's yes of December 24, 2026).

   Always (node):
     A. The counts: letters alone, by the week, with no text and no time;
        four weeks and no longer; only a child who has a place here; none
        before the family's page was opened, and none while off.
     B. The gain: enough presses in both weeks, a change too large for
        luck, never a loss, and seldom one where there is none.
     C. Where it is: outside every profile, sync, backup, and summary, and
        gone with a child's place, an account, and Delete everything. The
        privacy page says so.
   Browser (BASE_URL, a build with accounts; the service is a stand-in):
     D. A run in a child's place is counted, and nothing of it is sent.
     E. The adult's page: the gain, the switch, and a child with none
        left out.

   Usage: node scripts/check-child-gains.mjs     (npm run child-gains)
          BASE_URL=http://localhost:8765 node scripts/check-child-gains.mjs */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const K = await import("../src/assets/js/key-weeks.js");

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8"), bare = (f) => read(f).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
const B = (process.env.BASE_URL || "").replace(/\/$/, ""), J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };
const kept = () => JSON.parse(store.get(K.KEY_WEEKS) || "null");
const place = (...ids) => store.set("gt:room", J({ at: "child", kids: ids.map((id) => ({ id, name: id })) }));
/* A Thursday, at noon. */
const NOW = new Date(2026, 11, 24, 12), later = (days) => new Date(2026, 11, 24 + days, 12);

console.log("\n## A. The counts");
{
  chk(K.monday(NOW) === "2026-12-21" && K.monday(new Date(2026, 11, 27, 23, 59)) === "2026-12-21" && K.monday(new Date(2026, 11, 28)) === "2026-12-28" && K.monday(NOW, 3) === "2026-11-30", "a week is named by its Monday");
  place("mia"); K.count("mia", { b: { n: 5, errors: 1 } }, NOW);
  chk(!store.has(K.KEY_WEEKS), "nothing is counted before the family's page was opened here");
  chk(J(K.begin()) === J({ on: true, kids: {} }), "the switch is on at first");
  K.count("mia", { b: { n: 5, errors: 1, sumMs: 900, lastSeen: 1798000000000 }, B: { n: 2, errors: 1 }, " ": { n: 9, errors: 0 }, 7: { n: 3, errors: 0 }, ",": { n: 1, errors: 1 }, é: { n: 1, errors: 0 } }, NOW);
  chk(J(kept()) === J({ on: true, kids: { mia: { "2026-12-21": { b: [7, 2], é: [1, 0] } } } }), "a letter's hits and misses, small and capital as one, and no space, figure, sign, or time", J(kept()));
  K.count("adult", { b: { n: 5, errors: 1 } }, NOW); chk(J(Object.keys(kept().kids)) === J(["mia"]), "nobody is counted who has no child's place here");
  K.sweep(new Date(2027, 0, 17, 23, 59)); chk(!!kept().kids.mia, "a week's counts are there to the end of its fourth week");
  K.sweep(new Date(2027, 0, 18)); chk(J(kept()) === J({ on: true, kids: {} }), "and are deleted as the fourth after it begins, not hidden", store.get(K.KEY_WEEKS));
  for (let w = 0; w < 9; w++) K.count("mia", { b: { n: 5, errors: 1 } }, later(w * 7));
  chk(Object.keys(kept().kids.mia).length === 4, "nine weeks of typing keep four");
  K.sweep(NOW); chk(Object.keys(kept().kids.mia || {}).every((w) => w <= "2026-12-21"), "a clock set back leaves no week from ahead");
  place("mia", "tom"); K.count("mia", { b: { n: 5, errors: 1 } }, NOW); K.count("tom", { b: { n: 5, errors: 1 } }, NOW);
  K.forgetChild("tom"); chk(J(Object.keys(kept().kids)) === J(["mia"]), "a child's counts can go alone");
  place("tom"); K.sweep(NOW); chk(J(kept().kids) === "{}", "and go by themselves with the child's place");
  place("mia"); K.count("mia", { b: { n: 5, errors: 1 } }, NOW); K.setOn(false);
  chk(J(kept()) === J({ on: false, kids: {} }), "off deletes every count at once");
  K.count("mia", { b: { n: 5, errors: 1 } }, NOW); K.begin(); chk(J(kept()) === J({ on: false, kids: {} }), "and nothing is counted then, nor does opening the page turn it on");
  store.set(K.KEY_WEEKS, "{broken"); chk(J(K.sweep()) === J({ on: false, kids: {} }), "a broken line counts nothing, and is no error");
  store.clear();
}

console.log("\n## B. The gain");
{
  const W = (was, is) => ({ [K.monday(NOW, 1)]: was, [K.monday(NOW)]: is });
  chk(K.gain(W({ b: [60, 15] }, { b: [60, 3] }), NOW) === "b" && K.gainText("b") === "The letter B is surer than last week.", "a letter missed far less is named");
  chk(K.gain(W({ b: [60, 3] }, { b: [60, 15] }), NOW) === null, "one missed more is never told of");
  chk(K.gain(W({ b: [29, 20] }, { b: [200, 0] }), NOW) === null && K.gain(W({ b: [200, 60] }, { b: [29, 0] }), NOW) === null && K.gain(W({ b: [30, 20] }, { b: [30, 0] }), NOW) === "b", "30 presses in each week, and no fewer");
  chk(K.gain(W({ b: [40, 4] }, { b: [40, 2] }), NOW) === null, "a small change is not told");
  chk(K.gain(W({ b: [60, 15], e: [90, 40] }, { b: [60, 3], e: [90, 2] }), NOW) === "e", "one letter, the surest");
  chk(K.gain({ [K.monday(NOW, 2)]: { b: [60, 15] }, [K.monday(NOW)]: { b: [60, 3] } }, NOW) === null, "last week is the week before this, and no other");
  chk(K.gain(undefined, NOW) === null && K.gain({}, NOW) === null, "no counts, no gain");
  /* Fisher's own: of 8 cups, 4 of each, all four found, is 1 in 70. */
  chk(Math.abs(K.chance([4, 4], [4, 0]) - 1 / 70) < 1e-12, "the chance is Fisher's exact one", String(K.chance([4, 4], [4, 0])));
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, slips = (n) => { let m = 0; for (let i = 0; i < n; i++) if (rnd() < 0.12) m++; return [n, m]; };
  let by = 0; for (let i = 0; i < 1500; i++) { const l = [..."etaoinshrdlu"], a = Object.fromEntries(l.map((c) => [c, slips(120)])), b = Object.fromEntries(l.map((c) => [c, slips(120)])); if (K.gain(W(a, b), NOW)) by++; }
  chk(by / 1500 <= 0.05, `where nothing changed, luck names a letter in ${(by / 15).toFixed(1)} weeks of 100, and five is the most`);
}

console.log("\n## C. Where it is");
{
  const name = /gt:key-weeks|key-weeks\.js/, files = readdirSync(join(ROOT, "src/assets/js"), { recursive: true }).map(String).filter((f) => f.endsWith(".js") && name.test(bare(`src/assets/js/${f}`))).map((f) => f.replace(/\\/g, "/")).sort();
  chk(J(files) === J(["child-room.js", "engine/session-recorder.js", "key-weeks.js", "main.js", "pages/account-panel.js", "pages/families-page.js", "pages/settings-boot.js", "room-move.js"]), "no sync, backup, share, or summary knows of it", J(files));
  chk(!/fetch\(|sendBeacon|import\(/.test(bare("src/assets/js/key-weeks.js")) && !/updateActive|saveProfiles/.test(bare("src/assets/js/key-weeks.js")), "it sends nothing, and writes in no profile");
  chk(/"gt:key-weeks"/.test(bare("src/assets/js/room-move.js")), "it stays with the computer when the place changes");
  chk(/getItem\("gt:key-weeks"\)\) import\("\.\/key-weeks\.js"\)\.then\(\(m\) => m\.sweep\(\)\)/.test(bare("src/assets/js/main.js")), "every page deletes what is too old");
  chk(/removeItem\("gt:key-weeks"\)/.test(bare("src/assets/js/pages/settings-boot.js")) && /forgetChild\(gone\)/.test(bare("src/assets/js/pages/settings-boot.js")), "Delete everything and Delete profile take it");
  const room = bare("src/assets/js/child-room.js"); chk(/forgetChild\(id\);/.test(room) && /forgetRooms\(\);\s*forget\(\);/.test(room), "so does deleting a child's place");
  chk(/removeItem\("gt:key-weeks"\)/.test(bare("src/assets/js/pages/account-panel.js")), "and deleting the account");
  chk(!/key-weeks/.test(bare("src/assets/js/pages/first-keys-page.js")), "First keys keeps no key pressed, as the privacy page says");
  const priv = read("src/privacy.md");
  chk(["The counts are never sent to me: they are in no sync, no backup file, and no summary for a class or a family.", "A week's counts are deleted four weeks after the week began", "It keeps no text with them, no day, and no time of day", "which deletes them all at once"].every((t) => priv.includes(t)), "the privacy page says all of this");
}

const SITE = join(ROOT, "_site");
if (!B) console.log("\n(BASE_URL not set: the browser half was skipped)");
else if (!existsSync(join(SITE, "families", "family", "index.html"))) {
  console.log("\n## D. A build without accounts");
  chk(!/A child's gains|Count hits and misses/.test(readFileSync(join(SITE, "privacy", "index.html"), "utf8").replace(/&#39;|’/g, "'")), "has no family, and its privacy page no word of this");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const tag = readFileSync(join(SITE, "index.html"), "utf8").match(/<meta\b[^>]*\bname=["']?gt-api\b[^>]*>/)[0], API = tag.match(/\bcontent=["']?([^"'\s>]+)/)[1].replace(/\/$/, "");
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const ME = { id: "u-1", handle: "QuietOtter123" }, session = { user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() };
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [], sent = [];
  let families = [{ id: "f1", name: "Bright Lantern", members: 0, goal: 60, work: null }];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("request", (r) => sent.push(`${r.url()} ${r.postData() || ""}`));
  await ctx.route(`${API}/**`, async (r) => {
    const q = r.request(), path = new URL(q.url()).pathname, say = (body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: J(body) });
    if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    if (path === "/auth/me") return say(session);
    if (path === "/families") return say({ made: families, joined: [], max: 3 });
    if (path === "/families/f1") { if (q.method() === "DELETE") { families = []; return r.fulfill({ status: 204, headers: cors }); } return say({ id: "f1", name: "Bright Lantern", code: null, until: null, goal: 60, work: null, members: [], max: 12 }); }
    return say({ error: "not_found", message: "No such endpoint." }, 404);
  });
  const line = () => p.evaluate(() => JSON.parse(localStorage.getItem("gt:key-weeks") || "null"));
  const kids = [{ id: "k1", name: "Juniper" }, { id: "k2", name: "Rowan" }];

  console.log("\n## D. In a child's place");
  await p.goto(`${B}/privacy/`);
  await p.evaluate((kids) => {
    localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids })); localStorage.setItem("gt:room-last", String(Date.now()));
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "k1", name: "Juniper", preferences: {}, settings: {} }])); localStorage.setItem("tt:active-profile", JSON.stringify("k1"));
    localStorage.setItem("gt:key-weeks", JSON.stringify({ on: true, kids: { k1: { "2020-01-06": { b: [40, 4] } } } }));
  }, kids);
  /* Ten words, with the first letter of the text missed once. */
  const run = async (miss) => {
    await p.goto(`${B}/practice/?mode=words&words=10`); await p.waitForSelector("#tt-text .tt-char", { timeout: 20000 }); await p.waitForTimeout(600);
    const t = await p.$$eval("#tt-text .tt-char", (c) => c.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
    await p.click("#tt-text").catch(() => {}); if (miss) { await p.keyboard.type(t[0] === "q" ? "z" : "q"); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(t, { delay: 110 }); return t;
  };
  await p.reload(); chk(!(await readUntil(line, (l) => l && !l.kids.k1)).kids.k1, "a page of the site deletes the counts that are too old");
  sent.length = 0; const typed = await run(true);
  const l = await readUntil(line, (x) => x && x.kids.k1, 15000), week = l && l.kids.k1 && Object.values(l.kids.k1)[0];
  const n = (o, i) => Object.values(o || {}).reduce((a, x) => a + x[i], 0), letters = [...typed].filter((c) => /\p{L}/u.test(c)).length;
  chk(!!week && Math.abs(n(week, 0) - letters) <= 1 && n(week, 1) === 1 && week[typed[0].toLowerCase()][1] === 1, "a run there is counted, letter by letter, with its one miss", J([letters, week]));
  await p.waitForTimeout(1200);
  chk(!sent.some((s) => /key-?weeks(?!\.js)|Juniper/i.test(s)), "and no request holds any of it", sent.filter((s) => /Juniper|weeks/i.test(s)).slice(0, 3).join(" | "));
  const files = await p.evaluate(() => localStorage.getItem("tt:profiles")); chk(!/key-weeks|keyWeeks/.test(files), "nor does the child's profile");

  console.log("\n## E. The adult's page");
  await p.evaluate(({ session, w0, w1 }) => {
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "a1", name: "Adult", preferences: {}, settings: {} }])); localStorage.setItem("tt:active-profile", JSON.stringify("a1"));
    localStorage.setItem("tt:session.v1", JSON.stringify(session));
    localStorage.setItem("gt:key-weeks", JSON.stringify({ on: true, kids: { k1: { [w1]: { b: [80, 20], e: [90, 9] }, [w0]: { b: [80, 3], e: [90, 9] } }, k2: { [w1]: { b: [80, 3] }, [w0]: { b: [80, 30] } } } }));
    /* The room last: its fence lets nothing by from a page of the other. */
    localStorage.setItem("gt:room", JSON.stringify({ ...JSON.parse(localStorage.getItem("gt:room")), at: "own" }));
  }, { session, w0: K.monday(), w1: K.monday(new Date(), 1) });
  const family = async () => { await p.goto(`${B}/families/family/?id=f1`); await p.waitForSelector("#family-view:not([hidden])", { timeout: 20000 }); };
  const list = () => p.$$eval("#family-gains-list > li", (e) => e.map((x) => [...x.querySelector(".glist__label").childNodes].map((c) => c.textContent)));
  await family();
  chk(J(await list()) === J([["Juniper", "The letter B is surer than last week."]]) && !(await p.textContent("#family-gains")).includes("Rowan"), "one gain is named, and a child with none is not", J(await list()));
  chk(await p.isChecked("#family-gains-on"), "the switch is on");
  await p.locator("#family-gains .switch").click(); chk(J(await line()) === J({ on: false, kids: {} }) && !(await list()).length, "off deletes the counts, and the page names nothing", J(await line()));
  await family(); chk(!(await p.isChecked("#family-gains-on")), "it stays off");
  await p.locator("#family-gains .switch").click(); chk(J(await line()) === J({ on: true, kids: {} }) && J(await list()) === J([["None to name yet"]]), "on again, it begins anew", J(await list()));
  for (const width of [390, 320, 1280]) { await p.setViewportSize({ width, height: 844 }); chk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `nothing runs off the side at ${width} px`); }
  await p.evaluate(() => { localStorage.removeItem("gt:key-weeks"); }); await family(); chk(J(await line()) === J({ on: true, kids: {} }), "opening the page is what begins it");
  families = []; await p.goto(`${B}/families/`); chk(await readUntil(line, (x) => x === null, 10000) === null, "with no family left, nothing is kept");
  await p.evaluate(() => localStorage.setItem("gt:room", JSON.stringify({ at: "own", kids: [] }))); await family(); chk(!(await p.isVisible("#family-gains")) && (await line()) === null, "where no child has a place, there is nothing of it");
  chk(!errors.length, "no error on any page", errors.slice(0, 3).join(" | "));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
