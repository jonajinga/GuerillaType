#!/usr/bin/env node
/* The test's header, after the owner's decisions of 1 November 2026
   (plans/options.md, section 11, items 3, 4 and 5) and of 17 November
   2026 (release 80, "a quieter test header": the test's More menu is
   gone, plans/boards.md).

     A. Restart, Pause, and End test in a phone's header. Before a run
        the header holds the button that names the test and sound, with
        no Restart; while a run goes that button fades and Restart,
        Pause and End test take its room, and when the run ends it is
        back. Sound, the header and the text do not move (measured, at
        390 and 320 px, and with the way back of a lesson), nothing runs
        off the screen, and the header reports no layout shift. Each
        button is 44 px, has a name, and shows its focus.
     B. Pause stops the clock and becomes Resume (its name too), Resume
        starts it again; a test paused and finished is saved and sets no
        best; End test shows the card, and a test ended early is saved
        and sets no best.
     C. The help window is gone: no script opens it, and the test has no
        More menu to hold it; the guide says neither "help and feedback"
        nor that an End test button sits beside the time on a phone, and
        it says what the header does during a run.
     D. "?" opens a short list of keyboard shortcuts: a dialog with a
        name and two lists, holding the shortcuts the code has (and
        following Quick restart), and none it has not; Escape closes it
        and focus goes back. With the one-key shortcuts turned off, "?"
        does nothing and Ctrl+/ still opens it, saying so. It never
        fires while typing: not in the typing input (the "?" is typed),
        not during a run with focus elsewhere, not in a field.
     E. Quick settings is gone (plans/quiet.md, S3; 13 November 2026):
        the site ships no quick-settings.js, and Settings, from You's
        menu, opens over the test and leaves it as it was; closed, the
        test is still there.
     F. While a run is going on a phone, sound is one press away in the
        header (release 80, H.5): pressing it turns every sound on or
        off and neither pauses nor ends the run.
     G. Fit: at 320 px on a phone the sheet's rows (Auto-advance, Tape,
        Tags, Save results, and Pinned and recent) are each at least
        44 px and no label is cut off; on a
        computer (800, 1024 and 1440 px) Options stays inside the
        window.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-quick-menu.mjs
          (npm run quick-menu; needs _site served, an OG_SKIP=1 build is fine) */
