#!/usr/bin/env node
/* The theme grid, favorites, a random theme after each run, and Follow
   my system (plans/parity.md, sections 1.4 and 5; 1 November 2026).

   A. The grid in Settings has a card for every theme in /data/themes.json,
      each with a swatch painted by the theme's own tokens, its name and a
      star with a name of its own.
   B. The theme in use is marked, and only it; choosing a card puts the
      theme on, saves it in the profile and survives a reload.
   C. Keys: one card in the Tab order, its star after it; arrows, Home
      and End move; Enter and Space choose.
   D. Filter: Light, Dark and Favorites show only their own; a search
      narrows by name; an empty Favorites says what to do.
   E. A star is saved in the profile's preferences, survives a reload,
      and comes off again.
   F. Random theme after each run: off changes nothing; "dark" and
      "favorites" pick from their own set, never the theme on screen;
      with Follow my system on, only the system's kind.
   G. Follow my system: off by default; on, a change of the system's
      setting switches to the person's theme of that kind, live and
      between visits; a side chosen by hand stays until the system changes
      again; switching it on in Settings acts at once.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-theme-grid.mjs
   (needs _site served; an OG_SKIP=1 build is fine) */
import { chromium } from "playwright";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

const browser = await chromium.launch();
const errors = [];
async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  return { ctx, page };
}
const theme = (p) => p.evaluate(() => document.documentElement.getAttribute("data-theme"));
const prefs = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences || {}; });
const setPrefs = (p, patch) => p.evaluate(async (patch) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), ...patch }; return q; });
}, patch);
/* The grid is wired by settings-boot.js, which main.js imports after the
   page has loaded: wait for its one Tab stop before reading anything. */
async function openSettings(p) {
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForSelector('#theme-grid .theme-card__pick[tabindex="0"]', { timeout: 15000 });
}
const focusedCard = (p) => p.evaluate(() => { const c = document.activeElement && document.activeElement.closest(".theme-card"); return c ? c.dataset.themeId : null; });
const focusedKind = (p) => p.evaluate(() => { const a = document.activeElement; return a ? a.className : null; });

const list = await (async () => {
  const { ctx, page } = await fresh();
  const r = await page.goto(B + "/data/themes.json");
  const rows = await r.json();
  await ctx.close();
  return rows;
})();
const modeOf = Object.fromEntries(list.map((t) => [t.id, t.mode]));
chk(list.length >= 180, "/data/themes.json lists every theme with its kind", `${list.length}`);

console.log("\nA. a card for every theme");
{
  const { ctx, page } = await fresh();
  await openSettings(page);
  const cards = await page.$$eval("#theme-grid .theme-card", (els) => els.map((c) => ({
    id: c.dataset.themeId, mode: c.dataset.mode,
    swatch: (c.querySelector(".theme-card__swatch") || {}).dataset?.theme || null,
    name: (c.querySelector(".theme-card__name") || {}).textContent || "",
    star: (c.querySelector(".theme-card__star") || { getAttribute: () => null }).getAttribute("aria-label"),
  })));
  chk(cards.length === list.length, "one card per theme", `${cards.length} cards, ${list.length} themes`);
  chk(cards.every((c) => c.swatch === c.id && modeOf[c.id] === c.mode && c.name.trim()), "each card has its theme's swatch, kind and name");
  chk(cards.every((c) => c.star === `Favorite: ${c.name}`), "each star is named for its theme");
  chk(!(await page.$("#pref-themePreset")), "the old select is gone");
  const paints = await page.evaluate(() => ["nord", "bond-paper", "neon-alley"].map((id) => {
    const sw = document.querySelector(`.theme-card[data-theme-id="${id}"] .theme-card__swatch`);
    const cs = getComputedStyle(sw);
    const cur = getComputedStyle(sw.querySelector(".theme-card__cursor"));
    const v = (n) => cs.getPropertyValue(n).trim().toLowerCase();
    return { id, bg: cs.backgroundColor, paper: v("--bg-0"), cursor: cur.backgroundColor, accent: v("--accent"), page: getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim().toLowerCase() };
  }));
  const hex = (rgb) => "#" + rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
  chk(paints.every((x) => hex(x.bg) === x.paper && hex(x.cursor) === x.accent && x.paper !== x.page), "a swatch is painted in its own theme's paper and accent, not the page's", JSON.stringify(paints.map((x) => [x.id, hex(x.bg), hex(x.cursor)])));
  chk(paints[0].paper === "#2e3440", "Nord's swatch is Nord's paper", paints[0].paper);
  await ctx.close();
}

