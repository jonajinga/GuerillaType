#!/usr/bin/env node
/* The home page as the test, and the mode bar (plans/app.md, 4a and 4b;
   decisions 13 to 19 of 31 October 2026).

     A. The home page and the practice page are the same test: the bar
        sits directly above the text, and every mode is one click away;
        once in a mode, every length for it is one click away. Each click
        starts that test, puts it in the address and remembers it.
     B. The custom value: a number of seconds or words, applied on Enter,
        kept within its limits, shown in the accent with no preset
        checked.
     C. A screen reader hears radio groups (Mode, Seconds, Words, Quote
        length), then Options, a button that shows its panel: two
        switches (Punctuation, Numbers), a named word list, the rules,
        the modifiers and two more switches (Auto-advance and Tape;
        release 80; Pin moved to the Pinned and recent menu in release
        228); each
        radio group is one Tab stop, all before the text; the arrow
        keys move inside a group and choose, and focus stays.
     D. The bar fits a 320 px screen with no sideways scroll, folded into
        one button that says what the test is.
     E. On a phone that button opens a sheet with the same groups as
        large rows; a choice closes it, so do Escape and Back, and Back
        leaves the page where it was.
     F. Memory: a fresh browser starts on 30 seconds, timed; after a
        choice, "/" opens on that test, in the first paint.
     G. While a run is going only the timer or the words left show: the
        bar is gone (and comes back when the run ends), speed and
        accuracy stay hidden unless turned on in Settings. (The header's
        fade with it is check-quiet-header's, release 80.)
     H. The on-screen keyboard is a setting, not a button in the bar (the
        owner's request of 1 November 2026): no button, off by default, and
        shown under the text when Settings turns it on.
     I. Ready at once: with every module blocked, the page still shows
        the text and the cursor, no "Loading" and no blur; on a phone no
        "Tap here" bubble.
     J. No More menu (release 80, H.2): what sets up a test is in
        Options, Auto-advance and Tape as switches after the rules
        and the modifiers; no Quick settings; every row at least 44 px
        tall.
     K. When a run ends the results card takes the text's place, and
        Enter starts the next test.
     L. Tape is a way of showing a test, not a test (decision 16): Options
        offers it for every test but a ranked run (since 1 November
        2026: a quote, a lesson, a drill, a challenge, a book page and a
        poem too, their paragraphs on the one line); one click draws the same words on one line; it is
        remembered and in the first paint before any module loads; a run
        on tape is recorded as the test it is; on a phone it is in the
        sheet; and an old ?mode=tape or ?mode=tape-zen link still opens a
        timed test or zen on tape.
     M. (More, which held the page still while open, went in release 80.)
     N. The address carries the test whole (the owner's decisions of 1
        November 2026): the word list and the extras, on or off, never
        the rules. An address opens that test and stores nothing; a
        choice in the bar keeps them in the address, a toggle stores its
        own choice, and an address from before still opens with the
        visitor's own list and extras.
     O. Test rules: a row of Options, after the word list, names the
        rule level and opens a dialog named Test rules; its switches
        write the profile as Settings does, a change starts the test
        again (the same words if it had not begun) and the row follows;
        the arrow keys move inside a group and Escape closes, back on
        Options. A lesson has no modes, so there the bar holds Options
        alone, with Test rules in it (release 80). Zen sits after a thin line; adaptive and
        letters are chosen from Learn, not here (T). On a
        phone the sheet holds the row, and it opens the same dialog.
     P. The bar is one line at 1024 px, every control in it at least
        44 px tall and wide, and the sheet fits 320 px.
     T. Neither adaptive nor letters is in the chooser or the phone's
        Mode page; at their addresses the button names them (release 192).
     Q. Restart, Pause, End test and sound in the run's own line above
        the text on a computer while a run goes (release 80, H.2, H.3 and
        H.5; before it, the owner's request of 8 November 2026 put Pause
        and End test in the bar), at 768, 800, 900, 1023, 1024, 1280 and
        1440 px, on a timed test, a book page and a lesson, with the mode
        bar shown and hidden: before a run the line holds none of them
        and the bar has Restart; while it goes they show at the line's
        right, in order, named, with tips that are their names, over
        nothing, and the bar holds none of them even when a mouse move
        brings it back; nothing in the bar, the line or the text moves as
        the run starts; Pause pauses and says Resume, a key goes on, End
        test shows the card, and the mode controls are back.
     R. On a phone (under 768 px) the sheet rises from the bottom, the
        full width, as the board's B4 draws it (family B, 23 November
        2026), as high as its rows and no higher at every height
        (release 430, the owner, December 11, 2026; under 800 px of
        height it covered the screen from November 22 until then), with
        Auto-advance and Tape one card of full rows. At 390 by 844 and 360 by
        640, for each mode, a lesson, and with a pin, nothing in it
        scrolls: its title and a 44 px Close at its top, the short choices in grids
        of buttons of one size, in columns, every target 44 px, no label
        wrapped or cut, the current choice marked, focus on it as the
        sheet opens, and Escape closing it with focus back on the mode
        button. From 768 px it still rises from the bottom.

     S. The sheet's Mode page (release 189; the owner's report of November
        28, 2026, "choosing does nothing", on his iPhone, and his approved
        Mode Picker Design). At 390 by 844 with touch: the Mode row is one
        line and names the mode; a press slides in a page of its own with
        Test at its top left, Mode as its title and one column of buttons
        (not links), grouped as the panel is, 44 px each on one line, the
        current one marked; a press on a test, an endless run, a quiz and a
        More mode that reloads each changes the mode and closes the sheet;
        Back and Escape return to the first page, with focus on the Mode
        row; no wrap or sideways scroll at 360, 390 and 430.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-mode-bar.mjs
          (npm run mode-bar; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import { ownKeyboard } from "./lib/own-keyboard.mjs";
import { openOptions } from "./lib/test-bar.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
/* A menu and a sheet ease into place (sheet.css), so where one stands is
   measured when it has come to rest. */
const atRest = (p, id) => p.evaluate((id) => Promise.all(document.getElementById(id).getAnimations().map((a) => a.finished.catch(() => {}))).then(() => true), id);
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`);
}

const browser = await chromium.launch();
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = {
  viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};

const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 15000 });
const surfaceText = (p) => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
const firstTest = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:first-test") || "null"); } catch { return null; } });
const query = (p) => p.evaluate(() => Object.fromEntries(new URLSearchParams(location.search)));
/* The mode in force is the row the Mode list checks (release 193: the
   bar has no test buttons); a length is its checked radio. */
const checked = (p, attr) => p.evaluate((a) => {
  if (a === "data-mode") { const r = document.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]'); return r ? r.dataset.modeRow : null; }
  const el = document.querySelector(`#tt-mode-bar [role="radio"][${a}][aria-checked="true"]`);
  return el ? el.getAttribute(a) : null;
}, attr);
/* Choose a test as a person does on a computer: the Mode button, then
   its row (release 193). */
async function pickMode(p, mode) {
  if (await p.evaluate(() => document.getElementById("tt-mode-panel").hidden)) await p.click("#tt-mode-pick");
  await p.click(`#tt-mode-panel [data-mode-row="${mode}"]`);
}
/* Wait for the test a click asked for to be the one running. */
async function settled(p, fn, arg) {
  await p.waitForFunction(fn, arg, { timeout: 10000 }).catch(() => {});
  await ready(p);
}

