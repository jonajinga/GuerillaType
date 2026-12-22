#!/usr/bin/env node
/* The command line inside Search (plans/options.md, section 8; the
   owner's decision): Search finds every setting and a few actions as
   well as pages, and a setting's name or value offers to change it on
   the spot.

   What must hold:
     A. One source. The index is read from the built Settings page and
        the practice page's mode bar (/data/commands.json), with the
        defaults and search words of util/settings-meta.js, the table
        the Settings page itself uses; the themes are /data/themes.json.
        Every switch and list on the Settings page is in it under the
        name it has there, every theme and layout can be chosen, and
        command-line.js lists no setting, theme or layout by hand. It is
        fetched the first time Search opens, not before.
     B. Queries find the right command first, and its row says what
        Enter will do: "dark", "typing font", "tape", "punctuation", "blind",
        "dvorak", "60", "words 50", "quote", "theme nord", "sound off".
        The pages are still found ("word lists", "Privacy", and "open
        stats" finds Your stats).
     C. Enter applies it, writing the field Settings writes, with the
        same kind of value; the change is on the page at once, and
        Settings shows the same value. On the Settings page itself its
        control follows at once. A list's name lists its choices.
     D. Undo. The toast says what changed and has an Undo button, which
        puts the value back; "undo" in Search does too.
     E. Actions: restart, repeat, a 60-second test (from any page, and
        on the practice page in place), Test rules, Modifiers, tape,
        the keyboard shortcuts, Open Settings at a setting, Your stats.
     F. The one-key setting: "/" opens Search unless the one-key
        shortcuts are off; Ctrl+K always does; and turning them off
        from the command line works at once.
     G. A run. Opening Search during a run pauses nothing; a setting
        chosen then waits for the run to end, and the toast says so;
        starting a test acts at once.
     H. Keyboard and screen reader: the field stays a combobox over a
        listbox; commands are options, out of the Tab order, reached
        with Up and Down through aria-activedescendant; the status
        counts them; the toast is a status and its Undo a real button.
     I. A phone: rows fit the width, a tap applies, Undo is a 44 px
        target. No layout shift anywhere: opening, typing, the commands
        arriving, applying and closing move nothing.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-command-line.mjs
          (npm run command-line; needs _site served, an OG_SKIP=1 build is fine) */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { pageSource } from "./lib/page-source.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; return ok; };
