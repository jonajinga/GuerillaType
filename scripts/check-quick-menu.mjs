#!/usr/bin/env node
/* The test's menu and header, after the owner's decisions of 1 November
   2026 (plans/parity.md, section 11, items 3, 4 and 5).

     A. Pause and End test in a phone's header. Before a run the header
        holds the button that names the test, Restart and More; while a
        run goes that button gives way to Pause and End test beside
        Restart, and when the run ends it is back. Restart, More, the
        header and the text do not move (measured, at 390 and 320 px,
        and with the way back of a lesson), nothing runs off the screen,
        and the header reports no layout shift. Each button is 44 px,
        has a name, and shows its focus.
     B. They do what More's Pause and End test do: Pause stops the clock
        and becomes Resume (its name too), Resume starts it again; a
        test paused and finished is saved and sets no best; End test
        shows the card, and a test ended early is saved and sets no best.
     C. The help window is gone: More has no How it works and no
        script opens it; More links to the guide in its place; the
        guide says neither "help and feedback" nor that an End test
        button sits beside the time on a phone.
     D. "?" opens a short list of keyboard shortcuts: a dialog with a
        name and two lists, holding the shortcuts the code has (and
        following Quick restart), and none it has not; Escape closes it
        and focus goes back. With the one-key shortcuts turned off, "?"
        does nothing and Ctrl+/ still opens it, saying so. It never
        fires while typing: not in the typing input (the "?" is typed),
        not during a run with focus elsewhere, not in a field.
     E. Quick settings, on a computer: eight items, each a submenu
        (menuitem, aria-haspopup, aria-expanded, a labelled menu of
        menuitemradio and menuitemcheckbox items). Each is opened and
        used with the keyboard alone (Right or Enter opens, Up and Down
        move, Enter chooses), a choice leaves the menu open, Escape
        closes the list before the menu, and Left closes it too. Each
        choice writes the profile field Settings writes, with the value
        Settings writes (the same choices made in Settings, compared
        field by field), is put on the page at once, and Settings shows
        it on its next visit.
     F. While a run is going the group is not in the menu, and opening
        the menu does not pause or end the run.
     G. Fit: at 320 px on a phone the menu and an open list fit the
        width, scroll within themselves, every row is at least 44 px and
        no label is cut off; on a computer (1024 and 1440 px) the menu
        stays inside the window.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-quick-menu.mjs
          (npm run quick-menu; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
  return ok;
}
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const phone = (w, h) => ({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: PHONE_UA });
const DESK = { viewport: { width: 1280, height: 800 } };

const browser = await chromium.launch();
const errors = [];
async function fresh(opts = DESK, prefs = null) {
  const ctx = await browser.newContext(opts);
  /* A shortcut's keys as a reader sees them: "Tab then Enter",
     "Ctrl + K". */
  await ctx.addInitScript(() => {
    window.__keysOf = (dt) => [...dt.children].map((c) => c.classList.contains("shortcuts__plus") ? "+" : c.textContent.trim()).join(" ");
  });
  /* Layout shifts in the header, every one, input or not. */
  await ctx.addInitScript(() => {
    window.__headerShift = 0;
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if ((e.sources || []).some((s) => s.node && s.node.closest && s.node.closest("#site-header"))) window.__headerShift += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  if (prefs) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async (prefs) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), ...prefs }; return q; });
    }, prefs);
  }
  return { ctx, p };
}
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
const targetText = (p) => p.evaluate(() => { const t = window.__tt.target; return Array.isArray(t) ? t.join(" ") : String(t); });
const prefsNow = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { prefs: a.preferences || {}, settings: a.settings || {}, speed: m.liveSpeedOn(a) }; });
const box = (p, sel) => p.evaluate((sel) => {
  const e = document.querySelector(sel);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return r.width ? { l: Math.round(r.left * 10) / 10, t: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } : null;
}, sel);
const same = (a, b) => !!a && !!b && a.l === b.l && a.t === b.t && a.w === b.w && a.h === b.h;

