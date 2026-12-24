#!/usr/bin/env node
/* Social-lite (M9), the site side, in a real browser, in whichever mode
   the site was BUILT (read from the gt-api tag on the built settings
   page, the same way check-leaderboards.mjs does).

   Both builds (everything that lives in the profile; signed out, so it
   also proves none of it asks the network for anything):
     T. Result tags. Settings offers the 24 fixed words with 8 on by
        default; switching one on is stamped in profile.tagDefs; a 17th
        is refused with a reason; the choice survives a reload. A
        finished run's card offers the chips; pressing them files the
        tags on that session with a time, and pressing again takes one
        off. The stats page's History filters by tag and shows them.
     P. Presets, which are pins since release 43: Settings' Presets
        group is one line to You, then Pinned, and a preset a profile
        holds is a pin there, named after its test (check-pinned holds
        the rest).
     F. Favourites and ratings. On a quote's page: favourite, rate,
        clear the rating, un-favourite (which leaves a reset note). On a
        quote run's results card: the same controls. The quotes page
        filters to favourites; "My favourite quotes" types only them.
     I. No inbox (the owner's decision of 8 November 2026). /inbox/ is
        not built; no dot, count or inbox line is anywhere in the menus,
        and You and Menu keep their plain names, even for a profile older
        than every announcement there was; a read mark a profile kept for
        the inbox is removed quietly on the next page load, and nothing
        else in the profile changes.
     N. Not one request to the account service through all of that.

   Accounts ON only (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8798),
   against the real Worker started here with a throwaway local D1:
     R. Two accounts, each signed in with the dev link in its own browser
        context. A follows B by typing B's handle exactly; B sees A under
        "Follow you" and follows back; both now see each other marked
        "friend". A malformed handle is refused before any request; an
        unknown one is refused by the server and said so. A unfollows;
        B's mark goes. B blocks A after a confirmation: A is in B's
        Blocked list, the follow is gone, and A can no longer follow B.
        B unblocks A. A signed-out visitor's Friends page asks nothing.

   Usage: BASE_URL=http://localhost:8787 node scripts/check-social.mjs */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { engineReady } from "./lib/settled.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { openDetails } from "./lib/test-bar.mjs";
import { storeDefault } from "./lib/stored-profile.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 300) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) die("_site/settings/index.html is missing. Build first.");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(SETTINGS, "utf8"));
const looksLikeApi = (u) => {
  try {
    const x = new URL(u);
    if (API && x.origin === new URL(API).origin) return true;
    return x.origin !== new URL(B).origin && /^\/(auth|sync|lb|blocks|friends|me|u)(\/|$)/.test(x.pathname);
  } catch { return false; }
};
console.log(`\nThis build has accounts ${API ? "ON, with the API at " + API : "OFF"}.`);

const QUOTES = JSON.parse(readFileSync(join(ROOT, "src", "data", "quotes.json"), "utf8"));
const SHORT = QUOTES.slice().sort((a, b) => a.text.length - b.text.length).slice(0, 3).map((q) => q.id);

const browser = await chromium.launch();
const errors = [];

/* The active profile, read raw, the way any other page would see it. */
const profileOf = (page) => page.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  let id = null;
  try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
  return ps.find((p) => p && p.id === id) || ps[0] || null;
});
const surfaceText = (page) => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
/* 70 ms a key: anything over 285 wpm is flagged suspect, and a suspect
   card is not the ordinary card. */
async function typeRun(page, url) {
  await page.goto(B + url, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(page);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  for (const ch of t) await page.keyboard.type(ch, { delay: 70 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  /* Tags and a quote's marks are in the card's Details section since
     the results card of 31 October (plans/app.md, decision 23). */
  await openDetails(page);
  return t;
}
async function confirmDialog(page) {
  await page.waitForSelector("dialog[open] [data-ok]", { timeout: 5000 });
  await confirmOk(page, "dialog[open] [data-ok]");
}

/* ================================================================ local */
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: "block" });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push("local: " + String(e)));
const apiSeen = [];
/* Every request to the account service but the site totals' anonymous
   count (release 19), which goes without a cookie from every visitor and
   is checked by check-site-totals, a ranked board's spread of speeds
   (release 31), asked for without a cookie after a run with a ranked
   run's setup and checked by check-leaderboards, and a quote's board
   (release 37), asked for without a cookie after a quote run and by the
   reader's More, also checked by check-leaderboards. */
const anonymousRead = (r) => !r.headers()["cookie"] && ((r.method() === "POST" && /\/totals\/run$/.test(new URL(r.url()).pathname))
  || (r.method() === "GET" && /^\/lb\/[^/]+\/spread$/.test(new URL(r.url()).pathname))
  || (r.method() === "GET" && /^\/lb\/q-[a-z0-9-]+$/.test(new URL(r.url()).pathname))
  /* The typical typist's median (release 51) and the count of personal
     bests today (release 52), asked for without a cookie and checked by
     check-typical-typist and check-not-alone. */
  || (r.method() === "GET" && /^\/totals\/(pb|text\/[^/]+)$/.test(new URL(r.url()).pathname))
  /* Today's daily board and the replays of up to four runs on it, on
     the daily text (release 59), asked for without a cookie and checked
     by check-ghost-crowd. */
  || (r.method() === "GET" && /^\/lb\/daily(-[a-z]{2})?(\/proof\/[^/]+)?$/.test(new URL(r.url()).pathname)));