process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection: ${e?.stack ?? e}`);
  console.log("\nRUN ABORTED, the counts below are partial.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
});
const read = (f) => readFileSync(resolve(f), "utf8");

const browser = await chromium.launch();
const errors = [];
const DESK = { viewport: { width: 1280, height: 860 }, serviceWorkers: "block" };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block" };
async function fresh(opts = DESK) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(() => {
    window.__shifts = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shifts.push({ v: e.value, srcs: (e.sources || []).map((s) => (s.node && (s.node.id || s.node.className || s.node.nodeName)) || "?") }); }).observe({ type: "layout-shift", buffered: true }); } catch {}
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  return { ctx, p };
}
const profile = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { settings: a.settings || {}, preferences: a.preferences || {}, speed: m.liveSpeedOn(a), tc: m.testConfig(a) }; });
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
const targetText = (p) => p.evaluate(() => { const t = window.__tt.target; return Array.isArray(t) ? t.join(" ") : String(t); });
const settingsReady = (p) => p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 20000 }).catch(() => {});
/* Search opened as a person opens it, with the commands loaded. */
async function openSearch(p, how = "ctrl") {
  if (how === "ctrl") await p.keyboard.press("Control+KeyK");
  else await p.evaluate(() => window.openSearch());
  await p.waitForFunction(() => document.getElementById("site-search")?.open, null, { timeout: 5000 });
}
async function query(p, q) {
  await p.fill(".site-search__input", q);
  await p.waitForFunction(() => document.querySelectorAll("#site-search [role=option]").length > 0 || !document.querySelector(".site-search__none").hidden, null, { timeout: 8000 }).catch(() => {});
  return rows(p);
}
const rows = (p) => p.$$eval("#site-search [role=option]", (els) => els.map((a) => ({
  id: a.id, cmd: a.hasAttribute("data-cmd"), href: a.getAttribute("href"), tag: a.tagName,
  title: a.querySelector(".site-search__title")?.textContent || "", sub: a.querySelector(".site-search__sub")?.textContent || "", kids: a.children.length,
})));
/* Waits for the commands to be in, then types: the first search on a
   page loads them. */
async function commandsIn(p) {
  await p.fill(".site-search__input", "theme nord");
  await p.waitForFunction(() => [...document.querySelectorAll("#site-search [data-cmd]")].length > 0, null, { timeout: 10000 }).catch(() => {});
}
const toastNow = (p) => p.evaluate(() => { const t = document.getElementById("toast"); const b = t && t.querySelector("button"); return { text: t ? t.textContent : "", shown: !!t && !t.hidden && t.dataset.show === "true", role: t && t.getAttribute("role"), undo: b ? { name: b.textContent, type: b.getAttribute("type"), w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height } : null }; });

/* ---------------------------------------------------------------- A */
console.log("\nA. one source");
{
  const idx = JSON.parse(read("_site/data/commands.json"));
  const themes = JSON.parse(read("_site/data/themes.json"));
  const { p, ctx } = await fresh();
  const asked = [];
  p.on("request", (r) => { if (/commands\.json|command-line\.js/.test(r.url())) asked.push(r.url()); });
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await settingsReady(p);
  const page = await p.evaluate(() => {
    const name = (c) => {
      const l = document.querySelector(`label[for="${c.id}"]`);
      if (l) { const x = l.cloneNode(true); x.querySelectorAll("output").forEach((o) => o.remove()); return x.textContent.replace(/\s+/g, " ").trim(); }
      const n = document.getElementById(`${c.id}-name`);
      /* A list a picker fills (the background picture) is named by its aria-label, as the index reads it. */
      return n ? n.textContent.replace(/\s+/g, " ").trim() : (c.getAttribute("aria-label") || "");
    };
    return [...document.querySelectorAll("#settings-main select[id], #settings-main input[type=checkbox][id]")]
      /* A control kept, hidden, as an alias of another (decision 2 of
         plans/quiet.md) is not a setting of its own. */
      .filter((c) => /^(pref|set)-/.test(c.id) && !c.hidden).map((c) => ({ id: c.id, name: name(c), options: c.tagName === "SELECT" ? [...c.querySelectorAll("option")].filter((o) => o.getAttribute("data-find") !== "").length : null }));
  });
  const byId = new Map(idx.rows.map((r) => [r.id, r]));
  /* Find a list (data-find, empty) opens a search and is no choice. */
  /* Lists filled in by a script (the pace cursor's tag, the modifier
     slots) have no choices in the markup, so the index has none. */
  const missing = page.filter((c) => !byId.has(c.id) || byId.get(c.id).name !== c.name);
  chk(page.length > 100 && missing.length === 0, `every switch and list on the Settings page is in the index, under its name there (${page.length})`, JSON.stringify(missing.slice(0, 4)));
  const optsOff = page.filter((c) => c.options != null && byId.get(c.id) && byId.get(c.id).options.length !== c.options && !/^pref-(mod(List|Layout)\d|paceCaretTag)$/.test(c.id));
  chk(optsOff.length === 0, "and with every choice its list offers", JSON.stringify(optsOff.slice(0, 3)));
  const meta = read("src/assets/js/util/settings-meta.js");
  chk(/export const DEFAULTS/.test(meta) && /export const KEYWORDS/.test(meta) && /from "\.\.\/util\/settings-meta\.js"/.test(read("src/assets/js/pages/settings-page.js")) && /settings-meta\.js/.test(read("eleventy.config.js")),
    "the defaults and search words are one table, util/settings-meta.js, which the Settings page and the index both read");
  chk(idx.rows.find((r) => r.id === "set-layout").keywords.includes("dvorak") && idx.rows.find((r) => r.id === "pref-autoScroll").dflt === true, "the index carries them (set-layout's words, Auto-scroll's default)");
  chk(JSON.stringify(idx.modeBar.durations) === "[15,30,60,120]" && JSON.stringify(idx.modeBar.words) === "[10,25,50,100]" && idx.modeBar.limits.duration[1] === null && idx.modeBar.extras.tape === "tape",
    "the tests are the mode bar's, with its custom limits, punctuation, numbers and tape", JSON.stringify(idx.modeBar));
  const src = read("src/assets/js/command-line.js");
  const hand = [...themes.map((t) => t.name).filter((n) => n.length > 4 && !/^(Light|Dark)$/.test(n)), "Dvorak", "Colemak", "JetBrains", "English 1k", "Typewriter"].filter((n) => src.includes(`"${n}`) || src.includes(`'${n}`));
  chk(hand.length === 0 && !/"pref-(typingFont|soundTheme|showTicker)"/.test(src), "command-line.js lists no theme, layout, list, font or sound by hand", hand.join(", "));
  chk(asked.length === 0, "nothing of the command line is fetched before Search opens", asked.join(", "));
  await openSearch(p);
  await commandsIn(p);
  chk(asked.some((u) => /commands\.json/.test(u)) && asked.some((u) => /command-line\.js/.test(u)), "opening Search fetches it", asked.map((u) => u.replace(B, "")).join(", "));
  /* Every theme, and every layout, can be found and chosen. */
  const allThemes = [];
  for (const t of [themes[2], themes[Math.floor(themes.length / 2)], themes[themes.length - 1]]) {
    const r = await query(p, `theme ${t.name}`);
    allThemes.push(r[0] && r[0].title === `Theme: ${t.name}` ? "ok" : `${t.name}: ${r[0] && r[0].title}`);
  }
  chk(allThemes.every((x) => x === "ok"), "themes from the list come up by name (first, middle and last)", allThemes.join(", "));
  const lay = idx.rows.find((r) => r.id === "set-layout").options;
  const found = [];
  for (const o of [lay[lay.length - 2], lay[5]]) {
    const r = await query(p, `keyboard layout ${o.label.split(": ")[0]}`);
    found.push(r[0] && r[0].title.startsWith("Keyboard layout: ") ? "ok" : `${o.label}: ${r[0] && r[0].title}`);
  }
  chk(found.every((x) => x === "ok"), "and layouts from the Settings list", found.join(", "));
  await ctx.close();
}