/* ── A and B: the phone header ───────────────────────────────────── */
console.log("\nA. Pause and End test in a phone's header");
for (const [w, h, path, label] of [[390, 844, "/practice/?mode=time&duration=30", "a timed test at 390 px"], [320, 640, "/practice/?mode=time&duration=30", "a timed test at 320 px"], [320, 640, "/practice/?lesson=1", "a lesson at 320 px"], [390, 844, "/", "the home page at 390 px"]]) {
  const { ctx, p } = await fresh(phone(w, h));
  await p.goto(B + path, { waitUntil: "load" });
  await ready(p);
  await p.waitForTimeout(600);
  const state = () => p.evaluate(() => {
    const shown = (id) => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0; };
    const inHeader = (id) => { const e = document.getElementById(id); return !!e && !!e.closest("#site-header"); };
    return { summary: shown("tt-mode-summary"), pause: shown("tt-bar-pause"), stop: shown("tt-bar-stop"), inHeader: inHeader("tt-bar-pause") && inHeader("tt-bar-stop"), scrollW: document.documentElement.scrollWidth, vw: innerWidth };
  });
  const plain = !/lesson/.test(path);
  const before = await state();
  const pos0 = { restart: await box(p, "#tt-restart"), more: await box(p, "#tt-more"), header: await box(p, "#site-header"), text: await box(p, "#tt-text"), back: await box(p, "#tt-back-link") };
  chk(before.inHeader && !before.pause && !before.stop && before.summary === plain, `A. ${label}: before a run the header is as it was, with no Pause or End test`, JSON.stringify(before));
  const shift0 = await p.evaluate(() => window.__headerShift);
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  const text = await targetText(p);
  await p.keyboard.type(text.slice(0, 4), { delay: 70 });
  await p.waitForTimeout(400);
  const during = await state();
  const pos1 = { restart: await box(p, "#tt-restart"), more: await box(p, "#tt-more"), header: await box(p, "#site-header"), text: await box(p, "#tt-text"), back: await box(p, "#tt-back-link"), pause: await box(p, "#tt-bar-pause"), stop: await box(p, "#tt-bar-stop") };
  chk(during.pause && during.stop && !during.summary, `A. ${label}: while the run goes, Pause and End test take the mode button's place`, JSON.stringify(during));
  chk(same(pos0.restart, pos1.restart) && same(pos0.more, pos1.more) && same(pos0.header, pos1.header) && same(pos0.text, pos1.text),
    `A. ${label}: Restart, More, the header and the text do not move`, JSON.stringify({ pos0, pos1 }));
  chk(pos1.pause && pos1.stop && pos1.pause.w >= 44 && pos1.pause.h >= 44 && pos1.stop.w >= 44 && pos1.stop.h >= 44 && pos1.stop.l + pos1.stop.w <= pos1.restart.l + 0.5 && pos1.pause.l + pos1.pause.w <= pos1.stop.l + 0.5,
    `A. ${label}: each is 44 px, in the order Pause, End test, Restart`, JSON.stringify(pos1));
  chk(during.scrollW <= during.vw && pos1.pause.l >= 0 && pos1.more.l + pos1.more.w <= during.vw + 0.5, `A. ${label}: nothing runs off the screen`, JSON.stringify(during));
  if (!plain) chk(pos0.back && pos1.back && pos0.back.l === pos1.back.l && pos1.back.w < pos0.back.w, `A. ${label}: the way back keeps its place and gives up its name for the run`, JSON.stringify([pos0.back, pos1.back]));
  const names = await p.evaluate(() => ({ pause: document.getElementById("tt-bar-pause").getAttribute("aria-label"), stop: document.getElementById("tt-bar-stop").getAttribute("aria-label"), visual: getComputedStyle(document.querySelector("#tt-bar-pause .test-bar__run-icon--pause")).display }));
  chk(names.pause === "Pause the test" && names.stop === "End the test" && names.visual !== "none", `A. ${label}: they are named Pause the test and End the test`, JSON.stringify(names));
  /* Focus, as a keyboard reaches it. */
  await p.keyboard.press("Shift");
  const ring = await p.evaluate(() => { const b = document.getElementById("tt-bar-pause"); b.focus(); const cs = getComputedStyle(b); return { fv: b.matches(":focus-visible"), outline: cs.outlineStyle, width: cs.outlineWidth }; });
  chk(ring.fv && ring.outline !== "none" && parseFloat(ring.width) >= 2, `A. ${label}: Pause shows its focus`, JSON.stringify(ring));
  await p.evaluate(() => document.getElementById("tt-input").focus());

  if (w === 390 && plain && path !== "/") {
    /* B. Pause, Resume and End test. */
    console.log("\nB. Pause and End test from the header");
    await p.waitForTimeout(600);
    await p.tap("#tt-bar-pause");
    await p.waitForTimeout(300);
    const paused = await p.evaluate(() => ({ at: !!window.__tt._pauseAt, user: window.__tt._userPaused, name: document.getElementById("tt-bar-pause").getAttribute("aria-label"), icon: getComputedStyle(document.querySelector("#tt-bar-pause .test-bar__run-icon--resume")).display, more: document.querySelector("#tt-pause .more-menu__label").textContent }));
    chk(paused.at && paused.user && paused.name === "Resume the test" && paused.icon !== "none" && paused.more === "Resume", "B. Pause stops the clock, and it and More's Pause both offer Resume", JSON.stringify(paused));
    const t0 = await p.evaluate(() => window.__tt.startTs);
    await p.waitForTimeout(700);
    await p.tap("#tt-bar-pause");
    await p.waitForTimeout(300);
    const resumed = await p.evaluate(() => ({ at: !!window.__tt._pauseAt, name: document.getElementById("tt-bar-pause").getAttribute("aria-label"), startTs: window.__tt.startTs, running: window.__tt.running }));
    chk(!resumed.at && resumed.name === "Pause the test" && resumed.running && resumed.startTs > t0 + 500, "B. Resume starts it again, and the pause is left out of the time", JSON.stringify({ ...resumed, t0 }));
    await p.tap("#tt-bar-stop");
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(500);
    const after = await state();
    const pos2 = { restart: await box(p, "#tt-restart"), more: await box(p, "#tt-more"), header: await box(p, "#site-header") };
    chk(await p.evaluate(() => !document.getElementById("tt-results").hidden), "B. End test shows the results card");
    chk(after.summary && !after.pause && !after.stop && same(pos0.restart, pos2.restart) && same(pos0.more, pos2.more) && same(pos0.header, pos2.header),
      "A. after the run the header is as it was before, and nothing moved", JSON.stringify({ after, pos2 }));
    const shift = await p.evaluate((s0) => window.__headerShift - s0, shift0);
    chk(shift === 0, "A. the header reports no layout shift through the run", String(shift));
  } else if (plain) {
    await p.evaluate(() => window.ttFinish && window.ttFinish());
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    const after = await state();
    chk(after.summary && !after.pause && !after.stop, `A. ${label}: after the run the mode button is back`, JSON.stringify(after));
    const shift = await p.evaluate((s0) => window.__headerShift - s0, shift0);
    chk(shift === 0, `A. ${label}: the header reports no layout shift`, String(shift));
  }
  await ctx.close();
}