console.log("\nB and C. the theme in use is marked; keys move and choose");
{
  const { ctx, page } = await fresh();
  await openSettings(page);
  const pressed = () => page.$$eval('#theme-grid .theme-card__pick[aria-pressed="true"]', (els) => els.map((e) => e.closest(".theme-card").dataset.themeId));
  const start = await theme(page);
  chk(JSON.stringify(await pressed()) === JSON.stringify([start]), "the theme in use, and only it, is marked", `${start} / ${await pressed()}`);
  const stops = await page.$$eval('#theme-grid [tabindex="0"]', (els) => els.map((e) => e.className));
  chk(stops.length === 2 && stops[0].includes("theme-card__pick") && stops[1].includes("theme-card__star"), "one card and its star are in the Tab order", JSON.stringify(stops));
  // Tab from the search field reaches the marked card, then its star.
  await page.focus("#theme-grid-search");
  await page.keyboard.press("Tab");
  chk(await focusedCard(page) === start && (await focusedKind(page)).includes("theme-card__pick"), "Tab from the search reaches the card in use", String(await focusedCard(page)));
  await page.keyboard.press("Tab");
  chk((await focusedKind(page)).includes("theme-card__star") && await focusedCard(page) === start, "the next Tab reaches its star");
  await page.keyboard.press("Shift+Tab");
  const order = await page.$$eval("#theme-grid .theme-card", (els) => els.map((c) => c.dataset.themeId));
  const i0 = order.indexOf(start);
  await page.keyboard.press("ArrowRight");
  chk(await focusedCard(page) === order[i0 + 1], "ArrowRight moves to the next card", String(await focusedCard(page)));
  await page.keyboard.press("ArrowLeft");
  chk(await focusedCard(page) === order[i0], "ArrowLeft moves back");
  const below = await page.evaluate((id) => {
    const cards = [...document.querySelectorAll("#theme-grid .theme-card")];
    const me = cards.find((c) => c.dataset.themeId === id).getBoundingClientRect();
    const next = cards.find((c) => c.getBoundingClientRect().top > me.top + 1);
    const row = cards.filter((c) => Math.abs(c.getBoundingClientRect().top - next.getBoundingClientRect().top) <= 1);
    return row.sort((a, b) => Math.abs(a.getBoundingClientRect().left - me.left) - Math.abs(b.getBoundingClientRect().left - me.left))[0].dataset.themeId;
  }, start);
  await page.keyboard.press("ArrowDown");
  chk(await focusedCard(page) === below, "ArrowDown moves to the card below", `${await focusedCard(page)} / ${below}`);
  await page.keyboard.press("ArrowUp");
  chk(await focusedCard(page) === start, "ArrowUp moves back up");
  await page.keyboard.press("End");
  chk(await focusedCard(page) === order[order.length - 1], "End moves to the last card");
  await page.keyboard.press("Home");
  chk(await focusedCard(page) === order[0], "Home moves to the first card");
  chk(await theme(page) === start, "moving chooses nothing");
  // Enter chooses a dark theme.
  const nordIdx = order.indexOf("nord");
  for (let k = 0; k < nordIdx; k++) await page.keyboard.press("ArrowRight");
  chk(await focusedCard(page) === "nord", "the arrows reach Nord");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  let p = await prefs(page);
  chk(await theme(page) === "nord" && p.themePreset === "nord", "Enter chooses it: the page is in Nord and the profile says so", `${await theme(page)} / ${p.themePreset}`);
  chk(JSON.stringify(await pressed()) === JSON.stringify(["nord"]), "and the mark moves to it");
  const pair = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:theme-pair") || "{}"));
  chk(pair.dark && pair.dark.theme === "nord" && pair.light && pair.light.theme === start, "the light and dark button now comes back to Nord, and to the light theme left behind", JSON.stringify(pair));
  // Space chooses too.
  await page.keyboard.press("ArrowRight");
  const next = await focusedCard(page);
  await page.keyboard.press(" ");
  await page.waitForTimeout(100);
  chk(await theme(page) === next, "Space chooses as well", `${await theme(page)} / ${next}`);
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector('#theme-grid .theme-card__pick[tabindex="0"]');
  chk(await theme(page) === next && JSON.stringify(await pressed()) === JSON.stringify([next]), "after a reload the choice is on and marked", `${await theme(page)}`);
  const stop = await page.$$eval('#theme-grid .theme-card__pick[tabindex="0"]', (els) => els.map((e) => e.closest(".theme-card").dataset.themeId));
  chk(JSON.stringify(stop) === JSON.stringify([next]), "and the card in use is the one in the Tab order");
  // A click chooses, and the header's button follows the pair.
  await page.click('.theme-card[data-theme-id="bond-paper"] .theme-card__pick');
  chk(await theme(page) === "bond-paper", "a click chooses");
  await page.evaluate(() => window.toggleTheme());
  chk(await theme(page) === next, "the light and dark switch goes back to the dark theme chosen before", `${await theme(page)}`);
  chk(JSON.stringify(await pressed()) === JSON.stringify([next]), "and the grid's mark follows a change made outside it");
  await ctx.close();
}