/* ---------------------------------------------------------------- B */
console.log("\nB. queries");
{
  const { p, ctx } = await fresh();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await openSearch(p);
  await commandsIn(p);
  const CASES = [
    ["dark", "Theme: Dark"],
    /* "font" alone first finds Font for books and long texts (release 7). */
    ["typing font", "Typing font: show the choices"],
    ["tape", "Turn on tape"],
    ["punctuation", "Turn on punctuation"],
    ["hide mistakes", "Hide mistakes while typing: on"],
    ["dvorak", "Keyboard layout: Dvorak"],
    ["60", "Start a 60-second test"],
    ["words 50", "Start a 50-word test"],
    ["quote", "Start a quote test"],
    ["theme nord", "Theme: Nord"],
    ["sound click", "Sound theme: Click"],
    ["caps lock", "Caps Lock warning: off"],
    ["mirror", "Turn on modifier: Mirrored"],
    ["shortcuts", "Show the keyboard shortcuts"],
    /* The cursor, and not the pace cursor, whose name holds the same words. */
    ["block cursor", "Cursor style: Block"],
    ["45", "Start a 45-second test"],
    ["45 words", "Start a 45-word test"],
  ];
  for (const [q, want] of CASES) {
    const r = await query(p, q);
    chk(r[0] && r[0].cmd && r[0].title === want, `"${q}": the first row is "${want}"`, JSON.stringify(r.slice(0, 3).map((x) => x.title)));
  }
  /* The seven renames of S9 (plans/quiet.md): the old name still finds
     the setting, under its new name. */
  {
    const lost = [];
    for (const [was, now] of [["blind mode", /hide mistakes while typing/i], ["lazy mode", /accents optional/i], ["confidence mode", /backspace/i], ["strict space", /space inside a word is a mistake/i], ["indicate typos", /show a wrong key/i], ["quick end", /end on the last letter/i], ["hide ui", /test bar/i]]) {
      const rows = await query(p, was);
      if (!rows.some((r) => r.cmd && now.test(r.title))) lost.push(`${was}: ${rows.slice(0, 3).map((r) => r.title).join(" | ")}`);
    }
    chk(lost.length === 0, "each renamed setting is still found by its old name", lost.join("; "));
  }

  const words = await query(p, "word lists");
  chk(words.some((r) => r.href === "/wordlists/"), "\"word lists\" still finds the page", JSON.stringify(words.slice(0, 3).map((x) => x.title)));
  const stats = await query(p, "open stats");
  chk(stats[0] && stats[0].href === "/stats/", "\"open stats\" finds Your stats first", JSON.stringify(stats.slice(0, 3).map((x) => x.title)));
  const few = await query(p, "dark");
  chk(few.filter((r) => r.cmd).length <= 5 && few.some((r) => !r.cmd), "a few commands among the pages, not a wall of them", `${few.filter((r) => r.cmd).length} commands of ${few.length}`);
  const list = await query(p, "keyboard layout");
  chk(list.filter((r) => r.cmd && r.title.startsWith("Keyboard layout: ")).length >= 30, "a list's name lists its choices", `${list.length} rows`);
  const plain = (await query(p, "theme")).concat(await query(p, "hide mistakes"), await query(p, "60"), await query(p, "caps")).filter((r) => r.cmd).map((r) => r.title + " " + r.sub);
  chk(plain.every((t) => !/[–—]|session|caret|dashboard/i.test(t)), "rows use the site's words: no dashes, no session, caret or dashboard");
  /* "sound off" when a sound is on. */
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), soundTheme: "click" }; return q; }); });
  const off = await query(p, "sound off");
  chk(off[0] && off[0].title === "Sound theme: Off", "\"sound off\", with a sound on, offers Sound theme: Off first", JSON.stringify(off.slice(0, 3).map((x) => x.title)));
  await ctx.close();
}