/* B, continued: what a paused test and an ended test set. */
{
  const { ctx, p } = await fresh(phone(390, 844));
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  const text = await targetText(p);
  await p.keyboard.type(text.slice(0, 6), { delay: 70 });
  await p.waitForTimeout(600);
  await p.tap("#tt-bar-pause");
  await p.waitForTimeout(400);
  await p.tap("#tt-bar-pause");
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  await p.keyboard.type(text.slice(6), { delay: 40 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(500);
  const r1 = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const s = (m.getActive().sessions || [])[0] || {}; return { reason: (document.getElementById("tt-no-best") || {}).dataset?.reason || null, saved: !!s.id, noBest: s.noBest || null }; });
  chk(r1.reason === "paused" && r1.saved && r1.noBest === "paused", "B. a test paused from the header is saved and sets no best", JSON.stringify(r1));

  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  const t2 = await targetText(p);
  await p.keyboard.type(t2.slice(0, 22), { delay: 260 });
  await p.waitForTimeout(300);
  await p.tap("#tt-bar-stop");
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(500);
  const r2 = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const s = (m.getActive().sessions || [])[0] || {}; return { reason: (document.getElementById("tt-no-best") || {}).dataset?.reason || null, noBest: s.noBest || null, mode: s.mode }; });
  chk(r2.reason === "early" && r2.noBest === "early" && r2.mode === "time", "B. a test ended from the header is saved and sets no best", JSON.stringify(r2));
  await ctx.close();
}

/* ── C: the help window is gone ──────────────────────────────────── */
console.log("\nC. The help window is gone; More links to the guide");
{
  const { ctx, p } = await fresh(DESK);
  await p.goto(B + "/practice/", { waitUntil: "load" });
  await ready(p);
  await p.click("#tt-more");
  await p.waitForTimeout(200);
  const m = await p.evaluate(() => {
    const items = [...document.querySelectorAll("#tt-more-menu .more-menu__item")].filter((i) => !i.closest(".qs-panel"));
    const guide = items.find((i) => i.textContent.trim() === "Guide");
    return { labels: items.map((i) => i.textContent.trim()), guide: guide ? { tag: guide.tagName, href: guide.getAttribute("href"), role: guide.getAttribute("role") } : null,
      help: !!document.getElementById("tt-help"), fn: typeof window.openInfoModal, modal: !!document.getElementById("info-modal") };
  });
  chk(!m.labels.some((l) => /how it works/i.test(l)) && !m.help && m.fn === "undefined" && !m.modal, "C. no How it works in More, and nothing on the page opens the help window", JSON.stringify(m));
  chk(m.guide && m.guide.tag === "A" && m.guide.href === "/guide/" && m.guide.role === "menuitem", "C. More has a link to the guide, a menu item", JSON.stringify(m.guide));
  const order = m.labels.indexOf("Guide") === m.labels.indexOf("Typing settings") + 1 && m.labels.indexOf("Send feedback") === m.labels.indexOf("Guide") + 1;
  chk(order, "C. in the help window's old place, between Typing settings and Send feedback", m.labels.join(", "));
  const main = await (await p.request.get(B + "/assets/js/main.js")).text();
  chk(!/info-modal/.test(main), "C. the site's script no longer loads the help window");
  const guide = await (await p.request.get(B + "/guide/")).text();
  const plain = guide.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  chk(!/help and feedback/.test(plain) && !/With no Esc key on a phone, an End test button/.test(plain) && !/shortcuts overlay/.test(plain) && /Quick settings/.test(plain) && /gives way to Pause and End test/.test(plain),
    "C. the guide no longer mentions the help window, and describes Quick settings and the header's Pause and End test");
  await p.goto(B + "/guide/#keyboard-shortcuts", { waitUntil: "load" });
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => { const h = document.getElementById("keyboard-shortcuts"); return !!h && h.textContent.trim() === "Keyboard shortcuts"; }), "C. the guide's shortcuts section answers to the address the list links to");
  await ctx.close();
}