page.on("request", (r) => { if (looksLikeApi(r.url()) && !anonymousRead(r)) apiSeen.push(r.method() + " " + r.url()); });

try {
  /* ---- I: the inbox is gone ---- */
  console.log("\n## I. No inbox");
  const inboxRes = await page.request.get(B + "/inbox/");
  chk(inboxRes.status() === 404, "/inbox/ is not built", String(inboxRes.status()));
  await page.goto(B + "/", { waitUntil: "load" });
  await storeDefault(page);
  await page.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    for (const p of ps) { p.createdAt = "2020-01-01T00:00:00.000Z"; p.inboxReadAt = "2026-11-01T00:00:00.000Z"; }
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  const before = await profileOf(page);
  await page.goto(B + "/", { waitUntil: "load" });
  await page.waitForTimeout(300);
  const menus = await page.evaluate(() => ({
    marks: document.querySelectorAll("[data-inbox-dot], [data-inbox-count], [data-inbox-news], [data-inbox-menu]").length,
    dates: document.getElementById("site-header").hasAttribute("data-inbox-dates"),
    links: document.querySelectorAll('a[href="/inbox/"]').length,
    you: document.getElementById("section-button-you").getAttribute("aria-label"),
    menu: document.getElementById("picture-menu").getAttribute("aria-label"),
  }));
  chk(menus.marks === 0 && !menus.dates && menus.links === 0, "no dot, count, inbox line or Inbox link anywhere in the menus", JSON.stringify(menus));
  chk(menus.you === "You" && menus.menu === "You", "your picture and its menu keep their plain name, You", `${menus.you} / ${menus.menu}`);
  const after = await profileOf(page);
  const { inboxReadAt: _gone, ...rest } = before || {};
  chk(after && !("inboxReadAt" in after), "the read mark the profile kept for the inbox is removed on load", after && after.inboxReadAt);
  const same = (k) => JSON.stringify(after && after[k]) === JSON.stringify(rest[k]);
  chk(after && Object.keys(rest).every((k) => k in after) && ["id", "name", "createdAt", "settings", "preferences", "sessions", "lifetime"].every(same), "and nothing else in the profile went or changed");

  /* ---- T. tags ---- */
  console.log("\n## T. Result tags");
  await page.goto(B + "/settings/", { waitUntil: "load" });
  await page.waitForSelector("#tag-picker .tag-row", { timeout: 10000 });
  const chips = await page.$$eval("#tag-picker .tag-row", (els) => els.map((b) => ({ id: b.dataset.tag, on: b.getAttribute("aria-pressed") === "true", label: b.textContent })));
  chk(chips.length === 24, "Settings offers the fixed list of 24 words", String(chips.length));
  chk(chips.filter((c) => c.on).length === 8, "eight are on before anybody chooses", chips.filter((c) => c.on).map((c) => c.id).join());
  chk(/8 of 16/.test(await page.textContent("#tag-picker-status")), "and the card says so");
  await page.click('#tag-picker .tag-row[data-tag="coffee"]');
  const pT = await profileOf(page);
  chk(pT.tagDefs && pT.tagDefs.coffee && pT.tagDefs.coffee.on === true && /^\d{4}-/.test(pT.tagDefs.coffee.at), "switching one on is a stamped choice in profile.tagDefs", JSON.stringify(pT.tagDefs));
  chk(Object.keys(pT.tagDefs).length === 1, "and only the choice is written, not the defaults");
  const off = chips.filter((c) => !c.on && c.id !== "coffee").map((c) => c.id);
  for (const id of off.slice(0, 7)) await page.click(`#tag-picker .tag-row[data-tag="${id}"]`);
  chk(/16 of 16/.test(await page.textContent("#tag-picker-status")), "sixteen can be on");
  await page.click(`#tag-picker .tag-row[data-tag="${off[7]}"]`);
  chk(/Up to 16/.test(await page.textContent("#tag-picker-status")), "a seventeenth is refused, with the reason");
  chk(await page.$eval(`#tag-picker .tag-row[data-tag="${off[7]}"]`, (b) => b.getAttribute("aria-pressed")) === "false", "and stays off");
  // Back to a known set: switch the seven back off.
  for (const id of off.slice(0, 7)) await page.click(`#tag-picker .tag-row[data-tag="${id}"]`);
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("#tag-picker .tag-row", { timeout: 10000 });
  const onAfter = await page.$$eval('#tag-picker .tag-row[aria-pressed="true"]', (els) => els.map((b) => b.dataset.tag));
  chk(onAfter.length === 9 && onAfter.includes("coffee"), "the choice survives a reload", onAfter.join());

  await typeRun(page, "/practice/?mode=words&words=10");
  await page.waitForSelector("#tt-run-tags .run-tags__btn", { timeout: 5000 });
  chk(await page.$eval("#tt-run-tags .run-tags__btn", (b) => b.textContent.trim()) === "Add a tag" && await page.$eval("#tt-run-tags .run-tags__list", (e) => e.hidden), "the card has one button for tags, Add a tag, and its list is closed");
  await page.click("#tt-run-tags .run-tags__btn");
  const cardChips = await page.$$eval("#tt-run-tags [data-tag]", (els) => els.map((b) => b.dataset.tag));
  chk(cardChips.length === 9 && cardChips.includes("coffee"), "the results card offers the tags switched on", cardChips.join());
  await page.click('#tt-run-tags [data-tag][data-tag="tired"]');
  await page.click('#tt-run-tags [data-tag][data-tag="coffee"]');
  let pR = await profileOf(page);
  const run = pR.sessions[0];
  chk(JSON.stringify(run.tags) === JSON.stringify(["tired", "coffee"]) && /^\d{4}-/.test(run.tagsAt || ""), "pressing them files the tags on that run, with a time", JSON.stringify({ tags: run.tags, tagsAt: run.tagsAt }));
  chk(await page.$eval('#tt-run-tags [data-tag][data-tag="tired"]', (b) => b.getAttribute("aria-pressed")) === "true", "the row shows it is on");
  const quickOn = await page.$$eval("#tt-run-tags .run-tags__quick", (els) => els.filter((b) => b.getAttribute("aria-pressed") === "true" && b.offsetWidth > 0).map((b) => b.querySelector(".run-tags__name").textContent.trim()));
  chk(JSON.stringify(quickOn) === JSON.stringify(["tired", "after coffee"]) && await page.$eval("#tt-run-tags .run-tags__btn", (b) => b.textContent.trim()) === "More tags", "and each of the run's tags stands on the card, pressed, beside More tags", JSON.stringify(quickOn));
  await page.click('#tt-run-tags [data-tag][data-tag="coffee"]');
  pR = await profileOf(page);
  chk(JSON.stringify(pR.sessions[0].tags) === JSON.stringify(["tired"]) && pR.sessions[0].tagsAt >= run.tagsAt, "pressing one again takes it off, with a new time", JSON.stringify(pR.sessions[0].tags));
  chk(pR.lifetime.sessions === 1 && pR.sessions.length === 1, "tagging changes the run, it does not add one");
  const taggedId = pR.sessions[0].id;

  /* Two more runs through the profile API, to filter among. */
  await page.evaluate(async () => {
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((p) => {
      const t = (d) => new Date(Date.now() - d * 60000).toISOString();
      p.sessions.push({ id: "s_gate1", at: t(10), mode: "time", duration: 30, wpm: 50, raw: 52, acc: 97, cons: 70, chars: 120, correctChars: 117, errors: 3, lang: "en-1k", tags: ["tired", "travel"], tagsAt: t(9) });
      p.sessions.push({ id: "s_gate2", at: t(20), mode: "time", duration: 30, wpm: 44, raw: 47, acc: 95, cons: 66, chars: 110, correctChars: 105, errors: 5, lang: "en-1k" });
      return p;
    });
  });
  await page.goto(B + "/stats/#history", { waitUntil: "load" });
  await page.waitForSelector('#history-root [data-filter="tag"]', { timeout: 15000 });
  const opts = await page.$$eval('#history-root [data-filter="tag"] option', (os) => os.map((o) => o.value));
  chk(JSON.stringify(opts) === JSON.stringify(["", "tired", "travel"]), "History offers the tags its runs carry, in the list's order", JSON.stringify(opts));
  await page.selectOption('#history-root [data-filter="tag"]', "tired");
  const hist = await page.evaluate(() => ({
    count: document.querySelector("#history-root [data-history-count]").textContent,
    ids: [...document.querySelectorAll("#history-root tbody tr[data-history-id]")].map((r) => r.dataset.historyId),
    tags: [...document.querySelectorAll("#history-root tbody tr[data-history-id]")].map((r) => r.querySelector(".history__tags").textContent.trim()),
  }));
  chk(hist.count === "2 of 3 runs" && hist.ids.includes(taggedId) && hist.ids.includes("s_gate1"), "filtering by a tag keeps the runs that carry it", JSON.stringify(hist));
  chk(hist.tags.some((t) => /tired/.test(t) && /travel/.test(t)), "and the table shows each run's tags", JSON.stringify(hist.tags));
  await page.selectOption('#history-root [data-filter="tag"]', "travel");
  chk((await page.textContent("#history-root [data-history-count]")) === "1 of 3 runs", "another tag, another set");

  /* ---- P. presets, which are pins since release 43 ---- */
  console.log("\n## P. Presets, now pins");
  /* A preset saved by an older build, as a profile holds it. */
  await page.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    for (const p of ps) p.presets = { A: { at: "2026-11-01T00:00:00.000Z", practice: "time-60", auto: true, settings: {}, preferences: { difficulty: "expert" } } };
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  await page.goto(B + "/settings/", { waitUntil: "load" });
  await page.waitForSelector("#presets", { state: "attached", timeout: 10000 });
  const line = await page.evaluate(() => {
    const g = document.getElementById("presets");
    const rows = [...g.querySelectorAll("a[href]")];
    return { rows: rows.length, href: (g.querySelector("a#presets-pinned") || { getAttribute: () => null }).getAttribute("href"), old: !!document.querySelector("#preset-slot, #preset-save, #preset-list") };
  });
  chk(line.rows === 1 && line.href === "/you/pinned/" && !line.old, "Settings' Presets group has one line to the lettered presets, under You, then Pinned, and none of their old controls", JSON.stringify(line));
  await page.goto(B + "/you/pinned/", { waitUntil: "load" });
  await page.waitForSelector("#pinned-list .pinned-row", { timeout: 10000 }).catch(() => {});
  const shown = await page.$$eval("#pinned-list .pinned-row a", (els) => els.map((a) => [a.textContent.trim(), a.getAttribute("href")]));
  chk(shown.length === 1 && shown[0][0] === "Time 60s" && shown[0][1] === "/practice/?mode=time&duration=60", "and the preset is a pin there, named after its test", JSON.stringify(shown));

  /* ---- F. favourites and ratings ---- */
  console.log("\n## F. Favourite quotes and ratings");
  const [q1, q2, q3] = SHORT;
  await page.goto(`${B}/read/?quote=${q1}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__quote-marks [data-quote-fav]", { state: "attached", timeout: 10000 });
  chk((await page.getAttribute(".reader__quote-marks [data-quote-fav]", "aria-pressed")) === "false", "a quote in the reader offers Add to favourites");
  /* No quote has a page of its own since 8 November 2026
     (notes/quotes.md): the heart and the stars are in the reader's More
     (plans/quiet.md, section 7), icons in named buttons, and no
     text glyph stands in for an icon. */
  await page.click(".reader__more");
  await page.waitForSelector(".reader__quote-marks [data-quote-fav]", { state: "visible", timeout: 5000 });
  {
    const marks = await page.evaluate(() => {
      const el = document.querySelector(".reader__quote-marks");
      const fav = el.querySelector("[data-quote-fav]");
      return { text: el.textContent, favText: fav.textContent.trim(), svgs: el.querySelectorAll("svg.icon").length, stars: el.querySelectorAll("[data-rate]").length };
    });
    chk(!/[★☆♥♡]/.test(marks.text) && marks.svgs === 6 && marks.stars === 5 && marks.favText === "Favorite", "the reader's heart and five stars are icons, and the heart is the row Favorite", JSON.stringify(marks));
  }
  await page.click(".reader__quote-marks [data-quote-fav]");
  chk((await page.getAttribute(".reader__quote-marks [data-quote-fav]", "aria-pressed")) === "true", "pressing it makes the quote a favourite");
  chk(await page.evaluate(() => document.querySelector(".reader__more").getAttribute("aria-expanded") === "true"), "and More stays open for the rating");
  await page.click('.reader__quote-marks [data-rate="4"]');
  let pF = await profileOf(page);
  chk(pF.favorites && pF.favorites.length === 1 && pF.favorites[0].id === q1 && /^\d{4}-/.test(pF.favorites[0].at), "profile.favorites holds the quote id and a time", JSON.stringify(pF.favorites));
  chk(pF.ratings && pF.ratings[q1] && pF.ratings[q1].r === 4, "a rating is stored as a number per quote", JSON.stringify(pF.ratings));
  chk(await page.$$eval(".reader__quote-marks .quote-marks__star.is-lit", (els) => els.length) === 4, "four stars are lit");
  await page.click('.reader__quote-marks [data-rate="4"]');
  pF = await profileOf(page);
  chk(pF.ratings[q1].r === 0, "pressing the same star again clears it, as a stamped 0", JSON.stringify(pF.ratings[q1]));
  await page.click('.reader__quote-marks [data-rate="5"]');
  /* An idiom's page has its own favourite and rating in More (the
     owner's answer of 14 November 2026), kept apart from the quotes'. */
  const idiom = await page.evaluate(async () => {
    const r = await fetch("/data/idioms.json");
    const all = await r.json();
    return all && all[0] && all[0].id;
  });
  if (idiom) {
    const ip = await ctx.newPage();
    await ip.goto(`${B}/idioms/${idiom}/`, { waitUntil: "load" });
    await ip.click("#corpus-more");
    await ip.click("#corpus-marks [data-quote-fav]");
    await ip.click('#corpus-marks [data-rate="3"]');
    const st = await ip.evaluate(() => ({ fav: document.querySelector("#corpus-marks [data-quote-fav]").getAttribute("aria-pressed"), lit: document.querySelectorAll("#corpus-marks .quote-marks__star.is-lit").length, open: !document.getElementById("corpus-more-menu").hidden }));
    const pI = await profileOf(ip);
    chk(st.fav === "true" && st.lit === 3 && st.open, "an idiom's More offers Favorite and the stars, and stays open while they are pressed", JSON.stringify(st));
    chk(JSON.stringify((pI.itemFavorites || []).map((f) => f.id)) === JSON.stringify([`idiom:${idiom}`]) && pI.itemRatings && pI.itemRatings[`idiom:${idiom}`].r === 3,
      "they are kept as itemFavorites and itemRatings, named idiom:<id>", JSON.stringify({ f: pI.itemFavorites, r: pI.itemRatings }));
    chk(pI.favorites.length === 1 && pI.favorites[0].id === q1 && !(`idiom:${idiom}` in pI.ratings), "and the quotes' favourites and ratings are untouched", JSON.stringify(pI.favorites));
    /* Its list marks it with the quotes list's heart, named Favorite. */
    await ip.goto(`${B}/idioms/`, { waitUntil: "load" });
    await ip.waitForFunction((id) => !!document.querySelector(`.lib-item[data-id="${id}"] .lib-item__mark--fav`), idiom, { timeout: 10000 }).catch(() => {});
    const heart = await ip.evaluate((id) => {
      const m = document.querySelector(`.lib-item[data-id="${id}"] .lib-item__mark--fav`);
      return { on: !!m && m.getAttribute("role") === "img" && m.getAttribute("aria-label") === "Favorite" && /rated 3 of 5/.test(m.dataset.tip || ""), others: document.querySelectorAll(".lib-item__mark--fav").length };
    }, idiom);
    chk(heart.on && heart.others === 1, "the idioms list marks that idiom, and only it, with the heart the quotes list uses", JSON.stringify(heart));
    /* The reader's More shows the same favourite and rating. */
    await ip.goto(`${B}/read/?idiom=${idiom}`, { waitUntil: "load" });
    await ip.waitForSelector(".reader__quote-marks [data-quote-fav]", { state: "attached", timeout: 10000 }).catch(() => {});
    await ip.click(".reader__more").catch(() => {});
    await ip.waitForSelector(".reader__quote-marks [data-quote-fav][aria-pressed]", { state: "visible", timeout: 5000 }).catch(() => {});
    await ip.waitForFunction(() => document.querySelectorAll(".reader__quote-marks .quote-marks__star.is-lit").length > 0, null, { timeout: 5000 }).catch(() => {});
    const inReader = await ip.evaluate(() => { const el = document.querySelector(".reader__quote-marks"); return el ? { fav: el.querySelector("[data-quote-fav]").getAttribute("aria-pressed"), lit: el.querySelectorAll(".quote-marks__star.is-lit").length } : null; });
    chk(!!inReader && inReader.fav === "true" && inReader.lit === 3, "the idiom in the reader shows the same favourite and rating in its More", JSON.stringify(inReader));
    await ip.goto(`${B}/idioms/${idiom}/`, { waitUntil: "load" });
    await ip.click("#corpus-more");
    await ip.click("#corpus-marks [data-quote-fav]");
    await ip.click('#corpus-marks [data-rate="3"]');
    const pJ = await profileOf(ip);
    chk(!(pJ.itemFavorites || []).length && (pJ.resets || {})[`fav:idiom:${idiom}`] && pJ.itemRatings[`idiom:${idiom}`].r === 0,
      "pressed again, the favourite goes with a reset note, and the rating clears to a stamped 0", JSON.stringify({ f: pJ.itemFavorites, r: pJ.itemRatings }));
    await ip.close();
  }

  await typeRun(page, `/practice/?mode=quote&quote=id&qid=${q2}&from=quote`);
  await page.waitForSelector("#tt-quote-marks [data-quote-fav]", { timeout: 5000 });
  chk((await page.getAttribute("#tt-quote-marks [data-quote-fav]", "aria-pressed")) === "false", "a quote run's results card offers the same controls");
  await page.click("#tt-quote-marks [data-quote-fav]");
  await page.click('#tt-quote-marks [data-rate="2"]');
  pF = await profileOf(page);
  chk(pF.favorites.map((f) => f.id).join() === `${q2},${q1}` && pF.ratings[q2].r === 2, "and they write the same profile fields, newest favourite first", JSON.stringify(pF.favorites.map((f) => f.id)));

  /* The list draws every row once and hides the ones a filter rules
     out (1 November 2026), so the rows counted are the ones shown. */
  await page.goto(B + "/quotes/", { waitUntil: "load" });
  /* The shared list controls show the rows they draw and hide the
     rest (util/list-controls.js), and the first row in the page's HTML
     need not be one of those shown. */
  await page.waitForSelector("#quotes-list .lib-item:not([hidden])", { timeout: 15000 });
  /* The hearts come after the rows, once the profile is read: wait for
     them rather than count the moment the first row appears. */
  await page.waitForFunction(() => document.querySelectorAll("#quotes-list .lib-item .lib-item__mark--fav").length >= 2, null, { timeout: 10000 }).catch(() => {});
  chk(await page.$$eval("#quotes-list .lib-item .lib-item__mark--fav", (els) => els.length) === 2, "the list marks the two favourites with a heart");
  chk(await page.isHidden("#quote-favorites"), "Type my favorites waits for the Favorites filter");
  /* One set of list controls on every list page since 8 November 2026:
     Favorites is a choice under "Your marks". */
  /* The filters are in the Filters sheet (plans/quiet.md, section 7,
     answer 4). */
  await page.click("[data-lc-open]");
  await page.waitForSelector("[data-lc-sheet][open]", { timeout: 3000 }).catch(() => {});
  await page.selectOption('[data-lc-filter="status"]', "fav");
  await page.keyboard.press("Escape");
  await page.waitForFunction((want) => JSON.stringify([...document.querySelectorAll("#quotes-list .lib-item:not([hidden])")].map((e) => e.dataset.id).sort()) === want, JSON.stringify([q1, q2].sort()), { timeout: 5000 }).catch(() => {});
  const favRows = await page.$$eval("#quotes-list .lib-item:not([hidden])", (els) => els.map((e) => e.dataset.id).sort());
  chk(JSON.stringify(favRows) === JSON.stringify([q1, q2].sort()), "the quotes page filters to favourites", JSON.stringify(favRows));
  chk(await page.isVisible("#quote-favorites") && (await page.getAttribute("#quote-favorites", "href")) === "/practice/?mode=quote&quote=favorites", "and links to typing only them");

  const texts = new Map(QUOTES.map((q) => [q.id, q.text]));
  const favTexts = new Set([q1, q2].map((id) => texts.get(id).replace(/\s+/g, " ").trim().replace(/^([a-z])/, (m) => m.toUpperCase())));
  let allFav = true;
  for (let i = 0; i < 3; i++) {
    await page.goto(B + "/practice/?mode=quote&quote=favorites", { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 15000 });
    await engineReady(page);
    const t = (await surfaceText(page)).replace(/\s+/g, " ").trim();
    if (!favTexts.has(t)) { allFav = false; console.log("    typed: " + t.slice(0, 60)); }
  }
  chk(allFav, "My favourite quotes serves only favourites");

  await page.goto(`${B}/read/?quote=${q1}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__quote-marks [data-quote-fav]", { state: "attached", timeout: 10000 });
  await page.click(".reader__more");
  await page.click(".reader__quote-marks [data-quote-fav]");
  pF = await profileOf(page);
  chk(pF.favorites.map((f) => f.id).join() === q2, "un-favouriting takes it off the list", JSON.stringify(pF.favorites));
  chk(pF.resets && /^\d{4}-/.test(pF.resets["fav:" + q1] || ""), "and leaves a reset note, so it stays off on other devices", JSON.stringify(pF.resets));
  chk(pF.ratings[q1].r === 5, "its rating is kept: rating and favourite are separate");
  void q3;

  // With no favourites at all, the source says so and still serves a quote.
  await page.goto(`${B}/read/?quote=${q2}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__quote-marks [data-quote-fav]", { state: "attached", timeout: 10000 });
  await page.click(".reader__more");
  await page.click(".reader__quote-marks [data-quote-fav]");
  await page.goto(B + "/practice/?mode=quote&quote=favorites", { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(page);
  const toastText = await page.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
  chk(/no favorite quotes yet/.test(toastText), "with none favourited, the page says why the quote is random", toastText);

  /* ---- N ---- */
  console.log("\n## N. Nothing asked of the network");
  chk(apiSeen.length === 0, "a signed-out visitor used all of the above without one request to the account service", apiSeen.slice(0, 3).join(" | "));
  chk(errors.length === 0, "no uncaught page errors", errors.slice(0, 3).join(" | "));
} finally {
  await ctx.close();
}

/* ================================================================ friends */
if (!API) {
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

console.log("\n## R. Friends, against a local Worker");
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only. Rebuild with GT_API_ORIGIN=http://localhost:8798.`);
}
const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-social-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
const mig = wr(["d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir]);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
  // The Worker is set up as the Custom Domain api.guerillatype.com
  // (wrangler.jsonc), and wrangler dev would hand it requests addressed
  // there, which a local-mode Worker refuses (assertDevIsLocal). It sees
  // the address the page really uses instead.
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(api.pid), "/T", "/F"]);
    else api.kill("SIGTERM");
  } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { up = (await fetch(`${API}/health`)).ok; } catch {}
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