/* ---------------------------------------------------------------- C, D */
console.log("\nC. Enter applies it, as Settings saves it; D. undo");
{
  const { p, ctx } = await fresh();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await openSearch(p);
  await commandsIn(p);
  /* A theme. */
  await query(p, "theme nord");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 8000 }).catch(() => {});
  let pr = await profile(p);
  const after = await p.evaluate(() => ({ open: document.getElementById("site-search").open, theme: document.documentElement.getAttribute("data-theme"), focus: document.activeElement && document.activeElement.id }));
  chk(after.theme === "nord" && pr.preferences.themePreset === "nord" && !after.open, "\"theme nord\", Enter: the theme is on at once and saved as Settings saves it (themePreset)", JSON.stringify({ ...after, preset: pr.preferences.themePreset }));
  let t = await toastNow(p);
  chk(t.shown && /^Theme: Nord\./.test(t.text) && t.undo && t.undo.name === "Undo" && t.role === "status", "D. the toast says what changed, with Undo", JSON.stringify(t));
  await p.click("#toast .toast__action");
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") !== "nord", null, { timeout: 8000 }).catch(() => {});
  pr = await profile(p);
  chk((await p.evaluate(() => document.documentElement.getAttribute("data-theme"))) === "light" && pr.preferences.themePreset !== "nord", "D. Undo puts the theme back", pr.preferences.themePreset);

  /* A layout, a switch, a list chosen through its name, a switch kept
     in settings, and live speed, each checked in Settings after. */
  const steps = [
    ["dvorak", "Keyboard layout: Dvorak", (x) => x.settings.layout === "dvorak"],
    ["hide mistakes", "Hide mistakes while typing: on", (x) => x.preferences.blindMode === true],
    ["live speed", "Turn on live speed", (x) => x.speed === true],
    ["stop on error each letter", "Stop on error: Each letter", (x) => x.tc.stopOnError === "letter"],
    ["auto-advance time", "Turn on auto-advance for time tests", (x) => x.preferences.autoAdvance && x.preferences.autoAdvance.time === true],
    ["punctuation", "Turn on punctuation", (x) => x.settings.punctuation === true],
    /* Highlight is a list since the input extras: off, the current word,
       and up to three words after it. */
    ["highlight current", "Highlight: The current word", (x) => x.preferences.highlightWord === "current"],
    ["keyboard shape split", "Keyboard shape: Split in two halves", (x) => x.preferences.keyboardShape === "split"],
    /* The results card's layout (util/results-layout.js): a preset, and
       then a part shown, which makes the layout Custom. */
    ["results card minimal", "Layout of the results card: Minimal", (x) => x.preferences.resultsCard === "minimal"],
    /* Missed words was a part until December 12, 2026; it is a row of
       the Words section now, so Consistency stands in. */
    ["consistency on the results card", "Consistency on the results card: on", (x) => x.preferences.resultsCard === "custom" && Array.isArray(x.preferences.cardParts) && x.preferences.cardParts.includes("consistency") && x.preferences.cardParts.includes("time:off")],
  ];
  for (const [q, want, ok] of steps) {
    await openSearch(p);
    const r = await query(p, q);
    const hit = r[0] && r[0].title === want;
    await p.keyboard.press("Enter");
    await p.waitForTimeout(250);
    const x = await profile(p);
    chk(hit && ok(x), `"${q}": "${want}" saved`, hit ? "" : JSON.stringify(r.slice(0, 2).map((y) => y.title)));
  }
  /* A list through its name: Enter on "show the choices" lists them,
     the dialog staying open. */
  await openSearch(p);
  await query(p, "typing font");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(200);
  const listed = await p.evaluate(() => ({ open: document.getElementById("site-search").open, value: document.querySelector(".site-search__input").value, rows: [...document.querySelectorAll("#site-search [data-cmd] .site-search__title")].map((e) => e.textContent).slice(0, 4) }));
  chk(listed.open && listed.value === "Typing font" && listed.rows.length >= 4 && listed.rows.every((r) => r.startsWith("Typing font: ")), "Enter on \"Typing font: show the choices\" lists the fonts, the dialog staying open", JSON.stringify(listed));
  await p.keyboard.type(" fira");
  await p.waitForTimeout(150);
  const fr = await rows(p);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const font = await p.evaluate(() => document.documentElement.getAttribute("data-typing-font-id"));
  pr = await profile(p);
  chk(fr[0] && fr[0].title === "Typing font: Fira Code" && pr.preferences.typingFont === "fira-code", "\"Typing font fira\": Fira Code saved", JSON.stringify(fr.slice(0, 2).map((y) => y.title)));
  chk(font === "fira-code", "and on the page at once", font);

  /* Settings shows every one of them. */
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await settingsReady(p);
  const s = await p.evaluate(() => ({
    layout: document.getElementById("set-layout").value, blind: document.getElementById("pref-blindMode").checked,
    speed: document.getElementById("set-live-wpm").checked, stop: document.getElementById("pref-stopOnError").checked, mode: document.getElementById("pref-stopOnErrorMode").value,
    auto: document.getElementById("pref-autoAdvance-time").checked, hl: document.getElementById("pref-highlightWord").value === "current",
    shape: document.getElementById("pref-keyboardShape").value, font: document.getElementById("pref-typingFont").value,
    card: document.getElementById("pref-resultsCard").value, consistency: document.getElementById("pref-cardShow-consistency").checked,
  }));
  chk(s.layout === "dvorak" && s.blind && s.speed && s.stop && s.mode === "letter" && s.auto && s.hl && s.shape === "split" && s.font === "fira-code"
    && s.card === "custom" && s.consistency, "Settings shows each value the command line saved", JSON.stringify(s));

  /* On the Settings page itself, the control follows at once, and its
     changed marker. */
  const before = await p.evaluate(() => document.getElementById("pref-strictSpace").closest(".settings__row").hasAttribute("data-changed"));
  await openSearch(p);
  await commandsIn(p);
  await query(p, "space inside a word");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  const here = await p.evaluate(() => ({ box: document.getElementById("pref-strictSpace").checked, marked: document.getElementById("pref-strictSpace").closest(".settings__row").hasAttribute("data-changed") }));
  pr = await profile(p);
  chk(here.box && pr.preferences.strictSpace === true && here.marked && !before, "on the Settings page its switch, and its changed mark, follow at once", JSON.stringify({ ...here, before }));
  await openSearch(p);
  await query(p, "theme midnight");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "midnight", null, { timeout: 8000 }).catch(() => {});
  const card = await p.evaluate(() => { const c = document.querySelector('#theme-grid .theme-card[data-theme-id="midnight"] .theme-card__pick'); return c ? c.getAttribute("aria-pressed") : "none"; });
  chk(card === "true", "and the theme grid marks the theme chosen", card);

  /* D. "undo" in Search. */
  await openSearch(p);
  const u = await query(p, "undo");
  chk(u[0] && u[0].title === "Undo: Theme: Midnight", "D. \"undo\" offers the last change", JSON.stringify(u.slice(0, 2).map((y) => y.title)));
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") !== "midnight", null, { timeout: 8000 }).catch(() => {});
  chk((await p.evaluate(() => document.documentElement.getAttribute("data-theme"))) !== "midnight", "D. and Enter undoes it");
  await ctx.close();
}