/* ── A, B, C, F, G, H, J, K: a desk ─────────────────────────────── */
for (const path of ["/", "/practice/"]) {
  console.log(`\n${path} at 1440x900`);
  const ctx = await browser.newContext(DESK);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + path, { waitUntil: "load" });
  await ready(p);

  // F. A fresh browser: 30 seconds, timed.
  chk(await checked(p, "data-mode") === "time" && await checked(p, "data-duration") === "30", "F. a fresh browser starts on 30 seconds, timed");
  chk(await p.evaluate(() => window.__tt.mode === "time" && window.__tt.duration === 30000), "F. and the engine runs it");

  // A. Where the bar sits.
  const geo = await p.evaluate(() => {
    const bar = document.getElementById("tt-bar").getBoundingClientRect();
    const text = document.getElementById("tt-text").getBoundingClientRect();
    return { barBottom: bar.bottom, textTop: text.top, barTop: bar.top, vh: innerHeight };
  });
  chk(geo.barBottom <= geo.textTop && geo.textTop - geo.barBottom < 90 && geo.barTop > 0 && geo.barTop < geo.vh / 2, "A. the bar sits directly above the text, near the top", JSON.stringify(geo));

  // A. Every mode, one click; the address and the memory follow.
  for (const mode of ["words", "quote", "dialogue", "dictionary", "zen", "time"]) {
    await pickMode(p, mode);
    await settled(p, (m) => window.__tt && window.__tt.mode === m, mode);
    const q = await query(p);
    const mem = await firstTest(p);
    chk(await p.evaluate(() => window.__tt.mode) === mode && q.mode === mode && mem && mem.m === mode, `A. "${mode}" is one click: it runs, it is in the address and remembered`, JSON.stringify({ q, mem }));
  }
  // A. Every length for each mode, one click.
  for (const [mode, attr, values] of [
    ["time", "data-duration", ["15", "30", "60", "120"]],
    ["words", "data-words", ["10", "25", "50", "100"]],
  ]) {
    await pickMode(p, mode).catch(() => {});
    await settled(p, (m) => window.__tt && window.__tt.mode === m, mode);
    const read = (m) => String(m === "time" ? window.__tt.duration / 1000 : window.__tt.wordsTarget);
    for (const v of values) {
      await p.click(`#tt-mode-bar [${attr}="${v}"]`);
      await settled(p, ([m, want]) => window.__tt && String(m === "time" ? window.__tt.duration / 1000 : window.__tt.wordsTarget) === want, [mode, v]);
      const got = await p.evaluate(read, mode);
      const q = await query(p);
      const key = mode === "time" ? "duration" : "words";
      chk(got === v && q[key] === v && await checked(p, attr) === v, `A. ${mode} ${v} is one click, and in the address`, JSON.stringify({ got, q }));
    }
  }
  await pickMode(p, "quote");
  await settled(p, () => window.__tt && window.__tt.mode === "quote");
  for (const v of ["short", "medium", "long", "any"]) {
    const before = await surfaceText(p);
    await p.click(`#tt-mode-bar [data-quote="${v}"]`);
    await p.waitForFunction((b) => {
      const t = [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("");
      return t && t !== b;
    }, before, { timeout: 8000 }).catch(() => {});
    const q = await query(p);
    chk(q.mode === "quote" && q.quote === v && await checked(p, "data-quote") === v, `A. quote ${v} is one click, and in the address`, JSON.stringify(q));
  }
  /* Dialogue (release 82): its lengths, one click each, as a quote's. */
  await pickMode(p, "dialogue");
  await settled(p, () => window.__tt && window.__tt.mode === "dialogue");
  for (const v of ["short", "medium", "long", "any"]) {
    const before = await surfaceText(p);
    await p.click(`#tt-mode-bar [data-dialogue="${v}"]`);
    await p.waitForFunction((b) => {
      const t = [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("");
      return t && t !== b;
    }, before, { timeout: 8000 }).catch(() => {});
    const q = await query(p);
    chk(q.mode === "dialogue" && q.dialogue === v && await checked(p, "data-dialogue") === v, `A. dialogue ${v} is one click, and in the address`, JSON.stringify(q));
  }
  /* Dictionary (release 90): today's word and its lengths, one click
     each, as a quote's. */
  await pickMode(p, "dictionary");
  await settled(p, () => window.__tt && window.__tt.mode === "dictionary");
  for (const v of ["short", "today", "medium", "long", "any"]) {
    const before = await surfaceText(p);
    await p.click(`#tt-mode-bar [data-dictionary="${v}"]`);
    await p.waitForFunction((b) => {
      const t = [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("");
      return t && t !== b;
    }, before, { timeout: 8000 }).catch(() => {});
    const q = await query(p);
    chk(q.mode === "dictionary" && q.dictionary === v && await checked(p, "data-dictionary") === v, `A. dictionary ${v} is one click, and in the address`, JSON.stringify(q));
  }

  // B. The custom value.
  await pickMode(p, "time");
  await settled(p, () => window.__tt && window.__tt.mode === "time");
  await p.fill('.mode-bar__custom[data-custom="duration"]', "45");
  await p.press('.mode-bar__custom[data-custom="duration"]', "Enter");
  await settled(p, () => window.__tt && window.__tt.duration === 45000);
  const cus = await p.evaluate(() => {
    const inp = document.querySelector('.mode-bar__custom[data-custom="duration"]');
    return { dur: window.__tt.duration, value: inp.value, active: inp.dataset.active, presets: document.querySelectorAll('#tt-mode-bar [data-duration][aria-checked="true"]').length };
  });
  chk(cus.dur === 45000 && cus.value === "45" && cus.active === "true" && cus.presets === 0, "B. a custom 45 seconds runs, shown in the accent with no preset checked", JSON.stringify(cus));
  chk((await query(p)).duration === "45" && (await firstTest(p)).d === 45, "B. and is in the address and remembered");
  await p.fill('.mode-bar__custom[data-custom="duration"]', "99999");
  await p.press('.mode-bar__custom[data-custom="duration"]', "Enter");
  await settled(p, () => window.__tt && window.__tt.duration === 99999000);
  chk(await p.evaluate(() => window.__tt.duration) === 99999000, "B. a long time has no upper limit (release 516): 99999 runs as 99,999 seconds");
  await pickMode(p, "words");
  await settled(p, () => window.__tt && window.__tt.mode === "words");
  await p.fill('.mode-bar__custom[data-custom="words"]', "7");
  await p.press('.mode-bar__custom[data-custom="words"]', "Enter");
  await settled(p, () => window.__tt && window.__tt.wordsTarget === 7);
  const seven = (await surfaceText(p)).trim().split(/\s+/).length;
  chk(seven === 7 && (await query(p)).words === "7", "B. a custom 7 words is a test of seven words", `${seven} words`);

  // C. Roles, the Tab order and the arrows.
  const roles = await p.evaluate(() => {
    /* The tests' own groups: the choices of an endless run, a quiz, mental math, Morse code (releases 182 to 184) and Number pad (release 217) are checked by their own gates. */
    const groups = [...document.querySelectorAll('#tt-mode-bar [role="radiogroup"]:not([data-group="variant"]):not([data-group^="quiz"]):not([data-group^="math"]):not([data-group^="morse"]):not([data-group^="pad"])')].map((g) => ({
      name: document.getElementById(g.getAttribute("aria-labelledby"))?.textContent.trim(),
      radios: g.querySelectorAll('[role="radio"]').length,
      stops: [...g.querySelectorAll('[role="radio"]')].filter((r) => r.tabIndex === 0).length,
      checkedOk: [...g.querySelectorAll('[role="radio"]')].every((r) => ["true", "false"].includes(r.getAttribute("aria-checked"))),
    }));
    const extras = document.querySelector('#tt-options-panel [data-group="extras"]');
    const toggles = extras ? [...extras.querySelectorAll('button[role="switch"]')].map((b) => b.getAttribute("aria-checked")) : [];
    const options = document.getElementById("tt-options"), panel = document.getElementById("tt-options-panel");
    const sel = document.getElementById("tt-wordlist");
    const selName = sel && document.getElementById(sel.getAttribute("aria-labelledby"))?.textContent.trim();
    const input = document.getElementById("tt-input");
    const before = [...document.querySelectorAll("#tt-bar button, #tt-bar input, #tt-bar select")].every((el) => el.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING);
    const custom = [...document.querySelectorAll(".mode-bar__custom")].map((i) => i.getAttribute("aria-label"));
    return { groups, extrasName: extras && [...extras.querySelectorAll(".glist__label")].map((l) => l.textContent.trim()).join(", "), toggles, selName, before, custom,
      options: { expanded: options.getAttribute("aria-expanded"), controls: options.getAttribute("aria-controls"), hidden: panel.hidden, name: panel.getAttribute("aria-label"), says: options.innerText.replace(/\s+/g, " ").trim() } };
  });
  chk(JSON.stringify(roles.groups.map((g) => g.name)) === JSON.stringify(["Seconds", "Words", "Quote length", "Dialogue length", "Dictionary entry"]), "C. five radio groups: Seconds, Words, Quote length, Dialogue length (release 82), Dictionary entry (release 90); the mode is the Mode button's (release 193)", JSON.stringify(roles.groups));
  chk(roles.groups.every((g) => g.radios >= 4 && g.stops === 1 && g.checkedOk), "C. each is one Tab stop, and every option says whether it is checked");
  chk(roles.extrasName === "Punctuation, Numbers" && roles.toggles.length === 2 && roles.toggles.every((t) => t === "true" || t === "false"), "C. punctuation and numbers are two named switches", JSON.stringify(roles));
  chk(roles.options.expanded === "false" && roles.options.controls === "tt-options-panel" && roles.options.hidden && roles.options.name === "Options" && /^Options ?English 1k$/.test(roles.options.says), "C. Options is a button that says its panel is closed, and names the word list", JSON.stringify(roles.options));
  {
    await p.click("#tt-options");
    const open = await p.evaluate(() => { const panel = document.getElementById("tt-options-panel"); const rows = [...panel.querySelectorAll(".glist__row")].filter((r) => r.offsetParent); return { shown: !panel.hidden, expanded: document.getElementById("tt-options").getAttribute("aria-expanded"), rows: rows.map((r) => r.querySelector(".glist__label").textContent.trim()), minH: Math.min(...rows.map((r) => r.getBoundingClientRect().height)), right: panel.getBoundingClientRect().right, vw: innerWidth }; });
    chk(open.shown && open.expanded === "true" && open.rows.join(", ") === "Punctuation, Numbers, Word list, Rules, Modifiers, Auto-advance, Tape, Tags, Save results" && open.minH >= 43.99 && open.right <= open.vw, "C. a press opens it: punctuation, numbers, the word list, the rules, the modifiers, then Auto-advance and Tape (release 80), Tags and Save results (release 517), each row 44 px or more; no pins and no Pin (release 228)", JSON.stringify(open));
    await p.keyboard.press("Escape");
    const shut = await p.evaluate(() => ({ hidden: document.getElementById("tt-options-panel").hidden, focus: document.activeElement && document.activeElement.id }));
    chk(shut.hidden && shut.focus === "tt-options", "C. Escape closes it, back on the button", JSON.stringify(shut));
    await p.click("#tt-options");
    await p.mouse.click(700, 600);
    chk(await p.evaluate(() => document.getElementById("tt-options-panel").hidden), "C. and so does a press outside it");
    /* Alone at the left of the bar, as in a ranked run, the panel opens to
       the right, inside the window (the owner's screenshot, December 22,
       2026). */
    const mode = await p.evaluate(() => { const b = document.getElementById("tt-mode-bar"), m = b.dataset.mode; b.dataset.mode = ""; return m; });
    await p.click("#tt-options");
    await atRest(p, "tt-options-panel");
    const alone = await p.evaluate(() => {
      const b = document.getElementById("tt-options").getBoundingClientRect(), r = document.getElementById("tt-options-panel").getBoundingClientRect();
      return { button: [b.left, b.bottom], panel: [r.left, r.top, r.right], wide: innerWidth };
    });
    chk(alone.panel[0] >= 0 && alone.panel[2] <= alone.wide && Math.abs(alone.panel[0] - alone.button[0]) <= 1 && alone.panel[1] - alone.button[1] >= 0 && alone.panel[1] - alone.button[1] <= 12,
      "C. alone in the bar, Options opens its panel under itself, inside the window", JSON.stringify(alone));
    await p.keyboard.press("Escape");
    await p.evaluate((m) => { document.getElementById("tt-mode-bar").dataset.mode = m; }, mode);
  }
  chk(roles.selName === "Word list" && roles.custom.every((n) => /^Custom /.test(n || "")), "C. the word list and the custom fields have names", JSON.stringify(roles));
  chk(roles.before, "C. every control of the bar comes before the text in the Tab order");
  /* C. The Mode button (release 193, the owner's answer A of November
     28, 2026): the bar's first control names the test and opens the list
     of every mode under it, the tests first, then More modes' groups, in
     two columns of one-line rows 32 to 36 px tall, a check on the
     current one; the arrows move, Enter chooses and closes with focus
     back on the button, Escape closes it the same way. */
  const btn = await p.evaluate(() => {
    const b = document.getElementById("tt-mode-pick"), bar = document.getElementById("tt-mode-bar");
    const first = [...bar.querySelectorAll("button, input, select")].find((el) => el.offsetParent);
    return { shown: !!b.offsetParent, first: first && first.id, name: document.getElementById("tt-mode-pick-name").textContent.trim(), says: b.getAttribute("aria-label"), expanded: b.getAttribute("aria-expanded"), controls: b.getAttribute("aria-controls"), segmented: bar.querySelectorAll("[data-mode]").length, h: Math.round(b.getBoundingClientRect().height) };
  });
  chk(btn.shown && btn.first === "tt-mode-pick" && btn.name === "Words" && btn.says === "Mode: Words. Every mode" && btn.expanded === "false" && btn.controls === "tt-mode-panel" && btn.segmented === 0 && btn.h >= 44, "C. the bar starts with one Mode button that names the test, and has no row of test buttons", JSON.stringify(btn));
  await p.focus("#tt-mode-pick");
  await p.keyboard.press("ArrowDown");
  await atRest(p, "tt-mode-panel");
  const list = await p.evaluate(() => {
    const panel = document.getElementById("tt-mode-panel"), b = document.getElementById("tt-mode-pick");
    const rows = [...panel.querySelectorAll("a[data-mode-row]")];
    const lefts = new Set(rows.map((r) => Math.round(r.getBoundingClientRect().left)));
    const cur = rows.filter((r) => r.getAttribute("aria-current") === "true");
    const icon = (r) => getComputedStyle(r.querySelector(".icon")).visibility;
    const pr = panel.getBoundingClientRect(), br = b.getBoundingClientRect();
    return {
      open: !panel.hidden, expanded: b.getAttribute("aria-expanded"), focus: document.activeElement && document.activeElement.dataset.modeRow,
      first: rows.slice(0, 6).map((r) => r.dataset.modeRow).join(" "), groups: [...panel.querySelectorAll(".mode-pick__title")].map((t) => t.textContent.trim()),
      cols: lefts.size, heights: [...new Set(rows.map((r) => Math.round(r.getBoundingClientRect().height)))],
      oneLine: rows.every((r) => { const n = r.querySelector(".mode-pick__rowname"); return n.scrollWidth <= n.clientWidth + 1 && r.getBoundingClientRect().height < 40; }),
      current: cur.map((r) => r.dataset.modeRow), checkShown: cur.length === 1 && icon(cur[0]) === "visible" && rows.filter((r) => r !== cur[0]).every((r) => icon(r) === "hidden"),
      under: pr.top >= br.bottom - 1 && pr.right <= innerWidth && pr.bottom <= innerHeight + 1, inside: panel.scrollWidth <= panel.clientWidth + 1,
    };
  });
  chk(list.open && list.expanded === "true" && list.focus === "words", "C. Down on the Mode button opens the list, at the current test", JSON.stringify(list));
  chk(list.first === "time words quote dialogue dictionary zen" && list.groups[0] === "Tests" && list.groups.length >= 5, "C. the tests come first, Time to Zen, then More modes' groups", JSON.stringify({ first: list.first, groups: list.groups }));
  chk(list.cols === 2 && list.heights.every((h) => h >= 32 && h <= 36) && list.oneLine && list.under && list.inside, "C. two columns under the button, every row one line, 32 to 36 px with a mouse, within the window", JSON.stringify(list));
  chk(JSON.stringify(list.current) === '["words"]' && list.checkShown, "C. a check on the current test, and on no other row", JSON.stringify(list.current));
  await p.keyboard.press("ArrowDown");
  const moved = await p.evaluate(() => document.activeElement && document.activeElement.dataset.modeRow);
  await p.keyboard.press("ArrowUp");
  await p.keyboard.press("ArrowUp");
  const up = await p.evaluate(() => document.activeElement && document.activeElement.dataset.modeRow);
  await p.keyboard.press("ArrowRight");
  const right = await p.evaluate(() => { const a = document.activeElement, t = document.querySelector('#tt-mode-panel [data-mode-row="time"]'); return { id: a && a.dataset.modeRow, other: !!a && a.getBoundingClientRect().left > t.getBoundingClientRect().right }; });
  await p.keyboard.press("ArrowLeft");
  const back = await p.evaluate(() => document.activeElement && document.activeElement.dataset.modeRow);
  chk(moved === "quote" && up === "time" && right.other && back === "time", "C. Down and Up move a row, Right and Left go to the other column and back", JSON.stringify({ moved, up, right, back }));
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await settled(p, () => window.__tt && window.__tt.mode === "quote");
  await p.waitForTimeout(300);
  const chose = await p.evaluate(() => ({ mode: window.__tt.mode, open: !document.getElementById("tt-mode-panel").hidden, focus: document.activeElement && document.activeElement.id, name: document.getElementById("tt-mode-pick-name").textContent.trim(), q: new URLSearchParams(location.search).get("mode") }));
  chk(chose.mode === "quote" && !chose.open && chose.focus === "tt-mode-pick" && chose.name === "Quote" && chose.q === "quote", "C. Enter chooses the row: the list closes, the test runs and is in the address, and focus is back on the button", JSON.stringify(chose));
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Escape");
  const esc = await p.evaluate(() => ({ open: !document.getElementById("tt-mode-panel").hidden, focus: document.activeElement && document.activeElement.id, expanded: document.getElementById("tt-mode-pick").getAttribute("aria-expanded"), mode: window.__tt.mode }));
  chk(!esc.open && esc.focus === "tt-mode-pick" && esc.expanded === "false" && esc.mode === "quote", "C. Escape closes it, back on the button, and the test stays", JSON.stringify(esc));
  await p.click("#tt-mode-pick");
  await p.mouse.click(700, 700);
  chk(await p.evaluate(() => document.getElementById("tt-mode-panel").hidden), "C. and so does a press outside it");
  await pickMode(p, "words");
  await settled(p, () => window.__tt && window.__tt.mode === "words");
  chk(await p.evaluate(() => document.getElementById("tt-mode-panel").hidden && document.getElementById("tt-mode-pick-name").textContent.trim() === "Words"), "C. a press on a row chooses it and closes the list");
  await p.click('#tt-mode-bar [data-words="25"]');
  await settled(p, () => window.__tt && window.__tt.wordsTarget === 25);
  await p.focus('#tt-mode-bar [data-words][aria-checked="true"]');
  await p.keyboard.press("ArrowRight");
  await settled(p, () => window.__tt && window.__tt.wordsTarget === 50);
  const wArrow = await p.evaluate(() => ({ focus: document.activeElement.dataset.words, words: window.__tt.wordsTarget }));
  chk(wArrow.focus === "50" && wArrow.words === 50, "C. in a group of lengths, Right moves to the next, chooses it, and focus stays", JSON.stringify(wArrow));
  await p.keyboard.press("ArrowLeft");
  await settled(p, () => window.__tt && window.__tt.wordsTarget === 25);
  chk(await p.evaluate(() => document.activeElement.dataset.words) === "25", "C. Left moves back");
  await p.keyboard.press("Tab");
  chk(await p.evaluate(() => document.activeElement.classList.contains("mode-bar__custom")), "C. Tab goes on to the custom field");

  // F. Memory: the home page opens on the chosen test, in the first paint.
  await pickMode(p, "words").catch(() => {});
  await p.click('#tt-mode-bar [data-words="50"]');
  await settled(p, () => window.__tt && window.__tt.wordsTarget === 50);
  await p.route("**/assets/js/**", (r) => r.abort());
  await p.goto(B + "/", { waitUntil: "load" });
  const early = await p.evaluate(() => ({
    mode: document.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]')?.dataset.modeRow,
    name: document.getElementById("tt-mode-pick-name").textContent.trim(),
    words: document.querySelector('#tt-mode-bar [data-words][aria-checked="true"]')?.dataset.words,
    count: [...document.querySelectorAll("#tt-text .tt-word")].length,
    summary: document.getElementById("tt-mode-summary-text").textContent,
  }));
  chk(early.mode === "words" && early.name === "Words" && early.words === "50" && early.count === 50 && early.summary === "Words · 50", "F. \"/\" opens on the test chosen last, before any module loads", JSON.stringify(early));
  await p.unroute("**/assets/js/**");

  // I. Ready at once, with every module blocked.
  await p.evaluate(() => localStorage.removeItem("tt:first-test"));
  await p.route("**/assets/js/**", (r) => r.abort());
  await p.goto(B + path, { waitUntil: "load" });
  const first = await p.evaluate(() => {
    const caret = document.querySelector("#tt-text .tt-caret");
    const text = document.getElementById("tt-text");
    return {
      chars: document.querySelectorAll("#tt-text .tt-char").length,
      caret: !!caret && getComputedStyle(caret).display !== "none" && caret.getBoundingClientRect().height > 0,
      hint: document.getElementById("tt-hint").textContent,
      filter: getComputedStyle(text).filter,
      focused: document.activeElement && document.activeElement.id,
    };
  });
  chk(first.chars > 100 && first.caret, "I. with every module blocked, the text and the cursor are on screen", JSON.stringify(first));
  chk(!/loading/i.test(first.hint) && (first.filter === "none" || first.filter === ""), "I. no \"Loading\" and no blur", JSON.stringify(first));
  chk(first.focused === "tt-input", "I. and the text has the keyboard", first.focused);
  await p.unroute("**/assets/js/**");
  // I. Keys typed before the modules are ready are typed into the test.
  await p.route("**/assets/js/pages/practice-boot.js*", async (r) => { await new Promise((res) => setTimeout(res, 1500)); await r.continue(); });
  await p.goto(B + path, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char");
  const pre = await surfaceText(p);
  await p.keyboard.type(pre.slice(0, 6), { delay: 60 });
  await ready(p);
  await p.waitForTimeout(200);
  const typed = await p.evaluate(() => ({ cursor: window.__tt.cursor, running: window.__tt.running, same: window.__tt.target }));
  chk(typed.cursor === 6 && typed.running && typed.same.startsWith(pre.slice(0, 20)), "I. keys typed before the page's script loaded count, in the same words", JSON.stringify({ cursor: typed.cursor, running: typed.running }));
  await p.keyboard.press("Escape");
  // And an Escape pressed that early ends the run, as it always does.
  await p.goto(B + path, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char");
  await p.keyboard.type((await surfaceText(p)).slice(0, 2), { delay: 60 });
  await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
  chk(await p.evaluate(() => !document.getElementById("tt-results").hidden && /Too short to count/.test(document.getElementById("tt-results").textContent)), "I. an Escape pressed before then ends the run too");
  await p.unroute("**/assets/js/pages/practice-boot.js*");

  // G. During a run.
  await p.goto(B + path + "?mode=time&duration=15", { waitUntil: "load" });
  await ready(p);
  const t = await surfaceText(p);
  await p.keyboard.type(t.slice(0, 8), { delay: 60 });
  await p.waitForTimeout(250);
  const during = await p.evaluate(() => {
    const bar = document.getElementById("tt-bar");
    const live = document.getElementById("tt-live");
    const vis = (el) => el && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden";
    const metric = (k) => live.querySelector(`.live-stats__metric--${k}`);
    return {
      running: document.body.hasAttribute("data-running"),
      barOpacity: getComputedStyle(bar).opacity, barPointer: getComputedStyle(bar).pointerEvents,
      time: vis(live) && vis(metric("time")), timeText: metric("time").textContent.replace(/\s+/g, " ").trim(),
      wpm: vis(metric("wpm")), acc: vis(metric("acc")),
    };
  });
  chk(during.running && during.barOpacity === "0" && during.barPointer === "none", "G. while a run is going the bar is gone", JSON.stringify(during));
  chk(during.time && /seconds left/.test(during.timeText) && !during.wpm && !during.acc, "G. only the timer shows above the text", JSON.stringify(during));
  await p.mouse.move(400, 300);
  await p.mouse.move(420, 320);
  await p.waitForTimeout(250);
  chk(await p.evaluate(() => getComputedStyle(document.getElementById("tt-bar")).opacity) === "1", "G. a mouse move brings the bar back");
  await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(250);
  chk(await p.evaluate(() => !document.body.hasAttribute("data-running") && getComputedStyle(document.getElementById("tt-bar")).opacity === "1"), "G. and when the run ends it is back");
  await p.goto(B + path + "?mode=words&words=10", { waitUntil: "load" });
  await ready(p);
  await p.keyboard.type((await surfaceText(p)).split(" ")[0] + " ", { delay: 60 });
  await p.waitForTimeout(200);
  const left = await p.evaluate(() => document.querySelector("#tt-live .live-stats__metric--time").textContent.replace(/\s+/g, " ").trim());
  chk(left === "9 words left", "G. a word test shows the words left", left);
  await p.keyboard.press("Escape");

  // G. A timed test never runs out of words (120 seconds, a custom hour).
  await p.goto(B + path + "?mode=time&duration=120", { waitUntil: "load" });
  await ready(p);
  const grown = await p.evaluate(() => {
    const e = window.__tt;
    const before = e.target.split(" ").length;
    // Type straight into the engine until twenty characters are left.
    const upto = e.target.length - 20;
    for (let i = 0; i < upto; i++) e.onChar(e.target[i]);
    return { before, after: e.target.split(" ").length };
  });
  chk(grown.after > grown.before, "G. a timed test adds words as the cursor nears the end", JSON.stringify(grown));
  await p.keyboard.press("Escape");

  // H. The on-screen keyboard is a setting, not a button in the bar
  //    (the owner's request of 1 November 2026).
  await p.goto(B + path + "?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  const kb0 = await p.evaluate(() => ({ button: !!document.getElementById("tt-keyboard"), shown: !document.getElementById("tt-live-keyboard").hidden,
    actions: [...document.querySelectorAll("#tt-bar .test-bar__actions > *")].map((e) => e.id || e.className) }));
  chk(!kb0.button && !kb0.shown, "H. no keyboard button in the bar, and no keyboard by default", JSON.stringify(kb0));
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.showVirtualKeyboard = true; return pr; }); });
  await p.reload({ waitUntil: "load" });
  await ready(p);
  const kb1 = await p.evaluate(() => !document.getElementById("tt-live-keyboard").hidden);
  chk(kb1, "H. turned on in Settings (showVirtualKeyboard), the keyboard shows under the text", String(kb1));
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences.showVirtualKeyboard = false; return pr; }); });
  await p.reload({ waitUntil: "load" });
  await ready(p);

  // I2. The word list, open, looks like the header's menus (the owner's
  //     request of 1 November 2026): a customizable select, a tinted
  //     panel with no border, the chosen list in bold.
  {
    const look = await p.evaluate(() => {
      const sel = document.getElementById("tt-wordlist");
      if (!CSS.supports("appearance", "base-select")) return { skip: true };
      const panel = getComputedStyle(sel, "::picker(select)");
      const cur = sel.options[sel.selectedIndex];
      return { app: getComputedStyle(sel).appearance, bg: panel.backgroundColor, border: panel.borderTopWidth,
        want: getComputedStyle(document.querySelector(".section-panel")).backgroundColor, bold: Number(getComputedStyle(cur).fontWeight) };
    });
    chk(look.skip || (look.app === "base-select" && look.bg === look.want && look.border === "0px" && look.bold >= 600),
      "I2. the word list opens as a panel like the header's menus", JSON.stringify(look));
  }
  /* I3. In its row of Options the word list is at the right, on the
     row's center line: the row is a <label>, and the site's label rule
     gave it a bottom margin (an owner's report of 1 November 2026). */
  {
    await openOptions(p);
    const line = await p.evaluate(() => {
      const mid = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
      const sel = document.getElementById("tt-wordlist"), row = sel.closest("label"), name = row.querySelector(".glist__label");
      return { sel: mid(sel), name: mid(name), margin: getComputedStyle(row).marginBottom, right: sel.getBoundingClientRect().left > name.getBoundingClientRect().left };
    });
    chk(Math.abs(line.sel - line.name) <= 1.5 && line.margin === "0px" && line.right, "I3. the word list sits at the right of its row, on the row's center line", JSON.stringify(line));
    await p.keyboard.press("Escape");
  }

  // J. No More menu (release 80, H.2): what sets up a test is in
  //    Options, as switches.
  await openOptions(p);
  const menu = await p.evaluate(() => {
    const panel = document.getElementById("tt-options-panel");
    const rows = [...panel.querySelectorAll('[data-group="setup"] .glist__row')].filter((i) => i.getClientRects().length);
    return {
      more: !!document.getElementById("tt-more") || !!document.getElementById("tt-more-menu"),
      shown: rows.map((i) => `${i.getAttribute("role")}:${i.querySelector(".glist__label").textContent.trim()}`),
      minH: Math.min(...rows.map((i) => i.getBoundingClientRect().height)),
      quick: !!document.querySelector("#tt-qs, .qs-item"),
    };
  });
  chk(!menu.more, "J. the test bar has no More menu", JSON.stringify(menu));
  chk(JSON.stringify(menu.shown) === JSON.stringify(["switch:Auto-advance", "switch:Tape", "null:Tags", "switch:Save results"]), "J. Options holds Auto-advance and Tape, each a switch, Tags, which opens its dialog, and Save results, a switch (release 517); Pin is in the Pinned and recent menu (release 228)", menu.shown.join(", "));
  chk(!menu.quick && menu.minH >= 43.99, "J. no Quick settings, and every row is 44 px or more", JSON.stringify({ quick: menu.quick, minH: menu.minH }));
  await p.keyboard.press("Escape");

  // K. The results take the text's place; Enter starts the next test.
  await p.goto(B + path + "?mode=words&words=10", { waitUntil: "load" });
  await ready(p);
  const textTop = await p.evaluate(() => document.getElementById("tt-text").getBoundingClientRect().top + scrollY);
  const words10 = await surfaceText(p);
  for (const ch of words10) await p.keyboard.type(ch, { delay: 45 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 10000 });
  await p.waitForTimeout(600);
  const res = await p.evaluate(() => ({
    textShown: getComputedStyle(document.getElementById("tt-text")).display !== "none",
    cardTop: document.getElementById("tt-results").getBoundingClientRect().top + scrollY,
  }));
  chk(!res.textShown && Math.abs(res.cardTop - textTop) < 120, "K. the results card takes the text's place", JSON.stringify({ ...res, textTop }));
  /* A ranked run's lines (lb/verified.js, pages/ranked-run.js), as they are
     written there: each on the card's axis, Verified level with its line. */
  const lines = await p.evaluate(() => {
    const card = document.getElementById("tt-results");
    const box = document.createElement("div");
    box.className = "ranked-result";
    box.innerHTML = '<p class="ranked-result__verdict" data-accepted="1"><a class="ranked-result__verified" href="#"><svg viewBox="0 0 24 24"></svg><span>Verified</span></a> <span>Posted to the daily board.</span></p><p class="ranked-result__rating">+12 to your rating, your 28th best run.</p>';
    (card.matches(".results--run") ? card : card.querySelector(".results--run") || card).prepend(box);
    const text = (el) => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return { mid: (b.left + b.right) / 2, bottom: b.bottom }; };
    const c = box.getBoundingClientRect(), spans = box.querySelectorAll("p span");
    const out = { axis: (c.left + c.right) / 2, verdict: text(box.querySelector(".ranked-result__verdict")).mid, rating: text(box.querySelector(".ranked-result__rating")).mid, level: text(spans[0]).bottom - text(spans[1]).bottom };
    box.remove();
    return out;
  });
  chk(Math.abs(lines.verdict - lines.axis) <= 2 && Math.abs(lines.rating - lines.axis) <= 2 && Math.abs(lines.level) <= 1.5, "K. a ranked run's lines stand on the card's axis, Verified level with the rest", JSON.stringify(lines));
  await p.waitForTimeout(800);
  await p.focus("#tt-results").catch(() => {});
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.getElementById("tt-results").hidden && window.__tt && window.__tt.cursor === 0, null, { timeout: 8000 }).catch(() => {});
  chk(await p.evaluate(() => document.getElementById("tt-results").hidden && getComputedStyle(document.getElementById("tt-text")).display !== "none"), "K. Enter starts the next test in the same place");

  chk(errs.length === 0, `${path}: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* ── D: 320 px ─────────────────────────────────────────────────── */
for (const path of ["/", "/practice/"]) {
  const ctx = await browser.newContext({ ...PHONE, viewport: { width: 320, height: 640 } });
  const p = await ctx.newPage();
  await p.goto(B + path, { waitUntil: "load" });
  await ready(p);
  const fit = await p.evaluate(() => {
    const bar = document.getElementById("tt-bar").getBoundingClientRect();
    const sum = document.getElementById("tt-mode-summary");
    return {
      scroll: document.scrollingElement.scrollWidth, vw: innerWidth,
      barRight: bar.right, barHeight: bar.height,
      summary: getComputedStyle(sum).display !== "none" ? document.getElementById("tt-mode-summary-text").textContent : null,
      whole: (() => { const t = document.getElementById("tt-mode-summary-text"); return t.scrollWidth <= t.clientWidth + 1; })(),
      actions: [...document.querySelectorAll(".test-bar__actions .test-bar__btn")].map((b) => Math.round(b.getBoundingClientRect().right)),
    };
  });
  chk(fit.scroll <= fit.vw && fit.barRight <= fit.vw && fit.actions.every((r) => r <= fit.vw), `D. ${path} at 320 px: the bar fits, with no sideways scroll`, JSON.stringify(fit));
  chk(fit.summary === "Time · 30 s" && fit.whole && fit.barHeight <= 60, `D. ${path}: one line, folded into "Time · 30 s", shown in full`, JSON.stringify(fit));
  await ctx.close();
}

/* ── E: the phone sheet ────────────────────────────────────────── */
for (const path of ["/", "/practice/"]) {
  console.log(`\n${path} on a phone`);
  const ctx = await browser.newContext(PHONE);
  await ownKeyboard(ctx, B);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + path, { waitUntil: "load" });
  await ready(p);
  const bubble = await p.evaluate(() => {
    const pr = document.querySelector("#tt-stage .tt-focus-prompt");
    return { prompt: pr && getComputedStyle(pr).display !== "none" ? pr.textContent : "", shown: pr ? pr.innerText.trim() : "", filter: getComputedStyle(document.getElementById("tt-text")).filter, caret: getComputedStyle(document.querySelector("#tt-text .tt-caret")).display };
  });
  chk(/^Tap to type$/.test(bubble.prompt.replace(/^Click or press a key to start/, "")) && bubble.shown === "Tap to type", "I. on a phone nobody has typed on, the line above the text says to tap the words", JSON.stringify(bubble));
  chk((bubble.filter === "none" || !bubble.filter) && bubble.caret !== "none", "I. and there is no blur, and the cursor shows", JSON.stringify(bubble));
  await p.tap("#tt-text");
  await p.waitForTimeout(200);
  chk(await p.evaluate(() => document.activeElement && document.activeElement.id === "tt-input"), "I. one tap on the text gives it the keyboard");
  chk(await p.evaluate(() => getComputedStyle(document.querySelector("#tt-stage .tt-focus-prompt")).display === "none"), "I. and the line that said so is gone");
  /* Once a run has begun on this phone, it does not say so again. */
  await p.evaluate(() => localStorage.setItem("tt:tapped", "1"));
  await p.reload({ waitUntil: "load" });
  await ready(p);
  chk(await p.evaluate(() => getComputedStyle(document.querySelector("#tt-stage .tt-focus-prompt")).display === "none"), "I. a phone that has typed is not told again");
  await p.evaluate(() => document.activeElement.blur());

  const isOpen = () => p.evaluate(() => document.getElementById("tt-mode-sheet").open);
  await p.tap("#tt-mode-summary");
  await atRest(p, "tt-mode-sheet");
  const sheet = await p.evaluate(() => {
    const s = document.getElementById("tt-mode-sheet");
    const opts = [...s.querySelectorAll(".mode-bar__opt")].filter((o) => o.offsetParent);
    return { open: s.open, inside: !!s.querySelector("#tt-mode-bar"), rows: opts.length, minH: Math.min(...opts.map((o) => o.getBoundingClientRect().height)), bottom: Math.round(s.getBoundingClientRect().bottom), vh: innerHeight, expanded: document.getElementById("tt-mode-summary").getAttribute("aria-expanded") };
  });
  chk(sheet.open && sheet.inside && sheet.expanded === "true", "E. the button opens the sheet with the mode bar in it", JSON.stringify(sheet));
  /* Release 187 (the owner's screenshots of November 28, 2026): the sheet
     holds the Mode row, not the grid of eight tests, so the visible
     rows are the Mode button and the time's choices, not ten or more. */
  chk(sheet.rows >= 5 && sheet.minH >= 44 - 0.01 && Math.abs(sheet.bottom - sheet.vh) <= 2, "E. large rows, rising from the bottom", JSON.stringify(sheet));
  const r187 = await p.evaluate(() => {
    const s = document.getElementById("tt-mode-sheet");
    const pick = s.querySelector("#tt-mode-pick"), grid = s.querySelector('[data-group="mode"]');
    return { pick: !!pick && pick.offsetParent !== null, name: pick ? pick.querySelector("#tt-mode-pick-name").textContent : "", grid: !!grid && getComputedStyle(grid).display !== "none" };
  });
  chk(r187.pick && r187.name === "Time" && !r187.grid, "E. release 187: the sheet's first choice is the Mode row, naming the test, and no grid of tests", JSON.stringify(r187));
  /* Release 187: a test is chosen from the Mode row. Release 189 (the
     owner's report of November 28, 2026, "choosing does nothing", and his
     approved Mode Picker Design): the row opens the sheet's Mode page, and
     a test is a button on it (section S). */
  await p.tap("#tt-mode-sheet #tt-mode-pick");
  await p.waitForTimeout(400);
  await p.tap('#tt-mode-sheet #tt-mode-page [data-mode-row="words"]');
  await p.waitForTimeout(700);
  await ready(p);
  chk(!(await isOpen()) && (await query(p)).mode === "words" && await p.evaluate(() => document.getElementById("tt-mode-summary-text").textContent) === "Words · 25", "E. a choice closes it, starts that test, and the button says so", JSON.stringify(await query(p)));
  chk(await p.evaluate(() => !!document.querySelector("#tt-mode-slot #tt-mode-bar")), "E. the mode bar is back in its place");
  await p.tap("#tt-mode-summary");
  await p.waitForTimeout(250);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(400);
  chk(!(await isOpen()), "E. Escape closes it");
  const before = p.url();
  await p.tap("#tt-mode-summary");
  await p.waitForTimeout(300);
  chk(await isOpen(), "E. it opens again");
  await p.goBack();
  await p.waitForTimeout(500);
  chk(!(await isOpen()) && p.url() === before, "E. Back closes it, and the page stays where it was", `${before} -> ${p.url()}`);
  chk(errs.length === 0, `${path} on a phone: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* ── L: tape, a way of showing a test ───────────────────────────── */
{
  console.log("\nL. Tape as a display option, at 1440x900");
  const ctx = await browser.newContext(DESK);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const tapeState = () => p.evaluate(() => {
    const tx = document.getElementById("tt-text");
    const item = document.getElementById("tt-tape");
    const tops = new Set([...tx.querySelectorAll(".tt-char")].slice(0, 80).map((c) => Math.round(c.getBoundingClientRect().top)));
    let pref = null;
    try { const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null"); const a = ps.find((x) => x.id === id) || ps[0]; pref = a && a.preferences ? a.preferences.tapeDisplay : null; } catch {}
    return {
      tape: tx.classList.contains("tt-text--tape"), oneLine: tops.size === 1,
      offered: !item.hidden, checked: item.getAttribute("aria-checked"),
      mode: window.__tt && window.__tt.mode, pref,
    };
  });
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  const words0 = await surfaceText(p);
  await openOptions(p);
  const item = await p.evaluate(() => {
    const i = document.getElementById("tt-tape");
    return { shown: !i.hidden && !!i.closest("#tt-options-panel"), role: i.getAttribute("role"), checked: i.getAttribute("aria-checked"), label: i.querySelector(".glist__label").textContent.trim() };
  });
  chk(item.shown && item.role === "switch" && item.checked === "false" && item.label === "Tape", "L. Options offers Tape, a switch, off, for a timed test", JSON.stringify(item));
  await p.click("#tt-tape");
  await settled(p, () => document.getElementById("tt-text").classList.contains("tt-text--tape"));
  const on = await tapeState();
  chk(on.tape && on.oneLine && on.mode === "time", "L. one click draws the test on one line, still a timed test", JSON.stringify(on));
  chk((await surfaceText(p)) === words0, "L. with the same words, since the run had not begun");
  chk(on.pref === true && on.checked === "true", "L. it is remembered, and Options says it is on", JSON.stringify(on));
  await p.route("**/assets/js/**", (r) => r.abort());
  await p.goto(B + "/practice/?mode=words&words=25", { waitUntil: "load" });
  const early = await p.evaluate(() => ({ tape: document.getElementById("tt-text").classList.contains("tt-text--tape"), words: document.querySelectorAll("#tt-text .tt-word").length }));
  chk(early.tape && early.words === 25, "L. a word test opens on tape in the first paint, before any module loads", JSON.stringify(early));
  await p.unroute("**/assets/js/**");
  /* Every test but a ranked run (the owner's request of 1 November
     2026), a text of paragraphs included: they run on along the line. */
  for (const [path, want, label] of [
    ["/practice/?mode=words&words=25", true, "a word test"],
    ["/practice/?mode=zen", true, "zen"],
    ["/practice/?mode=quote&quote=short", true, "a quote"],
    ["/practice/?mode=adaptive", true, "adaptive practice"],
    ["/practice/?lesson=1", true, "a lesson"],
    ["/practice/?drill=home-row", true, "a drill"],
    ["/practice/?challenge=sprint", true, "a challenge"],
    ["/practice/?book=pride-and-prejudice", true, "a book page"],
    ["/practice/?mode=poem&pid=po-whitman-myself", true, "a poem"],
  ]) {
    await p.goto(B + path, { waitUntil: "load" });
    await ready(p);
    await settled(p, () => document.getElementById("tt-text").classList.contains("tt-text--tape"));
    const s = await tapeState();
    chk(s.tape === want && s.offered === want && s.oneLine, `L. ${label}: on tape, on one line, and Options offers it`, JSON.stringify(s));
  }
  // A run on tape is the timed test it is.
  await p.goto(B + "/practice/?mode=time&duration=15", { waitUntil: "load" });
  await ready(p);
  await p.keyboard.type((await surfaceText(p)).slice(0, 30), { delay: 45 });
  await p.waitForTimeout(5200);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 10000 }).catch(() => {});
  const lastMode = await p.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const a = ps.find((x) => x.id === id) || ps[0];
    return a && a.sessions && a.sessions[0] ? a.sessions[0].mode : null;
  });
  chk(lastMode === "time", "L. a run on tape is recorded as a timed test", String(lastMode));
  // Off again: three lines.
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await openOptions(p);
  await p.click("#tt-tape");
  await settled(p, () => !document.getElementById("tt-text").classList.contains("tt-text--tape"));
  const off = await tapeState();
  chk(!off.tape && !off.oneLine && off.pref === false && off.checked === "false", "L. a second click puts the three lines back, and that is remembered", JSON.stringify(off));
  // Old links.
  await p.goto(B + "/practice/?mode=tape&duration=60", { waitUntil: "load" });
  await ready(p);
  const old = await tapeState();
  const oldBar = await p.evaluate(() => ({ dur: window.__tt.duration, checked: document.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]')?.dataset.modeRow, secs: document.querySelector('#tt-mode-bar [data-duration][aria-checked="true"]')?.dataset.duration }));
  chk(old.tape && old.mode === "time" && oldBar.dur === 60000 && oldBar.checked === "time" && oldBar.secs === "60" && old.checked === "true",
    "L. an old ?mode=tape link opens a 60-second timed test on tape, and the bar says time, 60", JSON.stringify({ ...old, ...oldBar }));
  await p.goto(B + "/practice/?mode=tape-zen", { waitUntil: "load" });
  await ready(p);
  const oldZen = await tapeState();
  chk(oldZen.tape && oldZen.mode === "zen", "L. and ?mode=tape-zen opens zen on tape", JSON.stringify(oldZen));
  chk(errs.length === 0, "L. no page errors", errs.join(" | "));
  await ctx.close();
}
{
  console.log("\nL. Tape on a phone: in the sheet, with the other switches (release 80, H.2)");
  const ctx = await browser.newContext(PHONE);
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-mode-summary");
  await p.waitForTimeout(300);
  const opt = await p.evaluate(() => { const o = document.getElementById("tt-tape"); return { inSheet: !!o.closest("#tt-mode-sheet"), shown: !!o.offsetParent, checked: o.getAttribute("aria-checked"), h: Math.round(o.getBoundingClientRect().height) }; });
  chk(opt.inSheet && opt.shown && opt.checked === "false" && opt.h >= 44, "L. the sheet offers it on a phone, as a large row", JSON.stringify(opt));
  await p.tap("#tt-tape");
  await settled(p, () => document.getElementById("tt-text").classList.contains("tt-text--tape"));
  const after = await p.evaluate(() => ({ checked: document.getElementById("tt-tape").getAttribute("aria-checked"), tape: document.getElementById("tt-text").classList.contains("tt-text--tape") }));
  chk(after.checked === "true" && after.tape, "L. one tap turns it on", JSON.stringify(after));
  await ctx.close();
}

/* ── N: the address carries the test whole ─────────────────────── */
{
  console.log("\nN. the address carries the word list and the extras, never the rules");
  const ctx = await browser.newContext(DESK);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const stored = () => p.evaluate(() => ({
    profiles: localStorage.getItem("tt:profiles"),
    first: localStorage.getItem("tt:first-test"),
    settings: (() => { try { const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); return ps[0] ? ps[0].settings : null; } catch { return null; } })(),
  }));
  await p.goto(B + "/practice/?mode=words&words=25&lang=en-5k&punctuation=1&numbers=0", { waitUntil: "load" });
  await ready(p);
  const opened = await p.evaluate(() => ({
    words: window.__tt.wordsTarget, lang: document.getElementById("tt-wordlist").value,
    punct: document.getElementById("tt-punct").getAttribute("aria-checked"), nums: document.getElementById("tt-nums").getAttribute("aria-checked"),
    capital: /^[A-Z"]/.test(window.__tt.target), digits: /\d/.test(window.__tt.target),
  }));
  chk(opened.words === 25 && opened.lang === "en-5k" && opened.punct === "true" && opened.nums === "false" && opened.capital && !opened.digits,
    "N. an address opens its test: the list and the extras it names", JSON.stringify(opened));
  let st = await stored();
  chk(st.profiles === null && st.first === null, "N. and stores nothing", JSON.stringify(st));
  await p.click('#tt-mode-bar [data-words="50"]');
  await settled(p, () => window.__tt && window.__tt.wordsTarget === 50);
  let q = await query(p);
  chk(q.mode === "words" && q.words === "50" && q.lang === "en-5k" && q.punctuation === "1" && q.numbers === "0" && Object.keys(q).length === 5,
    "N. a choice keeps the list and the extras in the address, and nothing else", JSON.stringify(q));
  st = await stored();
  chk(!st.settings || (st.settings.language === "en-1k" && !st.settings.punctuation), "N. the list and the extras the address named are still not stored", JSON.stringify(st.settings));
  await openOptions(p);
  await p.click("#tt-nums");
  await settled(p, () => /\d/.test(window.__tt.target));
  chk(await p.evaluate(() => !document.getElementById("tt-options-panel").hidden && document.activeElement && document.activeElement.id === "tt-nums"), "N. Options stays open after a switch, with the focus on it, so the other can be set");
  q = await query(p);
  st = await stored();
  chk(q.numbers === "1" && st.settings && st.settings.numbers === true, "N. a toggle in the bar stores its own choice, and the address follows", JSON.stringify({ q, settings: st.settings }));
  await p.reload({ waitUntil: "load" });
  await ready(p);
  const again = await p.evaluate(() => ({ words: window.__tt.wordsTarget, lang: document.getElementById("tt-wordlist").value, punct: document.getElementById("tt-punct").getAttribute("aria-checked"), nums: document.getElementById("tt-nums").getAttribute("aria-checked") }));
  chk(again.words === 50 && again.lang === "en-5k" && again.punct === "true" && again.nums === "true", "N. the address opens the same test again", JSON.stringify(again));
  // An address from before: no list, no extras. The visitor's own.
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await ready(p);
  const old = await p.evaluate(() => ({ lang: document.getElementById("tt-wordlist").value, punct: document.getElementById("tt-punct").getAttribute("aria-checked"), nums: document.getElementById("tt-nums").getAttribute("aria-checked"), dur: window.__tt.duration }));
  chk(old.dur === 60000 && old.lang === "en-1k" && old.punct === "false" && old.nums === "true", "N. an address from before opens with the visitor's own list and extras", JSON.stringify(old));
  // The rules never travel.
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences.forgiveErrors = true; pr.preferences.difficulty = "expert"; return pr; }); });
  await p.click('#tt-mode-bar [data-duration="30"]');
  await settled(p, () => window.__tt && window.__tt.duration === 30000);
  q = await query(p);
  chk(!Object.keys(q).some((k) => /forgive|difficulty|rule|assist|lazy|stop|confidence|min|strict/i.test(k)), "N. and never the rules", JSON.stringify(q));
  chk(errs.length === 0, "N. no page errors", errs.join(" | "));
  await ctx.close();
}