/* Sign in with an emailed link, as check-leaderboards.mjs does: ask for
   the link from the site's origin, open it, press its button. */
async function signIn(p, email) {
  await p.goto(B + "/settings/", { waitUntil: "load" });
  const asked = await p.evaluate(async ([apiBase, address]) => {
    const r = await fetch(apiBase + "/auth/email", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, redirect: "/settings/" }),
    });
    return r.json();
  }, [API, email]);
  if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
  await p.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([p.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
  await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
}
/* The lists of People (/you/friends/people/, one level below Friends
   since release 39, F1; they were on the Account card of Settings until
   the quiet redesign), once the server has
   answered. The three sit behind one segmented control, so a row is
   read whether or not its list is the one showing. A row's one button
   is Following (press to unfollow), Follow or Unblock; Block is behind
   the three dots. */
const lists = (p) => p.evaluate(() => {
  const rows = (id) => [...document.querySelectorAll(`#${id} .friends__row`)].map((li) => ({
    handle: li.dataset.handle, mutual: !!li.querySelector(".friends__mutual"), link: !!li.querySelector("a.friends__handle"),
    actions: [...li.querySelectorAll("button:not([data-action='more'])")].map((b) => b.textContent),
    dots: !!li.querySelector("[data-action='more']"), disc: (li.querySelector(".disc") || {}).textContent || "",
    pic: (li.querySelector(".disc") || { dataset: {} }).dataset.pic || "",
  }));
  return { following: rows("friends-following"), followers: rows("friends-followers"), blocked: rows("friends-blocked"), status: document.getElementById("friends-status").textContent };
});
const showList = (p, which) => p.click(`[data-friends-tab="${which}"]`);
async function openCard(p) {
  await p.goto(B + "/you/friends/people/", { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => document.querySelectorAll("#friends-following li, #friends-blocked li").length >= 2, null, { timeout: 15000 });
}
async function followByTyping(p, handle) {
  await p.fill("#friends-add-handle", handle);
  /* The status line still shows the last answer: clear it, so the wait
     below is for this answer and not the one before (it was a fixed
     400 ms after the old line, task/faster-gates). */
  await p.evaluate(() => { const st = document.getElementById("friends-status"); st.hidden = true; st.textContent = ""; });
  const [res] = await Promise.all([
    p.waitForResponse((r) => r.url().startsWith(`${API}/friends/`) && r.request().method() === "POST", { timeout: 10000 }).catch(() => null),
    p.click("#friends-add"),
  ]);
  await p.waitForFunction(() => { const st = document.getElementById("friends-status"); return !st.hidden && st.textContent.trim() !== ""; }, null, { timeout: 10000 });
  return res;
}

try {
  const ctxA = await browser.newContext({ serviceWorkers: "block" });
  const ctxB = await browser.newContext({ serviceWorkers: "block" });
  const pa = await ctxA.newPage(), pb = await ctxB.newPage();
  pa.on("pageerror", (e) => errors.push("A: " + String(e)));
  pb.on("pageerror", (e) => errors.push("B: " + String(e)));
  const userA = await signIn(pa, `social-a-${Date.now()}@example.com`);
  const userB = await signIn(pb, `social-b-${Date.now()}@example.com`);
  chk(!!userA.handle && !!userB.handle && userA.handle !== userB.handle, "two accounts, two generated handles", `${userA.handle} / ${userB.handle}`);

  await openCard(pa);
  let la = await lists(pa);
  chk(la.following.length === 0 && la.followers.length === 0 && la.blocked.length === 0, "a new account follows nobody and blocks nobody", JSON.stringify(la));

  let sent = [];
  const watch = (r) => { if (r.url().startsWith(API)) sent.push(r.method() + " " + new URL(r.url()).pathname); };
  pa.on("request", watch);
  await pa.fill("#friends-add-handle", "not a handle!");
  await pa.click("#friends-add");
  await pa.waitForFunction(() => /letters, digits and hyphens/.test(document.getElementById("friends-status").textContent), null, { timeout: 5000 }).catch(() => {});
  chk(/letters, digits and hyphens/.test(await pa.textContent("#friends-status")) && !sent.some((s) => s.startsWith("POST")), "a malformed handle is refused before any request", JSON.stringify(sent));
  let res = await followByTyping(pa, "NobodyHere999");
  chk(res && res.status() === 404 && /No account has that codename/.test(await pa.textContent("#friends-status")), "an unknown handle is refused by the server, and the card says so", await pa.textContent("#friends-status"));
  res = await followByTyping(pa, userB.handle.toLowerCase());
  chk(res && res.status() === 404, "handles are matched exactly, capitals included");

  res = await followByTyping(pa, userB.handle);
  chk(res && res.status() === 200, "typing B's handle exactly follows B");
  /* The status line shows before the lists are fetched again
     (account-panel.js redraws them after it), so wait for B's row. */
  await pa.waitForFunction((h) => !!document.querySelector(`#friends-following [data-handle="${h}"]`), userB.handle, { timeout: 10000 }).catch(() => {});
  la = await lists(pa);
  chk(/Request sent/.test(la.status) && /You follow/.test(la.status) && /accepts it in their inbox/.test(la.status), "Add friend by handle sends a request, and the card says a friend is a request accepted (release 83)", la.status);
  chk(la.following.length === 1 && la.following[0].handle === userB.handle && !la.following[0].mutual, "B is in A's Following, not yet a friend", JSON.stringify(la.following));
  chk(await pa.$eval("#friends-add-handle", (i) => i.value) === "", "the box is cleared");

  await openCard(pb);
  let lb = await lists(pb);
  chk(lb.followers.length === 1 && lb.followers[0].handle === userA.handle && lb.followers[0].actions.join() === "Follow", "B sees A under Followers, with Follow", JSON.stringify(lb.followers));
  /* Release 151: a profile that never chose a picture shows the default
     one, sent like a chosen one, where the handle's letter used to be. */
  chk(lb.followers[0].pic === "mark" && lb.followers[0].dots, "the row has a disc with A's picture (the default one, release 151), and three dots", JSON.stringify(lb.followers[0]));
  await showList(pb, "followers");
  /* Release 152: a public page starts on, and the browser publishes it by
     itself once signed in, so A's handle links to A's page. */
  chk(lb.followers[0].link, "A's public page is on by default (release 152), so A's handle links to it", JSON.stringify(lb.followers));
  await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/friends/${userA.handle}` && r.request().method() === "POST"), pb.click(`#friends-followers [data-handle="${userA.handle}"] [data-action="follow-back"]`)]);
  await pb.waitForFunction((h) => !!document.querySelector(`#friends-following [data-handle="${h}"] .friends__mutual`), userA.handle, { timeout: 10000 });
  lb = await lists(pb);
  chk(lb.following.length === 1 && lb.following[0].mutual && lb.followers.length === 1 && lb.followers[0].mutual && lb.followers[0].actions.join() === "Following", "following back makes them friends, and A stands in both lists", JSON.stringify(lb));
  chk((await pb.textContent("#friends-following-count")) === "1" && (await pb.textContent("#friends-followers-count")) === "1", "the control counts each list");
  await showList(pb, "following");
  chk(await pb.$eval(`#friends-following [data-handle="${userA.handle}"] .friends__mutual`, (e) => e.textContent) === "Friend" && await pb.$eval(`#friends-following [data-handle="${userA.handle}"] [data-action="unfollow"]`, (b) => b.textContent === "Following" && b.getAttribute("aria-pressed") === "true"), "a friend's row says Friend, and its button says Following");

  await openCard(pa);
  la = await lists(pa);
  chk(la.following.length === 1 && la.following[0].mutual, "A sees B marked friend too", JSON.stringify(la.following));

  await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/friends/${userB.handle}` && r.request().method() === "DELETE"), pa.click(`#friends-following [data-handle="${userB.handle}"] [data-action="unfollow"]`)]);
  await pa.waitForFunction(() => /no longer follow/.test(document.getElementById("friends-status").textContent), null, { timeout: 10000 });
  /* The lists are drawn again after the status line: wait for B to
     leave Following and arrive in Followers. */
  await pa.waitForFunction((h) => !document.querySelector(`#friends-following [data-handle="${h}"]`) && !!document.querySelector(`#friends-followers [data-handle="${h}"]`), userB.handle, { timeout: 10000 }).catch(() => {});
  la = await lists(pa);
  chk(la.following.length === 0 && la.followers.length === 1 && la.followers[0].handle === userB.handle, "A unfollows B: B moves to A's Followers", JSON.stringify(la));
  await openCard(pb);
  lb = await lists(pb);
  chk(lb.following.length === 1 && !lb.following[0].mutual, "and B's friend mark is gone", JSON.stringify(lb.following));

  /* Block is away from Follow: behind the row's three dots, with Report.
     Duel (release 35) shows there only for a friend, and B and A are
     not friends now, so the rows shown are Block and Report. */
  await showList(pb, "following");
  await pb.click(`#friends-following [data-handle="${userA.handle}"] [data-action="more"]`);
  await pb.waitForSelector("#friends-more[open]", { timeout: 5000 });
  const more = await pb.evaluate(() => { const d = document.getElementById("friends-more"); return { who: d.querySelector("[data-person-handle]").textContent, rows: [...d.querySelectorAll(".glist__row")].filter((r) => r.getClientRects().length > 0).map((r) => r.textContent.trim()), report: d.querySelector('[data-action="report"]').getAttribute("href") }; });
  chk(more.who === userA.handle && more.rows.join() === "Block,Report" && more.report === "/contact/?about=problem", "the three dots open Block and Report for that person; Report is the contact form", JSON.stringify(more));
  await pb.click('#friends-more [data-action="block"]');
  const [blk] = await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/blocks/${userA.handle}`), confirmDialog(pb)]);
  chk(blk.status() === 200 && blk.request().method() === "POST", "Block is sent after a confirmation");
  await pb.waitForFunction((h) => !!document.querySelector(`#friends-blocked [data-handle="${h}"]`), userA.handle, { timeout: 10000 });
  lb = await lists(pb);
  chk(lb.blocked.length === 1 && lb.blocked[0].actions.includes("Unblock") && lb.following.length === 0, "A is in B's Blocked list, with Unblock, and the follow is gone", JSON.stringify(lb));
  await openCard(pa);
  la = await lists(pa);
  chk(la.followers.length === 0 && la.following.length === 0, "the follow is gone for A too");
  res = await followByTyping(pa, userB.handle);
  chk(res && res.status() === 404 && /No account has that codename/.test(la.status + (await pa.textContent("#friends-status"))), "and while blocked, A cannot follow B: to A, B looks like no account at all");

  await showList(pb, "blocked");
  chk(!lb.blocked[0].dots, "a blocked person's row has no three dots");
  await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/blocks/${userA.handle}` && r.request().method() === "DELETE"), pb.click(`#friends-blocked [data-handle="${userA.handle}"] [data-action="unblock"]`)]);
  await pb.waitForFunction(() => !document.querySelector("#friends-blocked .friends__row"), null, { timeout: 10000 });
  chk(/unblocked/.test(await pb.textContent("#friends-status")), "Unblock takes A off B's Blocked list");
  res = await followByTyping(pa, userB.handle);
  chk(res && res.status() === 200, "and A can follow B again");

  // Signed out: the card asks nothing.
  const anon = await browser.newContext({ serviceWorkers: "block" });
  const ap = await anon.newPage();
  const anonApi = [];
  ap.on("request", (r) => { if (looksLikeApi(r.url())) anonApi.push(r.method() + " " + new URL(r.url()).pathname); });
  for (const path of ["/you/friends/", "/you/friends/people/"]) {
    await ap.goto(B + path, { waitUntil: "load" });
    await ap.waitForTimeout(1200);
  }
  chk(!anonApi.some((s) => /\/(friends|blocks|feed)/.test(s)), "signed out, Friends and People never ask for friends, blocks or the feed", anonApi.join(", "));
  chk(!(await ap.isVisible("#account-friends")) && (await ap.getAttribute("#account-signed-out a.glist__row", "href")) === "/you/account/", "and shows no lists: one row, to Sign in");
  await anon.close();
  await ctxA.close(); await ctxB.close();
  chk(errors.length === 0, "no uncaught page errors", errors.slice(0, 3).join(" | "));
} catch (e) {
  chk(false, "the friends run finished", (e && e.stack) || String(e));
}

await browser.close();
stopApi();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exitCode = fail ? 1 : 0;