/* ---------------------------------------------------------------- E */
console.log("\nE. actions");
{
  const { p, ctx } = await fresh();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await openSearch(p);
  await commandsIn(p);
  await query(p, "60");
  await Promise.all([p.waitForURL(/\/practice\/\?mode=time&duration=60/, { timeout: 10000 }).catch(() => {}), p.keyboard.press("Enter")]);
  chk(/\/practice\/\?mode=time&duration=60/.test(p.url()), "\"60\" from another page opens a 60-second test", p.url());
  await ready(p);
  const t0 = await targetText(p);
  await openSearch(p);
  await commandsIn(p);
  await query(p, "restart");
  let r = await rows(p);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(800);
  const t1 = await targetText(p);
  chk(r[0] && r[0].title === "Restart the test" && t1 !== t0, "\"restart\" on the practice page: new words", JSON.stringify(r.slice(0, 2).map((y) => y.title)));
  await openSearch(p);
  r = await query(p, "repeat");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(800);
  chk(r[0] && r[0].title === "Repeat this test" && (await targetText(p)) === t1, "\"repeat\": the same words again", JSON.stringify(r.slice(0, 2).map((y) => y.title)));
  await openSearch(p);
  r = await query(p, "words 50");
  const url0 = p.url();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(900);
  const bar = await p.evaluate(() => ({ mode: document.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]')?.dataset.modeRow, words: document.querySelector('#tt-mode-bar [data-words][aria-checked="true"]')?.dataset.words, n: window.__tt && (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : String(window.__tt.target)).split(" ").length }));
  chk(bar.mode === "words" && bar.words === "50" && /mode=words/.test(p.url()) && url0 !== p.url(), "\"words 50\" on the practice page: a 50-word test in place, the mode bar showing it", JSON.stringify({ ...bar, url: p.url().replace(B, "") }));
  await openSearch(p);
  r = await query(p, "tape");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(900);
  const tape = await p.evaluate(() => document.getElementById("tt-text").classList.contains("tt-text--tape"));
  chk(r[0] && r[0].title === "Turn on tape" && tape && (await profile(p)).preferences.tapeDisplay === true, "\"tape\": the test is shown on tape at once, and saved", JSON.stringify(r.slice(0, 1).map((y) => y.title)));
  await openSearch(p);
  r = await query(p, "tape");
  chk(r[0] && r[0].title === "Turn off tape", "and then offers to turn it off", r[0] && r[0].title);
  await p.keyboard.press("Escape");
  await openSearch(p);
  r = await query(p, "test rules");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  chk(r[0] && r[0].title === "Open Test rules" && (await p.evaluate(() => document.getElementById("tt-rules-dialog").open)), "\"test rules\" opens Test rules", JSON.stringify(r.slice(0, 2).map((y) => y.title)) + JSON.stringify(await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), state: document.getElementById("tt-stage").dataset.state, open: document.getElementById("site-search").open, v: document.querySelector(".site-search__input").value }))));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await openSearch(p);
  r = await query(p, "modifiers");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  chk(r[0] && r[0].title === "Open Modifiers" && (await p.evaluate(() => document.getElementById("tt-mods-dialog").open)), "\"modifiers\" opens Modifiers", JSON.stringify(r.slice(0, 2).map((y) => y.title)));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await openSearch(p);
  r = await query(p, "shortcuts");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  chk(r[0] && r[0].title === "Show the keyboard shortcuts" && (await p.evaluate(() => document.getElementById("shortcuts-overlay")?.open)), "\"shortcuts\" shows the keyboard shortcuts");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await openSearch(p);
  r = await query(p, "open text size");
  /* The setting's own page since release 128: While you type's. */
  await Promise.all([p.waitForURL(/\/settings\/while-you-type\/#pref-fontSize/, { timeout: 10000 }).catch(() => {}), p.keyboard.press("Enter")]);
  chk(r[0] && r[0].title === "Open Settings at text size" && /\/settings\/while-you-type\/#pref-fontSize$/.test(p.url()), "\"open text size\" opens Settings at that setting, on its group's page", p.url());
  await ctx.close();
}

/* ---------------------------------------------------------------- F */
console.log("\nF. the one-key shortcuts");
{
  const { p, ctx } = await fresh();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  /* Since release 371 "/" opens Search itself, focus in its field. */
  await p.keyboard.press("Slash");
  await p.waitForTimeout(200);
  const field = await p.evaluate(() => !!document.getElementById("site-search")?.open && /site-search__input/.test(document.activeElement.className));
  await p.keyboard.type("o");
  await p.waitForTimeout(200);
  const slash = field && await p.evaluate(() => !!document.getElementById("site-search")?.open);
  chk(slash, "\"/\" opens Search while the one-key shortcuts are on");
  await commandsIn(p);
  const r = await query(p, "one-key");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const pr = await profile(p);
  chk(r[0] && r[0].title === "Turn off the one-key shortcuts" && pr.preferences.singleKeyShortcutsOff === true, "\"one-key\" offers to turn them off, and does", JSON.stringify(r.slice(0, 1).map((y) => y.title)));
  await p.keyboard.press("Slash");
  await p.waitForTimeout(200);
  chk(!(await p.evaluate(() => !!document.getElementById("site-search")?.open || !!document.getElementById("picture-menu")?.open)), "then \"/\" no longer opens it");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(200);
  chk(await p.evaluate(() => !!document.getElementById("site-search")?.open), "and Ctrl+K still does");
  const back = await query(p, "one-key");
  chk(back[0] && back[0].title === "Turn on the one-key shortcuts", "and it offers to turn them on again", back[0] && back[0].title);
  await ctx.close();
}

/* ---------------------------------------------------------------- G */
console.log("\nG. a run");
{
  const { p, ctx } = await fresh();
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await ready(p);
  /* The commands are fetched once, before the run. */
  await openSearch(p);
  await commandsIn(p);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await p.click("#tt-text");
  const text = await targetText(p);
  await p.keyboard.type(text.slice(0, 6), { delay: 60 });
  const r0 = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), elapsed: window.__tt && window.__tt.elapsedMs ? window.__tt.elapsedMs() : performance.now() - window.__tt.startTs }));
  await openSearch(p);
  await p.waitForTimeout(1200);
  const during = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), state: document.getElementById("tt-stage").dataset.state, paused: !!(window.__tt && window.__tt._pauseAt) }));
  chk(r0.running && during.running && during.state === "running" && !during.paused, "opening Search during a run pauses nothing", JSON.stringify(during));
  await query(p, "theme nord");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(500);
  const held = await p.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), running: document.body.hasAttribute("data-running"), toast: document.getElementById("toast").textContent }));
  chk(held.theme !== "nord" && held.running && /^After this run: Theme: Nord\./.test(held.toast), "a theme chosen during a run waits, and the toast says so", JSON.stringify(held));
  await p.evaluate(() => window.ttFinish());
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 8000 }).catch(() => {});
  const done = await p.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), state: document.getElementById("tt-stage").dataset.state, card: !document.getElementById("tt-results").hidden }));
  chk(done.theme === "nord" && done.state === "done" && done.card, "when the run ends it is made, and the results card stays", JSON.stringify(done));
  /* Starting a test acts at once, even during a run. */
  await p.evaluate(() => window.ttRestart());
  await ready(p);
  await p.waitForTimeout(400);
  await p.click("#tt-text");
  const t2 = await targetText(p);
  await p.keyboard.type(t2.slice(0, 4), { delay: 60 });
  await openSearch(p);
  await query(p, "words 25");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(900);
  const now = await p.evaluate(() => ({ mode: document.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]')?.dataset.modeRow, running: document.body.hasAttribute("data-running") }));
  chk(now.mode === "words" && !now.running, "starting a test during a run acts at once", JSON.stringify(now));
  await ctx.close();
}

/* ---------------------------------------------------------------- H */
console.log("\nH. keyboard and screen reader");
{
  const { p, ctx } = await fresh();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  /* Ctrl K from your picture, the header's one tool since release 200. */
  await p.focus("#section-button-you");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(200);
  await commandsIn(p);
  await p.fill(".site-search__input", "");
  await p.keyboard.type("hide mistakes", { delay: 30 });
  await p.waitForTimeout(900);
  /* The count is said once the titles have answered (they load at the first key). */
  await p.waitForFunction(() => /^\d+ results?$/.test(document.querySelector("#site-search [role=status]").textContent), null, { timeout: 8000 }).catch(() => {});
  const s = await p.evaluate(() => {
    const i = document.querySelector(".site-search__input");
    const opts = [...document.querySelectorAll("#site-search [role=option]")];
    const cmd = opts.find((o) => o.hasAttribute("data-cmd"));
    return {
      role: i.getAttribute("role"), controls: document.getElementById(i.getAttribute("aria-controls"))?.getAttribute("role"), expanded: i.getAttribute("aria-expanded"),
      active: i.getAttribute("aria-activedescendant"), first: opts[0] && opts[0].id, cmdRole: cmd && cmd.getAttribute("role"), cmdTab: cmd && cmd.tabIndex, cmdSel: cmd && cmd.getAttribute("aria-selected"),
      tabbable: opts.filter((o) => o.tabIndex >= 0).length, status: document.querySelector("#site-search [role=status]").textContent, focus: document.activeElement.className,
    };
  });
  chk(s.role === "combobox" && s.controls === "listbox" && s.expanded === "true", "the field is still a combobox over a listbox, expanded", JSON.stringify(s));
  chk(s.cmdRole === "option" && s.cmdTab === -1 && s.tabbable === 0 && s.active === s.first && s.cmdSel === "true", "a command is an option, out of the Tab order, highlighted by aria-activedescendant", JSON.stringify(s));
  chk(/^\d+ results?$/.test(s.status), "the status counts the results, commands among them", s.status);
  await p.keyboard.press("ArrowDown");
  const moved = await p.evaluate(() => ({ active: document.querySelector(".site-search__input").getAttribute("aria-activedescendant"), focus: document.activeElement.className }));
  chk(moved.active === "site-search-opt-1" && /site-search__input/.test(moved.focus), "Down moves the highlight, focus staying in the field", JSON.stringify(moved));
  await p.keyboard.press("ArrowUp");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ focus: document.activeElement && document.activeElement.id, open: document.getElementById("site-search").open }));
  chk(!after.open && after.focus === "section-button-you", "Enter applies it, and focus goes back to what opened Search", JSON.stringify(after));
  const t = await toastNow(p);
  chk(t.role === "status" && t.undo && t.undo.type === "button", "the toast is a status, and its Undo a button", JSON.stringify(t));
  /* The Undo button can be reached and pressed from the keyboard. */
  await p.focus("#toast .toast__action");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  chk((await profile(p)).preferences.blindMode !== true, "Undo pressed with the keyboard puts it back");
  await ctx.close();
}

