#!/usr/bin/env node
/* The settings page (the quiet redesign of 13 November 2026;
   plans/quiet.md, S1, S2 and decision 3): a list of ten groups and one
   group at a time, rows of a name and a value, pickers one level down,
   a search that filters, changed marks with Reset under Show only
   changed, links to any setting, and a preview.

   Node half (always):
     S. The source: every control the page script names (defaults and
        search words) exists on the page; the script writes no storage;
        the page says where a new setting goes; the row macro says how
        it is used.
   Browser half (with BASE_URL):
     A. Structure: one h1; the groups of S1 in order, each with a row in
        the list; every row in a category; every category named by its
        h2; headings never skip a level; Account only with accounts on;
        no hint under a row; an information button on each titled group.
     B. A new profile shows no setting as changed, and the list shows
        the values Start here showed.
     C. Search: filters across the groups, says how many, names a
        matching choice, finds other words for a setting, the words the
        page used to show under it and a name it had before, says when
        nothing matches, Escape clears it, Enter goes to the first match.
     D. The list of groups: on a computer a sidebar that stays, one
        group beside it, a press changes the group and the address; on a
        phone the list is the page, a press shows the group in its
        place, and the back row returns.
     E. Changed marks and Reset, for a list, a switch, the theme and the
        picture: a dot marks the row, Show only changed gives it Reset,
        which puts the default back and saves it. The themes and the
        pictures open one level down from a row that names the choice.
     F. Show only changed: only changed settings, from every group, a
        count; a reset one leaves; none changed says so.
     G. Links to a setting: its group shows, focus and scroll land on it
        clear of the header, it is marked; a category that joined a
        group; a sub-page; the address of an id that left the page.
     H. With scripts off every group shows.
     I. Keyboard: "/" puts focus in the search unless the one-key
        shortcuts are off; Tab goes from the search into the list.
     J. No layout shift as the page loads, at phone and desktop sizes,
        with a new profile and with changed settings.
     K. 320 px wide: nothing runs off the side, in the list, in a group
        and in a picker; on a short screen (400% zoom) nothing is sticky.
     L. Reduced motion: the mark on a linked setting holds still; the
        preview does not animate.
     M. The preview follows the cursor, the typo display and the
        whitespace mark.
     N. A visit, a search and a trip through the groups store nothing.
     O. The pickers: a search finds a theme by name while its picker is
        closed, and a link to the grid opens it.

   The gate sees Settings as a visitor does (settingsAsBuilt, in
   lib/gate-browser.mjs).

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
  /* The modifiers picker is one file that Settings and the test's
     dialog share (partials/mods-picker.njk), not a part of the page, so
     it is read beside it. */
  const page = pageSource("src/settings.njk") + read("src/_includes/partials/mods-picker.njk");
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
  /* An id is written out (id="..."), or handed to a macro of
     partials/settings/row.njk, which writes it: row.toggle("pref-x"),
     row.select("pref-x", ...), a part's own part("speed", "pref-x"),
     Text and cursor's slider("pref-x", ...), a range with Automatic,
     and the modifiers picker's opt(), below. */
  const written = [...page.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const byMacro = [...page.matchAll(/\brow\.(?:group|subpage|toggle|select|range|number|text|custom|opens|action)\("([^"]+)"/g)].map((m) => m[1])
    .concat([...page.matchAll(/\{\{ part\("[^"]+", "([^"]+)"\) \}\}/g)].map((m) => m[1]))
    .concat([...page.matchAll(/\{\{ slider\("([^"]+)"/g)].map((m) => m[1]))
    /* the picker's own opt("for", "modAhead") writes pref-modAhead, and
       opt("mixed", "modList" + n) one for each slot */
    .concat([...page.matchAll(/\bopt\("[^"]+", "(\w+)"( \+ n)?/g)].map((m) => `pref-${m[1]}${m[2] ? "{{ n }}" : ""}`));
  const ids = new Set([...written, ...byMacro].flatMap((id) => expand(id)).filter((id) => !/[{}]/.test(id)));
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
  const controls = [...page.matchAll(/<(?:input|select)[^>]*\bid="((?:set|pref)-[^"]+)"/g)].map((m) => m[1])
    .concat([...page.matchAll(/\brow\.(?:toggle|select|range|number|text)\("((?:set|pref)-[^"]+)"/g)].map((m) => m[1]))
    .concat([...page.matchAll(/\{\{ part\("[^"]+", "(pref-[^"]+)"\) \}\}/g)].map((m) => m[1]))
    .flatMap((id) => expand(id));
  const noDefault = controls.filter((id) => !all.includes(id) && !heldId(id));
  chk(noDefault.length === 0, `every setting on the page has a default, so it can show as changed (${controls.length})`, noDefault.join(", "));
  chk(!/localStorage|sessionStorage|updateActive|indexedDB/.test(js + read("src/assets/js/pages/settings-page.js")), "the page script writes no storage of its own: Reset goes through the controls");
  chk(/Where a new setting goes:/.test(page) && /row\.subpage/.test(page), "the page says where a new setting goes, and where a rare one sits: one level down");
  const macro = read("src/_includes/partials/settings/row.njk");
  chk(/HOW TO USE IT/.test(macro) && ["group", "endgroup", "toggle", "select", "range", "number", "text", "opens", "action", "custom", "subpage", "endsubpage"].every((m) => new RegExp(`\\{% macro ${m}\\(`).test(macro)),
    "the row macro has its usage at its top, and every kind of row the parts use");
  chk(!/field__hint/.test(macro), "decision 3: the macro prints a name and a control, and no hint");
  chk(/"settings-page":\s*"node scripts\/check-settings-page\.mjs"/.test(read("package.json")), "npm run settings-page runs this gate");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (A to O) is skipped.");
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
const visibleRows = (p) => p.evaluate(() => [...document.querySelectorAll("#settings-main .settings__row, #settings-main .settings-card, #look-preview")]
  .filter((el) => (el.matches(".settings-card") || !el.closest(".settings-card")) && el.getClientRects().length > 0)
  .map((el) => el.id || (el.querySelector("input[id], select[id], a[href]") || {}).id || (el.querySelector("a[href]") || {}).hash || el.textContent.trim().slice(0, 30)));

try {
  /* ── A. structure ───────────────────────────────────────────────── */
  console.log("\nA. structure");
  {
    const { ctx, p } = await open();
    const s = await p.evaluate(() => {
      const main = document.getElementById("settings-main");
      const panes = [...main.querySelectorAll(":scope > [data-settings-pane]")];
      const sections = [...main.querySelectorAll(".settings-section")];
      const links = [...document.querySelectorAll("#start-here [data-settings-group]")];
      const rows = [...document.querySelectorAll(".settings__row")];
      const shown = (el) => el.getClientRects().length > 0;
      const heads = [...document.querySelectorAll("main h1, main h2, main h3, main h4")].filter((h) => !h.closest("dialog") && shown(h));
      let skip = null;
      for (let i = 1; i < heads.length; i++) {
        const a = +heads[i - 1].tagName[1], b = +heads[i].tagName[1];
        if (b > a + 1) { skip = `${heads[i - 1].tagName} ${heads[i - 1].textContent.trim()} -> ${heads[i].tagName} ${heads[i].textContent.trim()}`; break; }
      }
      return {
        h1: document.querySelectorAll("main h1").length,
        panes: panes.map((x) => x.dataset.settingsPane),
        links: links.map((a) => a.dataset.settingsGroup),
        hrefs: links.every((a) => a.getAttribute("href") === "#" + a.dataset.settingsGroup && !!document.getElementById(a.dataset.settingsGroup)),
        firsts: panes.every((x) => (x.querySelector(".settings-section") || {}).id === x.dataset.settingsPane),
        named: sections.every((x) => { const h = document.getElementById(x.getAttribute("aria-labelledby") || ""); return h && h.tagName === "H2" && x.contains(h) && h.textContent.trim(); }),
        homeless: sections.filter((x) => !x.closest("[data-settings-pane]")).length,
        orphans: rows.filter((r) => !r.closest(".settings-section")).length,
        rows: rows.length,
        skip,
        search: !!document.querySelector('[role="search"] input#settings-search') && !!document.querySelector('label[for="settings-search"]'),
        nav: (document.querySelector("nav#start-here") || { getAttribute: () => null }).getAttribute("aria-label"),
        status: (document.getElementById("settings-search-status") || { getAttribute: () => null }).getAttribute("role"),
        accounts: !!document.querySelector('meta[name="gt-api"]'),
        account: !!document.getElementById("account"),
        hints: document.querySelectorAll("#settings-pane-look .field__hint, #settings-pane-sound .field__hint, #settings-pane-keyboard .field__hint, #settings-pane-reading .field__hint, #settings-pane-after-a-run .field__hint, #settings-pane-accessibility .field__hint, #settings-pane-profile-and-data .field__hint").length,
        /* Since release 41a each opens its sheet on the page, with More in
           the guide; the label says what it is about (check-info-sheets). */
        info: [...document.querySelectorAll("#settings-main .settings-group__head .info-btn")].map((a) => [a.getAttribute("href"), a.getAttribute("aria-label"), !!(a.dataset.opens && document.getElementById(a.dataset.opens) && document.getElementById(a.dataset.opens).matches("dialog.info-sheet"))]),
        notes: [...document.querySelectorAll("#settings-main .settings-group")].filter((g) => g.querySelectorAll(":scope > .glist__footnote").length > 1).map((g) => g.id),
      };
    });
    const want = ["profile-and-data", "typing-test", "while-you-type", "after-a-run", "look", "reading", "sound", "keyboard", "accessibility"];
    if (s.accounts) want.unshift("account");
    chk(s.h1 === 1, "one h1");
    chk(JSON.stringify(s.panes) === JSON.stringify(want) && want.length === (s.accounts ? 10 : 9), `the groups of S1, in order: ten with accounts on, nine without (this build: ${want.length})`, JSON.stringify(s.panes));
    chk(JSON.stringify(s.links) === JSON.stringify(s.panes) && s.hrefs, "the list has a row for each group, in the same order, and each row is a link to its group", JSON.stringify(s.links));
    chk(s.firsts && s.homeless === 0, "each group begins with the category it is named for, and every category is in a group");
    chk(s.rows >= 66 && s.orphans === 0, `every setting sits in a category (${s.rows} rows)`, `${s.orphans} outside`);
    chk(s.named, "every category is a region named by its h2");
    chk(!s.skip, "the headings that show never skip a level", s.skip || "");
    chk(s.search && s.nav === "Settings groups" && s.status === "status", "a search region with a labelled field, a named navigation, and a status for the count");
    chk(s.accounts === s.account, `Account is a group exactly when accounts are on (this build: ${s.accounts ? "on" : "off"})`);
    chk(s.hints === 0, "decision 3: the rebuilt groups print no hint under a row", String(s.hints));
    const infoOk = ([h, l, sheet]) => /^\/guide\/#[\w-]+$/.test(h) && /^About [^,]+$/.test(l) && sheet;
    chk(s.info.length >= 15 && s.info.every(infoOk), `each titled group's information button is a link to a heading of the guide, named for its group, and opens its sheet on the page (${s.info.length})`, JSON.stringify(s.info.filter((x) => !infoOk(x)).slice(0, 3)));
    chk(s.notes.length === 0, "no group has more than one footnote", s.notes.join(", "));
    await ctx.close();
  }

  /* ── B. a new profile ───────────────────────────────────────────── */
  console.log("\nB. a new profile");
  {
    const { ctx, p } = await open();
    const r = await p.evaluate(() => ({
      changed: [...document.querySelectorAll("[data-changed]")].map((el) => (el.querySelector("[id]") || {}).id),
      count: document.getElementById("settings-changed-count").textContent,
      resets: [...document.querySelectorAll(".settings-reset")].filter((b) => b.getClientRects().length > 0).length,
      start: [...document.querySelectorAll("#start-here [data-start-for]")].map((v) => [v.dataset.startFor, v.textContent]),
    }));
    chk(r.changed.length === 0 && r.resets === 0 && r.count === "0", "a new profile shows no setting as changed: the defaults table matches the profile's", r.changed.join(", "));
    const values = Object.fromEntries(r.start);
    delete values.account;
    chk(JSON.stringify(values) === JSON.stringify({ profile: "Default", "set-language": "English 1k", "pref-typingFont": "JetBrains Mono", theme: "Light", "pref-soundTheme": "Off", "set-layout": "QWERTY (US)" }),
      "the list shows the values Start here showed, and they are the defaults (Light: this browser asks for a light page)", JSON.stringify(r.start));
    await ctx.close();
  }

  /* ── C. search ──────────────────────────────────────────────────── */
  console.log("\nC. search");
  {
    const { ctx, p } = await open();
    await p.fill("#settings-search", "font");
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const items = [...document.querySelectorAll("#settings-main .settings__row, #settings-main .settings-card")]
        .filter((el) => (el.matches(".settings-card") || !el.closest(".settings-card")) && el.getClientRects().length > 0);
      return {
        n: items.length,
        view: document.getElementById("settings-shell").dataset.view,
        panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane),
        haptics: document.getElementById("pref-haptics").closest(".settings__row").getClientRects().length,
        sound: document.getElementById("sound").getClientRects().length,
        list: document.getElementById("start-here").getClientRects().length,
        status: document.getElementById("settings-search-status").textContent,
      };
    });
    chk(r.n >= 4 && r.view === "results" && r.panes.length >= 2, `"font" leaves ${r.n} settings, from more than one group`, JSON.stringify(r.panes));
    chk(r.haptics === 0 && r.sound === 0, "settings and categories without a match are hidden");
    chk(r.list > 0, "on a computer the list of groups stays beside what was found");
    chk(r.status === `${r.n} settings match “font”.`, "the status says how many match", r.status);
    chk(await p.isVisible("#settings-search-clear"), "a Clear search button shows while there is a search");

    await p.fill("#settings-search", "dvorak");
    await p.waitForTimeout(150);
    const note = await p.evaluate(() => {
      const row = document.getElementById("set-layout").closest(".settings__row");
      return { shown: row.getClientRects().length > 0, note: (row.querySelector(".settings-match-note") || {}).textContent || "" };
    });
    chk(note.shown && /^Matching choices?: .*Dvorak/.test(note.note), "a match among a list's choices names the choice", JSON.stringify(note));

    await p.fill("#settings-search", "caret");
    await p.waitForTimeout(150);
    chk(await p.evaluate(() => document.getElementById("set-caret").closest(".settings__row").getClientRects().length > 0), "another word for a setting finds it (caret: the cursor style)");

    /* What the page said under a setting is not on it now, and still finds it. */
    await p.fill("#settings-search", "double tick");
    await p.waitForFunction(() => /match/.test(document.getElementById("settings-search-status").textContent), null, { timeout: 10000 }).catch(() => {});
    chk(await p.evaluate(() => document.getElementById("pref-timeWarning").closest(".settings__row").getClientRects().length > 0), "a setting is found by what it does, in words the page no longer shows (double tick: Time warning)");
    const renamed = await p.evaluate(async () => {
      const m = await import("/assets/js/util/settings-copy.js");
      const hit = Object.entries(m.controls).find(([id, c]) => (c.oldNames || []).length && document.getElementById(id));
      return hit ? { id: hit[0], old: hit[1].oldNames[0] } : null;
    });
    if (renamed) {
      await p.fill("#settings-search", renamed.old);
      await p.waitForTimeout(300);
      chk(await p.evaluate((id) => document.getElementById(id).closest(".settings__row").getClientRects().length > 0, renamed.id), `S9: a renamed setting is found by its old name (${renamed.old})`);
    } else {
      console.log("  NOTE  no setting carries an old name yet: the S9 renames are made with the Typing test and While you type groups");
    }

    await p.fill("#settings-search", "zzqxj");
    await p.waitForTimeout(700);
    const none = await p.evaluate(() => ({
      empty: !document.getElementById("settings-empty").hidden,
      text: document.getElementById("settings-empty-text").textContent,
      sections: [...document.querySelectorAll(".settings-section")].filter((s) => s.getClientRects().length).length,
      status: document.getElementById("settings-search-status").textContent,
    }));
    chk(none.empty && /^No settings match “zzqxj”\. Try /.test(none.text) && none.sections === 0, "nothing found says so, says what to try, and shows no category", JSON.stringify(none));
    chk(none.status === "No settings match “zzqxj”.", "and the status says so too", none.status);

    await p.click("#settings-search-clear");
    await p.waitForTimeout(150);
    const cb = await p.evaluate(() => ({ value: document.getElementById("settings-search").value, focus: document.activeElement.id, button: document.getElementById("settings-search-clear").hidden }));
    chk(cb.value === "" && cb.focus === "settings-search" && cb.button, "Clear search empties the field, keeps focus in it, and goes", JSON.stringify(cb));
    await p.fill("#settings-search", "zzqxj");
    await p.focus("#settings-search");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    const cleared = await p.evaluate(() => ({
      value: document.getElementById("settings-search").value,
      marks: document.querySelectorAll("mark.settings-mark").length,
      empty: document.getElementById("settings-empty").hidden,
      view: document.getElementById("settings-shell").dataset.view,
      panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane),
    }));
    chk(cleared.value === "" && cleared.marks === 0 && cleared.empty && cleared.view === "group" && JSON.stringify(cleared.panes) === '["typing-test"]', "Escape clears the search and brings back the group that showed before it", JSON.stringify(cleared));

    await p.fill("#settings-search", "volume");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(250);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.id) === "pref-soundVolume", "Enter goes to the first match's control");
    await ctx.close();
  }

  /* ── D. the list of groups ──────────────────────────────────────── */
  console.log("\nD. the list of groups");
  {
    const { ctx, p } = await open();
    const first = await p.evaluate(() => ({
      view: document.getElementById("settings-shell").dataset.view,
      panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane),
      current: (document.querySelector("#start-here [aria-current='true']") || { dataset: {} }).dataset.settingsGroup,
      side: getComputedStyle(document.getElementById("settings-bar")).position,
      beside: document.getElementById("settings-bar").getBoundingClientRect().right <= document.getElementById("settings-main").getBoundingClientRect().left,
      back: document.getElementById("settings-back").hidden,
    }));
    chk(first.view === "group" && JSON.stringify(first.panes) === '["typing-test"]' && first.current === "typing-test", "S2: on a computer one group shows, Typing test at first, and the list marks it", JSON.stringify(first));
    chk(first.side === "sticky" && first.beside && first.back, "the list is a sidebar that stays, with the group beside it and no back row", JSON.stringify(first));
    await p.click("#start-here [data-settings-group='sound']");
    await settle(p);
    const r = await p.evaluate(() => ({
      panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane),
      hash: location.hash,
      current: (document.querySelector("#start-here [aria-current='true']") || { dataset: {} }).dataset.settingsGroup,
      top: document.getElementById("sound").getBoundingClientRect().top,
      header: document.querySelector(".site-header").getBoundingClientRect().bottom,
    }));
    chk(JSON.stringify(r.panes) === '["sound"]' && r.hash === "#sound" && r.current === "sound", "a press on a group shows that group alone, names it in the address and marks it", JSON.stringify(r));
    chk(r.top >= r.header && r.top < r.header + 120, "and it shows from its top, clear of the header", JSON.stringify(r));
    await p.goBack();
    await p.waitForTimeout(300);
    chk(await p.evaluate(() => [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane).join()) === "typing-test", "Back returns to the group before");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { viewport: PHONE, mobile: true });
    const before = await p.evaluate(() => ({
      view: document.getElementById("settings-shell").dataset.view,
      list: document.getElementById("start-here").getClientRects().length > 0,
      panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).length,
      rows: [...document.querySelectorAll("#start-here .glist__row")].every((a) => a.getBoundingClientRect().height >= 44),
      screens: document.documentElement.scrollHeight / innerHeight,
    }));
    chk(before.view === "list" && before.list && before.panes === 0, "S1: on a phone the page is the list of groups, and no group shows", JSON.stringify(before));
    chk(before.rows && before.screens < 1.6, "every row of the list is at least 44 px tall, and the list is about one screen", JSON.stringify(before));
    await p.click("#start-here [data-settings-group='keyboard']");
    await settle(p);
    const r = await p.evaluate(() => ({
      view: document.getElementById("settings-shell").dataset.view,
      list: document.getElementById("start-here").getClientRects().length > 0,
      panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane),
      focus: document.activeElement && document.activeElement.id,
      back: !document.getElementById("settings-back").hidden && document.getElementById("settings-back").textContent.trim(),
      backH: document.getElementById("settings-back").getBoundingClientRect().height,
      hash: location.hash,
    }));
    chk(r.view === "group" && !r.list && JSON.stringify(r.panes) === '["keyboard"]' && r.hash === "#keyboard", "a press on a group shows that group in the list's place", JSON.stringify(r));
    chk(r.focus === "keyboard-title", "and puts focus on its heading", r.focus);
    chk(r.back === "Settings" && r.backH >= 44, "a back row, 44 px tall, names Settings", JSON.stringify(r));
    await p.click("#settings-back");
    await p.waitForTimeout(200);
    const b = await p.evaluate(() => ({ view: document.getElementById("settings-shell").dataset.view, focus: (document.activeElement.dataset || {}).settingsGroup }));
    chk(b.view === "list" && b.focus === "keyboard", "the back row returns to the list, with focus on the group's row", JSON.stringify(b));
    await ctx.close();
  }

  /* ── E. changed marks and Reset ─────────────────────────────────── */
  console.log("\nE. changed marks and Reset");
  {
    const { ctx, p } = await open("/settings/#on-screen-keyboard");
    const rowState = (id) => p.evaluate((i) => {
      const row = document.getElementById(i).closest(".settings__row");
      const b = row.querySelector(".settings-reset");
      return { changed: row.hasAttribute("data-changed"), reset: !!b && b.getClientRects().length > 0, name: b ? b.textContent : "", count: document.getElementById("settings-changed-count").textContent };
    }, id);
    const reset = (id) => p.click(`#${id} >> xpath=ancestor::*[contains(@class,'settings__row')][1]//button[contains(@class,'settings-reset')]`);
    await p.selectOption("#pref-keyboardShape", "split");
    await p.waitForTimeout(200);
    let s = await rowState("pref-keyboardShape");
    chk(s.changed && s.count === "1", "a list changed from its default is marked, and the list of groups counts it", JSON.stringify(s));
    chk(!s.reset, "in its group the row shows no Reset: a name and a value only", JSON.stringify(s));
    chk(await p.evaluate(() => { const l = document.querySelector('label[for="pref-keyboardShape"]'); return getComputedStyle(l, "::before").content !== "none" && getComputedStyle(l, "::before").width !== "auto"; }), "the mark is a dot before the name, not a color alone");
    chk((await profile(p)).preferences.keyboardShape === "split", "(the change itself was saved)");
    await p.click("#settings-changed-only");
    await p.waitForTimeout(300);
    s = await rowState("pref-keyboardShape");
    chk(s.reset && s.name === "Reset Keyboard shape to its default", "Show only changed gives it a Reset, which names the setting for a screen reader", JSON.stringify(s));
    await reset("pref-keyboardShape");
    await p.waitForTimeout(300);
    const after = await p.evaluate(() => ({ value: document.getElementById("pref-keyboardShape").value, announce: document.getElementById("settings-announce").textContent, count: document.getElementById("settings-changed-count").textContent }));
    chk(after.value === "staggered" && (await profile(p)).preferences.keyboardShape === "staggered" && after.count === "0", "Reset puts the default back and saves it", JSON.stringify(after));
    await p.waitForTimeout(100);
    chk(/Keyboard shape is back to its default\./.test(await p.textContent("#settings-announce")), "and a status says so");
    await p.click("#settings-empty-clear");
    await p.waitForTimeout(150);

    await p.$eval("#pref-showVirtualKeyboard", (el) => el.closest("label").click());
    await p.waitForTimeout(200);
    chk((await rowState("pref-showVirtualKeyboard")).changed, "a switch turned on shows as changed");
    const sw = await p.evaluate(() => { const row = document.getElementById("pref-showVirtualKeyboard").closest(".settings__row"); const l = row.querySelector("label.toggle"); const a = getComputedStyle(l, "::after"); return { row: row.getBoundingClientRect().height, cover: a.position === "absolute" && a.content !== "none" }; });
    chk(sw.row >= 44 && sw.cover, "a switch's target is its whole row, at least 44 px tall", JSON.stringify(sw));

    /* The theme is one setting: its row names the theme in use and opens the picker. */
    await p.goto(B + "/settings/#look", { waitUntil: "load" });
    await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
    const themeRow = () => p.evaluate(() => {
      const row = document.getElementById("settings-theme-row");
      return { changed: row.hasAttribute("data-changed"), name: document.getElementById("settings-theme-name").textContent, start: document.querySelector('[data-start-for="theme"]').textContent, attr: document.documentElement.getAttribute("data-theme"), grid: document.getElementById("theme-grid").getClientRects().length > 0 };
    });
    let t = await themeRow();
    chk(!t.changed && t.name === "Light" && !t.grid, "the Theme row names Light, is not marked, and the 190 themes are not on the group's page", JSON.stringify(t));
    await p.click("#settings-theme-open");
    await p.waitForTimeout(300);
    const picker = await p.evaluate(() => ({
      grid: document.getElementById("theme-grid").getClientRects().length > 0, hash: location.hash,
      rest: document.getElementById("background-settings").getClientRects().length, back: document.getElementById("settings-back").textContent.trim(),
      cards: document.querySelectorAll("#theme-grid .theme-card").length, focus: document.activeElement.id,
    }));
    chk(picker.grid && picker.hash === "#theme-picker" && picker.rest === 0 && picker.cards >= 180, "the Theme row opens the picker one level down, in the group's place, with its own address", JSON.stringify(picker));
    chk(picker.back === "Look" && picker.focus === "theme-picker-title", "its back row names the group, and focus is on the picker's title", JSON.stringify(picker));
    await p.click('.theme-card[data-theme-id="nord"] .theme-card__pick');
    await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 5000 }).catch(() => {});
    await p.click("#settings-back");
    await p.waitForTimeout(300);
    t = await themeRow();
    chk(t.attr === "nord" && t.changed && t.name === "Nord" && t.start === "Nord" && !t.grid, "a theme chosen in the picker applies; back in the group its row names it, is marked, and the list's value follows", JSON.stringify(t));
    chk(await p.evaluate(() => document.activeElement.id) === "settings-theme-open", "back puts focus on the row that opened the picker");
    await p.click("#settings-changed-only");
    await p.waitForTimeout(300);
    await p.click("#settings-theme-row > .settings-reset");
    await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(200);
    const tp = (await profile(p)).preferences.themePreset;
    t = await themeRow();
    chk(t.attr === "dark" && tp === "dark" && !t.changed && t.start === "Dark", "Reset puts on the site's own theme of the same kind (Dark for Nord), saved", JSON.stringify({ ...t, tp }));
    await p.click("#settings-empty-clear").catch(() => {});

    /* The picture: a picker one level down too; its rows show only with a picture. */
    await p.goto(B + "/settings/#look", { waitUntil: "load" });
    await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
    await p.click("#pref-background-open");
    await p.waitForSelector("#bg-grid .bg-card__pick", { timeout: 10000 });
    const bgp = await p.evaluate(() => ({ hash: location.hash, box: document.getElementById("bg-grid-scroll").getBoundingClientRect().height, page: document.documentElement.scrollHeight }));
    chk(bgp.hash === "#background-picker" && bgp.box > 200 && bgp.page < 6000, "the Picture row opens the pictures one level down, in a box of their own that scrolls", JSON.stringify(bgp));
    await p.$eval("#pref-background", (el) => { el.selectedIndex = 3; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); });
    await p.click("#settings-back");
    await p.waitForTimeout(300);
    const bg = await p.evaluate(() => ({ dim: document.getElementById("pref-backgroundDim-row").getClientRects().length > 0, dimChanged: document.getElementById("pref-backgroundDim-row").hasAttribute("data-changed"), changed: document.getElementById("pref-background-row").hasAttribute("data-changed"), value: document.getElementById("pref-background-value").textContent, count: document.getElementById("settings-changed-count").textContent }));
    chk(bg.dim && !bg.dimChanged && bg.changed && bg.value.length > 2 && bg.value !== "None", "a picture chosen shows on its row, with its dimming row at its default", JSON.stringify(bg));
    await ctx.close();
  }

  /* ── F. show only changed ───────────────────────────────────────── */
  console.log("\nF. show only changed");
  {
    const { ctx, p } = await open("/settings/", { prefs: { keyboardShape: "split", soundTheme: "thock" } });
    await p.click("#settings-changed-only");
    await p.waitForTimeout(600);
    const rows = await visibleRows(p);
    const st = await p.evaluate(() => ({ pressed: document.getElementById("settings-changed-only").getAttribute("aria-pressed"), status: document.getElementById("settings-search-status").textContent, count: document.getElementById("settings-changed-count").textContent, view: document.getElementById("settings-shell").dataset.view }));
    chk(JSON.stringify(rows.sort()) === JSON.stringify(["pref-keyboardShape", "pref-soundTheme"]), "only the changed settings stay, from every group", JSON.stringify(rows));
    chk(st.pressed === "true" && st.status === "2 settings are changed from their defaults." && st.count === "2" && st.view === "results", "the row is pressed, its count and the status say how many", JSON.stringify(st));
    chk(await p.isVisible("#settings-show-all"), "and Show all settings sits beside the count");
    await p.click("#pref-keyboardShape >> xpath=ancestor::*[contains(@class,'settings__row')][1]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(250);
    const left = await visibleRows(p);
    const focus = await p.evaluate(() => { const a = document.activeElement; const row = a && a.closest(".settings__row"); return a && a.classList.contains("settings-reset") && row && row.contains(document.getElementById("pref-soundTheme")); });
    chk(JSON.stringify(left) === JSON.stringify(["pref-soundTheme"]) && focus, "a setting reset there leaves the list, and focus goes to the next one's Reset", JSON.stringify({ left, focus }));
    await p.click("#pref-soundTheme >> xpath=ancestor::*[contains(@class,'settings__row')][1]//button[contains(@class,'settings-reset')]");
    await p.waitForTimeout(600);
    const none = await p.evaluate(() => ({ empty: !document.getElementById("settings-empty").hidden, text: document.getElementById("settings-empty-text").textContent, button: document.getElementById("settings-empty-clear").textContent }));
    chk(none.empty && /^Every setting is at its default\./.test(none.text) && none.button === "Show all settings", "with nothing changed, it says every setting is at its default", JSON.stringify(none));
    await p.click("#settings-empty-clear");
    await p.waitForTimeout(150);
    const back = await p.evaluate(() => ({ pressed: document.getElementById("settings-changed-only").getAttribute("aria-pressed"), view: document.getElementById("settings-shell").dataset.view }));
    chk(back.pressed === "false" && back.view === "group", "Show all settings brings the group back", JSON.stringify(back));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { viewport: PHONE, mobile: true, prefs: { keyboardShape: "split" } });
    await p.click("#settings-changed-only");
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ list: document.getElementById("start-here").getClientRects().length, row: document.getElementById("pref-keyboardShape").closest(".settings__row").getClientRects().length, search: document.getElementById("settings-search").getClientRects().length, all: document.getElementById("settings-show-all").getClientRects().length }));
    chk(r.list === 0 && r.row > 0 && r.search > 0 && r.all > 0, "on a phone the changed settings take the list's place, under the search, with Show all settings to go back", JSON.stringify(r));
    await ctx.close();
  }

  /* ── G. links to a setting ──────────────────────────────────────── */
  console.log("\nG. links to a setting");
  {
    const { ctx, p } = await open("/settings/#pref-haptics");
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const el = document.getElementById("pref-haptics");
      const row = el.closest(".settings__row");
      return {
        panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane).join(),
        focus: document.activeElement.id, flash: row.classList.contains("settings-flash"), current: (document.querySelector("#start-here [aria-current='true']") || { dataset: {} }).dataset.settingsGroup,
        top: row.getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom, inView: row.getBoundingClientRect().bottom <= innerHeight,
      };
    });
    chk(r.panes === "sound" && r.current === "sound" && r.focus === "pref-haptics", "a link to a setting shows its group and puts focus on its control", JSON.stringify(r));
    chk(r.flash && r.top >= r.header && r.inView, "the setting is marked, in view and clear of the header", JSON.stringify(r));
    await p.evaluate(() => { location.hash = "#pref-readerZen"; });
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => document.activeElement.id + "/" + [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane).join()) === "pref-readerZen/reading", "a link followed after the page has loaded changes the group too");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#pref-haptics", { viewport: PHONE, mobile: true });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ view: document.getElementById("settings-shell").dataset.view, top: document.getElementById("pref-haptics").closest(".settings__row").getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom, back: !document.getElementById("settings-back").hidden }));
    chk(r.view === "group" && r.top >= r.header && r.back, "on a phone the link opens the group, clear of the header, with the back row", JSON.stringify(r));
    await ctx.close();
  }
  for (const [hash, pane, what] of [["#privacy", "profile-and-data", "Privacy, in Profile and data"], ["#text-and-cursor", "while-you-type", "Text and cursor, in While you type"], ["#modifiers", "typing-test", "Modifiers, in Typing test"]]) {
    const { ctx, p } = await open("/settings/" + hash);
    await p.waitForTimeout(400);
    const r = await p.evaluate((h) => ({ panes: [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane).join(), top: document.querySelector(h).getBoundingClientRect().top, inView: document.querySelector(h).getBoundingClientRect().top < innerHeight }), hash);
    chk(r.panes === pane && r.inView, `S1: an old link to a category that joined a group lands on it there (${what})`, JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#results-card");
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ sub: document.getElementById("results-card-page").hasAttribute("data-current"), shown: document.getElementById("card-parts").getClientRects().length > 0, back: document.getElementById("settings-back").textContent.trim(), rest: document.getElementById("auto-advance").getClientRects().length }));
    chk(r.sub && r.shown && r.back === "After a run" && r.rest === 0, "a link into a sub-page (the results card's layout) opens it, with the way back to its group", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#theme-builder");
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => document.getElementById("theme-builder-more").hasAttribute("data-current") && document.getElementById("theme-builder-save").getClientRects().length > 0), "a link to the theme builder opens Your own theme");
    await ctx.close();
  }
  {
    /* Ids that left the page with the hints: each address still leads somewhere. */
    const { ctx, p } = await open("/settings/#pref-haptics-hint");
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => document.activeElement.id) === "pref-haptics", "the address of a hint that has left the page leads to its setting");
    await p.evaluate(() => { location.hash = "#settings-sections-toggle"; });
    await p.waitForTimeout(300);
    chk(await p.evaluate(() => !!document.activeElement.closest("#start-here")), "and the address of the old Sections button leads to the list of groups");
    await ctx.close();
  }

  /* ── H. with scripts off ────────────────────────────────────────── */
  console.log("\nH. with scripts off");
  {
    const ctx = await browser.newContext({ viewport: DESK, javaScriptEnabled: false, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + "/settings/", { waitUntil: "load" });
    const r = await p.evaluate(() => ({
      panes: [...document.querySelectorAll("[data-settings-pane]")].every((x) => x.getClientRects().length > 0),
      subs: [...document.querySelectorAll("[data-settings-sub]")].every((x) => x.getClientRects().length > 0),
      list: document.getElementById("start-here").getClientRects().length > 0,
    }));
    chk(r.panes && r.subs && r.list, "every group and every sub-page is shown, under the list, whose rows are links down the page", JSON.stringify(r));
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
    chk(await p.evaluate(() => !!document.activeElement.closest("#start-here") && document.activeElement.hasAttribute("data-settings-group")), "Tab goes from the search into the list of groups");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(200);
    chk(await p.evaluate(() => [...document.querySelectorAll("[data-settings-pane]")].filter((x) => x.getClientRects().length).length) === 1, "and Enter on a row opens its group");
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
  for (const hash of ["", "#look", "#sound", "#after-a-run", "#profile-and-data", "#theme-picker", "#results-card"]) {
    const { ctx, p } = await open("/settings/" + hash, { viewport: { width: 320, height: 640 }, mobile: true });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const wide = [...document.querySelectorAll("#settings-main *, #settings-bar *")].filter((el) => { const b = el.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1) && !el.closest(".visually-hidden, .card-editor__stage, .bg-grid__scroll") && getComputedStyle(el).position !== "fixed"; });
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, over: wide.slice(0, 4).map((el) => el.id || el.className || el.tagName) };
    });
    chk(r.sw <= r.cw && r.over.length === 0, `at 320 px nothing runs off the side (${hash || "the list"})`, JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { viewport: { width: 1100, height: 256 } });
    chk(await p.evaluate(() => getComputedStyle(document.getElementById("settings-bar")).position) === "static", "on a screen 256 px tall (400% zoom) the list does not stay in view");
    await ctx.close();
  }

  /* ── L. reduced motion ──────────────────────────────────────────── */
  console.log("\nL. reduced motion");
  {
    const { ctx, p } = await open("/settings/#pref-haptics", { reducedMotion: "reduce" });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const row = document.getElementById("pref-haptics").closest(".settings__row"); return { flash: row.classList.contains("settings-flash"), anim: getComputedStyle(row).animationName }; });
    chk(r.flash && r.anim === "none", "a linked setting is marked without movement", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#settings-preview", { reducedMotion: "reduce" });
    await p.waitForTimeout(300);
    await p.click("#settings-preview-play");
    await p.waitForTimeout(50);
    const pos = await p.evaluate(() => [...document.querySelectorAll("#settings-preview-text .tt-char--correct, #settings-preview-text .tt-char--incorrect")].length);
    chk(pos === "the quick brown ".length, "Play shows the end at once, with no animation", String(pos));
    await ctx.close();
  }

  /* ── M. the preview ─────────────────────────────────────────────── */
  console.log("\nM. the preview");
  {
    const { ctx, p } = await open("/settings/#settings-preview");
    const set = (id, value) => p.$eval("#" + id, (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, value);
    await set("set-caret", "underline");
    await set("pref-indicateTypos", "replace");
    await set("pref-whitespaceMark", "bullet");
    await p.waitForTimeout(3200);
    const r = await p.evaluate(() => ({
      caret: document.querySelector("#settings-preview-text .tt-caret").className,
      wrong: (document.querySelector("#settings-preview-text .tt-char--incorrect") || {}).textContent,
      typos: document.getElementById("settings-preview-text").dataset.typos,
      ws: document.documentElement.getAttribute("data-whitespace"),
      font: getComputedStyle(document.getElementById("settings-preview-text")).fontFamily === getComputedStyle(document.documentElement).getPropertyValue("--font-typing").trim() || /JetBrains/.test(getComputedStyle(document.getElementById("settings-preview-text")).fontFamily),
    }));
    chk(/tt-caret--underline/.test(r.caret), "the preview's cursor follows Cursor style", r.caret);
    chk(r.typos === "replace" && r.wrong === "i", "a wrong key shows the way its setting says", JSON.stringify(r));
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
    await p.click("#start-here [data-settings-group='look']");
    await p.click("#settings-theme-open");
    await p.click("#settings-back");
    await p.click("#settings-changed-only");
    await p.click("#settings-changed-only");
    await p.waitForTimeout(300);
    const keys = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:")));
    chk(keys.length === 0, "searching, filtering and moving through the groups and a picker store nothing", keys.join(", "));
    await ctx.close();
  }

  /* ── O. the pickers ─────────────────────────────────────────────── */
  console.log("\nO. the pickers one level down");
  {
    const { ctx, p } = await open();
    await p.fill("#settings-search", "nord");
    await p.waitForFunction(() => /match/.test(document.getElementById("settings-search-status").textContent), null, { timeout: 10000 }).catch(() => {});
    const found = await p.evaluate(() => ({
      row: document.getElementById("settings-theme-row").getClientRects().length > 0,
      status: document.getElementById("settings-search-status").textContent,
    }));
    chk(found.row && /match/.test(found.status), "a search for a theme's name finds the Theme setting, though the picker is closed", JSON.stringify(found));
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: DESK, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`O link: ${String(e.message || e).slice(0, 160)}`));
    await p.goto(B + "/settings/#theme-grid", { waitUntil: "load" });
    await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const chosen = document.querySelector('#theme-grid .theme-card__pick[aria-pressed="true"]');
      return { open: document.getElementById("theme-picker").hasAttribute("data-current"), tab: !!chosen && chosen.tabIndex === 0, shown: !!chosen && chosen.getClientRects().length > 0 };
    });
    chk(r.open && r.shown && r.tab, "a link to the theme grid opens the picker, and the theme in use is its Tab stop", JSON.stringify(r));
    await p.focus("#theme-grid-search");
    await p.keyboard.press("Tab");
    chk(await p.evaluate(() => !!document.activeElement.closest(".theme-card") && document.activeElement.getAttribute("aria-pressed") === "true"), "Tab from its search reaches the card in use", await p.evaluate(() => document.activeElement.className));
    const seg = await p.evaluate(() => [...document.querySelectorAll("#theme-grid [data-theme-filter]")].every((b) => b.getBoundingClientRect().height >= 44));
    chk(seg, "its filters are the segmented control, 44 px tall");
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
