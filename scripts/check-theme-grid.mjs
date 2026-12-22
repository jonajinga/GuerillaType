#!/usr/bin/env node
/* The theme grid, favorites, a random theme after each run, and Follow
   my system (plans/options.md, sections 1.4 and 5; 1 November 2026).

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
   H. Page weight: global.css is under 44 KB compressed (41 KB until the coordinator raised it under the owner's authority on December 11, 2026, when releases 425 to 430 (the guide wiki, the Motion switch, the page-shift fixes and Coach) brought it to 43.4, with the script and style bundling of the loading plan to bring it down; 46 KB until the results card's styles, about 5.6 KB compressed, moved out of it into the page bundles of the typing page, Stats, Settings and a shared run, on December 9, 2026, leaving 39.9; 45 KB until the coordinator raised it under the owner's authority on December 9, 2026, when releases 366 and 367 had brought it to 45.5, with the results card's styles to move to the typing pages' own file; 44 KB until the owner raised it on December 8, 2026, when it had reached 44.3; 40 KB until the owner raised it on 15 November 2026, when it had reached 40.9; 42 KB until releases 182 to 185 brought the test bar's choices and the quizzes' styles, 42.8, on November 28, 2026, under the owner's approval of that day) and holds only
      Light and Dark; every other theme is a file of its own, which a page
      in Light never asks for. The theme a page opens in is in its very
      first frame, even with its file held back. The other side of the
      light and dark button is loaded while idle, and the service worker
      keeps the theme in use for offline.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-theme-grid.mjs
   (needs _site served; an OG_SKIP=1 build is fine) */
import { switchSide } from "./lib/theme-side.mjs";
import { chromium } from "./lib/gate-browser.mjs";
import zlib from "node:zlib";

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
const waitTheme = (p, id) => p.waitForFunction((id) => document.documentElement.getAttribute("data-theme") === id, id, { timeout: 5000 }).catch(() => {});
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
    swatch: ((c.querySelector(".theme-card__swatch") || { getAttribute: () => "" }).getAttribute("style") || "").match(/--sw-bg:(#[0-9a-fA-F]{6})/)?.[1] || null,
    name: (c.querySelector(".theme-card__name") || {}).textContent || "",
    star: (c.querySelector(".theme-card__star") || { getAttribute: () => null }).getAttribute("aria-label"),
  })));
  chk(cards.length === list.length, "one card per theme", `${cards.length} cards, ${list.length} themes`);
  chk(cards.every((c) => c.swatch && modeOf[c.id] === c.mode && c.name.trim()), "each card has a swatch with its colors inline, its theme's kind and its name");
  chk(!(await page.$("#theme-grid [data-theme]")), "no swatch carries a theme id, so the grid needs none of the theme files");
  chk(cards.every((c) => c.star === `Favorite: ${c.name}`), "each star is named for its theme");
  chk(!(await page.$("#pref-themePreset")), "the old select is gone");
  /* The swatch's inline colors are the ones the theme's own file puts
     on the page: read off the file, not taken on trust. */
  const fileTokens = async (id) => {
    const css = await (await ctx.request.get(`${B}/assets/css/themes/${id}.css`)).text();
    const v = (n) => ((css.match(new RegExp(`--${n}:(#[0-9a-fA-F]{6})`)) || [])[1] || "").toLowerCase();
    return { paper: v("bg-0"), accent: v("accent") };
  };
  const paints = [];
  for (const id of ["nord", "bond-paper", "neon-alley"]) {
    const drawn = await page.evaluate((id) => {
      const sw = document.querySelector(`.theme-card[data-theme-id="${id}"] .theme-card__swatch`);
      return { bg: getComputedStyle(sw).backgroundColor, cursor: getComputedStyle(sw.querySelector(".theme-card__cursor")).backgroundColor, page: getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim().toLowerCase() };
    }, id);
    paints.push({ id, ...drawn, ...(await fileTokens(id)) });
  }
  const hex = (rgb) => "#" + rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
  chk(paints.every((x) => x.paper && hex(x.bg) === x.paper && hex(x.cursor) === x.accent && x.paper !== x.page), "a swatch is painted in its own theme's paper and accent, as its file has them, not the page's", JSON.stringify(paints.map((x) => [x.id, hex(x.bg), hex(x.cursor), x.paper, x.accent])));
  const files = await page.evaluate(() => [...document.querySelectorAll('link[href*="/assets/css/themes/"]')].length);
  chk(files === 0, "the grid loaded no theme file", `${files}`);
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
  await waitTheme(page, "nord");
  let p = await prefs(page);
  chk(await theme(page) === "nord" && p.themePreset === "nord", "Enter chooses it: the page is in Nord and the profile says so", `${await theme(page)} / ${p.themePreset}`);
  chk(JSON.stringify(await pressed()) === JSON.stringify(["nord"]), "and the mark moves to it");
  const pair = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:theme-pair") || "{}"));
  chk(pair.dark && pair.dark.theme === "nord" && pair.light && pair.light.theme === start, "the light and dark button now comes back to Nord, and to the light theme left behind", JSON.stringify(pair));
  // Space chooses too.
  await page.keyboard.press("ArrowRight");
  const next = await focusedCard(page);
  await page.keyboard.press(" ");
  await waitTheme(page, next);
  chk(await theme(page) === next, "Space chooses as well", `${await theme(page)} / ${next}`);
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector('#theme-grid .theme-card__pick[tabindex="0"]');
  chk(await theme(page) === next && JSON.stringify(await pressed()) === JSON.stringify([next]), "after a reload the choice is on and marked", `${await theme(page)}`);
  const stop = await page.$$eval('#theme-grid .theme-card__pick[tabindex="0"]', (els) => els.map((e) => e.closest(".theme-card").dataset.themeId));
  chk(JSON.stringify(stop) === JSON.stringify([next]), "and the card in use is the one in the Tab order");
  // A click chooses, and the header's button follows the pair.
  await page.click('.theme-card[data-theme-id="bond-paper"] .theme-card__pick');
  await waitTheme(page, "bond-paper");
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
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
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
  await page.goto(B + "/privacy/", { waitUntil: "load" });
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
  await waitTheme(page, "nord");
  await page.click('.theme-card[data-theme-id="bond-paper"] .theme-card__pick');
  await waitTheme(page, "bond-paper");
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
  /* Alt+T switches sides by hand and leaves Follow my system on. Since
     release 200 Light and Dark in your picture's menu are a choice of
     their own beside System, so they turn it off (check-picture-menu). */
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.keyboard.press("Alt+t");
  await waitTheme(page, "bond-paper");
  chk(await theme(page) === "bond-paper", "Alt+T still switches by hand", await theme(page));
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
  await page.goto(B + "/privacy/", { waitUntil: "load" });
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