/* ── O: Test rules ─────────────────────────────────────────────── */
{
  console.log("\nO. Test rules");
  const ctx = await browser.newContext(DESK);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  const btn = await p.evaluate(() => {
    const b = document.getElementById("tt-rules");
    const list = document.getElementById("tt-wordlist-pick");
    return { word: document.getElementById("tt-rules-word").textContent.trim(), label: b.querySelector(".glist__label").textContent.trim(), name: b.getAttribute("aria-label"), popup: b.getAttribute("aria-haspopup"), after: !!(list.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING), inOptions: !!b.closest("#tt-options-panel") };
  });
  chk(btn.word === "standard" && btn.label === "Rules" && btn.name === "Test rules: standard" && btn.popup === "dialog" && btn.after && btn.inOptions, "O. a row of Options, after the word list, names the rule level", JSON.stringify(btn));
  const order = await p.evaluate(() => {
    const rows = [...document.querySelectorAll("#tt-mode-panel [data-mode-row][data-test]")];
    return { kids: rows.map((r) => r.dataset.modeRow).join(" "), names: rows.map((r) => r.textContent.trim()).join(" "), practice: rows.filter((r) => r.hasAttribute("data-practice")).map((r) => r.dataset.modeRow).join(" "), tips: document.querySelectorAll("#tt-mode-panel [data-tip]").length, bar: document.querySelectorAll("#tt-mode-bar [data-mode]").length };
  });
  chk(order.kids === "time words quote dialogue dictionary zen" && order.names === "Time Words Quote Dialogue Dictionary Zen" && order.practice === "zen" && order.tips === 0 && order.bar === 0,
    "O. the Mode list's tests end with zen, which is practice (adaptive and letters are chosen from Learn, release 192); each row shows its name and has no tooltip, and the bar has no test buttons (release 193)", JSON.stringify(order));
  const before = await p.evaluate(() => window.__tt.target);
  await openOptions(p);
  await p.click("#tt-rules");
  const dlg = await p.evaluate(() => {
    const d = document.getElementById("tt-rules-dialog");
    return { open: d.open, name: document.getElementById(d.getAttribute("aria-labelledby")).textContent.trim(), expanded: document.getElementById("tt-rules").getAttribute("aria-expanded"),
      focus: d.contains(document.activeElement), boxes: d.querySelectorAll('input[type="checkbox"]').length, radios: d.querySelectorAll('input[type="radio"]').length, nums: d.querySelectorAll('input[type="number"]').length,
      legends: [...d.querySelectorAll("legend")].map((l) => l.textContent.trim()) };
  });
  chk(dlg.open && dlg.name === "Test rules" && dlg.expanded === "true" && dlg.focus && await p.evaluate(() => document.getElementById("tt-options-panel").hidden), "O. the row opens a dialog named Test rules, with focus inside it, and Options closes", JSON.stringify(dlg));
  /* Five levels as one choice, and Customize (plans/quiet.md, S7): the
     rules behind a level have one home, Typing test in Settings
     (check-rules-scope G). */
  const customize = await p.evaluate(() => { const a = document.getElementById("tt-rules-customize"); return a ? a.getAttribute("href") : null; });
  chk(JSON.stringify(dlg.legends) === JSON.stringify(["Level"]) && dlg.boxes === 0 && dlg.radios === 5 && dlg.nums === 0 && customize === "/settings/#typing-test",
    "O. holding the five levels as one choice, and Customize, which leads to Typing test in Settings", JSON.stringify([dlg, customize]));
  await p.click('#tt-rules-dialog input[name="level"][value="strict"]');
  const saved = await p.evaluate(async () => ({ prefs: (await import("/assets/js/profiles.js")).getActive().preferences, now: document.querySelector('#tt-rules-dialog input[name="level"]:checked').value }));
  chk(saved.prefs.oppositeShift === true && saved.now === "strict", "O. a level writes the rules behind it to the profile at once", JSON.stringify({ s: saved.prefs.oppositeShift, now: saved.now }));
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => !document.getElementById("tt-rules-dialog").open);
  await settled(p, () => window.__tt && window.__tt.oppositeShift === true);
  const after = await p.evaluate(() => ({ word: document.getElementById("tt-rules-word").textContent.trim(), name: document.getElementById("tt-rules").getAttribute("aria-label"), shift: window.__tt.oppositeShift, target: window.__tt.target }));
  chk(after.word === "strict" && after.name === "Test rules: strict" && after.shift, "O. Escape closes it, the button says strict, and the test runs under the level", JSON.stringify(after));
  chk(after.target === before, "O. the test had not begun, so it keeps its words");
  // The keyboard: arrows inside a group, Escape back to the button.
  await p.focus("#tt-options");
  await p.keyboard.press("Enter");
  await p.focus("#tt-rules");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.getElementById("tt-rules-dialog").open);
  await p.focus('#tt-rules-dialog input[name="level"][value="strict"]');
  await p.keyboard.press("ArrowDown");
  const arrow = await p.evaluate(async () => ({ focus: document.activeElement.value, checked: document.querySelector('#tt-rules-dialog input[name="level"]:checked').value, pref: (await import("/assets/js/profiles.js")).getActive().preferences.difficulty }));
  chk(arrow.focus === "expert" && arrow.checked === "expert" && arrow.pref === "expert", "O. Down moves to the next level, chooses it and writes it", JSON.stringify(arrow));
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => !document.getElementById("tt-rules-dialog").open);
  await p.waitForTimeout(500);
  chk(await p.evaluate(() => document.activeElement && document.activeElement.id) === "tt-options", "O. opened from the keyboard, Escape returns focus to Options", await p.evaluate(() => document.activeElement && document.activeElement.id));
  // The first paint names the level too, before any module loads.
  await p.reload({ waitUntil: "load" });
  await ready(p);
  await p.route("**/assets/js/**", (r) => r.abort());
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  const early = await p.evaluate(() => ({ word: document.getElementById("tt-rules-word").textContent, name: document.getElementById("tt-rules").getAttribute("aria-label") }));
  chk(early.word === "expert" && early.name === "Test rules: expert", "O. the first paint names the rule level, before any module loads", JSON.stringify(early));
  await p.unroute("**/assets/js/**");
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  // A lesson has no modes: the bar holds Options alone, with the rules
  // and the modifiers (release 80, H.2).
  await p.goto(B + "/practice/?lesson=1", { waitUntil: "load" });
  await ready(p);
  const alone = await p.evaluate(() => ({
    mode: document.getElementById("tt-mode-bar").dataset.mode,
    seen: [...document.querySelectorAll("#tt-mode-bar .mode-bar__opt, #tt-mode-bar .mode-bar__custom")].filter((e) => e.getClientRects().length).map((e) => e.id || e.textContent.trim()),
  }));
  chk(alone.mode === "" && JSON.stringify(alone.seen) === JSON.stringify(["tt-options"]), "O. in a lesson the bar holds Options alone", JSON.stringify(alone));
  await openOptions(p);
  await p.click("#tt-rules");
  chk(await p.evaluate(() => document.getElementById("tt-rules-dialog").open && document.getElementById("tt-options-panel").hidden), "O. its Test rules opens the same dialog, and the panel closes");
  await p.click("#tt-rules-close");
  // As Settings: the same fields, the same values.
  await p.goto(B + "/settings/", { waitUntil: "load" });
  /* Settings fills in and wires its controls after the module loads;
     the changed count comes last. */
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  await p.waitForSelector("#test-behaviour");
  const set = await p.evaluate(() => ({ shift: document.getElementById("pref-oppositeShift").checked, diff: document.getElementById("pref-difficulty").value }));
  chk(!set.shift && set.diff === "expert", "O. Settings shows what the dialog chose: the same profile fields", JSON.stringify(set));
  chk(errs.length === 0, "O. no page errors", errs.join(" | "));
  await ctx.close();
}
{
  const ctx = await browser.newContext(PHONE);
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-mode-summary");
  await p.waitForTimeout(300);
  const inSheet = await p.evaluate(() => { const b = document.querySelector("#tt-mode-sheet #tt-rules"); return { here: !!b && !!b.offsetParent, h: b ? Math.round(b.getBoundingClientRect().height) : 0, label: b ? b.querySelector(".glist__label").textContent.trim() : "", button: !!document.getElementById("tt-options").offsetParent }; });
  chk(inSheet.here && inSheet.h >= 44 && inSheet.label === "Rules" && !inSheet.button, "O. on a phone the sheet holds the rules, as a large row, with Options unfolded and no Options button", JSON.stringify(inSheet));
  await p.tap("#tt-mode-sheet #tt-rules");
  await p.waitForFunction(() => document.getElementById("tt-rules-dialog").open, null, { timeout: 5000 }).catch(() => {});
  const ph = await p.evaluate(() => ({ dialog: document.getElementById("tt-rules-dialog").open, sheet: document.getElementById("tt-mode-sheet").open, right: Math.round(document.getElementById("tt-rules-dialog").getBoundingClientRect().right), vw: innerWidth }));
  chk(ph.dialog && !ph.sheet && ph.right <= ph.vw, "O. and it opens the same dialog, in place of the sheet, inside the screen", JSON.stringify(ph));
  await ctx.close();
}