/* ── D: the shortcuts list ───────────────────────────────────────── */
console.log("\nD. ? opens a short list of keyboard shortcuts");
{
  const { ctx, p } = await fresh(DESK);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  const link = p.locator("main a").first();
  await link.focus();
  await p.keyboard.press("Shift+Slash");
  await p.waitForTimeout(250);
  const d = await p.evaluate(() => {
    const el = document.getElementById("shortcuts-overlay");
    if (!el) return null;
    const name = el.getAttribute("aria-labelledby") ? document.getElementById(el.getAttribute("aria-labelledby")).textContent : el.getAttribute("aria-label");
    const rows = [...el.querySelectorAll(".shortcuts-list dt")].map((dt) => [window.__keysOf(dt), dt.nextElementSibling.textContent.trim()]);
    return { open: el.open, modal: el.matches(":modal"), name, groups: [...el.querySelectorAll(".shortcuts-group__title")].map((h) => h.textContent), rows, links: [...el.querySelectorAll("a")].map((a) => a.getAttribute("href")) };
  });
  chk(d && d.open && d.modal && d.name === "Keyboard shortcuts", "D. ? opens a dialog named Keyboard shortcuts", JSON.stringify(d && { open: d.open, name: d.name }));
  const has = (keys, desc) => d.rows.some(([k, t]) => k === keys && desc.test(t));
  chk(d && JSON.stringify(d.groups) === JSON.stringify(["In a test", "Anywhere"]) && d.rows.length <= 10, "D. a short list, in two groups", JSON.stringify(d && d.groups) + ` ${d && d.rows.length} rows`);
  chk(d && has("Tab then Enter", /^Restart the test/) && has("Esc", /^End the test/) && has("Enter", /next test/) && has("Ctrl + Backspace", /whole word/),
    "D. it lists the test's keys: Tab then Enter, Esc, Enter on the card, Ctrl+Backspace", JSON.stringify(d && d.rows));
  chk(d && has("Ctrl + K", /^Search/) && has("/", /^Search/) && has("?", /^This list/) && has("Alt + T", /light and dark/) && has("Alt + letter", /H home.*X your texts/),
    "D. and the site's: Ctrl+K, /, ?, Alt+T and Alt with a letter", JSON.stringify(d && d.rows.slice(4)));
  chk(d && !d.rows.some(([k]) => /Alt \+ R|F11|Space/.test(k)), "D. and none the site does not have (Alt+R was retired)");
  chk(d && d.links.includes("/guide/#keyboard-shortcuts") && d.links.includes("/settings/#pref-singleKeyShortcutsOff"), "D. it links to the guide's full table and to the one-key switch", JSON.stringify(d && d.links));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  const closed = await p.evaluate(() => ({ open: document.getElementById("shortcuts-overlay").open, focus: document.activeElement.tagName + ":" + (document.activeElement.getAttribute("href") || "") }));
  const linkHref = await link.getAttribute("href");
  chk(!closed.open && closed.focus === "A:" + linkHref, "D. Escape closes it, and focus goes back where it was", JSON.stringify(closed));
  /* Ctrl+/ too. */
  await p.keyboard.press("Control+Slash");
  await p.waitForTimeout(150);
  chk(await p.evaluate(() => document.getElementById("shortcuts-overlay").open), "D. Ctrl+/ opens it too");
  await p.keyboard.press("Escape");

  /* Quick restart changes what it says. */
  await p.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((q) => { q.preferences.quickRestart = "esc"; return q; }); });
  await p.keyboard.press("Shift+Slash");
  await p.waitForTimeout(150);
  const esc = await p.evaluate(() => [...document.querySelectorAll("#shortcuts-overlay .shortcuts-list dt")].map((dt) => [window.__keysOf(dt), dt.nextElementSibling.textContent.trim()]));
  chk(esc.some(([k, t]) => k === "Esc" && /^Restart the test/.test(t)) && !esc.some(([k, t]) => k === "Esc" && /^End the test/.test(t)), "D. with Quick restart on Esc, it says Esc restarts", JSON.stringify(esc.slice(0, 3)));
  await p.keyboard.press("Escape");

  /* The one-key switch. */
  await p.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((q) => { q.preferences.quickRestart = "off"; q.preferences.singleKeyShortcutsOff = true; return q; }); });
  await p.reload({ waitUntil: "load" });
  await p.keyboard.press("Shift+Slash");
  await p.waitForTimeout(200);
  chk(await p.evaluate(() => !(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open)), "D. with the one-key shortcuts turned off, ? does nothing");
  await p.keyboard.press("Control+Slash");
  await p.waitForTimeout(200);
  const off = await p.evaluate(() => { const el = document.getElementById("shortcuts-overlay"); return { open: !!el && el.open, foot: el ? el.querySelector(".shortcuts-overlay__foot").textContent : "" }; });
  chk(off.open && /turned off/.test(off.foot), "D. and Ctrl+/ opens it, saying the one-key shortcuts are off", JSON.stringify(off));
  await ctx.close();
}
{
  /* Never while typing. */
  const { ctx, p } = await fresh(DESK);
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.click("#tt-text", { position: { x: 10, y: 10 } });
  await p.keyboard.press("Shift+Slash");
  await p.waitForTimeout(200);
  const typed = await p.evaluate(() => ({ open: !!(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open), cursor: window.__tt.cursor, running: window.__tt.running, errors: window.__tt.errors || window.__tt.errorCount || 0 }));
  chk(!typed.open && typed.running, "D. in the typing input, ? is typed into the test, and the list stays shut", JSON.stringify(typed));
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press("Shift+Slash");
  await p.waitForTimeout(200);
  const run = await p.evaluate(() => ({ open: !!(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open), running: document.body.hasAttribute("data-running") }));
  chk(!run.open && run.running, "D. during a run, with focus off the text, ? does not open it", JSON.stringify(run));
  await p.keyboard.press("Escape");
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForFunction(() => { const c = document.getElementById("settings-changed-count"); return !!c && c.textContent.trim() !== ""; }, null, { timeout: 15000 }).catch(() => {});
  await p.waitForSelector("#settings-search");
  await p.focus("#settings-search");
  await p.keyboard.type("a?");
  await p.waitForTimeout(200);
  const field = await p.evaluate(() => ({ open: !!(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open), value: document.getElementById("settings-search").value }));
  chk(!field.open && field.value === "a?", "D. in a field, ? is typed and the list stays shut", JSON.stringify(field));
  await ctx.close();
}