import { GAME_SOUNDS } from "../src/assets/js/games/sounds-on.js";
import { chromium } from "./lib/gate-browser.mjs";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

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
console.log("\nA. Restart, Pause, and End test in a phone's header");
for (const [w, h, path, label] of [[390, 844, "/practice/?mode=time&duration=30", "a timed test at 390 px"], [320, 640, "/practice/?mode=time&duration=30", "a timed test at 320 px"], [320, 640, "/practice/?lesson=1", "a lesson at 320 px"], [390, 844, "/", "the home page at 390 px"]]) {
  const { ctx, p } = await fresh(phone(w, h));
  await p.goto(B + path, { waitUntil: "load" });
  await ready(p);
  await p.waitForTimeout(600);
  const state = () => p.evaluate(() => {
    const shown = (id) => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden" && e.getBoundingClientRect().width > 0; };
    const inHeader = (id) => { const e = document.getElementById(id); return !!e && !!e.closest("#site-header"); };
    return { summary: shown("tt-mode-summary"), pause: shown("tt-bar-pause"), stop: shown("tt-bar-stop"), restart: shown("tt-restart"), sound: shown("section-button-you"), search: shown("header-search"), more: !!document.getElementById("tt-more"), inHeader: inHeader("tt-bar-pause") && inHeader("tt-bar-stop") && inHeader("tt-restart") && inHeader("section-button-you") && inHeader("header-search"), scrollW: document.documentElement.scrollWidth, vw: innerWidth };
  });
  const plain = !/lesson/.test(path);
  const before = await state();
  /* Release 400: on a phone in portrait the bar's You tab opens the menu and the
     header holds Search, not your picture. When a run starts the bar goes, the
     picture takes Search's place in the header and Search goes, so what is
     measured before the run is Search's box, and it must be the picture's box
     during it. */
  const pos0 = { sound: await box(p, "#header-search"), menu: await box(p, "#header-search"), header: await box(p, "#site-header"), text: await box(p, "#tt-text"), back: await box(p, "#tt-back-link") };
  chk(before.inHeader && !before.pause && !before.stop && !before.restart && !before.sound && before.search && !before.more && before.summary, `A. ${label}: before a run the header holds the mode button and Search (your picture is in the bar's You tab), with no Restart, Pause, End test or More (release 400)`, JSON.stringify(before));
  const shift0 = await p.evaluate(() => window.__headerShift);
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  const text = await targetText(p);
  await p.keyboard.type(text.slice(0, 4), { delay: 70 });
  await p.waitForTimeout(400);
  const during = await state();
  const pos1 = { sound: await box(p, "#section-button-you"), menu: await box(p, "#section-button-you"), header: await box(p, "#site-header"), text: await box(p, "#tt-text"), back: await box(p, "#tt-back-link"), pause: await box(p, "#tt-bar-pause"), stop: await box(p, "#tt-bar-stop"), restart: await box(p, "#tt-restart"), mark: await box(p, ".site-brand") };
  chk(during.pause && during.stop && during.restart && during.sound && !during.search && !during.summary, `A. ${label}: while the run goes, Restart, Pause, and End test take the mode button's room, and your picture takes Search's place (release 400)`, JSON.stringify(during));
  chk(same(pos0.sound, pos1.sound) && same(pos0.menu, pos1.menu) && same(pos0.header, pos1.header) && same(pos0.text, pos1.text),
    `A. ${label}: your picture takes Search's place exactly, and the header and the text do not move (release 400)`, JSON.stringify({ pos0, pos1 }));
  chk(pos1.pause && pos1.stop && pos1.restart && [pos1.pause, pos1.stop, pos1.restart].every((b) => b.w >= 44 && b.h >= 44) && pos1.restart.l + pos1.restart.w <= pos1.sound.l + 0.5 && pos1.stop.l + pos1.stop.w <= pos1.restart.l + 0.5 && pos1.pause.l + pos1.pause.w <= pos1.stop.l + 0.5,
    `A. ${label}: each is 44 px, in the order Pause, End test, Restart, your picture`, JSON.stringify(pos1));
  chk(during.scrollW <= during.vw && pos1.pause.l >= pos1.mark.l + pos1.mark.w - 0.5 && pos1.menu.l + pos1.menu.w <= during.vw + 0.5, `A. ${label}: nothing runs off the screen or over the mark`, JSON.stringify(during));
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
    const paused = await p.evaluate(() => ({ at: !!window.__tt._pauseAt, user: window.__tt._userPaused, name: document.getElementById("tt-bar-pause").getAttribute("aria-label"), icon: getComputedStyle(document.querySelector("#tt-bar-pause .test-bar__run-icon--resume")).display }));
    chk(paused.at && paused.user && paused.name === "Resume the test" && paused.icon !== "none", "B. Pause stops the clock, and offers Resume", JSON.stringify(paused));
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
    const pos2 = { sound: await box(p, "#header-search"), menu: await box(p, "#header-search"), header: await box(p, "#site-header") };
    chk(await p.evaluate(() => !document.getElementById("tt-results").hidden), "B. End test shows the results card");
    chk(after.summary && !after.pause && !after.stop && !after.restart && after.search && !after.sound && same(pos0.sound, pos2.sound) && same(pos0.menu, pos2.menu) && same(pos0.header, pos2.header),
      "A. after the run the header is as it was before, and nothing moved", JSON.stringify({ after, pos2 }));
    const shift = await p.evaluate((s0) => window.__headerShift - s0, shift0);
    chk(shift === 0, "A. the header reports no layout shift through the run", String(shift));
  } else if (plain) {
    await p.evaluate(() => window.ttFinish && window.ttFinish());
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    const after = await state();
    chk(after.summary && !after.pause && !after.stop && !after.restart, `A. ${label}: after the run the mode button is back, and Restart is gone`, JSON.stringify(after));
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
console.log("\nC. The help window is gone, and so is the test's More");
{
  const { ctx, p } = await fresh(DESK);
  await p.goto(B + "/practice/", { waitUntil: "load" });
  await ready(p);
  const m = await p.evaluate(() => ({ more: !!document.getElementById("tt-more") || !!document.getElementById("tt-more-menu"),
    help: !!document.getElementById("tt-help"), fn: typeof window.openInfoModal, modal: !!document.getElementById("info-modal") }));
  chk(!m.more && !m.help && m.fn === "undefined" && !m.modal, "C. no More menu on the test, and nothing on the page opens the help window", JSON.stringify(m));
  const main = await (await p.request.get(B + "/assets/js/main.js")).text();
  chk(!/info-modal/.test(main), "C. the site's script no longer loads the help window");
  const guide = await (await p.request.get(B + GUIDE_ALL)).text();
  const plain = guide.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  chk(!/help and feedback/.test(plain) && !/With no Esc key on a phone, an End test button/.test(plain) && !/shortcuts overlay/.test(plain) && !/Quick settings/.test(plain) && /opens over the test, leaving it as it was/.test(plain) && /Restart, Pause, and End test take its place/.test(plain),
    "C. the guide no longer mentions the help window or Quick settings, and says Settings opens over the test and what the header does during a run");
  await p.goto(B + await guideHrefAt("keyboard-shortcuts", B), { waitUntil: "load" });
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => { const h = document.querySelector("main h1"); return !!h && h.textContent.trim() === "Keyboard shortcuts"; }), "C. the guide's shortcuts section answers to the address the list links to");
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
  chk(d && d.links.includes(await guideHrefAt("keyboard-shortcuts", B)) && d.links.includes("/settings/#pref-singleKeyShortcutsOff"), "D. it links to the guide's full table and to the one-key switch", JSON.stringify(d && d.links));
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
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  /* A text field of Settings (the search is on /settings/ alone since
     release 128, which the gates' layout of every group replaces). */
  await p.waitForSelector("#theme-builder-name", { state: "attached" });
  await p.focus("#theme-builder-name");
  await p.keyboard.type("a?");
  await p.waitForTimeout(200);
  const field = await p.evaluate(() => ({ open: !!(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open), value: document.getElementById("theme-builder-name").value }));
  chk(!field.open && field.value === "a?", "D. in a field, ? is typed and the list stays shut", JSON.stringify(field));
  await ctx.close();
}