/* ── P: still one line ─────────────────────────────────────────── */
{
  console.log("\nP. the bar still fits");
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  const p = await ctx.newPage();
  for (const url of ["/practice/?mode=time&duration=30", "/practice/?mode=words&words=100", "/practice/?mode=quote&quote=medium", "/practice/?mode=dialogue&dialogue=medium", "/practice/?mode=dictionary&dictionary=medium"]) {
    await p.goto(B + url, { waitUntil: "load" });
    await ready(p);
    const fit = await p.evaluate(() => {
      const mb = document.getElementById("tt-mode-bar"), bar = document.getElementById("tt-bar");
      const tops = [...new Set([...mb.children].filter((c) => c.offsetParent).map((c) => Math.round(c.getBoundingClientRect().top)))];
      const small = [...bar.querySelectorAll("a, button, input, select")].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map((e) => e.id || e.className);
      return { scroll: mb.scrollWidth, client: mb.clientWidth, tops: tops.length, bar: Math.round(bar.getBoundingClientRect().height), options: !!document.getElementById("tt-options").offsetParent, small, page: document.scrollingElement.scrollWidth, vw: innerWidth };
    });
    chk(fit.options && fit.scroll <= fit.client + 1 && fit.tops === 1 && fit.bar <= 48 && fit.page <= fit.vw, `P. ${url} at 1024 px: the bar, Options included, on one line`, JSON.stringify(fit));
    chk(fit.small.length === 0, `P. ${url}: every control in the bar is at least 44 px tall and wide`, fit.small.join(", "));
  }
  await ctx.close();
  const c2 = await browser.newContext({ ...PHONE, viewport: { width: 320, height: 640 } });
  const p2 = await c2.newPage();
  await p2.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p2);
  await p2.tap("#tt-mode-summary");
  await p2.waitForTimeout(300);
  const sh = await p2.evaluate(() => { const s = document.getElementById("tt-mode-sheet"); return { open: s.open, scroll: s.scrollWidth, client: s.clientWidth, rules: !!document.querySelector("#tt-mode-sheet #tt-rules").offsetParent }; });
  chk(sh.open && sh.rules && sh.scroll <= sh.client + 1, "P. the sheet fits 320 px, rules included", JSON.stringify(sh));
  await c2.close();
}