console.log("\nD and E. the filter, the search and the stars");
{
  const { ctx, page } = await fresh();
  await openSettings(page);
  const shown = () => page.$$eval("#theme-grid .theme-card", (els) => els.filter((c) => !c.hidden && c.offsetParent !== null).map((c) => c.dataset.themeId));
  const status = () => page.$eval("#theme-grid-status", (e) => e.textContent.trim());
  await page.click('[data-theme-filter="light"]');
  let s = await shown();
  chk(s.length === list.filter((t) => t.mode === "light").length && s.every((id) => modeOf[id] === "light"), "Light shows the light themes only", `${s.length}`);
  chk(await page.$eval("#theme-grid-dark", (h) => h.hidden), "and hides the Dark heading");
  await page.click('[data-theme-filter="dark"]');
  s = await shown();
  chk(s.length === list.filter((t) => t.mode === "dark").length && s.every((id) => modeOf[id] === "dark"), "Dark shows the dark themes only", `${s.length}`);
  chk((await page.$$eval('[data-theme-filter][aria-pressed="true"]', (els) => els.map((e) => e.dataset.themeFilter))).join() === "dark", "the pressed filter is marked");
  await page.click('[data-theme-filter="favorites"]');
  chk((await shown()).length === 0 && /No favorites yet/.test(await status()), "Favorites with none says how to add one", await status());
  await page.click('[data-theme-filter="all"]');
  chk((await shown()).length === list.length && (await status()) === "", "All shows every theme again");
  await page.fill("#theme-grid-search", "harbor");
  s = await shown();
  chk(s.length >= 1 && s.includes("harbor-fog") && s.includes("deep-harbor") && s.every((id) => /harbor/.test(id)), "the search narrows by name", s.join(", "));
  chk(/themes? shown/.test(await status()), "and says how many are shown", await status());
  await page.fill("#theme-grid-search", "zzzz");
  chk((await shown()).length === 0 && /No theme has that name/.test(await status()), "a name that matches nothing says so");
  await page.fill("#theme-grid-search", "");
  // Stars, from the keyboard.
  await page.focus('#theme-grid .theme-card__pick[tabindex="0"]');
  await page.keyboard.press("Tab");
  const starred = await focusedCard(page);
  await page.keyboard.press(" ");
  chk(await page.$eval(`.theme-card[data-theme-id="${starred}"] .theme-card__star`, (b) => b.getAttribute("aria-pressed")) === "true", "Space on a star turns it on");
  await page.click('.theme-card[data-theme-id="nord"] .theme-card__star');
  let p = await prefs(page);
  chk(p.themeFavorites && p.themeFavorites[starred] === true && p.themeFavorites.nord === true, "the stars are saved in the profile's preferences", JSON.stringify(p.themeFavorites));
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector('#theme-grid .theme-card__pick[tabindex="0"]');
  const on = await page.$$eval('#theme-grid .theme-card__star[aria-pressed="true"]', (els) => els.map((e) => e.closest(".theme-card").dataset.themeId).sort());
  chk(JSON.stringify(on) === JSON.stringify([starred, "nord"].sort()), "after a reload the same stars are on", on.join(", "));
  await page.click('[data-theme-filter="favorites"]');
  chk(JSON.stringify((await shown()).sort()) === JSON.stringify([starred, "nord"].sort()), "Favorites shows the starred themes");
  await page.click('[data-theme-filter="all"]');
  await page.click('.theme-card[data-theme-id="nord"] .theme-card__star');
  p = await prefs(page);
  chk(p.themeFavorites.nord === false && p.themeFavorites[starred] === true, "pressing a star again takes it off", JSON.stringify(p.themeFavorites));
  await ctx.close();
}

/* A short run, typed for real, so the theme changes because a run was
   saved, not because the gate said so. */
const surfaceText = (page) => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
async function typeRun(page) {
  await page.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  for (const ch of t) await page.keyboard.type(ch, { delay: 70 });
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
}