/* ---------------------------------------------------------------- I */
console.log("\nI. a phone, and nothing moves");
{
  const { p, ctx } = await fresh(PHONE);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.waitForTimeout(400);
  await p.evaluate(() => { window.__shifts = []; });
  await openSearch(p, "js");
  await p.waitForTimeout(100);
  await p.keyboard.type("dark", { delay: 40 });
  await p.waitForFunction(() => document.querySelectorAll("#site-search [data-cmd]").length > 0, null, { timeout: 10000 }).catch(() => {});
  const fit = await p.evaluate(() => {
    const d = document.getElementById("site-search");
    const rows = [...d.querySelectorAll("[role=option]")];
    return { vw: innerWidth, over: rows.filter((r) => r.getBoundingClientRect().right > innerWidth + 0.5 || r.scrollWidth > r.clientWidth + 1).length, min: Math.min(...rows.map((r) => r.getBoundingClientRect().height)), pageW: document.documentElement.scrollWidth };
  });
  chk(fit.over === 0 && fit.pageW <= fit.vw && fit.min >= 44, "rows fit the phone's width, each at least 44 px tall", JSON.stringify(fit));
  await p.tap("#site-search [data-cmd]");
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 8000 }).catch(() => {});
  chk((await p.evaluate(() => document.documentElement.getAttribute("data-theme"))) === "dark", "a tap applies it");
  const t = await toastNow(p);
  chk(t.undo && t.undo.w >= 44 && t.undo.h >= 44, "Undo is a 44 px target", JSON.stringify(t.undo));
  await p.tap("#toast .toast__action");
  await p.waitForTimeout(400);
  chk((await p.evaluate(() => document.documentElement.getAttribute("data-theme"))) !== "dark", "a tap on Undo puts it back");
  const shifts = await p.evaluate(() => window.__shifts);
  chk(shifts.length === 0, "opening, typing, the commands arriving, applying and closing shifted nothing", JSON.stringify(shifts.slice(0, 3)));
  await ctx.close();
}

/* ---------------------------------------------------------------- * */
console.log("\nthe rest");
chk(/"command-line":\s*"node scripts\/check-command-line\.mjs"/.test(read("package.json")), "npm run command-line runs this gate");
/* By its heading, not its place: newer entries go above it. */
chk(/^## .*[Cc]ommand line/m.test(read("CHANGELOG.md")), "the changelog says so");
chk(/Search is also a command line\./.test(pageSource("src/guide.md")) && /a setting you change there waits until the run ends/.test(pageSource("src/guide.md")), "the guide says what it does, and that a run is left alone");
chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