/* ── R: the phone sheet fills the screen and fits it ─────────────── */
{
  console.log("\nR. on a phone the sheet rises from the bottom, as high as its rows, with nothing to scroll");
  const URLS = ["/practice/?mode=time&duration=30", "/practice/?mode=words&words=25", "/practice/?mode=quote&quote=medium", "/practice/?mode=dialogue&dialogue=medium", "/practice/?mode=dictionary&dictionary=medium", "/practice/?mode=zen", "/practice/?lesson=1"];
  const measure = (p) => p.evaluate(() => {
    const s = document.getElementById("tt-mode-sheet"), body = document.getElementById("tt-mode-sheet-body");
    const r = s.getBoundingClientRect();
    const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden]:not(#tt-options-panel)");
    const ctl = [...s.querySelectorAll("button, input, select, a")].filter(seen);
    /* The word list's select is worked by the whole row around it. */
    const small = ctl.filter((e) => { const b = (e.tagName === "SELECT" && e.closest("label") || e).getBoundingClientRect(); return b.height < 43.5 || b.width < 43.5; }).map((e) => e.id || e.textContent.trim() || e.className);
    /* One line each, whole: a button's words, a row's name, Custom. */
    const cv = document.createElement("canvas").getContext("2d");
    const cut = [];
    for (const e of ctl) {
      if (e.tagName === "INPUT") {
        const cs = getComputedStyle(e);
        cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        if (cv.measureText(e.placeholder).width > e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 0.5) cut.push(e.placeholder);
        continue;
      }
      if (e.tagName === "SELECT" || e.tagName === "A") continue;
      /* The Mode row (release 187): its name is the label, beside "Mode" and the chevron. */
      const label = e.querySelector(".glist__label") || e.querySelector(".mode-pick__name") || (e.classList.contains("mode-bar__opt") ? e : null);
      if (!label) continue;
      const range = document.createRange();
      range.selectNodeContents(label);
      const lines = new Set([...range.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size;
      const w = range.getBoundingClientRect().width;
      const box = label.getBoundingClientRect();
      if (lines > 1 || w > box.width + 0.5 || label.scrollWidth > label.clientWidth + 1) cut.push(label.textContent.trim());
    }
    /* Each grid: its buttons one height, and those in one column one width. */
    const grids = [...s.querySelectorAll('.mode-bar__group[data-group="mode"], .mode-bar__cluster, [data-group="extras"] .glist__rows, [data-group="setup"] .glist__rows')].filter(seen).filter((g) => getComputedStyle(g).display === "grid");
    const uneven = [];
    for (const g of grids) {
      const items = [...g.querySelectorAll(".mode-bar__opt, input.mode-bar__custom, .glist__row")].filter(seen);
      const hs = new Set(items.map((e) => Math.round(e.getBoundingClientRect().height)));
      const single = items.filter((e) => getComputedStyle(e).gridColumnEnd !== "-1");
      const ws = new Set(single.map((e) => Math.round(e.getBoundingClientRect().width)));
      const cols = getComputedStyle(g).gridTemplateColumns.split(" ").length;
      const lefts = new Set(single.map((e) => Math.round(e.getBoundingClientRect().left)));
      if (hs.size > 1 || ws.size > 1 || lefts.size > cols) uneven.push(`${g.dataset.for || g.parentNode.dataset.group || g.dataset.group}: h ${[...hs]}, w ${[...ws]}, ${lefts.size} lefts in ${cols} columns`);
    }
    const rows = new Set([...s.querySelectorAll(".mode-bar__opt")].filter(seen).map((e) => Math.round(e.getBoundingClientRect().top)));
    const checked = [...s.querySelectorAll('[role="radiogroup"], .mode-bar__cluster')].filter(seen).filter((g) => g.querySelector('[role="radio"]')).map((g) => {
      const on = g.querySelector('[aria-checked="true"]'), off = g.querySelector('[aria-checked="false"]');
      return !!on && (!off || getComputedStyle(on).backgroundColor !== getComputedStyle(off).backgroundColor);
    });
    const close = document.getElementById("tt-mode-sheet-close").getBoundingClientRect();
    const title = document.getElementById("tt-mode-sheet-title").getBoundingClientRect();
    return {
      box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], vw: innerWidth, vh: innerHeight,
      sheet: [s.scrollHeight, s.clientHeight, s.scrollWidth, s.clientWidth], body: [body.scrollHeight, body.clientHeight, body.scrollWidth, body.clientWidth],
      small, cut, uneven, grids: grids.length, rows: rows.size, checked,
      /* From the sheet's own top: the grip, then the title row. */
      top: { close: [Math.round(close.top - r.top), Math.round(close.width), Math.round(close.height)], title: Math.round(title.top - r.top) },
      pins: !!s.querySelector(".pins-row, .pin-chip, #tt-pin"),
      /* Release 430: how far the sheet's foot is under its last control
         (the room left empty), and the switches that set up a test
         (Auto-advance, Tape), each as wide as the rows of the card
         above them and in one card with a hairline between. */
      slack: Math.round(r.bottom - Math.max(...ctl.map((e) => e.getBoundingClientRect().bottom))),
      setup: (() => {
        const rowsOf = (sel) => [...s.querySelectorAll(sel)].filter(seen);
        const sw = rowsOf('[data-group="setup"] .glist__row'), ref = rowsOf("#tt-rules")[0] || rowsOf(".glist__row")[0];
        const card = sw[0] ? sw[0].closest(".glist__rows") : null;
        return { names: sw.map((e) => e.id), widths: sw.map((e) => Math.round(e.getBoundingClientRect().width)), ref: ref ? Math.round(ref.getBoundingClientRect().width) : 0,
          lefts: [...new Set(sw.map((e) => Math.round(e.getBoundingClientRect().left)))].length, stacked: sw.every((e, i) => i === 0 || e.getBoundingClientRect().top >= sw[i - 1].getBoundingClientRect().bottom - 1),
          oneCard: !card || (getComputedStyle(card).display !== "grid" && sw.every((e) => e.parentNode === card)) };
      })(),
    };
  });
  for (const [w, h] of [[390, 844], [360, 640]]) {
    for (const pins of [false, true]) {
      const ctx = await browser.newContext({ ...PHONE, viewport: { width: w, height: h } });
      const p = await ctx.newPage();
      const errs = [];
      p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
      if (pins) {
        /* A pin: since release 228 it is in the Pinned and recent menu,
           and the test's sheet holds no row of pins. */
        await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
        await ready(p);
        await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); if (!m.hasStoredProfiles()) m.saveProfiles(m.getProfiles()); });
        /* Below 400 px the menu opens from the test's sheet, the header
           having no room for its button (release 254's fixes). */
        if (w < 400) { await p.tap("#tt-mode-summary"); await p.waitForTimeout(400); await p.tap("#tt-pinned-open"); }
        else await p.tap("#tt-pins-btn");
        await p.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
        await p.tap("#tt-pin");
        await p.keyboard.press("Escape");
        await p.waitForTimeout(600);
      }
      for (const url of pins ? URLS.slice(0, 1) : URLS) {
        await p.goto(B + url, { waitUntil: "load" });
        await ready(p);
        await p.tap("#tt-mode-summary");
        await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
        await p.waitForTimeout(350);
        const m = await measure(p);
        const tag = `R. ${w} by ${h}, ${url.replace("/practice/?", "")}${pins ? ", with a pin" : ""}`;
        /* Release 430 (the owner, December 11, 2026): at every height the
           sheet rises only as high as its rows, with the page behind it,
           and leaves no empty room under them: at most 32 px from its
           last control to its foot (the foot's own padding). From
           November 22 until then it covered the screen under 800 px of
           height whatever it held. */
        const placed = m.box[0] === 0 && m.box[2] === m.vw && m.box[1] + m.box[3] === m.vh && m.box[1] > 0;
        chk(placed && !m.pins && m.slack >= 0 && m.slack <= 32, `${tag}: the sheet rises from the bottom, the full width, as high as its rows and no higher, with no pins in it (releases 228 and 430)`, JSON.stringify({ box: m.box, vw: m.vw, vh: m.vh, slack: m.slack, pins: m.pins }));
        chk(m.setup.oneCard && m.setup.stacked && m.setup.lefts <= 1 && m.setup.widths.every((x) => x === m.setup.ref), `${tag}: the switches that set up a test are one card, each a row as wide as the rows above (release 430)`, JSON.stringify(m.setup));
        chk(m.sheet[0] <= m.sheet[1] + 1 && m.body[0] <= m.body[1] + 1 && m.sheet[2] <= m.sheet[3] + 1 && m.body[2] <= m.body[3] + 1, `${tag}: nothing in it scrolls`, JSON.stringify({ sheet: m.sheet, body: m.body }));
        chk(m.top.title <= 40 && m.top.close[0] <= 32 && m.top.close[1] >= 44 && m.top.close[2] >= 44, `${tag}: its title and a 44 px Close at its top`, JSON.stringify(m.top));
        chk(m.small.length === 0, `${tag}: every target is 44 px or more`, m.small.join(", "));
        chk(m.cut.length === 0, `${tag}: no label wraps or is cut`, m.cut.join(", "));
        /* Zen has no lengths, and since release 430 its switches are a card, not a grid: it has no grid at all. */
        chk(m.uneven.length === 0 && (url.includes("lesson") || url.includes("zen") || m.grids >= 1), `${tag}: each grid's buttons are one size, in columns`, JSON.stringify({ grids: m.grids, uneven: m.uneven }));
        if (!url.includes("lesson")) chk(/* Release 187 (the owner's screenshots of November 28, 2026): the Mode row first, then the lengths; the grid of tests is not in the sheet. */
          m.rows === (url.includes("zen") ? 1 : url.includes("quote") || url.includes("dictionary") ? 3 : 2) && (url.includes("zen") || m.checked.length >= 1) && m.checked.every(Boolean), `${tag}: the Mode row first, the lengths under it, the current choice marked`, JSON.stringify({ rows: m.rows, checked: m.checked }));
        if (!pins && url.includes("time")) {
          const focus = await p.evaluate(() => { const a = document.activeElement; return { inside: !!a && !!a.closest("#tt-mode-sheet"), id: a && a.id }; });
          chk(focus.inside && focus.id === "tt-mode-pick", `${tag}: focus moves to the Mode row (release 187)`, JSON.stringify(focus));
        }
        await p.keyboard.press("Escape");
        await p.waitForTimeout(400);
        const after = await p.evaluate(() => ({ open: document.getElementById("tt-mode-sheet").open, focus: document.activeElement && document.activeElement.id }));
        chk(!after.open && after.focus === "tt-mode-summary", `${tag}: Escape closes it, and focus is back on the mode button`, JSON.stringify(after));
      }
      chk(errs.length === 0, `R. ${w} by ${h}${pins ? ", with a pin" : ""}: no page errors`, errs.join(" | "));
      await ctx.close();
    }
  }
  /* From 768 px the button opens the sheet that rises from the bottom, as before. */
  const ctx = await browser.newContext({ ...PHONE, viewport: { width: 800, height: 1100 } });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-mode-summary");
  await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
  await p.waitForTimeout(350);
  const tab = await p.evaluate(() => { const r = document.getElementById("tt-mode-sheet").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, grip: getComputedStyle(document.querySelector(".mode-sheet__grip")).display }; });
  chk(tab.top > 0 && Math.abs(tab.bottom - tab.vh) <= 2 && tab.grip !== "none", "R. at 800 px the sheet still rises from the bottom, with its grip", JSON.stringify(tab));
  await ctx.close();
}