/* ── E: Quick settings is gone; one Settings row ─────────────────── */
console.log("\nE. Quick settings is gone; Settings opens over the test");
{
  const { ctx, p } = await fresh(DESK);
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  const words = await targetText(p);
  const gone = await (await p.request.get(B + "/assets/js/pages/quick-settings.js")).status();
  chk(gone === 404, "E. the site no longer ships quick-settings.js", String(gone));
  /* Since release 200: your picture, Settings, then All settings. */
  await p.click("#section-button-you");
  await p.click("#pm-settings-open");
  await p.click("#pm-settings [data-pm-all]");
  await p.waitForSelector("#gt-panel[open][data-panel='settings'][data-ready]", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(600);
  const over = await p.evaluate(() => {
    const panel = document.getElementById("gt-panel");
    return { open: !!panel && panel.open, test: !!document.querySelector("#tt-text .tt-char") };
  });
  chk(over.open && over.test, "E. Settings opens over the test", JSON.stringify(over));
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => { const d = document.getElementById("gt-panel"); return !d || !d.open; }, null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(500);
  await ready(p);
  chk(await targetText(p) === words, "E. closed, the test is still there, with the same words");
  await ctx.close();
}

/* ── F: during a run ─────────────────────────────────────────────── */
/* Since release 200 the sound button is in the Sound window of your
   picture's menu, which a run does not stop. */
console.log("\nF. During a run, sound from your picture's menu on a phone");
{
  const { ctx, p } = await fresh(phone(390, 844));
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  const text = await targetText(p);
  await p.keyboard.type(text.slice(0, 4), { delay: 70 });
  await p.waitForTimeout(500);
  await p.tap("#section-button-you");
  await p.waitForSelector("#picture-menu[open]", { timeout: 5000 }).catch(() => {});
  await p.tap("#pm-sound-open");
  await p.waitForSelector("#pm-sound[open]", { timeout: 5000 }).catch(() => {});
  const was = await p.evaluate(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked"));
  await p.tap("#pm-sound-switch");
  await p.waitForTimeout(400);
  const r = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { pressed: document.getElementById("pm-sound-switch").getAttribute("aria-checked"), muted: (a.preferences || {}).soundMuted, running: window.__tt.running, ended: document.getElementById("tt-stage").dataset.state === "done" }; });
  /* On for someone new once the games' sounds are let out (December 22, 2026). */
  if (!GAME_SOUNDS) chk(r.pressed !== was && r.pressed === "true" && r.muted === false, "F. one tap on Sound turns sound on, and the switch says so", JSON.stringify({ was, ...r }));
  else chk(was === "true" && r.pressed === "false" && r.muted === true, "F. one tap on Sound turns every sound off, and the switch says so", JSON.stringify({ was, ...r }));
  chk(r.running && !r.ended, "F. and the run goes on, not ended", JSON.stringify(r));
  await ctx.close();
}

