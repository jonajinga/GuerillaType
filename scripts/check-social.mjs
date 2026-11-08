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
     P. Presets. Save the current settings into a slot for a test, named
        after the test or by its letter; change a setting; Apply puts it
        back (in the profile and on the page); "Apply and open" links to
        the test; Delete leaves a deletion stamp, not a hole.
     F. Favourites and ratings. On a quote's page: favourite, rate,
        clear the rating, un-favourite (which leaves a reset note). On a
        quote run's results card: the same controls. The quotes page
        filters to favourites; "My favourite quotes" types only them.
     I. Inbox. A profile older than the announcements sees a dot on You
        at the top right of the header (a computer's way to the Inbox) and on Menu (the
        header's and the bottom bar's, a phone's way), with the count in
        their names; the phone menu starts with a line naming the new
        announcements that opens /inbox/; the count sits beside Inbox in
        the You panel and the phone menu; /inbox/ marks the new
        announcement and moves the read mark; the count is gone
        afterwards, here and on the next page.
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
        B unblocks A. A signed-out visitor's Settings page asks nothing.

   Usage: BASE_URL=http://localhost:8787 node scripts/check-social.mjs */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { storeDefault } from "./lib/stored-profile.mjs";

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
/* 70 ms a key: anything over 250 wpm is flagged suspect, and a suspect
   card is not the ordinary card. */
async function typeRun(page, url) {
  await page.goto(B + url, { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  for (const ch of t) await page.keyboard.type(ch, { delay: 70 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  /* Tags and a quote's marks are in the card's Details section since
     the results card of 31 October (plans/app.md, decision 23). */
  if (!(await page.evaluate(() => document.getElementById("tt-results-details").open))) await page.click("#tt-results-details > summary");
  return t;
}
async function confirmDialog(page) {
  await page.waitForSelector("dialog[open] [data-ok]", { timeout: 5000 });
  await page.click("dialog[open] [data-ok]");
}

/* ================================================================ local */
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: "block" });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push("local: " + String(e)));
const apiSeen = [];
page.on("request", (r) => { if (looksLikeApi(r.url())) apiSeen.push(r.method() + " " + r.url()); });

try {
  /* ---- I first: it needs a visitor who has never been here ---- */
  console.log("\n## I. Inbox");
  const menuCount = () => page.evaluate(() => {
    const dots = [...document.querySelectorAll("[data-inbox-dot]")];
    const counts = [...document.querySelectorAll("[data-inbox-count]")];
    return {
      dates: document.getElementById("site-header").getAttribute("data-inbox-dates") || "",
      dots: dots.length,
      dot: dots.some((d) => !d.hidden) ? dots.filter((d) => !d.hidden).length : null,
      line: counts.some((c) => !c.hidden) ? counts.filter((c) => !c.hidden).map((c) => c.textContent.trim()) : null,
      label: document.getElementById("section-button-you").getAttribute("aria-label"),
      tab: document.querySelector("#tab-bar [data-inbox-menu]").getAttribute("aria-label"),
      headerMenu: document.getElementById("header-menu").getAttribute("aria-label"),
      youTab: document.querySelector("[data-you-tab]").getAttribute("aria-label"),
      news: (() => { const a = document.querySelector("[data-inbox-news]"); return a && !a.hidden ? { text: a.textContent.replace(/\s+/g, " ").trim(), href: a.getAttribute("href") } : null; })(),
    };
  });
  await page.goto(B + "/", { waitUntil: "load" });
  await page.waitForTimeout(300);
  const first = await menuCount();
  const nAnn = first.dates.split(" ").filter(Boolean).length;
  chk(nAnn >= 1 && /^\d{4}-\d{2}-\d{2}T/.test(first.dates), "the menu carries every announcement's time, from the build", first.dates);
  // An announcement older than the profile was never news to its owner.
  chk(first.dot === null && first.line === null, "a first visit does not open with an unread badge", JSON.stringify(first));
  /* A visitor with nothing stored (a visit stores nothing until the
     first save) has nothing unread, and reading the inbox does not start
     storing a profile: there is no read mark to move. */
  await page.goto(B + "/inbox/", { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("inbox-status").textContent.length > 0, null, { timeout: 5000 });
  const unsavedInbox = await page.evaluate(() => ({
    fresh: [...document.querySelectorAll(".inbox__new")].filter((e) => !e.hidden).length,
    status: document.getElementById("inbox-status").textContent,
    keys: Object.keys(localStorage),
  }));
  chk(unsavedInbox.fresh === 0 && /Nothing new/.test(unsavedInbox.status), "with nothing stored, the inbox marks nothing New", JSON.stringify(unsavedInbox));
  chk(!unsavedInbox.keys.includes("tt:profiles"), "and opening it stores no profile", unsavedInbox.keys.join(","));
  // A profile made before the announcements: they are news to it.
  await storeDefault(page);
  await page.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    for (const p of ps) { p.createdAt = "2020-01-01T00:00:00.000Z"; delete p.inboxReadAt; }
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  await page.goto(B + "/", { waitUntil: "load" });
  await page.waitForTimeout(300);
  const fresh = await menuCount();
  chk(fresh.dots === 3 && fresh.dot === 3, "an older profile sees a dot on the header's You, and on Menu in the header and the bottom bar", JSON.stringify(fresh));
  const what = `${nAnn} unread ${nAnn === 1 ? "announcement" : "announcements"}`;
  chk(fresh.label === `You, ${what}` && fresh.tab === `Menu, ${what}` && fresh.headerMenu === `Menu, ${what}`, "each says the count to a screen reader", `${fresh.label} / ${fresh.tab} / ${fresh.headerMenu}`);
  chk(fresh.youTab === null, "the bottom bar's You, which opens the stats page, carries no dot and no count", String(fresh.youTab));
  chk(fresh.news && fresh.news.href === "/inbox/" && fresh.news.text === `${nAnn} new ${nAnn === 1 ? "announcement" : "announcements"} in your inbox`, "the phone menu starts with a line that names them and opens the inbox", JSON.stringify(fresh.news));
  chk(JSON.stringify(fresh.line) === JSON.stringify([`${nAnn} new`, `${nAnn} new`]), "and the count sits beside Inbox in the You panel and the phone menu", JSON.stringify(fresh.line));
  await page.click("#section-button-you");
  await page.waitForTimeout(200);
  const youItem = await page.evaluate(() => {
    const a = document.querySelector('#section-panel-you a[href="/inbox/"]');
    return a ? { row: a.closest("li").textContent.replace(/\s+/g, " ").trim(), link: a.textContent.trim(), visible: a.offsetParent !== null } : null;
  });
  chk(youItem && youItem.visible && (youItem.row === `Inbox ${nAnn} new` || youItem.row === `Inbox${nAnn} new`) && youItem.link === "Inbox", "in the open You panel the count is beside the link, not in it", JSON.stringify(youItem));
  await page.keyboard.press("Escape");
  await page.goto(B + "/inbox/", { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("inbox-status").textContent.length > 0, null, { timeout: 5000 });
  const inbox = await page.evaluate(() => ({
    items: document.querySelectorAll("[data-announcement-at]").length,
    fresh: [...document.querySelectorAll(".inbox__new")].filter((e) => !e.hidden).length,
    status: document.getElementById("inbox-status").textContent,
    welcome: !!document.getElementById("welcome"),
    dot: !document.querySelector("[data-inbox-dot]").hidden,
  }));
  chk(inbox.items === nAnn && inbox.welcome, "/inbox/ lists every announcement, the welcome one included", JSON.stringify(inbox));
  chk(inbox.fresh === nAnn && /new announcement/.test(inbox.status), "each unread one is marked New, and the page says how many", inbox.status);
  chk(!inbox.dot, "opening it clears the count on the page it was opened on");
  const pI = await profileOf(page);
  chk(pI && typeof pI.inboxReadAt === "string" && pI.inboxReadAt >= first.dates.split(" ")[0], "the read mark is in the profile", pI && pI.inboxReadAt);
  await page.goto(B + "/", { waitUntil: "load" });
  chk(await page.evaluate(() => [...document.querySelectorAll("[data-inbox-dot], [data-inbox-count], [data-inbox-news]")].every((e) => e.hidden) && document.getElementById("section-button-you").getAttribute("aria-label") === "You" && document.getElementById("header-menu").getAttribute("aria-label") === "Menu" && !document.querySelector("#tab-bar [data-inbox-menu]").hasAttribute("aria-label")), "and on the next page the count is gone: You is plain You and Menu plain Menu again");
  await page.goto(B + "/inbox/", { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("inbox-status").textContent.length > 0, null, { timeout: 5000 });
  chk(/Nothing new/.test(await page.textContent("#inbox-status")), "a second visit says nothing is new");

  /* ---- T. tags ---- */
  console.log("\n## T. Result tags");
  await page.goto(B + "/settings/", { waitUntil: "load" });
  await page.waitForSelector("#tag-picker .tag-chip", { timeout: 10000 });
  const chips = await page.$$eval("#tag-picker .tag-chip", (els) => els.map((b) => ({ id: b.dataset.tag, on: b.getAttribute("aria-pressed") === "true", label: b.textContent })));
  chk(chips.length === 24, "Settings offers the fixed list of 24 words", String(chips.length));
  chk(chips.filter((c) => c.on).length === 8, "eight are on before anybody chooses", chips.filter((c) => c.on).map((c) => c.id).join());
  chk(/8 of 16/.test(await page.textContent("#tag-picker-status")), "and the card says so");
  await page.click('#tag-picker .tag-chip[data-tag="coffee"]');
  const pT = await profileOf(page);
  chk(pT.tagDefs && pT.tagDefs.coffee && pT.tagDefs.coffee.on === true && /^\d{4}-/.test(pT.tagDefs.coffee.at), "switching one on is a stamped choice in profile.tagDefs", JSON.stringify(pT.tagDefs));
  chk(Object.keys(pT.tagDefs).length === 1, "and only the choice is written, not the defaults");
  const off = chips.filter((c) => !c.on && c.id !== "coffee").map((c) => c.id);
  for (const id of off.slice(0, 7)) await page.click(`#tag-picker .tag-chip[data-tag="${id}"]`);
  chk(/16 of 16/.test(await page.textContent("#tag-picker-status")), "sixteen can be on");
  await page.click(`#tag-picker .tag-chip[data-tag="${off[7]}"]`);
  chk(/Up to 16/.test(await page.textContent("#tag-picker-status")), "a seventeenth is refused, with the reason");
  chk(await page.$eval(`#tag-picker .tag-chip[data-tag="${off[7]}"]`, (b) => b.getAttribute("aria-pressed")) === "false", "and stays off");
  // Back to a known set: switch the seven back off.
  for (const id of off.slice(0, 7)) await page.click(`#tag-picker .tag-chip[data-tag="${id}"]`);
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("#tag-picker .tag-chip", { timeout: 10000 });
  const onAfter = await page.$$eval('#tag-picker .tag-chip[aria-pressed="true"]', (els) => els.map((b) => b.dataset.tag));
  chk(onAfter.length === 9 && onAfter.includes("coffee"), "the choice survives a reload", onAfter.join());

  await typeRun(page, "/practice/?mode=words&words=10");
  await page.waitForSelector("#tt-run-tags .tag-chip", { timeout: 5000 });
  const cardChips = await page.$$eval("#tt-run-tags .tag-chip", (els) => els.map((b) => b.dataset.tag));
  chk(cardChips.length === 9 && cardChips.includes("coffee"), "the results card offers the tags switched on", cardChips.join());
  await page.click('#tt-run-tags .tag-chip[data-tag="tired"]');
  await page.click('#tt-run-tags .tag-chip[data-tag="coffee"]');
  let pR = await profileOf(page);
  const run = pR.sessions[0];
  chk(JSON.stringify(run.tags) === JSON.stringify(["tired", "coffee"]) && /^\d{4}-/.test(run.tagsAt || ""), "pressing them files the tags on that run, with a time", JSON.stringify({ tags: run.tags, tagsAt: run.tagsAt }));
  chk(await page.$eval('#tt-run-tags .tag-chip[data-tag="tired"]', (b) => b.getAttribute("aria-pressed")) === "true", "the chip shows it is on");
  await page.click('#tt-run-tags .tag-chip[data-tag="coffee"]');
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
  await page.goto(B + "/stats/", { waitUntil: "load" });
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

  /* ---- P. presets ---- */
  console.log("\n## P. Presets");
  await page.goto(B + "/settings/", { waitUntil: "load" });
  await page.waitForSelector("#preset-list", { timeout: 10000 });
  chk(/No presets yet/.test(await page.textContent("#preset-list")), "no presets to begin with");
  await page.selectOption("#pref-difficulty", "expert");
  await page.selectOption("#set-language", "en-5k").catch(() => {});
  await page.selectOption("#preset-slot", "A");
  await page.selectOption("#preset-practice", "time-60");
  await page.selectOption("#preset-naming", "auto");
  await page.click("#preset-save");
  let pP = await profileOf(page);
  const a = pP.presets && pP.presets.A;
  chk(a && a.practice === "time-60" && a.auto === true && a.preferences.difficulty === "expert", "saving puts the settings in use into slot A, for a 60-second test", JSON.stringify(a));
  chk(a && !("layout" in a.settings) && !("themePreset" in a.preferences) && !("typingFontLocal" in a.preferences), "but not the keyboard layout, the theme or a local font");
  chk((await page.textContent('#preset-list [data-slot="A"] .presets__name')).includes("time 60s"), "named after its test", await page.textContent('#preset-list [data-slot="A"] .presets__name'));
  chk((await page.$eval("#preset-slot", (s) => s.value)) === "B", "the slot picker moves on to the next free slot");
  await page.selectOption("#preset-naming", "letter");
  await page.selectOption("#preset-practice", "quote");
  await page.click("#preset-save");
  chk((await page.textContent('#preset-list [data-slot="B"] .presets__name')).includes("Preset B"), "or by its letter");
  await page.selectOption("#pref-difficulty", "normal");
  pP = await profileOf(page);
  chk(pP.preferences.difficulty === "normal", "a setting changed after saving");
  await page.click('#preset-list [data-preset-apply="A"]');
  pP = await profileOf(page);
  chk(pP.preferences.difficulty === "expert", "Apply puts it back in the profile");
  chk(pP.preferencesAt && pP.preferencesAt.difficulty, "as an ordinary, stamped change of that setting");
  chk((await page.$eval("#pref-difficulty", (s) => s.value)) === "expert", "and on the page", await page.$eval("#pref-difficulty", (s) => s.value));
  chk(/applied/.test(await page.textContent("#preset-status")), "and says so");
  chk((await page.getAttribute('#preset-list [data-preset-open="A"]', "href")) === "/practice/?mode=time&duration=60", "Apply and open goes to the preset's test");
  await page.click('#preset-list [data-preset-delete="B"]');
  await confirmDialog(page);
  await page.waitForFunction(() => !document.querySelector('#preset-list [data-slot="B"]'), null, { timeout: 5000 });
  pP = await profileOf(page);
  chk(pP.presets.B && pP.presets.B.deleted === true && /^\d{4}-/.test(pP.presets.B.at), "Delete leaves a deletion stamp in the slot, so the deletion can travel", JSON.stringify(pP.presets.B));
  chk(await page.$$eval("#preset-list .presets__item", (els) => els.length) === 1, "and the list shows one preset");
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector('#preset-list [data-slot="A"]', { timeout: 10000 });
  chk(await page.$$eval("#preset-list .presets__item", (els) => els.length) === 1, "both survive a reload");

  /* ---- F. favourites and ratings ---- */
  console.log("\n## F. Favourite quotes and ratings");
  const [q1, q2, q3] = SHORT;
  await page.goto(`${B}/quotes/${q1}/`, { waitUntil: "load" });
  await page.waitForSelector("#corpus-quote-marks [data-quote-fav]", { timeout: 10000 });
  chk((await page.getAttribute("#corpus-quote-marks [data-quote-fav]", "aria-pressed")) === "false", "a quote's page offers Add to favourites");
  /* Since 1 November 2026 the heart and the stars are in the page's own
     HTML, Lucide icons in named buttons, so nothing moves when the
     script arrives, and no text glyph stands in for an icon. */
  {
    const raw = await (await page.request.get(`${B}/quotes/${q1}/`)).text();
    const box = (raw.match(/id="?corpus-quote-marks"?[\s\S]*?<\/div>/) || [""])[0];
    chk(/data-quote-fav/.test(box) && (box.match(/data-rate=/g) || []).length === 5, "the quote page's heart and five stars are in its HTML");
    const marks = await page.evaluate(() => {
      const el = document.getElementById("corpus-quote-marks");
      const fav = el.querySelector("[data-quote-fav]");
      return { text: el.textContent, favName: fav.getAttribute("aria-label"), svgs: el.querySelectorAll("svg.icon").length };
    });
    chk(!/[★☆♥♡]/.test(marks.text) && marks.svgs === 6 && marks.favName === "Favorite", "they are icons, and the heart is named Favorite", JSON.stringify(marks));
  }
  await page.click("#corpus-quote-marks [data-quote-fav]");
  chk((await page.getAttribute("#corpus-quote-marks [data-quote-fav]", "aria-pressed")) === "true", "pressing it makes the quote a favourite");
  await page.click('#corpus-quote-marks [data-rate="4"]');
  let pF = await profileOf(page);
  chk(pF.favorites && pF.favorites.length === 1 && pF.favorites[0].id === q1 && /^\d{4}-/.test(pF.favorites[0].at), "profile.favorites holds the quote id and a time", JSON.stringify(pF.favorites));
  chk(pF.ratings && pF.ratings[q1] && pF.ratings[q1].r === 4, "a rating is stored as a number per quote", JSON.stringify(pF.ratings));
  chk(await page.$$eval("#corpus-quote-marks .quote-marks__star.is-lit", (els) => els.length) === 4, "four stars are lit");
  await page.click('#corpus-quote-marks [data-rate="4"]');
  pF = await profileOf(page);
  chk(pF.ratings[q1].r === 0, "pressing the same star again clears it, as a stamped 0", JSON.stringify(pF.ratings[q1]));
  await page.click('#corpus-quote-marks [data-rate="5"]');
  // The idiom pages share the partial and must not grow the controls.
  const idiom = await page.evaluate(async () => {
    const r = await fetch("/data/idioms.json");
    const all = await r.json();
    return all && all[0] && all[0].id;
  });
  if (idiom) {
    const ip = await ctx.newPage();
    await ip.goto(`${B}/idioms/${idiom}/`, { waitUntil: "load" });
    chk(!(await ip.$("#corpus-quote-marks")), "an idiom's page has no favourite or rating");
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
  await page.selectOption('[data-lc-filter="status"]', "fav");
  await page.waitForTimeout(150);
  const favRows = await page.$$eval("#quotes-list .lib-item:not([hidden])", (els) => els.map((e) => e.dataset.id).sort());
  chk(JSON.stringify(favRows) === JSON.stringify([q1, q2].sort()), "the quotes page filters to favourites", JSON.stringify(favRows));
  chk(await page.isVisible("#quote-favorites") && (await page.getAttribute("#quote-favorites", "href")) === "/practice/?mode=quote&quote=favorites", "and links to typing only them");

  const texts = new Map(QUOTES.map((q) => [q.id, q.text]));
  const favTexts = new Set([q1, q2].map((id) => texts.get(id).replace(/\s+/g, " ").trim().replace(/^([a-z])/, (m) => m.toUpperCase())));
  let allFav = true;
  for (let i = 0; i < 3; i++) {
    await page.goto(B + "/practice/?mode=quote&quote=favorites", { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 15000 });
    const t = (await surfaceText(page)).replace(/\s+/g, " ").trim();
    if (!favTexts.has(t)) { allFav = false; console.log("    typed: " + t.slice(0, 60)); }
  }
  chk(allFav, "My favourite quotes serves only favourites");

  await page.goto(`${B}/quotes/${q1}/`, { waitUntil: "load" });
  await page.waitForSelector("#corpus-quote-marks [data-quote-fav]", { timeout: 10000 });
  await page.click("#corpus-quote-marks [data-quote-fav]");
  pF = await profileOf(page);
  chk(pF.favorites.map((f) => f.id).join() === q2, "un-favouriting takes it off the list", JSON.stringify(pF.favorites));
  chk(pF.resets && /^\d{4}-/.test(pF.resets["fav:" + q1] || ""), "and leaves a reset note, so it stays off on other devices", JSON.stringify(pF.resets));
  chk(pF.ratings[q1].r === 5, "its rating is kept: rating and favourite are separate");
  void q3;

  // With no favourites at all, the source says so and still serves a quote.
  await page.goto(`${B}/quotes/${q2}/`, { waitUntil: "load" });
  await page.waitForSelector("#corpus-quote-marks [data-quote-fav]", { timeout: 10000 });
  await page.click("#corpus-quote-marks [data-quote-fav]");
  await page.goto(B + "/practice/?mode=quote&quote=favorites", { waitUntil: "networkidle" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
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
const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", env: wrEnv });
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
/* The card's lists, once the server has answered. */
const lists = (p) => p.evaluate(() => {
  const rows = (id) => [...document.querySelectorAll(`#${id} .friends__row`)].map((li) => ({
    handle: li.dataset.handle, mutual: !!li.querySelector(".friends__mutual"),
    actions: [...li.querySelectorAll("button")].map((b) => b.textContent),
  }));
  return { following: rows("friends-following"), followers: rows("friends-followers"), blocked: rows("friends-blocked"), status: document.getElementById("friends-status").textContent };
});
async function openCard(p) {
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => document.querySelectorAll("#friends-following li, #friends-blocked li").length >= 2, null, { timeout: 15000 });
}
async function followByTyping(p, handle) {
  await p.fill("#friends-add-handle", handle);
  const [res] = await Promise.all([
    p.waitForResponse((r) => r.url().startsWith(`${API}/friends/`) && r.request().method() === "POST", { timeout: 10000 }).catch(() => null),
    p.click("#friends-add"),
  ]);
  await p.waitForFunction(() => !document.getElementById("friends-status").hidden, null, { timeout: 10000 });
  await p.waitForTimeout(400);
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
  await pa.waitForTimeout(400);
  chk(/letters, digits and hyphens/.test(await pa.textContent("#friends-status")) && !sent.some((s) => s.startsWith("POST")), "a malformed handle is refused before any request", JSON.stringify(sent));
  let res = await followByTyping(pa, "NobodyHere999");
  chk(res && res.status() === 404 && /No account has that handle/.test(await pa.textContent("#friends-status")), "an unknown handle is refused by the server, and the card says so", await pa.textContent("#friends-status"));
  res = await followByTyping(pa, userB.handle.toLowerCase());
  chk(res && res.status() === 404, "handles are matched exactly, capitals included");

  res = await followByTyping(pa, userB.handle);
  chk(res && res.status() === 200, "typing B's handle exactly follows B");
  la = await lists(pa);
  chk(/You follow/.test(la.status) && /follow you back/.test(la.status), "the card says a friend is a follow returned", la.status);
  chk(la.following.length === 1 && la.following[0].handle === userB.handle && !la.following[0].mutual, "B is in A's Following, not yet a friend", JSON.stringify(la.following));
  chk(await pa.$eval("#friends-add-handle", (i) => i.value) === "", "the box is cleared");

  await openCard(pb);
  let lb = await lists(pb);
  chk(lb.followers.length === 1 && lb.followers[0].handle === userA.handle && lb.followers[0].actions.includes("Follow back"), "B sees A under Follow you, with Follow back", JSON.stringify(lb.followers));
  await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/friends/${userA.handle}` && r.request().method() === "POST"), pb.click(`#friends-followers [data-handle="${userA.handle}"] [data-action="follow-back"]`)]);
  await pb.waitForFunction((h) => !!document.querySelector(`#friends-following [data-handle="${h}"] .friends__mutual`), userA.handle, { timeout: 10000 });
  lb = await lists(pb);
  chk(lb.following.length === 1 && lb.following[0].mutual && lb.followers.length === 0, "following back makes them friends, and A leaves Follow you", JSON.stringify(lb));
  chk(/\(1, 1 friend\)/.test(await pb.textContent("#friends-following-count")), "the heading counts the friend");

  await openCard(pa);
  la = await lists(pa);
  chk(la.following.length === 1 && la.following[0].mutual, "A sees B marked friend too", JSON.stringify(la.following));

  await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/friends/${userB.handle}` && r.request().method() === "DELETE"), pa.click(`#friends-following [data-handle="${userB.handle}"] [data-action="unfollow"]`)]);
  await pa.waitForFunction(() => /no longer follow/.test(document.getElementById("friends-status").textContent), null, { timeout: 10000 });
  await pa.waitForTimeout(400);
  la = await lists(pa);
  chk(la.following.length === 0 && la.followers.length === 1 && la.followers[0].handle === userB.handle, "A unfollows B: B moves to A's Follow you", JSON.stringify(la));
  await openCard(pb);
  lb = await lists(pb);
  chk(lb.following.length === 1 && !lb.following[0].mutual, "and B's friend mark is gone", JSON.stringify(lb.following));

  await pb.click(`#friends-following [data-handle="${userA.handle}"] [data-action="block"]`);
  const [blk] = await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/blocks/${userA.handle}`), confirmDialog(pb)]);
  chk(blk.status() === 200 && blk.request().method() === "POST", "Block is sent after a confirmation");
  await pb.waitForFunction((h) => !!document.querySelector(`#friends-blocked [data-handle="${h}"]`), userA.handle, { timeout: 10000 });
  lb = await lists(pb);
  chk(lb.blocked.length === 1 && lb.blocked[0].actions.includes("Unblock") && lb.following.length === 0, "A is in B's Blocked list, with Unblock, and the follow is gone", JSON.stringify(lb));
  await openCard(pa);
  la = await lists(pa);
  chk(la.followers.length === 0 && la.following.length === 0, "the follow is gone for A too");
  res = await followByTyping(pa, userB.handle);
  chk(res && res.status() === 404 && /No account has that handle/.test(la.status + (await pa.textContent("#friends-status"))), "and while blocked, A cannot follow B: to A, B looks like no account at all");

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
  await ap.goto(B + "/settings/", { waitUntil: "load" });
  await ap.waitForTimeout(1200);
  chk(!anonApi.some((s) => /\/(friends|blocks)/.test(s)), "a signed-out Settings page never asks for friends or blocks", anonApi.join(", "));
  chk(!(await ap.isVisible("#account-friends")), "and shows no Friends section");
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