/* ── E: Quick settings on a computer ─────────────────────────────── */
console.log("\nE. Quick settings");
const ITEMS = ["theme", "background", "sound", "font", "readouts", "keyboard", "look", "pace"];
const LABELS = ["Theme", "Background picture", "Sound", "Typing font and size", "Live readouts", "On-screen keyboard", "How the text looks", "Pace cursor"];
/* What each item chooses, as a list of [option id] pressed in turn, and
   the profile fields it must leave, as Settings would. */
const PLAN = {
  theme: { picks: ["theme:dark"], fields: { themePreset: "dark" } },
  background: { picks: ["bg:twilight", "dim:strong"], fields: { background: "twilight", backgroundDim: "strong" } },
  sound: { picks: ["sound:thock", "vol:0.75"], fields: { soundTheme: "thock", soundVolume: 0.75 } },
  font: { picks: ["font:fira-code", "size:2.4"], fields: { typingFont: "fira-code", fontSize: 2.4 } },
  readouts: { picks: ["ro:speed", "ro:acc", "avg:both", "style:bar"], fields: { showLiveAccuracy: true, showAverage: "both", liveStyle: "bar" }, speed: true },
  keyboard: { picks: ["kb:on", "kbm:react"], fields: { showVirtualKeyboard: true, keyboardMode: "react" } },
  /* Highlight is a choice (the input extras, plans/parity.md section 12),
     listed after the switches. */
  look: { picks: ["look:flipColors", "look:colorfulWords", "look:smoothLines", "hl:current"], fields: { highlightWord: "current", flipColors: true, colorfulWords: true, smoothLines: true } },
  pace: { picks: ["pace:custom", "pace:faster"], fields: { paceCaret: "custom", paceCaretWpm: 65 } },
};
const quickWrote = {};
{
  const { ctx, p } = await fresh(DESK, { themeFavorites: { nord: true } });
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.click("#tt-more");
  await p.waitForTimeout(200);
  const sem = await p.evaluate(() => {
    const g = document.getElementById("tt-qs");
    const items = [...g.querySelectorAll(".qs-item__open")];
    return { group: g.getAttribute("role"), name: document.getElementById(g.getAttribute("aria-labelledby")).textContent,
      items: items.map((b) => ({ role: b.getAttribute("role"), pop: b.getAttribute("aria-haspopup"), exp: b.getAttribute("aria-expanded"), label: b.querySelector(".more-menu__label").textContent, panel: document.getElementById(b.getAttribute("aria-controls"))?.getAttribute("role") })) };
  });
  chk(sem.group === "group" && sem.name === "Quick settings", "E. Quick settings is a named group in the menu", JSON.stringify({ group: sem.group, name: sem.name }));
  chk(JSON.stringify(sem.items.map((i) => i.label)) === JSON.stringify(LABELS), "E. with the owner's eight items, in order", sem.items.map((i) => i.label).join(", "));
  chk(sem.items.every((i) => i.role === "menuitem" && i.pop === "menu" && i.exp === "false" && i.panel === "menu"), "E. each a menu item that opens a submenu", JSON.stringify(sem.items[0]));
  await p.keyboard.press("Escape");

  for (let n = 0; n < ITEMS.length; n++) {
    const id = ITEMS[n], plan = PLAN[id];
    /* By keyboard alone: open More from its button, go down to the item. */
    await p.focus("#tt-more");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(150);
    let guard = 0;
    while (guard++ < 30 && !(await p.evaluate((id) => document.activeElement && document.activeElement.id === "tt-qs-" + id, id))) await p.keyboard.press("ArrowDown");
    chk(guard < 30, `E. ${LABELS[n]}: Down reaches it`);
    await p.keyboard.press(n % 2 ? "Enter" : "ArrowRight");
    await p.waitForTimeout(150);
    const opened = await p.evaluate((id) => {
      const b = document.getElementById("tt-qs-" + id), panel = document.getElementById(`tt-qs-${id}-list`);
      const opts = [...panel.querySelectorAll(".qs-opt")];
      return { exp: b.getAttribute("aria-expanded"), shown: !panel.hidden, label: document.getElementById(panel.getAttribute("aria-labelledby")).textContent.trim(), inside: panel.contains(document.activeElement),
        roles: [...new Set(opts.map((o) => o.getAttribute("role")))], checks: opts.filter((o) => /radio|checkbox/.test(o.getAttribute("role"))).every((o) => /^(true|false)$/.test(o.getAttribute("aria-checked"))),
        others: [...document.querySelectorAll(".qs-item")].filter((i) => i.dataset.qsItem !== id && i.getClientRects().length).length };
    }, id);
    chk(opened.exp === "true" && opened.shown && opened.inside && opened.label === LABELS[n] && opened.others === 0, `E. ${LABELS[n]}: ${n % 2 ? "Enter" : "Right"} opens its list in its place and moves into it`, JSON.stringify(opened));
    chk(opened.checks && opened.roles.every((r) => ["menuitemradio", "menuitemcheckbox", "menuitem"].includes(r)), `E. ${LABELS[n]}: its choices are radio and checkbox menu items that say whether they are on`, opened.roles.join(", "));
    if (id === "theme") {
      const names = await p.evaluate(() => [...document.querySelectorAll("#tt-qs-theme-list .qs-opt")].map((o) => o.textContent.trim()));
      chk(names.includes("Light") && names.includes("Dark") && names.includes("Nord") && names.includes("More themes"), "E. Theme: light and dark, the favorites by name, and More themes", names.join(", "));
    }
    for (const pick of plan.picks) {
      let g = 0;
      while (g++ < 30 && !(await p.evaluate((pick) => document.activeElement && document.activeElement.dataset.qsId === pick, pick))) await p.keyboard.press("ArrowDown");
      if (!chk(g < 30, `E. ${LABELS[n]}: Down reaches ${pick}`)) break;
      await p.keyboard.press(pick === "pace:faster" ? " " : "Enter");
      await p.waitForTimeout(id === "theme" ? 400 : 200);
    }
    const after = await p.evaluate((id) => ({ menu: !document.getElementById("tt-more-menu").hidden, list: !document.getElementById(`tt-qs-${id}-list`).hidden, focusIn: document.getElementById(`tt-qs-${id}-list`).contains(document.activeElement) }), id);
    chk(after.menu && after.list && after.focusIn, `E. ${LABELS[n]}: the menu and the list stay open after a choice, focus on it`, JSON.stringify(after));
    const now = await prefsNow(p);
    const wrote = Object.fromEntries(Object.keys(plan.fields).map((k) => [k, now.prefs[k]]));
    chk(JSON.stringify(wrote) === JSON.stringify(plan.fields) && (!plan.speed || now.speed), `E. ${LABELS[n]}: writes ${Object.keys(plan.fields).join(", ")}${plan.speed ? " and live speed" : ""}`, JSON.stringify({ wrote, speed: now.speed }));
    Object.assign(quickWrote, wrote);
    if (plan.speed) quickWrote.__speed = now.speed;
    /* Put on the page at once. */
    const shown = await p.evaluate(async (id) => {
      const root = document.documentElement, live = document.getElementById("tt-live"), stage = document.getElementById("tt-stage");
      if (id === "theme") return root.getAttribute("data-theme") === "dark";
      if (id === "background") return root.getAttribute("data-backdrop") === "twilight" && Number(root.getAttribute("data-backdrop-dim")) >= 0.94;
      if (id === "sound") {
        /* The page's own copy of the module, at the address it loaded. */
        const url = performance.getEntriesByType("resource").map((r) => r.name).find((n) => /\/engine\/sounds\.js/.test(n)) || "/assets/js/engine/sounds.js";
        const S = await import(url);
        const s = S.getSoundPrefs();
        return s.theme === "thock" && s.volume === 0.75;
      }
      if (id === "font") return root.getAttribute("data-typing-font-id") === "fira-code" && root.style.getPropertyValue("--fs-typing").trim() === "2.4rem";
      if (id === "readouts") return live.getAttribute("data-show-wpm") === "true" && live.getAttribute("data-show-acc") === "true" && live.getAttribute("data-style") === "bar" && live.getAttribute("data-show-avg") === "true";
      if (id === "look") return ["word", "flip", "colorful", "smooth"].every((t) => (stage.getAttribute("data-look") || "").split(" ").includes(t));
      return true;
    }, id);
    chk(shown, `E. ${LABELS[n]}: the change is on the page at once`);
    /* Escape: the list first, then the menu. (Left, from the first
       item: in a row of short choices it moves along the row.) */
    if (n === 3) {
      await p.keyboard.press("ArrowLeft");
      const along = await p.evaluate(() => document.activeElement.dataset.qsId);
      chk(along === "size:1.8", "E. Typing font and size: in a row of sizes, Left moves to the size before", String(along));
      await p.keyboard.press("Home");
    }
    await p.keyboard.press(n === 3 ? "ArrowLeft" : "Escape");
    await p.waitForTimeout(100);
    const esc1 = await p.evaluate((id) => ({ menu: !document.getElementById("tt-more-menu").hidden, list: !document.getElementById(`tt-qs-${id}-list`).hidden, focus: document.activeElement.id, exp: document.getElementById("tt-qs-" + id).getAttribute("aria-expanded") }), id);
    chk(esc1.menu && !esc1.list && esc1.focus === "tt-qs-" + id && esc1.exp === "false", `E. ${LABELS[n]}: ${n === 3 ? "Left" : "Escape"} closes the list and goes back to its item`, JSON.stringify(esc1));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    const esc2 = await p.evaluate(() => ({ menu: !document.getElementById("tt-more-menu").hidden, focus: document.activeElement.id }));
    chk(!esc2.menu && esc2.focus === "tt-more", `E. ${LABELS[n]}: Escape again closes the menu, back on More`, JSON.stringify(esc2));
    if (id === "keyboard" || id === "pace") {
      await p.waitForTimeout(400);
      const drawn = await p.evaluate((id) => id === "keyboard" ? !document.getElementById("tt-live-keyboard").hidden && document.getElementById("tt-live-keyboard").getBoundingClientRect().height > 0 : !!window.__ttPaceCaret, id);
      chk(drawn, `E. ${LABELS[n]}: once the menu closes, the test is drawn again with it`);
    }
  }
  /* Tab closes the menu from a list. */
  await p.focus("#tt-more");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(100);
  await p.focus("#tt-qs-look");
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("Tab");
  await p.waitForTimeout(100);
  chk(await p.evaluate(() => document.getElementById("tt-more-menu").hidden), "E. Tab closes the menu, from inside a list");
  /* A mouse click on an item opens it; a click on it again closes it. */
  await p.click("#tt-more");
  await p.click("#tt-qs-sound");
  await p.waitForTimeout(100);
  const c1 = await p.evaluate(() => document.getElementById("tt-qs-sound").getAttribute("aria-expanded"));
  await p.click("#tt-qs-sound");
  await p.waitForTimeout(100);
  const c2 = await p.evaluate(() => ({ exp: document.getElementById("tt-qs-sound").getAttribute("aria-expanded"), menu: !document.getElementById("tt-more-menu").hidden }));
  chk(c1 === "true" && c2.exp === "false" && c2.menu, "E. a click opens a list, and a click on its item closes it again", JSON.stringify({ c1, c2 }));
  await p.keyboard.press("Escape");

  /* Settings shows every change on its next visit. */
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForFunction(() => { const c = document.getElementById("settings-changed-count"); return !!c && c.textContent.trim() !== ""; }, null, { timeout: 15000 }).catch(() => {});
  await p.waitForSelector("#pref-background");
  await p.waitForTimeout(500);
  const s = await p.evaluate(() => {
    const v = (id) => document.getElementById(id).value, c = (id) => document.getElementById(id).checked;
    const card = document.querySelector('.theme-card[data-theme-id="dark"] .theme-card__pick');
    return { theme: card && card.getAttribute("aria-pressed"), themeName: (document.getElementById("settings-theme-name") || {}).textContent, bg: v("pref-background"), dim: v("pref-backgroundDim"), dimRow: !document.getElementById("pref-backgroundDim-row").hidden,
      sound: v("pref-soundTheme"), vol: v("pref-soundVolume"), font: v("pref-typingFont"), size: v("pref-fontSize"), sizeOut: document.getElementById("pref-fontSize-out").textContent,
      speed: c("set-live-wpm"), acc: c("pref-showLiveAccuracy"), avg: v("pref-showAverage"), style: v("pref-liveStyle"), kb: c("pref-showVirtualKeyboard"), kbm: v("pref-keyboardMode"),
      word: v("pref-highlightWord"), flip: c("pref-flipColors"), colorful: c("pref-colorfulWords"), smooth: c("pref-smoothLines"), pace: v("pref-paceCaret"), paceWpm: v("pref-paceCaretWpm") };
  });
  const want = { theme: "true", themeName: "Dark", bg: "twilight", dim: "strong", dimRow: true, sound: "thock", vol: "75", font: "fira-code", size: "2.4", sizeOut: "2.4 rem", speed: true, acc: true, avg: "both", style: "bar", kb: true, kbm: "react", word: "current", flip: true, colorful: true, smooth: true, pace: "custom", paceWpm: "65" };
  const off = Object.keys(want).filter((k) => s[k] !== want[k]);
  chk(off.length === 0, "E. Settings shows every change made in Quick settings", off.length ? JSON.stringify(Object.fromEntries(off.map((k) => [k, [s[k], want[k]]]))) : "");
  await ctx.close();
}
{
  /* The same choices made in Settings write the very same fields. */
  const { ctx, p } = await fresh(DESK);
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForFunction(() => { const c = document.getElementById("settings-changed-count"); return !!c && c.textContent.trim() !== ""; }, null, { timeout: 15000 }).catch(() => {});
  await p.waitForSelector("#pref-background");
  await p.waitForTimeout(400);
  await p.click('.theme-card[data-theme-id="dark"] .theme-card__pick');
  await p.waitForTimeout(300);
  for (const [id, v] of [["pref-background", "twilight"], ["pref-backgroundDim", "strong"], ["pref-soundTheme", "thock"], ["pref-typingFont", "fira-code"], ["pref-showAverage", "both"], ["pref-liveStyle", "bar"], ["pref-keyboardMode", "react"], ["pref-paceCaret", "custom"], ["pref-highlightWord", "current"]]) {
    await p.selectOption("#" + id, v);
  }
  await p.evaluate(() => {
    const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); };
    set("pref-soundVolume", "75"); set("pref-fontSize", "2.4"); set("pref-paceCaretWpm", "65");
  });
  for (const id of ["set-live-wpm", "pref-showLiveAccuracy", "pref-showVirtualKeyboard", "pref-flipColors", "pref-colorfulWords", "pref-smoothLines"]) {
    await p.evaluate((id) => { const e = document.getElementById(id); if (!e.checked) { e.checked = true; e.dispatchEvent(new Event("change", { bubbles: true })); } }, id);
  }
  await p.waitForTimeout(300);
  const now = await prefsNow(p);
  const viaSettings = Object.fromEntries(Object.keys(quickWrote).filter((k) => k !== "__speed").map((k) => [k, now.prefs[k]]));
  const quick = Object.fromEntries(Object.entries(quickWrote).filter(([k]) => k !== "__speed"));
  const differ = Object.keys(quick).filter((k) => JSON.stringify(quick[k]) !== JSON.stringify(viaSettings[k]));
  chk(differ.length === 0 && Object.keys(quick).length >= 17, `E. Settings, making the same choices, writes the same ${Object.keys(quick).length} fields with the same values`, differ.length ? JSON.stringify(Object.fromEntries(differ.map((k) => [k, [quick[k], viaSettings[k]]]))) : "");
  chk(now.speed === true && quickWrote.__speed === true, "E. and live speed, kept in the profile's settings with its stamp, the same way");
  await ctx.close();
}

