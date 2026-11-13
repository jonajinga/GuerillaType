#!/usr/bin/env node
/* The settings page (the redesign of 1 November 2026;
   notes/settings-redesign.md): categories with a sidebar or a Sections
   list, a search that filters, changed markers with Reset, "Show only
   changed", folds for the rare settings, links to any setting, Start
   here and a preview.

   Node half (always):
     S. The source: every control the page script names (defaults and
        search words) exists on the page; the script writes no storage;
        the page says where a new setting goes.
   Browser half (with BASE_URL):
     A. Structure: one h1; every row in a category; every category has a
        heading, a name for its region and a link in the list, in the
        same order; headings never skip a level; Account only with
        accounts on.
     B. A new profile shows no setting as changed, and Start here shows
        each value.
     C. Search: filters, highlights, says how many, opens a fold that
        holds a match and closes it after, names a matching choice, finds
        other words for a setting, says when nothing matches, Escape
        clears it, Enter goes to the first match.
     D. The list of categories: on a wide screen a link moves focus and
        scroll and marks the category; on a phone, Sections opens the
        list, a choice closes it and lands clear of the bar, Escape
        closes it and returns focus. The list is the shared contents
        (partials/contents.njk) since 1 November 2026, so its links are
        .contents__link and its navigation nav.contents__nav, as on the
        stats page; check-contents tests the component itself.
     E. Changed markers and Reset, for a list, a switch, a slider with
        Automatic and the theme: the marker shows, Reset puts the default
        back, saves it and puts focus on the control.
     F. Show only changed: only changed settings, a count, Start here
        hidden; a reset one leaves; none changed says so.
     G. Links to a setting: a fold opens, focus and scroll land on it
        clear of the header and bar, it is marked; a link to a group,
        the theme builder, and a link followed after load.
     H. More settings: closed at first, opened and closed by keyboard.
     I. Keyboard: "/" puts focus in the search unless the one-key
        shortcuts are off; Tab goes from the search into the list.
     J. No layout shift as the page loads, at phone and desktop sizes,
        with a new profile and with changed settings.
     K. 320 px wide: nothing runs off the side; on a short screen (400%
        zoom) nothing is sticky.
     L. Reduced motion: the mark on a linked setting holds still; the
        preview does not animate.
     M. The preview follows the cursor, the typo display and the
        whitespace mark.
     N. A visit, a search and a trip through the list store nothing.
     O. The page opens in parts: the theme cards are drawn only near the
        screen, yet a search finds a theme by name before they are, a
        link to the grid lands on it with its cards drawn, and drawing
        them moves nothing.

   Usage: node scripts/check-settings-page.mjs                 (node half)
          BASE_URL=http://127.0.0.1:8765 npm run settings-page  (both) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const read = (p) => readFileSync(join(ROOT, p), "utf8");

/* ── S. the source ──────────────────────────────────────────────────── */
console.log("\nS. the source");
{
  const page = pageSource("src/settings.njk");
  const js = read("src/assets/js/util/settings-meta.js");
  /* The Modifiers group draws its rows from the modifiers' list
     (src/_data/modifiers.js): its templated ids are read as the ids they
     become, one per modifier and one per slot. */
  const { MODIFIER_IDS, SLOTS, HELD_MODIFIERS = new Set() } = await import(join(ROOT, "src/assets/js/engine/modifiers.js"));
  /* What waits for its own release (src/_data/held.js) is in the tables
     but taken out of them when the module loads (util/settings-meta.js). */
  const { TEASING_RELEASED = true } = await import(join(ROOT, "src/assets/js/engine/teasing.js")).catch(() => ({}));
  const heldId = (id) => HELD_MODIFIERS.has(id.replace(/^pref-mod-/, "")) && id.startsWith("pref-mod-") || (!TEASING_RELEASED && id === "pref-teasing");
  const expand = (id) => (id.includes("{{ m.id }}") ? MODIFIER_IDS.map((x) => id.replace("{{ m.id }}", x))
    : id.includes("{{ n }}") ? Array.from({ length: SLOTS }, (_, i) => id.replace("{{ n }}", String(i + 1))) : [id]);
  const ids = new Set([...page.matchAll(/\bid="([^"]+)"/g)].flatMap((m) => expand(m[1])).filter((id) => !/[{}]/.test(id)));
  const defaults = js.slice(js.indexOf("const DEFAULTS = {"), js.indexOf("};", js.indexOf("const DEFAULTS = {")));
  const defaultIds = [...defaults.matchAll(/"((?:set|pref)-[^"]+)":/g)].map((m) => m[1]).filter((id) => !heldId(id));
  const autoKinds = ["time", "words", "quote", "adaptive", "letters", "custom", "book", "lesson", "drill", "challenge", "idiom", "poem", "parable"];
  const all = [...defaultIds, ...autoKinds.map((k) => `pref-autoAdvance-${k}`)];
  const missing = all.filter((id) => !ids.has(id));
  chk(defaultIds.length >= 50 && missing.length === 0, `every control with a default is on the page (${all.length})`, missing.join(", "));
  const kw = js.slice(js.indexOf("const KEYWORDS = {"), js.indexOf("};", js.indexOf("const KEYWORDS = {")));
  const kwIds = [...kw.matchAll(/"([a-zA-Z][\w-]*)":/g)].map((m) => m[1]).filter((id) => !heldId(id));
  const kwMissing = kwIds.filter((id) => !ids.has(id));
  chk(kwIds.length > 40 && kwMissing.length === 0, `every setting given extra search words is on the page (${kwIds.length})`, kwMissing.join(", "));
  const controls = [...page.matchAll(/<(?:input|select)[^>]*\bid="((?:set|pref)-[^"]+)"/g)].flatMap((m) => expand(m[1]));
  const noDefault = controls.filter((id) => !all.includes(id) && !heldId(id));
  chk(noDefault.length === 0, `every setting on the page has a default, so it can show as changed (${controls.length})`, noDefault.join(", "));
  chk(!/localStorage|sessionStorage|updateActive|indexedDB/.test(js + read("src/assets/js/pages/settings-page.js")), "the page script writes no storage of its own: Reset goes through the controls");
  chk(/Where a new setting goes:/.test(page) && /settings-more/.test(page), "the page says where a new setting goes, and how to fold a rare one");
  chk(/"settings-page":\s*"node scripts\/check-settings-page\.mjs"/.test(read("package.json")), "npm run settings-page runs this gate");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (A to N) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium, settingsAsBuilt } = await import("./lib/gate-browser.mjs");
/* Settings as a visitor has it: one group at a time. */
settingsAsBuilt();
const browser = await chromium.launch();
const errors = [];
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
async function open(path = "/settings/", { viewport = DESK, mobile = false, reducedMotion = "no-preference", prefs = null, settings = null } = {}) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${path}: ${String(e.message || e).slice(0, 160)}`));
  if (prefs || settings) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async ([pr, se]) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { Object.assign(q.preferences, pr || {}); Object.assign(q.settings, se || {}); return q; });
    }, [prefs, settings]);
  }
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
  return { ctx, p };
}
/* Wait for a scroll (smooth, unless reduced motion) to come to rest. */
async function settle(p) {
  let last = -1;
  for (let i = 0; i < 30; i++) {
    const y = await p.evaluate(() => window.scrollY);
    if (y === last) return;
    last = y;
    await p.waitForTimeout(150);
  }
}
const profile = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { settings: a.settings, preferences: a.preferences }; });
const visibleRows = (p) => p.evaluate(() => [...document.querySelectorAll("#settings-main .settings__row, #settings-main .settings-card, #own-theme, #look-preview, .settings-links > li")]
  .filter((el) => (el.matches(".settings-card") || !el.closest(".settings-card")) && el.getClientRects().length > 0)
  .map((el) => el.id || (el.querySelector("input[id], select[id], a[href]") || {}).id || (el.querySelector("a[href]") || {}).hash || el.textContent.trim().slice(0, 30)));

try {
  /* ── A. structure ───────────────────────────────────────────────── */
  console.log("\nA. structure");
  {
    const { ctx, p } = await open();
    const s = await p.evaluate(() => {
      const main = document.getElementById("settings-main");
      const sections = [...main.querySelectorAll(":scope > .settings-section")];
      /* The categories in the list: its top level, after Start here. Their
         groups are listed under them; check-contents checks those. */
      const links = [...document.querySelectorAll(".contents__link:not(.contents__link--sub)")].map((a) => a.getAttribute("href")).filter((h) => h !== "#start-here");
      const rows = [...document.querySelectorAll(".settings__row")];
      const heads = [...document.querySelectorAll("main h1, main h2, main h3, main h4")].filter((h) => !h.closest("dialog"));
      let skip = null;
      for (let i = 1; i < heads.length; i++) {
        const a = +heads[i - 1].tagName[1], b = +heads[i].tagName[1];
        if (b > a + 1) { skip = `${heads[i - 1].tagName} ${heads[i - 1].textContent.trim()} -> ${heads[i].tagName} ${heads[i].textContent.trim()}`; break; }
      }
      return {
        h1: document.querySelectorAll("main h1").length,
        ids: sections.map((x) => "#" + x.id),
        links,
        named: sections.every((x) => { const h = document.getElementById(x.getAttribute("aria-labelledby") || ""); return h && h.tagName === "H2" && x.contains(h) && h.textContent.trim(); }),
        orphans: rows.filter((r) => !r.closest(".settings-section")).length,
        rows: rows.length,
        skip,
        search: !!document.querySelector('[role="search"] input#settings-search') && !!document.querySelector('label[for="settings-search"]'),
        nav: document.querySelector("nav.contents__nav") && document.querySelector("nav.contents__nav").getAttribute("aria-label"),
        status: (document.getElementById("settings-search-status") || {}).getAttribute && document.getElementById("settings-search-status").getAttribute("role"),
        accounts: !!document.querySelector('meta[name="gt-api"]'),
        account: !!document.getElementById("account"),
      };
    });
    chk(s.h1 === 1, "one h1");
    chk(s.rows >= 66 && s.orphans === 0, `every setting sits in a category (${s.rows} rows)`, `${s.orphans} outside`);
    chk(s.named, "every category is a region named by its h2");
    chk(JSON.stringify(s.ids) === JSON.stringify(s.links), "the list of categories links each one, in page order", JSON.stringify({ ids: s.ids, links: s.links }));
    chk(!s.skip, "headings never skip a level", s.skip || "");
    chk(s.search && s.nav === "Settings sections" && s.status === "status", "a search region with a labelled field, a named navigation, and a status for the count");
    chk(s.accounts === s.account, `Account is a category exactly when accounts are on (this build: ${s.accounts ? "on" : "off"})`);
    await ctx.close();
  }

  /* ── B. a new profile ───────────────────────────────────────────── */
  console.log("\nB. a new profile");
  {
    const { ctx, p } = await open();
    const r = await p.evaluate(() => ({
      changed: [...document.querySelectorAll("[data-changed]")].map((el) => (el.querySelector("[id]") || {}).id),
      count: document.getElementById("settings-changed-count").textContent,
      resets: [...document.querySelectorAll(".settings-reset")].filter((b) => !b.hidden).length,
      start: [...document.querySelectorAll("[data-start-for]")].map((v) => [v.dataset.startFor, v.textContent]),
      folds: [...document.querySelectorAll("details.settings-more")].map((d) => d.open),
    }));
    chk(r.changed.length === 0 && r.resets === 0 && r.count === "(0)", "a new profile shows no setting as changed: the defaults table matches the profile's", r.changed.join(", "));
    chk(r.start.length === 6 && r.start.every(([, v]) => v.trim()), "Start here shows six settings, each with its value", JSON.stringify(r.start));
    chk(JSON.stringify(r.start.map(([, v]) => v)) === JSON.stringify(["Light", "QWERTY (US)", "English 1k", "JetBrains Mono", "Off", "Off"]), "and the values are the defaults (Light: this browser asks for a light page)", JSON.stringify(r.start.map(([, v]) => v)));
    chk(r.folds.length >= 4 && r.folds.every((o) => !o), `every More settings fold starts closed (${r.folds.length})`);
    await ctx.close();
  }

  /* ── C. search ──────────────────────────────────────────────────── */
  console.log("\nC. search");
  {
    const { ctx, p } = await open();
    await p.fill("#settings-search", "font");
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const items = [...document.querySelectorAll("#settings-main .settings__row, #settings-main .settings-card, .settings-links > li")]
        .filter((el) => (el.matches(".settings-card") || !el.closest(".settings-card")) && el.getClientRects().length > 0);
      return {
        n: items.length,
        unmarked: items.filter((el) => !el.querySelector("mark.settings-mark")).map((el) => el.textContent.trim().slice(0, 40)),
        haptics: document.getElementById("pref-haptics").closest(".settings__row").getClientRects().length,
        sound: document.getElementById("sound").getClientRects().length,
        start: document.getElementById("start-here").getClientRects().length,
        status: document.getElementById("settings-search-status").textContent,
      };
    });
    chk(r.n >= 4 && r.unmarked.length === 0, `"font" leaves ${r.n} settings, each with the word marked`, r.unmarked.join(" | "));
    chk(r.haptics === 0 && r.sound === 0 && r.start === 0, "settings, categories and Start here without a match are hidden");
    chk(r.status === `${r.n} settings match “font”.`, "the status says how many match", r.status);
    const folds = await p.evaluate(() => [...document.querySelectorAll("details.settings-more")].filter((d) => d.getClientRects().length > 0)
      .every((d) => [...d.querySelectorAll(".settings__row")].some((r) => r.getClientRects().length > 0)));
    chk(folds, "a More settings fold with nothing matching in it is hidden too");
    chk(await p.isVisible("#settings-search-clear"), "a Clear search button shows while there is a search");

    await p.fill("#settings-search", "strict space");
    await p.waitForTimeout(100);
    const fold = await p.evaluate(() => ({
      open: document.getElementById("pref-strictSpace").closest("details").open,
      shown: document.getElementById("pref-strictSpace").closest(".settings__row").getClientRects().length > 0,
    }));
    chk(fold.open && fold.shown, "a match inside More settings opens the fold", JSON.stringify(fold));
    await p.fill("#settings-search", "");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => !document.getElementById("pref-strictSpace").closest("details").open), "and clearing the search closes it again");

    await p.fill("#settings-search", "dvorak");
    await p.waitForTimeout(100);
    const note = await p.evaluate(() => {
      const row = document.getElementById("set-layout").closest(".settings__row");
      return { shown: row.getClientRects().length > 0, note: (row.querySelector(".settings-match-note") || {}).textContent || "" };
    });
    chk(note.shown && /^Matching choices?: .*Dvorak/.test(note.note), "a match among a list's choices names the choice", JSON.stringify(note));

    await p.fill("#settings-search", "caret");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => document.getElementById("set-caret").closest(".settings__row").getClientRects().length > 0), "another word for a setting finds it (caret: the cursor style)");

    await p.fill("#settings-search", "zzqxj");
    await p.waitForTimeout(600);
    const none = await p.evaluate(() => ({
      empty: !document.getElementById("settings-empty").hidden,
      text: document.getElementById("settings-empty-text").textContent,
      sections: [...document.querySelectorAll(".settings-section")].filter((s) => s.getClientRects().length).length,
      status: document.getElementById("settings-search-status").textContent,
    }));
    chk(none.empty && /^No settings match “zzqxj”\. Try /.test(none.text) && none.sections === 0, "nothing found says so, says what to try, and shows no category", JSON.stringify(none));
    chk(none.status === "No settings match “zzqxj”.", "and the status says so too", none.status);

    await p.click("#settings-search-clear");
    await p.waitForTimeout(100);
    const cb = await p.evaluate(() => ({ value: document.getElementById("settings-search").value, focus: document.activeElement.id, button: document.getElementById("settings-search-clear").hidden }));
    chk(cb.value === "" && cb.focus === "settings-search" && cb.button, "Clear search empties the field, keeps focus in it, and goes", JSON.stringify(cb));
    await p.fill("#settings-search", "zzqxj");
    await p.focus("#settings-search");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    const cleared = await p.evaluate(() => ({
      value: document.getElementById("settings-search").value,
      marks: document.querySelectorAll("mark.settings-mark").length,
      empty: document.getElementById("settings-empty").hidden,
      sections: [...document.querySelectorAll(".settings-section")].filter((s) => s.getClientRects().length).length,
      all: document.querySelectorAll(".settings-section").length,
      start: document.getElementById("start-here").getClientRects().length > 0,
    }));
    chk(cleared.value === "" && cleared.marks === 0 && cleared.empty && cleared.sections === cleared.all && cleared.start, "Escape clears the search and brings every category back", JSON.stringify(cleared));

    await p.fill("#settings-search", "volume");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(200);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.id) === "pref-soundVolume", "Enter goes to the first match's control");
    await ctx.close();
  }

  /* ── D. the list of categories ──────────────────────────────────── */
  console.log("\nD. the list of categories");
  {
    const { ctx, p } = await open();
    chk(await p.isVisible(".contents__link[href='#sound']") && !(await p.isVisible("#settings-sections-toggle")), "on a wide screen the list is shown, without a Sections button");
    await p.click(".contents__link[href='#sound']");
    await settle(p);
    const r = await p.evaluate(() => ({
      focus: document.activeElement && document.activeElement.id,
      top: document.getElementById("sound").getBoundingClientRect().top,
      header: document.querySelector(".site-header").getBoundingClientRect().bottom,
      hash: location.hash,
      current: (document.querySelector(".contents__link[aria-current='true']") || {}).hash,
    }));
    chk(r.focus === "sound-title", "a link puts focus on the category's heading", r.focus);
    chk(r.top >= r.header && r.top < r.header + 80, "and scrolls it to just under the header", JSON.stringify(r));
    chk(r.hash === "#sound" && r.current === "#sound", "the address names it, and the list marks it", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { viewport: PHONE, mobile: true });
    const before = await p.evaluate(() => ({ toggle: getComputedStyle(document.getElementById("settings-sections-toggle")).display !== "none", list: document.querySelector(".contents__link").getClientRects().length > 0, expanded: document.getElementById("settings-sections-toggle").getAttribute("aria-expanded") }));
    chk(before.toggle && !before.list && before.expanded === "false", "on a phone the list is behind a Sections button", JSON.stringify(before));
    await p.click("#settings-sections-toggle");
    const opened = await p.evaluate(() => ({ expanded: document.getElementById("settings-sections-toggle").getAttribute("aria-expanded"), list: document.querySelector(".contents__link[href='#keyboard']").getClientRects().length > 0, focus: document.activeElement.className }));
    chk(opened.expanded === "true" && opened.list && /contents__link/.test(opened.focus), "Sections opens the list and puts focus in it", JSON.stringify(opened));
    await p.click(".contents__link[href='#keyboard']");
    await settle(p);
    const r = await p.evaluate(() => ({
      expanded: document.getElementById("settings-sections-toggle").getAttribute("aria-expanded"),
      focus: document.activeElement && document.activeElement.id,
      top: document.getElementById("keyboard-title").getBoundingClientRect().top,
      bar: document.getElementById("settings-bar").getBoundingClientRect().bottom,
    }));
    chk(r.expanded === "false" && r.focus === "keyboard-title", "a choice closes the list and puts focus on the heading", JSON.stringify(r));
    chk(r.top >= r.bar && r.top < r.bar + 80, "the heading lands just under the bar that stays under the header", JSON.stringify(r));
    await p.focus("#settings-sections-toggle");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    await p.keyboard.press("Escape");
    const esc = await p.evaluate(() => ({ expanded: document.getElementById("settings-sections-toggle").getAttribute("aria-expanded"), focus: document.activeElement.id }));
    chk(esc.expanded === "false" && esc.focus === "settings-sections-toggle", "by keyboard: Enter opens it, Escape closes it and returns focus to Sections", JSON.stringify(esc));
    await ctx.close();
  }

  /* ── E. changed markers and Reset ───────────────────────────────── */
  console.log("\nE. changed markers and Reset");
  {
    const { ctx, p } = await open();
    const rowState = (id) => p.evaluate((i) => {
      const row = document.getElementById(i).closest(".settings__row");
      const b = row.querySelector(".settings-reset");
      return { changed: row.hasAttribute("data-changed"), reset: !!b && !b.hidden, name: b ? b.textContent : "", count: document.getElementById("settings-changed-count").textContent };
    }, id);
    await p.selectOption("#set-caret", "block");
    await p.waitForTimeout(150);
    let s = await rowState("set-caret");
    chk(s.changed && s.reset && s.count === "(1)", "a list changed from its default shows the marker, Reset and the count", JSON.stringify(s));
    chk(s.name === "Reset Cursor style to its default", "Reset names the setting for a screen reader", s.name);
    chk((await profile(p)).settings.caret === "block", "(the change itself was saved)");
    await p.click("#set-caret >> xpath=ancestor::div[contains(@class,'settings__row')]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(150);
    s = await rowState("set-caret");
    const after = await p.evaluate(() => ({ value: document.getElementById("set-caret").value, focus: document.activeElement.id, announce: document.getElementById("settings-announce").textContent }));
    chk(after.value === "line" && (await profile(p)).settings.caret === "line", "Reset puts the default back and saves it", JSON.stringify(after));
    chk(!s.changed && !s.reset && s.count === "(0)", "the marker and Reset go", JSON.stringify(s));
    chk(after.focus === "set-caret", "focus moves to the control, not to the page", after.focus);
    await p.waitForTimeout(100);
    chk(/Cursor style is back to its default\./.test(await p.textContent("#settings-announce")), "and a status says so");

    await p.$eval("#set-live-wpm", (el) => el.closest("label").click());
    await p.waitForTimeout(150);
    chk((await rowState("set-live-wpm")).changed, "a switch turned on shows as changed");
    await p.click("#set-live-wpm >> xpath=ancestor::div[contains(@class,'settings__row')]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(150);
    const live = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return { box: document.getElementById("set-live-wpm").checked, on: m.liveSpeedOn(m.getActive()) }; });
    chk(!live.box && !live.on && !(await rowState("set-live-wpm")).changed, "Reset turns it off again, saved", JSON.stringify(live));

    await p.$eval("#pref-fontSize", (el) => { el.value = "2.6"; el.dispatchEvent(new Event("input", { bubbles: true })); });
    await p.waitForTimeout(150);
    chk((await rowState("pref-fontSize")).changed && (await profile(p)).preferences.fontSize === 2.6, "a slider moved off Automatic shows as changed");
    await p.click("#pref-fontSize >> xpath=ancestor::div[contains(@class,'settings__row')]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(150);
    const fs = await profile(p);
    chk(!fs.preferences.fontSize && (await p.textContent("#pref-fontSize-out")) === "auto" && !(await rowState("pref-fontSize")).changed, "Reset hands it back to Automatic", JSON.stringify(fs.preferences.fontSize));

    /* The theme grid is one setting: its row names the theme in use. */
    const themeRow = () => p.evaluate(() => {
      const row = document.getElementById("settings-theme-row");
      const b = row.querySelector(".settings-reset");
      return { changed: row.hasAttribute("data-changed"), reset: !!b && !b.hidden, name: document.getElementById("settings-theme-name").textContent, start: document.querySelector('[data-start-for="theme"]').textContent, attr: document.documentElement.getAttribute("data-theme") };
    });
    chk(!(await themeRow()).changed && (await themeRow()).name === "Light", "the theme row names Light and is not marked", JSON.stringify(await themeRow()));
    await p.click('.theme-card[data-theme-id="nord"] .theme-card__pick');
    await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(150);
    const nord = await themeRow();
    chk(nord.attr === "nord" && nord.changed && nord.reset && nord.name === "Nord" && nord.start === "Nord", "a theme chosen in the grid applies, is named, and shows as changed", JSON.stringify(nord));
    await p.click("#settings-theme-row > .settings-reset");
    await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(150);
    const back = await themeRow();
    const tp = (await profile(p)).preferences.themePreset;
    chk(back.attr === "dark" && tp === "dark" && !back.changed && back.name === "Dark" && back.start === "Dark", "Reset puts on the site's own theme of the same kind (Dark for Nord), saved, and Start here follows", JSON.stringify({ ...back, tp }));
    chk(await p.evaluate(() => document.activeElement && document.activeElement.closest(".theme-card") && document.activeElement.closest(".theme-card").dataset.themeId) === "dark", "focus goes to the card it chose");

    /* A row that shows only with another choice: the picture's dimming. */
    await p.selectOption("#pref-background", { index: 1 });
    await p.waitForTimeout(150);
    const bg = await p.evaluate(() => ({ dim: !document.getElementById("pref-backgroundDim-row").hidden, dimChanged: document.getElementById("pref-backgroundDim-row").hasAttribute("data-changed"), changed: document.getElementById("pref-background").closest(".settings__row").hasAttribute("data-changed"), count: document.getElementById("settings-changed-count").textContent }));
    chk(bg.dim && !bg.dimChanged && bg.changed && bg.count === "(1)", "a picture chosen shows its dimming row at its default, and counts as one change", JSON.stringify(bg));
    await p.click("#pref-background >> xpath=ancestor::div[contains(@class,'settings__row')]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(150);
    const bg2 = await p.evaluate(() => ({ value: document.getElementById("pref-background").value, dim: !document.getElementById("pref-backgroundDim-row").hidden, count: document.getElementById("settings-changed-count").textContent }));
    chk(bg2.value === "" && !bg2.dim && bg2.count === "(0)" && (await profile(p)).preferences.background === "", "Reset takes the picture away, saved, and its dimming row goes", JSON.stringify(bg2));
    await ctx.close();
  }

  /* ── F. show only changed ───────────────────────────────────────── */
  console.log("\nF. show only changed");
  {
    const { ctx, p } = await open("/settings/", { prefs: { difficulty: "expert", soundTheme: "thock" } });
    await p.click("#settings-changed-only");
    await p.waitForTimeout(600);
    const rows = await visibleRows(p);
    const st = await p.evaluate(() => ({ pressed: document.getElementById("settings-changed-only").getAttribute("aria-pressed"), status: document.getElementById("settings-search-status").textContent, start: document.getElementById("start-here").getClientRects().length }));
    chk(JSON.stringify(rows.sort()) === JSON.stringify(["pref-difficulty", "pref-soundTheme"]), "only the changed settings stay", JSON.stringify(rows));
    chk(st.pressed === "true" && st.status === "2 settings are changed from their defaults." && st.start === 0, "the button is pressed, the status counts them, Start here is hidden", JSON.stringify(st));
    chk(await p.isVisible("#settings-show-all"), "and Show all settings sits beside the count");
    await p.click("#pref-difficulty >> xpath=ancestor::div[contains(@class,'settings__row')]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(200);
    const left = await visibleRows(p);
    const focus = await p.evaluate(() => { const a = document.activeElement; const row = a && a.closest(".settings__row"); return a && a.classList.contains("settings-reset") && row && row.contains(document.getElementById("pref-soundTheme")); });
    chk(JSON.stringify(left) === JSON.stringify(["pref-soundTheme"]) && focus, "a setting reset there leaves the list, and focus goes to the next one's Reset", JSON.stringify({ left, focus }));
    await p.click("#pref-soundTheme >> xpath=ancestor::div[contains(@class,'settings__row')]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(600);
    const none = await p.evaluate(() => ({ empty: !document.getElementById("settings-empty").hidden, text: document.getElementById("settings-empty-text").textContent, button: document.getElementById("settings-empty-clear").textContent }));
    chk(none.empty && /^Every setting is at its default\./.test(none.text) && none.button === "Show all settings", "with nothing changed, it says every setting is at its default", JSON.stringify(none));
    await p.click("#settings-empty-clear");
    await p.waitForTimeout(100);
    const back = await p.evaluate(() => ({ pressed: document.getElementById("settings-changed-only").getAttribute("aria-pressed"), sections: [...document.querySelectorAll(".settings-section")].every((s) => s.getClientRects().length > 0) }));
    chk(back.pressed === "false" && back.sections, "Show all settings brings everything back", JSON.stringify(back));
    await ctx.close();
  }

  /* ── G. links to a setting ──────────────────────────────────────── */
  console.log("\nG. links to a setting");
  {
    const { ctx, p } = await open("/settings/#pref-strictSpace");
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const el = document.getElementById("pref-strictSpace");
      const row = el.closest(".settings__row");
      return {
        open: el.closest("details").open, focus: document.activeElement.id, flash: row.classList.contains("settings-flash"),
        top: row.getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom, inView: row.getBoundingClientRect().bottom <= innerHeight,
      };
    });
    chk(r.open && r.focus === "pref-strictSpace", "a link to a folded setting opens its fold and puts focus on it", JSON.stringify(r));
    chk(r.flash && r.top >= r.header && r.inView, "the setting is marked, in view and clear of the header", JSON.stringify(r));
    await p.evaluate(() => { location.hash = "#pref-blindMode"; });
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => document.activeElement.id) === "pref-blindMode", "a link followed after the page has loaded works too");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#pref-haptics", { viewport: PHONE, mobile: true });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ top: document.getElementById("pref-haptics").closest(".settings__row").getBoundingClientRect().top, bar: document.getElementById("settings-bar").getBoundingClientRect().bottom }));
    chk(r.top >= r.bar, "on a phone it lands clear of the bar under the header", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#test-behaviour");
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ focus: document.activeElement.textContent.trim(), inGroup: document.getElementById("test-behaviour").contains(document.activeElement), top: document.getElementById("test-behaviour").getBoundingClientRect().top }));
    chk(r.inGroup && r.focus === "Mistakes" && r.top > 0, "an old link to Test behavior lands on the Mistakes group, focus on its heading", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#theme-builder");
    await p.waitForTimeout(300);
    chk(await p.evaluate(() => document.getElementById("theme-builder-more").open && document.getElementById("theme-builder-save").getClientRects().length > 0), "a link to the theme builder opens Build a theme");
    await ctx.close();
  }

  /* ── H. More settings ───────────────────────────────────────────── */
  console.log("\nH. More settings");
  {
    const { ctx, p } = await open();
    const summary = "#test-behaviour details.settings-more > summary";
    await p.focus(summary);
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    const o = await p.evaluate(() => ({ open: document.querySelector("#test-behaviour details.settings-more").open, shown: document.getElementById("pref-strictSpace").getClientRects().length > 0 || document.getElementById("pref-strictSpace").closest(".settings__row").getClientRects().length > 0 }));
    chk(o.open && o.shown, "Enter on More settings opens it and shows what it holds", JSON.stringify(o));
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => !document.querySelector("#test-behaviour details.settings-more").open), "and Enter again closes it");
    await ctx.close();
  }

  /* ── I. keyboard ────────────────────────────────────────────────── */
  console.log("\nI. keyboard");
  {
    const { ctx, p } = await open();
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press("/");
    await p.waitForTimeout(100);
    const r = await p.evaluate(() => ({ focus: document.activeElement.id, dialog: !!document.querySelector("dialog[open]"), hint: !document.getElementById("settings-search-key").hidden, keys: document.getElementById("settings-search").getAttribute("aria-keyshortcuts") }));
    chk(r.focus === "settings-search" && !r.dialog, "\"/\" puts focus in the settings search, not the site search", JSON.stringify(r));
    chk(r.hint && r.keys === "/", "the field shows the key and names it for assistive technology", JSON.stringify(r));
    await p.keyboard.press("Tab");
    chk(await p.evaluate(() => document.activeElement.classList.contains("contents__link")), "Tab goes from the search into the list of categories");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { prefs: { singleKeyShortcutsOff: true } });
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press("/");
    await p.waitForTimeout(100);
    const r = await p.evaluate(() => ({ focus: document.activeElement.id, hint: !document.getElementById("settings-search-key").hidden }));
    chk(r.focus !== "settings-search" && !r.hint, "with the one-key shortcuts off, \"/\" does nothing and the hint is gone", JSON.stringify(r));
    await ctx.close();
  }

  /* ── J. no layout shift ─────────────────────────────────────────── */
  console.log("\nJ. no layout shift as the page loads");
  for (const [label, viewport, mobile, prefs, settings] of [
    ["phone, new profile", PHONE, true, null, null],
    ["desktop, new profile", DESK, false, null, null],
    ["phone, changed settings", PHONE, true, { themePreset: "nord", typingFont: "iosevka", difficulty: "expert" }, { caret: "block", showLiveWPM: true, layout: "dvorak" }],
    ["desktop, changed settings", DESK, false, { themePreset: "nord", typingFont: "iosevka", difficulty: "expert" }, { caret: "block", showLiveWPM: true, layout: "dvorak" }],
  ]) {
    const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
    await ctx.addInitScript(() => {
      window.__cls = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cls.push({ v: e.value, nodes: (e.sources || []).map((s) => s.node && (s.node.id || s.node.className || s.node.nodeName)).join(",") }); })
        .observe({ type: "layout-shift", buffered: true });
    });
    const p = await ctx.newPage();
    if (prefs || settings) {
      await p.goto(B + "/privacy/", { waitUntil: "load" });
      await p.evaluate(async ([pr, se]) => {
        const m = await import("/assets/js/profiles.js");
        m.updateActive((q) => { Object.assign(q.preferences, pr); Object.assign(q.settings, se); return q; });
        localStorage.setItem("tt:theme", pr.themePreset);
      }, [prefs, settings]);
    }
    await p.goto(B + "/settings/", { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const shifts = await p.evaluate(() => window.__cls);
    const total = shifts.reduce((a, s) => a + s.v, 0);
    chk(total < 0.001, `${label}: layout shift ${total.toFixed(4)}`, shifts.map((s) => `${s.v.toFixed(4)} ${s.nodes}`).join(" | "));
    await ctx.close();
  }

  /* ── K. narrow and short screens ────────────────────────────────── */
  console.log("\nK. 320 px and 400% zoom");
  {
    const { ctx, p } = await open("/settings/", { viewport: { width: 320, height: 640 }, mobile: true });
    const r = await p.evaluate(() => {
      const wide = [...document.querySelectorAll("#settings-main *, #settings-bar *")].filter((el) => { const b = el.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1) && !el.closest(".visually-hidden") && getComputedStyle(el).position !== "fixed"; });
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, over: wide.slice(0, 4).map((el) => el.id || el.className || el.tagName) };
    });
    chk(r.sw <= r.cw && r.over.length === 0, "at 320 px nothing runs off the side", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { viewport: { width: 320, height: 256 } });
    chk(await p.evaluate(() => getComputedStyle(document.getElementById("settings-bar")).position) === "static", "on a screen 256 px tall (400% zoom) the bar does not stay in view");
    await ctx.close();
  }

  /* ── L. reduced motion ──────────────────────────────────────────── */
  console.log("\nL. reduced motion");
  {
    const { ctx, p } = await open("/settings/#pref-blindMode", { reducedMotion: "reduce" });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const row = document.getElementById("pref-blindMode").closest(".settings__row"); return { flash: row.classList.contains("settings-flash"), anim: getComputedStyle(row).animationName }; });
    chk(r.flash && r.anim === "none", "a linked setting is marked without movement", JSON.stringify(r));
    await p.click("#settings-preview-play");
    await p.waitForTimeout(50);
    const pos = await p.evaluate(() => [...document.querySelectorAll("#settings-preview-text .tt-char--correct, #settings-preview-text .tt-char--incorrect")].length);
    chk(pos === "the quick brown ".length, "Play shows the end at once, with no animation", String(pos));
    await ctx.close();
  }

  /* ── M. the preview ─────────────────────────────────────────────── */
  console.log("\nM. the preview");
  {
    const { ctx, p } = await open();
    await p.selectOption("#set-caret", "underline");
    await p.selectOption("#pref-indicateTypos", "replace");
    await p.$eval("#pref-whitespaceMark", (el) => { el.closest("details").open = true; });
    await p.selectOption("#pref-whitespaceMark", "bullet");
    await p.waitForTimeout(3200);
    const r = await p.evaluate(() => ({
      caret: document.querySelector("#settings-preview-text .tt-caret").className,
      wrong: (document.querySelector("#settings-preview-text .tt-char--incorrect") || {}).textContent,
      typos: document.getElementById("settings-preview-text").dataset.typos,
      ws: document.documentElement.getAttribute("data-whitespace"),
      font: getComputedStyle(document.getElementById("settings-preview-text")).fontFamily === getComputedStyle(document.documentElement).getPropertyValue("--font-typing").trim() || /JetBrains/.test(getComputedStyle(document.getElementById("settings-preview-text")).fontFamily),
    }));
    chk(/tt-caret--underline/.test(r.caret), "the preview's cursor follows Cursor style", r.caret);
    chk(r.typos === "replace" && r.wrong === "i", "a wrong key shows the way Indicate typos says", JSON.stringify(r));
    chk(r.ws === "bullet" && r.font, "the whitespace mark and the typing font follow too", JSON.stringify(r));
    chk(await p.evaluate(() => document.getElementById("settings-preview").getAttribute("aria-hidden")) === "true", "the preview is hidden from screen readers: the controls say it all");
    await ctx.close();
  }

  /* ── N. nothing stored ──────────────────────────────────────────── */
  console.log("\nN. a visit stores nothing");
  {
    const { ctx, p } = await open();
    await p.fill("#settings-search", "sound");
    await p.waitForTimeout(100);
    await p.keyboard.press("Escape");
    await p.click(".contents__link[href='#look']");
    await p.click("#settings-changed-only");
    await p.click("#settings-changed-only");
    await p.waitForTimeout(300);
    const keys = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:")));
    chk(keys.length === 0, "searching, filtering and moving through the list store nothing", keys.join(", "));
    await ctx.close();
  }

  /* ── O. the page opens in parts ─────────────────────────────────── */
  /* Since 2 November 2026 the theme grid's cards are drawn only when
     their box nears the screen (content-visibility: auto), and the
     page's script sets up in a few short tasks, the search and the
     links last. Neither may cost a reader anything: a search and a link
     reach what has not been drawn yet, and drawing it moves nothing. */
  console.log("\nO. the page opens in parts");
  {
    const { ctx, p } = await open();
    const drawn = () => p.evaluate(() => {
      const box = document.querySelector("#theme-grid .theme-grid__scroll");
      const card = box.querySelector(".theme-card");
      return { cv: getComputedStyle(box).contentVisibility, drawn: card.checkVisibility({ contentVisibilityAuto: true }), h: box.getBoundingClientRect().height, below: box.getBoundingClientRect().top - innerHeight };
    });
    const far = await drawn();
    chk(far.cv === "auto" && !far.drawn && far.below > 0, "far below the screen, the theme cards are in the page but not drawn", JSON.stringify(far));
    await p.fill("#settings-search", "nord");
    /* Until the search has answered (its status line), not a fixed 600 ms:
       on a busy machine the status came later and the check read it empty. */
    await p.waitForFunction(() => /match/.test(document.getElementById("settings-search-status").textContent), null, { timeout: 10000 }).catch(() => {});
    const found = await p.evaluate(() => ({
      row: document.getElementById("settings-theme-row").getClientRects().length > 0,
      mark: !!document.querySelector('#theme-grid .theme-card[data-theme-id="nord"] .theme-card__name mark.settings-mark'),
      status: document.getElementById("settings-search-status").textContent,
    }));
    chk(found.row && found.mark && /match/.test(found.status), "a search for a theme's name finds the Theme setting and marks the name, before its card is drawn", JSON.stringify(found));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await p.evaluate(() => window.__shift = 0);
    await p.evaluate(() => new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift += e.value; }).observe({ type: "layout-shift" }));
    await p.evaluate(() => document.getElementById("settings-theme-row").scrollIntoView({ block: "start" }));
    await p.waitForTimeout(400);
    const near = await drawn();
    const moved = await p.evaluate(() => window.__shift);
    chk(near.drawn && Math.abs(near.h - far.h) < 1 && moved < 0.001, "on screen the cards are drawn, and their box keeps its height, so nothing moves", JSON.stringify({ far: far.h, near: near.h, moved }));
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: DESK, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`O link: ${String(e.message || e).slice(0, 160)}`));
    await p.goto(B + "/settings/#settings-theme-row", { waitUntil: "load" });
    await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const row = document.getElementById("settings-theme-row");
      const chosen = document.querySelector('#theme-grid .theme-card__pick[aria-pressed="true"]');
      return {
        focus: row.contains(document.activeElement) && document.activeElement.matches("[data-theme-filter]"),
        top: row.getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom,
        drawn: !!chosen && chosen.checkVisibility({ contentVisibilityAuto: true }), tab: !!chosen && chosen.tabIndex === 0,
      };
    });
    chk(r.focus && r.top >= r.header && r.top < 200, "a link to the theme grid lands on it, clear of the header, with focus on its first control", JSON.stringify(r));
    /* No shift is asked of this load: a link this far down the page
       moves a little as the fonts arrive above it (0.036 on 2 November
       2026, before and after the cards were drawn lazily). The cards
       themselves move nothing; the block above checks that. */
    chk(r.drawn && r.tab, "its cards are drawn there, and the theme in use is the Tab stop", JSON.stringify(r));
    await p.focus("#theme-grid-search");
    await p.keyboard.press("Tab");
    chk(await p.evaluate(() => !!document.activeElement.closest(".theme-card") && document.activeElement.getAttribute("aria-pressed") === "true"), "Tab from its search reaches the card in use", await p.evaluate(() => document.activeElement.className));
    await ctx.close();
  }

  chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
} catch (e) {
  chk(false, "the browser half ran to the end", String(e && e.message || e).split("\n")[0]);
} finally {
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