/* ── Q: the run's own line on a computer, during a run ── */
{
  console.log("\nQ. Restart, Pause, End test and sound in the run's line on a computer");
  const cases = [];
  for (const w of [768, 800, 900, 1023, 1024, 1280, 1440]) cases.push([w, "/practice/?mode=time&duration=60", "a timed test", false]);
  for (const w of [768, 1024, 1440]) cases.push([w, "/practice/?book=pride-and-prejudice&ch=0&page=0", "a book page", false]);
  for (const w of [768, 1280]) cases.push([w, "/practice/?lesson=1", "a lesson", false]);
  for (const w of [800, 1280]) cases.push([w, "/practice/?mode=time&duration=60", "a timed test, mode bar hidden", true]);
  for (const [w, url, label, hideBar] of cases) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
    const p = await ctx.newPage();
    if (hideBar) await p.addInitScript(() => { try { localStorage.setItem("tt:first-test", JSON.stringify({ ...(JSON.parse(localStorage.getItem("tt:first-test") || "{}") || {}), b: 1 })); } catch {} });
    await p.goto(B + url, { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(400);
    const look = () => p.evaluate(() => {
      const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) } : null; };
      const shown = (id) => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden" && e.getBoundingClientRect().width > 0; };
      const modes = document.getElementById("tt-mode-slot"), sum = document.getElementById("tt-mode-summary");
      const modeSeen = [modes, sum].some((e) => e && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden" && e.getBoundingClientRect().width > 0);
      const row = document.querySelector(".tt-live-row");
      const time = document.querySelector("#tt-live .live-stats__metric--time");
      const sound = document.documentElement.hasAttribute("data-bg-sound") ? "tt-live-bg" : "tt-live-sound";
      const ids = ["tt-live-restart", "tt-live-pause", "tt-live-end", sound];
      return {
        acts: ids.map(shown), bar: { pause: shown("tt-bar-pause"), stop: shown("tt-bar-stop"), restart: shown("tt-restart"), sound: shown("tt-sound") || shown("tt-bg-btn") }, modeSeen,
        boxes: ids.map((id) => box(document.getElementById(id))), row: box(row), time: box(time), text: box(document.getElementById("tt-text")), barBox: box(document.getElementById("tt-bar")),
        names: ids.map((id) => document.getElementById(id).getAttribute("aria-label")),
        tips: ids.map((id) => document.getElementById(id).dataset.tip || ""),
        keys: document.getElementById("tt-live-end").getAttribute("aria-keyshortcuts"),
        sw: document.documentElement.scrollWidth, vw: innerWidth,
      };
    });
    const before = await look();
    const tag = `Q. ${label} at ${w} px`;
    chk(before.acts.every((x) => !x) && !before.bar.pause && !before.bar.stop && before.bar.restart && (before.modeSeen || hideBar), `${tag}: before a run, the run's line holds nothing and the bar has Restart`, JSON.stringify({ acts: before.acts, bar: before.bar, modes: before.modeSeen }));
    await p.focus("#tt-input").catch(() => {});
    const t = await surfaceText(p);
    await p.keyboard.type(t.slice(0, 6), { delay: 50 });
    await p.mouse.move(w / 2, 200);
    await p.mouse.move(w / 2 + 10, 210);
    await p.waitForTimeout(450);
    const during = await look();
    const same = (a, b) => !!a && !!b && a.l === b.l && a.t === b.t && a.r === b.r && a.b === b.b;
    const overlap = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
    const bx = during.boxes.filter(Boolean);
    const inRow = bx.length === 4 && bx.every((r) => Math.abs((r.t + r.b) / 2 - (during.row.t + during.row.b) / 2) <= 2 && r.r <= during.text.r + 14 && r.l >= 0 && r.r <= w);
    const inOrder = bx.length === 4 && bx.every((r, i) => i === 0 || bx[i - 1].r <= r.l + 1);
    const clash = !!during.time && bx.some((r) => overlap(r, during.time));
    chk(during.acts.every(Boolean) && !during.bar.pause && !during.bar.stop && !during.bar.restart && !during.bar.sound && !during.modeSeen, `${tag}: while it goes, the run's line holds Restart, Pause, End test and sound, and the bar holds none of them, even with the mouse moved`, JSON.stringify({ acts: during.acts, bar: during.bar, modes: during.modeSeen }));
    chk(inRow && inOrder && !clash && during.sw <= during.vw, `${tag}: on the line above the text, at its right, over nothing`, JSON.stringify({ boxes: bx, row: during.row, time: during.time, clash, sw: during.sw }));
    chk(same(before.barBox, during.barBox) && same(before.text, during.text) && same(before.row, during.row), `${tag}: nothing moves as the run starts`, JSON.stringify({ b: [before.barBox, before.text, before.row], d: [during.barBox, during.text, during.row] }));
    if (w === 1280 && label === "a timed test") {
      chk(JSON.stringify(during.names) === JSON.stringify(["Restart the test", "Pause the test", "End the test and see your results", "Sound"]), "Q. their names say what they do", JSON.stringify(during.names));
      chk(JSON.stringify(during.tips) === JSON.stringify(["Restart", "Pause", "End test", "Sound"]) && during.keys === "Escape", "Q. their tips are their names, and End test names its key for a screen reader", JSON.stringify(during.tips));
      await p.click("#tt-live-pause");
      await p.waitForTimeout(250);
      const paused = await p.evaluate(() => ({ user: !!(window.__tt && window.__tt._userPaused), name: document.getElementById("tt-live-pause").getAttribute("aria-label"), focus: document.activeElement && document.activeElement.id }));
      chk(paused.user && paused.name === "Resume the test" && paused.focus === "tt-input", "Q. Pause pauses, says Resume, and the typing keeps its focus", JSON.stringify(paused));
      await p.waitForTimeout(500);
      const pos = await p.evaluate(() => window.__tt.cursor);
      await p.keyboard.type(t.slice(6, 7));
      await p.waitForTimeout(250);
      /* While a run goes on a computer its buttons take no clicks until
         the pointer moves (release 163, "While you type"): move to End
         test first, as a person's pointer does, then press it. */
      const endBox = await p.locator("#tt-live-end").boundingBox();
      if (endBox) { await p.mouse.move(endBox.x + endBox.width / 2, endBox.y + endBox.height / 2, { steps: 4 }); await p.waitForTimeout(400); }
      const resumed = await p.evaluate(() => ({ user: !!window.__tt._userPaused, cursor: window.__tt.cursor, name: document.getElementById("tt-live-pause").getAttribute("aria-label") }));
      chk(!resumed.user && resumed.cursor === pos + 1 && resumed.name === "Pause the test", "Q. a key typed goes on", JSON.stringify(resumed));
      await p.click("#tt-live-end");
      await p.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(300);
      const after = await look();
      chk(await p.evaluate(() => !document.getElementById("tt-results").hidden) && after.acts.every((x) => !x) && after.modeSeen, "Q. End test shows the card, the run's line is empty again, and the mode controls are back", JSON.stringify({ acts: after.acts, modes: after.modeSeen }));
    }
    await ctx.close();
  }
}