console.log("\nH. page weight, the first paint, and offline");
{
  /* global.css holds only Light and Dark; every other theme is a file of
     its own, loaded only while it is in use. */
  const { ctx, page } = await fresh();
  const globalCss = await (await ctx.request.get(`${B}/assets/css/global.css`)).body();
  const gz = zlib.gzipSync(globalCss).length;
  chk(gz < 44 * 1024, "global.css is under 44 KB compressed", `${(gz / 1024).toFixed(1)} KB`);
  const strays = ["nord", "dracula", "bond-paper", "neon-alley"].filter((id) => new RegExp(`data-theme="?${id}"?\\]`).test(globalCss.toString()));
  chk(strays.length === 0, "and carries no theme but Light and Dark", strays.join(", "));
  const missing = [];
  for (const t of list) {
    if (t.id === "light" || t.id === "dark") continue;
    const r = await ctx.request.get(`${B}/assets/css/themes/${t.id}.css`);
    if (!r.ok() || !(await r.text()).includes(`:root[data-theme="${t.id}"]{color-scheme:${t.mode};`)) missing.push(t.id);
  }
  chk(missing.length === 0, "every other theme has its own file", missing.slice(0, 5).join(", "));
  // A page in Light asks for no theme file at all.
  const asked = [];
  page.on("request", (r) => { if (r.url().includes("/assets/css/themes/")) asked.push(r.url()); });
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForTimeout(2500);
  chk(asked.length === 0, "a page in Light loads no theme file", asked.join(", "));
  await ctx.close();
}
{
  /* The theme a page opens in is there in its first frame. Its file is
     held back 800 ms: a stylesheet that did not hold the first paint
     would let a frame of Light through first. */
  for (const id of ["nord", "bond-paper"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    await ctx.addInitScript((id) => {
      try { localStorage.setItem("tt:theme", id); } catch {}
      window.__frames = [];
      const tick = () => {
        window.__frames.push(getComputedStyle(document.documentElement).backgroundColor);
        if (window.__frames.length < 3) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, id);
    await ctx.route(/\/assets\/css\/themes\//, async (route) => { await new Promise((r) => setTimeout(r, 800)); await route.continue(); });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await page.goto(B + "/privacy/", { waitUntil: "commit" });
    const shot = await page.screenshot();
    await page.waitForLoadState("load");
    const paper = ((await (await ctx.request.get(`${B}/assets/css/themes/${id}.css`)).text()).match(/--bg-0:(#[0-9a-fA-F]{6})/) || [])[1].toLowerCase();
    const rgb = "rgb(" + [1, 3, 5].map((i) => parseInt(paper.slice(i, i + 2), 16)).join(", ") + ")";
    const frames = await page.evaluate(() => window.__frames);
    chk(frames.length > 0 && frames[0] === rgb, `${id}: the first frame drawn already has the theme's paper`, `${frames[0]} / ${rgb}`);
    const dec = await browser.newPage();
    const px = await dec.evaluate(async (b64) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0);
      return [[5, 450], [1270, 850], [1100, 885]].map(([x, y]) => "rgb(" + Array.from(g.getImageData(x, y, 1, 1).data.slice(0, 3)).join(", ") + ")");
    }, shot.toString("base64"));
    await dec.close();
    chk(px.every((c) => c === rgb), `${id}: the first screenshot after navigation has the theme's background`, px.join(" "));
    const order = await page.evaluate(() => {
      const links = [...document.head.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute("href") || "");
      return { theme: links.findIndex((h) => h.includes("/assets/css/themes/")), global: links.findIndex((h) => h.includes("global.css")) };
    });
    chk(order.theme >= 0 && order.theme < order.global, `${id}: its file is a stylesheet in the head, ahead of global.css, so both load at once`, JSON.stringify(order));
    await ctx.close();
  }
}
{
  /* The theme on the other side of the light and dark button is loaded
     while the page is idle, so the switch is immediate. */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("tt:theme", "bond-paper");
      localStorage.setItem("tt:theme-pair", JSON.stringify({ light: { theme: "bond-paper", custom: null }, dark: { theme: "nord", custom: null } }));
    } catch {}
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForFunction(() => { const l = document.querySelector('link[data-theme-css="nord"]'); return !!(l && l.sheet); }, null, { timeout: 8000 }).catch(() => {});
  chk(await theme(page) === "bond-paper" && await page.evaluate(() => !!document.querySelector('link[data-theme-css="nord"]')), "the other side's theme is loaded while idle, and nothing on screen changes");
  /* The theme panel's Dark (release 21): the file is here, so the
     switch is made within a frame or two of the choice. */
  await switchSide(page, "dark");
  const now = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  chk(now === "nord", "so the light and dark choice switches to it at once", now);
  await ctx.close();
}
{
  /* Offline: the service worker keeps the theme in use, even from a
     first visit, and any build's copy of it will do. */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("tt:theme")) localStorage.setItem("tt:theme", "nord"); } catch {} });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  const v = await page.evaluate(() => window.__cssVersion);
  let kept = false;
  for (let k = 0; k < 30 && !kept; k++) {
    kept = await page.evaluate(async (v) => !!(await caches.match(`/assets/css/themes/nord.css?v=${v}`)), v);
    if (!kept) await page.waitForTimeout(500);
  }
  chk(kept, "the worker keeps the file of the theme a first visit opened in");
  await page.goto(B + "/privacy/", { waitUntil: "load" });   // kept for offline, under the worker
  await ctx.setOffline(true);
  await page.reload({ waitUntil: "load" }).catch(() => {});
  const off = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim().toLowerCase());
  chk(off === "#2e3440", "offline, the page opens in Nord", off);
  const older = await page.evaluate(async () => { try { const r = await fetch("/assets/css/themes/nord.css?v=an-older-build"); return r.ok && (await r.text()).includes('data-theme="nord"'); } catch { return false; } });
  chk(older, "offline, a page from another build still gets the theme's file");
  await ctx.setOffline(false);
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