/* ── F: during a run ─────────────────────────────────────────────── */
console.log("\nF. During a run");
{
  const { ctx, p } = await fresh(phone(390, 844));
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  const text = await targetText(p);
  await p.keyboard.type(text.slice(0, 4), { delay: 70 });
  await p.waitForTimeout(500);
  await p.tap("#tt-more");
  await p.waitForTimeout(250);
  const r = await p.evaluate(() => ({ open: !document.getElementById("tt-more-menu").hidden, group: getComputedStyle(document.getElementById("tt-qs")).display, labels: [...document.querySelectorAll("#tt-more-menu .more-menu__item")].filter((i) => i.getClientRects().length).map((i) => i.textContent.trim()), running: window.__tt.running, paused: !!window.__tt._pauseAt }));
  chk(r.open && r.group === "none" && !r.labels.includes("Theme") && r.labels.includes("Pause") && r.labels.includes("End test"), "F. More opens as it did, without Quick settings", JSON.stringify(r.labels));
  chk(r.running && !r.paused, "F. and opening it neither pauses nor ends the run", JSON.stringify(r));
  await p.tap("#tt-more");
  await p.waitForTimeout(150);
  await p.evaluate(() => window.ttFinish());
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
  await p.tap("#tt-more");
  await p.waitForTimeout(250);
  chk(await p.evaluate(() => getComputedStyle(document.getElementById("tt-qs")).display !== "none"), "F. after the run Quick settings is back");
  await ctx.close();
}