/* ── G: fit ──────────────────────────────────────────────────────── */
console.log("\nG. Fit");
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await fresh(phone(320, 640), {});
  await p.evaluate((t) => localStorage.setItem("tt:theme", t), theme);
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  await p.tap("#tt-mode-summary");
  await p.waitForTimeout(400);
  const m0 = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('#tt-mode-sheet [data-group="setup"] .glist__row')].filter((i) => i.getClientRects().length);
    return { n: rows.length, labels: rows.map((i) => (i.querySelector(".glist__label") || i).textContent.trim()), small: rows.filter((i) => i.getBoundingClientRect().height < 43.5).map((i) => i.textContent.trim()),
      cut: rows.map((i) => i.querySelector(".glist__label")).filter((l) => l.scrollWidth > l.clientWidth + 1 || l.getBoundingClientRect().right > innerWidth).map((l) => l.textContent),
      page: document.documentElement.scrollWidth, vw: innerWidth };
  });
  /* A timed test's setup, in order: Auto-advance and Tape, then Tags
     and Save results (release 517, the owner, December 13, 2026), then
     Pinned and recent, which sits here below 400 px. Until release 517
     the check counted two or three rows. */
  chk(JSON.stringify(m0.labels) === JSON.stringify(["Auto-advance", "Tape", "Tags", "Save results", "Pinned and recent"]), `G. 320 px, ${theme}: the sheet holds the switches that set up a test`, JSON.stringify(m0));
  chk(m0.small.length === 0 && m0.cut.length === 0 && m0.page <= m0.vw, `G. 320 px, ${theme}: every row is 44 px or more, and no label is cut off`, JSON.stringify(m0));
  await ctx.close();
}
for (const [w, h] of [[1024, 768], [1440, 900], [800, 600]]) {
  const { ctx, p } = await fresh({ viewport: { width: w, height: h } });
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(p);
  if (w >= 1024) await p.click("#tt-options"); else await p.click("#tt-mode-summary");
  await p.waitForTimeout(300);
  const m = await p.evaluate(() => {
    const panel = document.getElementById("tt-options-panel"); const r = panel.getBoundingClientRect();
    const rows = [...panel.querySelectorAll(".glist__row")].filter((i) => i.getClientRects().length);
    return { l: r.left, r: r.right, vw: innerWidth, page: document.documentElement.scrollWidth, minH: Math.min(...rows.map((i) => i.getBoundingClientRect().height)) };
  });
  chk(m.l >= 0 && m.r <= m.vw + 0.5 && m.page <= m.vw && m.minH >= 43.5, `G. ${w}x${h}: Options stays inside the window, every row 44 px or more`, JSON.stringify(m));
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