console.log("\nF. a random theme after each run");
{
  const { ctx, page } = await fresh();
  await openSettings(page);
  chk(await page.$eval("#pref-randomTheme", (s) => s.value) === "off", "the setting starts off");
  await typeRun(page);
  await page.waitForTimeout(600);
  chk(await theme(page) === "light", "off: a run changes nothing", await theme(page));
  await openSettings(page);
  await page.selectOption("#pref-randomTheme", "dark");
  chk((await prefs(page)).randomTheme === "dark", "the choice is saved in the profile");
  const seen = new Set();
  for (let k = 0; k < 2; k++) {
    const before = await theme(page);
    await typeRun(page);
    await page.waitForFunction((b) => document.documentElement.getAttribute("data-theme") !== b, before, { timeout: 5000 }).catch(() => {});
    const after = await theme(page);
    chk(after !== before && modeOf[after] === "dark", `run ${k + 1}: a different dark theme`, `${before} -> ${after}`);
    seen.add(after);
  }
  await page.goto(B + "/about/", { waitUntil: "load" });
  chk(seen.has(await theme(page)), "the theme picked stays on the next page", await theme(page));
  await setPrefs(page, { randomTheme: "favorites", themeFavorites: { "bond-paper": true, "neon-alley": true, nord: false } });
  for (let k = 0; k < 2; k++) {
    const before = await theme(page);
    await typeRun(page);
    await page.waitForFunction((b) => document.documentElement.getAttribute("data-theme") !== b, before, { timeout: 5000 }).catch(() => {});
    const after = await theme(page);
    chk(["bond-paper", "neon-alley"].includes(after) && after !== before, `favorites, run ${k + 1}: one of the starred themes, not the one on screen`, `${before} -> ${after}`);
  }
  await ctx.close();
  // With Follow my system on, only the system's kind.
  const f = await fresh({ colorScheme: "light" });
  await openSettings(f.page);
  await setPrefs(f.page, { randomTheme: "any", themeFollowSystem: true });
  for (let k = 0; k < 3; k++) {
    const before = await theme(f.page);
    await typeRun(f.page);
    await f.page.waitForFunction((b) => document.documentElement.getAttribute("data-theme") !== b, before, { timeout: 5000 }).catch(() => {});
    const after = await theme(f.page);
    chk(after !== before && modeOf[after] === "light", `any, following a light system, run ${k + 1}: a light theme`, `${before} -> ${after}`);
  }
  await f.ctx.close();
}

console.log("\nG. follow my system");
{
  const { ctx, page } = await fresh({ colorScheme: "light" });
  await openSettings(page);
  chk(await page.$eval("#pref-themeFollowSystem", (b) => b.checked) === false, "the switch starts off");
  const named = await page.evaluate(() => { const el = document.getElementById("pref-themeFollowSystem"); return (document.getElementById(el.getAttribute("aria-labelledby")) || {}).textContent || ""; });
  chk(/Follow my system/.test(named), "the switch is named by its label", named);
  // Off: the system's change does nothing.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(200);
  chk(await theme(page) === "light", "off: a dark system leaves the light theme on", await theme(page));
  await page.emulateMedia({ colorScheme: "light" });
  // Choose a light and a dark theme, so the pair holds both.
  await page.click('.theme-card[data-theme-id="nord"] .theme-card__pick');
  await page.click('.theme-card[data-theme-id="bond-paper"] .theme-card__pick');
  chk(await theme(page) === "bond-paper", "Bond Paper chosen, Nord kept as the dark theme");
  // Switching it on acts at once: the system is dark now.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.click('label.toggle:has(#pref-themeFollowSystem)');
  await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 3000 }).catch(() => {});
  chk((await prefs(page)).themeFollowSystem === true, "the switch is saved in the profile");
  chk(await theme(page) === "nord", "switched on under a dark system, the site goes to the dark theme at once", await theme(page));
  // Live changes.
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "bond-paper", null, { timeout: 3000 }).catch(() => {});
  chk(await theme(page) === "bond-paper", "the system turns light: the light theme comes back", await theme(page));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 3000 }).catch(() => {});
  chk(await theme(page) === "nord", "and dark again: the dark theme", await theme(page));
  // A side chosen by hand stays until the system changes.
  await page.goto(B + "/about/", { waitUntil: "load" });
  await page.click("#header-theme");
  chk(await theme(page) === "bond-paper", "the header's button still switches by hand", await theme(page));
  await page.goto(B + "/practice/", { waitUntil: "load" });
  chk(await theme(page) === "bond-paper", "and the hand's choice holds on the next page while the system stays dark", await theme(page));
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(200);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 3000 }).catch(() => {});
  chk(await theme(page) === "nord", "until the system changes again", await theme(page));
  // Between visits: the system turns light while the site is closed.
  await page.goto("about:blank");
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(B + "/about/", { waitUntil: "load" });
  chk(await theme(page) === "bond-paper", "the system turned light between visits: the next visit opens in the light theme", await theme(page));
  await page.reload({ waitUntil: "load" });
  chk(await theme(page) === "bond-paper", "and stays there on the visit after");
  // Off again: nothing follows.
  await openSettings(page);
  await page.click('label.toggle:has(#pref-themeFollowSystem)');
  await page.waitForTimeout(100);
  chk((await prefs(page)).themeFollowSystem === false, "switched off, the profile says so");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(300);
  chk(await theme(page) === "bond-paper", "and the system's change no longer moves the theme", await theme(page));
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