/* ── S: the sheet's Mode page (release 189) ─────────────────────── */
{
  console.log("\nS. the sheet's Mode page, on a phone with touch (the owner's report of November 28, 2026: choosing does nothing)");
  const openPage = async (p) => {
    await p.tap("#tt-mode-summary");
    await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    await p.waitForTimeout(350);
    await p.tap("#tt-mode-sheet #tt-mode-pick");
    await p.waitForTimeout(450);
  };
  const isOpen = (p) => p.evaluate(() => document.getElementById("tt-mode-sheet").open);
  const modeNow = (p) => p.evaluate(() => (window.__tt && window.__tt.mode) || new URLSearchParams(location.search).get("mode"));
  /* The page itself, and the row. */
  {
    const ctx = await browser.newContext(PHONE);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
    await ready(p);
    await p.tap("#tt-mode-summary");
    await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    await p.waitForTimeout(350);
    const row = await p.evaluate(() => {
      const b = document.getElementById("tt-mode-pick"), r = b.getBoundingClientRect();
      const label = b.querySelector(".mode-pick__label").getBoundingClientRect(), name = b.querySelector("#tt-mode-pick-name").getBoundingClientRect(), icon = b.querySelector(".icon").getBoundingClientRect();
      const tops = new Set([label, name, icon].map((q) => Math.round(q.top + q.height / 2)));
      return { h: Math.round(r.height), label: b.querySelector(".mode-pick__label").textContent.trim(), name: b.querySelector("#tt-mode-pick-name").textContent.trim(), says: b.getAttribute("aria-label"), oneLine: [...tops].every((t) => Math.abs(t - [...tops][0]) <= 2), order: label.left < name.left && name.right <= icon.left + 1, leftPad: Math.round(label.left - r.left), rightEdge: Math.round(r.right - icon.right) };
    });
    chk(row.h >= 44 && row.label === "Mode" && row.name === "Time" && /Mode: Time/.test(row.says) && row.oneLine && row.order && row.leftPad >= 8 && row.rightEdge >= 8, "S. the Mode row is one line: Mode at the left, the name and a chevron at the right, and says its value", JSON.stringify(row));
    await p.tap("#tt-mode-sheet #tt-mode-pick");
    await p.waitForTimeout(450);
    const pg = await p.evaluate(() => {
      const s = document.getElementById("tt-mode-sheet"), page = document.getElementById("tt-mode-page"), pr = page.getBoundingClientRect(), sr = s.getBoundingClientRect();
      const back = document.getElementById("tt-mode-page-back"), br = back.getBoundingClientRect();
      const rows = [...page.querySelectorAll("button[data-mode-row]")];
      const groups = [...page.querySelectorAll(".mode-list__group")].map((g) => g.querySelector("h3").textContent.trim());
      const cv = document.createElement("canvas").getContext("2d");
      const cut = rows.filter((r) => { const n = r.querySelector(".mode-list__name"); return n.scrollWidth > n.clientWidth + 1 || n.getClientRects().length !== 1; }).map((r) => r.textContent.trim());
      const cur = page.querySelectorAll('[aria-current="true"]');
      const list = document.getElementById("tt-mode-page-list");
      const ck = cur[0] && getComputedStyle(cur[0].querySelector(".icon")).visibility;
      return {
        open: s.dataset.page === "mode", covers: Math.abs(pr.left - sr.left) <= 1 && Math.abs(pr.width - sr.width) <= 1, labelled: page.getAttribute("role") === "group" && document.getElementById(page.getAttribute("aria-labelledby")).textContent.trim() === "Mode",
        back: back.textContent.trim(), isButton: back.tagName === "BUTTON", backH: Math.round(br.height), backLeft: Math.round(br.left - pr.left), title: document.getElementById("tt-mode-page-title").textContent.trim(),
        rows: rows.length, tags: [...new Set(rows.map((r) => r.tagName + r.getAttribute("type")))], links: page.querySelectorAll("a").length,
        minH: Math.min(...rows.map((r) => r.getBoundingClientRect().height)), maxH: Math.max(...rows.map((r) => r.getBoundingClientRect().height)),
        groups, cut, cur: cur.length, curId: cur[0] && cur[0].dataset.modeRow, ck, scrolls: list.scrollHeight > list.clientHeight + 1, listOnlyScroll: s.scrollHeight <= s.clientHeight + 1,
        mainInert: document.getElementById("tt-mode-sheet-main").inert, pageInert: page.inert, focus: document.activeElement && document.activeElement.id, expanded: document.getElementById("tt-mode-pick").getAttribute("aria-expanded"),
        lefts: new Set(rows.map((r) => Math.round(r.getBoundingClientRect().left))).size,
      };
    });
    chk(pg.open && pg.covers && pg.labelled && pg.mainInert && !pg.pageInert, "S. a press on the Mode row opens a page of its own, labelled Mode, over the sheet's first page", JSON.stringify(pg));
    chk(pg.isButton && pg.back === "Test" && pg.title === "Mode" && pg.backH >= 44 && pg.backLeft < 24 && pg.focus === "tt-mode-page-back", "S. it has Test at its top left (a button) and Mode as its title, and focus is on Back", JSON.stringify({ b: pg.back, t: pg.title, h: pg.backH, l: pg.backLeft, f: pg.focus }));
    chk(pg.rows >= 30 && pg.tags.length === 1 && pg.tags[0] === "BUTTONbutton" && pg.links === 0 && pg.minH === 44 && pg.maxH === 44 && pg.cut.length === 0 && pg.lefts === 1, "S. one column of buttons, none a link, each 44 px and one line", JSON.stringify({ rows: pg.rows, tags: pg.tags, links: pg.links, minH: pg.minH, maxH: pg.maxH, cut: pg.cut, lefts: pg.lefts }));
    chk(JSON.stringify(pg.groups.slice(0, 2)) === JSON.stringify(["Tests", "Words and sayings"]) && pg.groups.includes("Endless runs") && pg.groups.includes("Quizzes"), "S. grouped as the panel is: Tests first, then More modes' groups", JSON.stringify(pg.groups));
    chk(pg.cur === 1 && pg.curId === "time" && pg.ck === "visible", "S. the current mode has aria-current and a check", JSON.stringify({ cur: pg.cur, id: pg.curId, ck: pg.ck }));
    chk(pg.scrolls && pg.listOnlyScroll, "S. the list scrolls on its own", JSON.stringify({ scrolls: pg.scrolls, sheet: pg.listOnlyScroll }));
    /* Back returns, with focus on the Mode row. */
    await p.tap("#tt-mode-page-back");
    await p.waitForTimeout(450);
    const back = await p.evaluate(() => ({ page: document.getElementById("tt-mode-sheet").dataset.page || "", open: document.getElementById("tt-mode-sheet").open, focus: document.activeElement && document.activeElement.id, expanded: document.getElementById("tt-mode-pick").getAttribute("aria-expanded"), pageInert: document.getElementById("tt-mode-page").inert, mainInert: document.getElementById("tt-mode-sheet-main").inert }));
    chk(back.page === "" && back.open && back.focus === "tt-mode-pick" && back.expanded === "false" && back.pageInert && !back.mainInert, "S. Test goes back to the sheet's first page, with focus on the Mode row", JSON.stringify(back));
    /* Escape on the page goes back; a second one closes the sheet. */
    await p.tap("#tt-mode-sheet #tt-mode-pick");
    await p.waitForTimeout(450);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(450);
    const esc = await p.evaluate(() => ({ page: document.getElementById("tt-mode-sheet").dataset.page || "", open: document.getElementById("tt-mode-sheet").open, focus: document.activeElement && document.activeElement.id }));
    chk(esc.page === "" && esc.open && esc.focus === "tt-mode-pick", "S. Escape on the Mode page goes back to the first page, and the sheet stays", JSON.stringify(esc));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(450);
    chk(!(await isOpen(p)), "S. Escape on the first page closes the sheet");
    /* The keyboard: Tab reaches the rows, Enter chooses. */
    await p.tap("#tt-mode-summary");
    await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    await p.waitForTimeout(350);
    await p.focus("#tt-mode-pick");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(450);
    await p.keyboard.press("Tab");
    const tabbed = await p.evaluate(() => { const a = document.activeElement; return { row: !!(a && a.matches("#tt-mode-page [data-mode-row]")), id: a && a.dataset.modeRow }; });
    chk(tabbed.row, "S. Tab moves from Back to the rows", JSON.stringify(tabbed));
    await p.focus('#tt-mode-page [data-mode-row="zen"]');
    await p.keyboard.press("Enter");
    await p.waitForTimeout(800);
    await ready(p);
    chk(!(await isOpen(p)) && (await modeNow(p)) === "zen", "S. Enter on a row chooses it, from the keyboard", JSON.stringify({ mode: await modeNow(p) }));
    chk(errs.length === 0, "S. no page errors", errs.join(" | "));
    await ctx.close();
  }
  /* Each kind of row, pressed by touch: the mode changes and the sheet closes. */
  const KINDS = [
    ["a test", "/practice/?mode=time&duration=30", "words", (m) => m === "words", (p) => p.evaluate(() => new URLSearchParams(location.search).get("mode") === "words" || window.__tt.mode === "words")],
    ["an endless run", "/practice/?mode=time&duration=30", "pi", (m) => m === "pi" || m === "seq", (p) => p.evaluate(() => document.getElementById("tt-mode-bar").dataset.mode === "seq" && document.getElementById("tt-mode-pick-name").textContent.trim() === "Pi")],
    ["a quiz", "/practice/?mode=time&duration=30", "capitals", (m) => m === "capitals" || m === "quiz", (p) => p.evaluate(() => document.getElementById("tt-mode-bar").dataset.mode === "quiz" && /Capitals/.test(document.getElementById("tt-mode-pick-name").textContent))],
    ["a More mode that reloads", "/practice/?mode=time&duration=30", "proverb", null, null],
  ];
  for (const [kind, url, id, , verify] of KINDS) {
    const ctx = await browser.newContext(PHONE);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    await p.goto(B + url, { waitUntil: "load" });
    await ready(p);
    await openPage(p);
    const href = await p.evaluate((i) => document.querySelector(`#tt-mode-page [data-mode-row="${i}"]`).dataset.href, id);
    await p.tap(`#tt-mode-sheet #tt-mode-page [data-mode-row="${id}"]`);
    await p.waitForTimeout(1200);
    if (verify) {
      /* An endless run or a quiz has no typed text to wait for: wait for the bar to name it. */
      for (let i = 0; i < 40 && !(await verify(p).catch(() => false)); i++) await p.waitForTimeout(200);
      chk(!(await isOpen(p)) && await verify(p), `S. pressing ${kind} (${id}) changes the mode and closes the sheet`, JSON.stringify({ open: await isOpen(p), url: p.url() }));
    } else {
      /* A mode this page does not type in place: its address opens. */
      await p.waitForURL((u) => u.toString().includes(`mode=${id}`), { timeout: 8000 }).catch(() => {});
      await ready(p).catch(() => {});
      chk(p.url().includes(`mode=${id}`) && !(await isOpen(p)) && await p.evaluate((i) => document.getElementById("tt-mode-pick-name").textContent.trim().length > 0, id), `S. pressing ${kind} (${id}) opens its address, with the sheet closed`, `${href} -> ${p.url()}`);
    }
    chk(await p.evaluate(() => !!document.querySelector("#tt-mode-slot #tt-mode-bar")), `S. after ${kind}, the mode bar is back in its place`);
    chk(errs.length === 0, `S. after ${kind}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
  /* The row now names the mode, and the page marks it, after a choice. */
  {
    const ctx = await browser.newContext(PHONE);
    const p = await ctx.newPage();
    await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
    await ready(p);
    await openPage(p);
    await p.tap('#tt-mode-sheet #tt-mode-page [data-mode-row="quote"]');
    await p.waitForTimeout(1000);
    await ready(p);
    await openPage(p);
    const now = await p.evaluate(() => ({ name: document.getElementById("tt-mode-pick-name").textContent.trim(), cur: [...document.querySelectorAll('#tt-mode-page [aria-current="true"]')].map((b) => b.dataset.modeRow) }));
    chk(now.cur.length === 1 && now.cur[0] === "quote", "S. the page marks the mode last chosen", JSON.stringify(now));
    await ctx.close();
  }
  /* Fit: no wrap, no sideways scroll, at 360, 390 and 430. */
  for (const [w, h] of [[360, 780], [390, 844], [430, 932]]) {
    const ctx = await browser.newContext({ ...PHONE, viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
    await ready(p);
    const rowFit = await (async () => {
      await p.tap("#tt-mode-summary");
      await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
      await p.waitForTimeout(350);
      return p.evaluate(() => { const s = document.getElementById("tt-mode-sheet"), b = document.getElementById("tt-mode-pick"); return { side: s.scrollWidth <= s.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1, rowH: Math.round(b.getBoundingClientRect().height) }; });
    })();
    await p.tap("#tt-mode-sheet #tt-mode-pick");
    await p.waitForTimeout(450);
    const m = await p.evaluate(() => {
      const s = document.getElementById("tt-mode-sheet"), list = document.getElementById("tt-mode-page-list"), page = document.getElementById("tt-mode-page");
      const names = [...page.querySelectorAll(".mode-list__name")];
      const wrap = names.filter((n) => n.scrollWidth > n.clientWidth + 1 || n.getClientRects().length !== 1).map((n) => n.textContent);
      const rows = [...page.querySelectorAll("button[data-mode-row]")];
      const out = rows.filter((r) => { const q = r.getBoundingClientRect(); return q.right > innerWidth + 0.5 || q.left < -0.5; }).length;
      return { side: s.scrollWidth <= s.clientWidth + 1 && list.scrollWidth <= list.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1, wrap, out, small: rows.filter((r) => r.getBoundingClientRect().height < 43.5).length };
    });
    chk(rowFit.side && rowFit.rowH >= 44 && m.side && m.wrap.length === 0 && m.out === 0 && m.small === 0, `S. at ${w} px: no wrap, no sideways scroll, every row 44 px`, JSON.stringify({ rowFit, m }));
    await ctx.close();
  }
}

/* ── T: adaptive and letters are not in the Mode chooser (release 192) ── */
{
  console.log("\nT. adaptive and letters are chosen from Learn, not from the Mode chooser, and still run");
  const NAMES = { adaptive: "Adaptive practice", letters: "Letter practice" };
  /* The panel and the phone's Mode page list neither. */
  {
    const ctx = await browser.newContext(DESK);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    p.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
    await ready(p);
    const own = await p.evaluate(() => ({
      bar: document.querySelectorAll("#tt-mode-bar [data-mode]").length,
      rows: [...document.querySelectorAll("[data-mode-row]")].map((r) => r.dataset.modeRow),
    }));
    chk(own.bar === 0 && !own.rows.includes("adaptive") && !own.rows.includes("letters") && own.rows.includes("zen"), "T. neither mode is in the desktop chooser or the phone's Mode page, and the bar has no test buttons (release 193)", JSON.stringify(own));
    for (const mode of ["adaptive", "letters"]) {
      await p.goto(B + `/practice/?mode=${mode}`, { waitUntil: "load" });
      await ready(p);
      const st = await p.evaluate(() => {
        const b = document.getElementById("tt-mode-pick");
        return { running: window.__tt.mode, shown: !!b && !!b.offsetParent, name: document.getElementById("tt-mode-pick-name").textContent.trim(), says: b.getAttribute("aria-label"), checked: [...document.querySelectorAll("[data-mode-row][aria-current]")].length, groupShown: document.querySelectorAll("#tt-mode-bar [data-mode]").length > 0 };
      });
      chk(st.running === mode && st.shown && st.name === NAMES[mode] && /^Mode: .+\. Every mode$/.test(st.says) && !/undefined/.test(st.says) && st.checked === 0 && !st.groupShown, `T. ?mode=${mode} runs, and the mode button names it "${NAMES[mode]}" with no row checked`, JSON.stringify(st));
      await p.click("#tt-mode-pick");
      const open = await p.evaluate(() => ({ expanded: document.getElementById("tt-mode-pick").getAttribute("aria-expanded"), panel: !document.getElementById("tt-mode-panel").hidden }));
      chk(open.expanded === "true" && open.panel, `T. ?mode=${mode}: the button opens the chooser`, JSON.stringify(open));
      await p.keyboard.press("Escape");
      /* Choosing a row leaves for that mode. */
      await p.click("#tt-mode-pick");
      await p.click('#tt-mode-panel [data-mode-row="words"]');
      await settled(p, () => window.__tt && window.__tt.mode === "words");
      chk((await query(p)).mode === "words", `T. ?mode=${mode}: choosing Words from the chooser leaves for it`);
    }
    /* The first paint names it too, before any module loads (release 193);
       the blocked modules' own errors are not the page's. */
    const errsBefore = errs.length;
    await p.route("**/assets/js/**", (r) => r.abort());
    await p.goto(B + "/practice/?mode=letters", { waitUntil: "load" });
    const early = await p.evaluate(() => ({ name: document.getElementById("tt-mode-pick-name").textContent.trim(), shown: !!document.getElementById("tt-mode-pick").offsetParent, checked: document.querySelectorAll("#tt-mode-panel [aria-current]").length }));
    chk(early.name === "Letter practice" && early.shown && early.checked === 0, "T. the first paint names Letter practice on the button and checks no row", JSON.stringify(early));
    await p.unroute("**/assets/js/**");
    errs.length = errsBefore;
    chk(errs.length === 0, "T. no console errors or page errors at either address", errs.join(" | "));
    await ctx.close();
  }
  /* On a phone: the Mode page, and the row names the mode. */
  {
    const ctx = await browser.newContext(PHONE);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    p.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    await p.goto(B + "/practice/?mode=adaptive", { waitUntil: "load" });
    await ready(p);
    await p.tap("#tt-mode-summary");
    await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    await p.waitForTimeout(350);
    const row = await p.evaluate(() => ({ name: document.querySelector("#tt-mode-sheet #tt-mode-pick-name").textContent.trim(), shown: !!document.querySelector("#tt-mode-sheet #tt-mode-pick").offsetParent }));
    await p.tap("#tt-mode-sheet #tt-mode-pick");
    await p.waitForTimeout(450);
    const pg = await p.evaluate(() => ({ rows: [...document.querySelectorAll("#tt-mode-page [data-mode-row]")].map((r) => r.dataset.modeRow), current: document.querySelectorAll("#tt-mode-page [aria-current]").length }));
    chk(row.shown && row.name === "Adaptive practice" && !pg.rows.includes("adaptive") && !pg.rows.includes("letters") && pg.rows.includes("zen") && pg.current === 0, "T. on a phone, the Mode row names Adaptive practice, and the Mode page lists neither mode and checks nothing", JSON.stringify({ row, pg }));
    chk(errs.length === 0, "T. on a phone: no console errors", errs.join(" | "));
    await ctx.close();
  }
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