/* ── G: fit ──────────────────────────────────────────────────────── */
console.log("\nG. Fit");
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await fresh(phone(320, 640), { themeFavorites: { "nord-light": true, dracula: true } });
  await p.evaluate((t) => localStorage.setItem("tt:theme", t), theme);
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-more");
  await p.waitForTimeout(300);
  const measure = () => p.evaluate(() => {
    const m = document.getElementById("tt-more-menu");
    const r = m.getBoundingClientRect();
    const rows = [...m.querySelectorAll(".more-menu__item")].filter((i) => i.getClientRects().length);
    const small = rows.filter((i) => i.getBoundingClientRect().height < 43.5).map((i) => i.textContent.trim() + " " + Math.round(i.getBoundingClientRect().height));
    const cut = rows.map((i) => i.querySelector(".more-menu__label")).filter((l) => l && (l.scrollWidth > l.clientWidth + 1 || l.getBoundingClientRect().right > innerWidth)).map((l) => l.textContent);
    return { l: r.left, r: r.right, t: r.top, b: r.bottom, vw: innerWidth, vh: innerHeight, sw: m.scrollWidth, cw: m.clientWidth, sh: m.scrollHeight, ch: m.clientHeight, oy: getComputedStyle(m).overflowY, page: document.documentElement.scrollWidth, small, cut, header: document.getElementById("site-header").getBoundingClientRect().bottom };
  });
  const m0 = await measure();
  chk(m0.l >= 0 && m0.r <= m0.vw + 0.5 && m0.sw <= m0.cw + 1 && m0.page <= m0.vw && m0.t >= m0.header - 0.5 && m0.b <= m0.vh + 0.5, `G. 320 px, ${theme}: the menu fits the screen, under the header`, JSON.stringify(m0));
  chk(m0.sh <= m0.ch || /auto|scroll/.test(m0.oy), `G. 320 px, ${theme}: what does not fit scrolls within the menu`, JSON.stringify({ sh: m0.sh, ch: m0.ch, oy: m0.oy }));
  chk(m0.small.length === 0 && m0.cut.length === 0, `G. 320 px, ${theme}: every row is 44 px or more, and no label is cut off`, JSON.stringify({ small: m0.small, cut: m0.cut }));
  for (const id of ITEMS) {
    await p.evaluate(() => { document.getElementById("tt-more-menu").scrollTop = 1e6; });
    await p.tap("#tt-qs-" + id);
    await p.waitForTimeout(200);
    const m1 = await measure();
    const bad = !(m1.l >= 0 && m1.r <= m1.vw + 0.5 && m1.sw <= m1.cw + 1 && m1.page <= m1.vw && m1.small.length === 0 && m1.cut.length === 0 && m1.b <= m1.vh + 0.5);
    chk(!bad, `G. 320 px, ${theme}: ${id} opens in a list that fits, with 44 px rows`, bad ? JSON.stringify(m1) : "");
    if (id === "theme") {
      await p.tap('[data-qs-id="theme:dracula"]');
      await p.waitForTimeout(500);
      const t = await p.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), open: !document.getElementById("tt-more-menu").hidden, checked: document.querySelector('[data-qs-id="theme:dracula"]').getAttribute("aria-checked") }));
      chk(t.theme === "dracula" && t.open && t.checked === "true", `G. 320 px, ${theme}: a tap on a favorite puts it on and marks it`, JSON.stringify(t));
    }
    await p.tap("#tt-qs-" + id);
    await p.waitForTimeout(100);
  }
  await ctx.close();
}
for (const [w, h] of [[1024, 768], [1440, 900], [800, 600]]) {
  const { ctx, p } = await fresh({ viewport: { width: w, height: h } });
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.click("#tt-more");
  await p.waitForTimeout(250);
  for (const id of ["", "background", "sound", "font", "readouts"]) {
    if (id) { await p.click("#tt-qs-" + id); await p.waitForTimeout(150); }
    const m = await p.evaluate(() => { const m = document.getElementById("tt-more-menu"); const r = m.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, vw: innerWidth, vh: innerHeight, sw: m.scrollWidth, cw: m.clientWidth, page: document.documentElement.scrollWidth }; });
    chk(m.l >= 0 && m.r <= m.vw && m.b <= m.vh && m.sw <= m.cw + 1 && m.page <= m.vw, `G. ${w}x${h}: the menu${id ? " with " + id + " open" : ""} stays inside the window`, JSON.stringify(m));
    if (id) { await p.click("#tt-qs-" + id); await p.waitForTimeout(100); }
  }
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
