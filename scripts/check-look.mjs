#!/usr/bin/env node
/* check-look: the M7a look-and-feel preferences do what they say.

   Each preference is set on the active profile the way Settings would
   write it (through profiles.updateActive), the practice page is
   opened, and the page is asked what changed. Reloads are real page
   loads, so "survives reload" means the value came back out of the
   profile, not out of a module that was never torn down.

   Covered: theme preset applied before paint and after reload, every
   generated theme reachable by id; typing font (family on the surface
   and the Bunny link added lazily, only for the chosen family); local
   font; font size and line width as CSS variables; caret shapes and
   glide; the pace caret moving at the configured speed within
   tolerance, pausing with the run and absent from the recorded run;
   a late font load re-measuring the caret; live readouts hidden and
   shown without the stage changing height; sound functions not
   throwing before any gesture.

   Usage: BASE_URL=http://localhost:8782 node scripts/check-look.mjs */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.message ?? err); console.log(`${pass} passed, ${fail} failed`); process.exit(1); });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));

async function setPrefs(prefs = {}, settings = {}) {
  if (!page.url().startsWith(BASE)) await page.goto(BASE + "/about/");
  await page.evaluate(async ([p, s]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => {
      prof.preferences = prof.preferences || {};
      prof.settings = prof.settings || {};
      Object.assign(prof.preferences, p);
      Object.assign(prof.settings, s);
      prof.settings.punctuation = false; prof.settings.numbers = false;
      return prof;
    });
  }, [prefs, settings]);
}
async function openPractice(url = "/practice/?mode=words&words=30") {
  await page.goto(BASE + url);
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
}
const css = (sel, prop) => page.evaluate(([s, p]) => getComputedStyle(document.querySelector(s)).getPropertyValue(p).trim(), [sel, prop]);
const rootVar = (v) => page.evaluate((x) => getComputedStyle(document.documentElement).getPropertyValue(x).trim(), v);

/* ---- themes ---- */
{
  const themes = await (async () => {
    await page.goto(BASE + "/settings/");
    return page.evaluate(() => Array.from(document.querySelectorAll("#pref-themePreset option")).map((o) => o.value).filter(Boolean));
  })();
  chk(themes.length >= 50, `settings lists at least 50 theme presets (${themes.length})`);
  await setPrefs({ themePreset: "nord" });
  await page.evaluate(() => { try { localStorage.setItem("tt:theme", "nord"); } catch {} });
  await page.goto(BASE + "/about/");
  chk((await rootVar("--bg-0")).toLowerCase() === "#2e3440", "nord paper applied after reload");
  const early = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  chk(early === "nord", "data-theme set by the pre-paint script");
  // Every generated theme changes the paper.
  const papers = await page.evaluate((ids) => ids.map((id) => { document.documentElement.setAttribute("data-theme", id); return getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim(); }), themes);
  chk(new Set(papers).size >= themes.length * 0.8 && papers.every(Boolean), "every theme id resolves to its own paper colour");
  const sunDark = await page.evaluate(() => { document.documentElement.setAttribute("data-theme", "dracula"); return getComputedStyle(document.querySelector(".theme-toggle__sun")).display; });
  chk(sunDark === "block", "a dark preset shows the sun in the header toggle");
  // Header picker: filter and groups.
  await page.evaluate(() => window.toggleThemePicker());
  await page.fill("#theme-picker-filter", "gruv");
  const shown = await page.evaluate(() => Array.from(document.querySelectorAll(".theme-picker__item")).filter((e) => !e.hidden).length);
  chk(shown === 2, `filter narrows the header picker (gruv -> ${shown})`);
  const lightHeadingHidden = await page.evaluate(() => {
    const h = document.getElementById("theme-picker-group-light");
    return h ? h.hidden : null;
  });
  chk(lightHeadingHidden === false, "a group with matches keeps its heading (gruv has a light row)");
  /* ARIA shape: the popup is a dialog (it holds a text box); the rows
     sit in a role="menu" whose only children are named groups and
     aria-hidden headings, and each group holds only menuitemradio. */
  const aria = await page.evaluate(() => {
    const pop = document.getElementById("theme-picker-menu");
    const menu = pop.querySelector('[role="menu"]');
    const strayInMenu = menu ? Array.from(menu.children).filter((c) => c.getAttribute("role") !== "group" && c.getAttribute("aria-hidden") !== "true").length : -1;
    const groups = menu ? Array.from(menu.querySelectorAll('[role="group"]')) : [];
    const named = groups.every((g) => { const id = g.getAttribute("aria-labelledby"); return id && document.getElementById(id) && document.getElementById(id).textContent.trim(); });
    const strayInGroups = groups.reduce((n, g) => n + Array.from(g.children).filter((c) => c.getAttribute("role") !== "menuitemradio").length, 0);
    const toggle = document.getElementById("theme-toggle");
    return { role: pop.getAttribute("role"), label: pop.getAttribute("aria-label"), menu: !!menu, strayInMenu, groups: groups.length, named, strayInGroups, popup: toggle.getAttribute("aria-haspopup"), checked: document.querySelectorAll('.theme-picker__item[aria-checked]').length, items: document.querySelectorAll(".theme-picker__item").length };
  });
  chk(aria.role === "dialog" && !!aria.label && aria.popup === "dialog", "theme popup is a labelled dialog and the toggle says so", JSON.stringify(aria));
  chk(aria.menu && aria.strayInMenu === 0 && aria.groups === 2 && aria.named && aria.strayInGroups === 0, "theme rows are menuitemradio in two named groups", JSON.stringify(aria));
  chk(aria.checked === aria.items, "every theme row states aria-checked");
  // Keyboard: arrow from the filter previews; Escape undoes the preview.
  await page.fill("#theme-picker-filter", "");
  const savedTheme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  await page.focus("#theme-picker-filter");
  await page.keyboard.press("ArrowDown");
  const kb = await page.evaluate(() => ({ focused: document.activeElement && document.activeElement.dataset.themeSet, theme: document.documentElement.getAttribute("data-theme") }));
  chk(!!kb.focused && kb.theme === kb.focused, "arrow key focuses a theme and previews it", JSON.stringify(kb));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(50);
  const afterEsc = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), focus: document.activeElement && document.activeElement.id }));
  chk(afterEsc.theme === savedTheme && afterEsc.focus === "theme-toggle", "Escape closes the picker, undoes the preview and returns focus", JSON.stringify(afterEsc));
  await page.evaluate(() => { try { localStorage.removeItem("tt:theme"); } catch {} });
}

/* ---- fonts, size, width ---- */
{
  await setPrefs({ themePreset: "", typingFont: "geist-mono", fontSize: 2.4, maxLineWidth: 60, typingFontLocal: "" });
  await openPractice();
  const fam = await css("#tt-text", "font-family");
  chk(/Geist Mono/.test(fam), "typing font applied to the surface", fam);
  const links = await page.evaluate(() => Array.from(document.querySelectorAll("link[data-typing-font-link]")).map((l) => l.getAttribute("data-typing-font-link")));
  chk(links.length === 1 && links[0] === "geist-mono", "only the chosen family is fetched", links.join(","));
  chk((await rootVar("--typing-advance")) === "0.6em", "advance width follows the registry");
  chk((await css("#tt-text", "font-size")) === "38.4px", "font size preference sets the surface size", await css("#tt-text", "font-size"));
  chk((await rootVar("--typing-max-width")) === "60ch", "line width preference sets the variable");
  await page.reload(); await page.waitForSelector('#tt-stage[data-state="ready"]');
  chk(/Geist Mono/.test(await css("#tt-text", "font-family")), "font survives reload");
  await setPrefs({ typingFontLocal: "Consolas" });
  await openPractice();
  /* Chromium serialises a one-word family name without the quotes
     look.js wrote ("Consolas" comes back as Consolas), so the quotes
     are optional here; what matters is that it leads the stack. */
  chk(/^"?Consolas"?,/.test(await css("#tt-text", "font-family")), "local font name wins over the picker", await css("#tt-text", "font-family"));
  // Script fallback: a Cyrillic list with a Latin-only font.
  await setPrefs({ typingFontLocal: "", typingFont: "dm-mono" }, { language: "ru-1k" });
  await openPractice("/practice/?mode=words&words=20&lang=ru-1k");
  const notice = await page.evaluate(() => { const n = document.getElementById("tt-font-notice"); return n && !n.hidden ? n.textContent : ""; });
  chk(/Cyrillic/.test(notice) && /Noto Sans Mono/.test(await css("#tt-text", "font-family")), "a font without Cyrillic falls back and says so", notice.slice(0, 60));
  /* The notice is a sentence; inside the one-row toolbar it squeezed
     the readouts and, on a phone, stretched the bar over the text. */
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(200);
  const place = await page.evaluate(() => {
    const n = document.getElementById("tt-font-notice");
    const bar = document.querySelector(".practice-bar");
    return { inBar: !!(bar && bar.contains(n)), barH: bar ? Math.round(bar.getBoundingClientRect().height) : 0, textTop: Math.round(document.getElementById("tt-text").getBoundingClientRect().top) };
  });
  chk(!place.inBar && place.barH < 120 && place.textTop < 400, "the font notice sits outside the toolbar and leaves the text on screen at 390 px", JSON.stringify(place));
  await page.setViewportSize({ width: 1280, height: 900 });
  await setPrefs({ typingFont: "jetbrains-mono", fontSize: 0, maxLineWidth: 0 }, { language: "en-1k" });
}

/* ---- late font load re-measures ---- */
{
  await openPractice();
  await page.keyboard.type("ab", { delay: 20 });
  const before = await page.evaluate(() => parseFloat(document.querySelector(".tt-caret").style.left));
  // Swap the surface to a much wider family: the loadingdone event
  // must move the caret without a keystroke.
  await page.evaluate(() => window.applyTypingFont("martian-mono", ""));
  await page.waitForFunction((b) => Math.abs(parseFloat(document.querySelector(".tt-caret").style.left) - b) > 3, before, { timeout: 15000 }).catch(() => {});
  const after = await page.evaluate(() => parseFloat(document.querySelector(".tt-caret").style.left));
  chk(Math.abs(after - before) > 3, "caret re-measured after a late font load", `${before} -> ${after}`);
}

/* ---- carets ---- */
{
  await setPrefs({ caretSmoothSpeed: "slow" }, { caret: "outline", smoothCaret: true });
  await openPractice();
  chk(await page.evaluate(() => !!document.querySelector(".tt-caret--outline")), "caret shape class follows settings.caret");
  chk((await css(".tt-caret", "border-top-width")) === "2px", "outline caret draws a border");
  chk(/180ms/.test(await css(".tt-caret", "transition-duration")) || /0.18s/.test(await css(".tt-caret", "transition-duration")), "slow glide sets the transition", await css(".tt-caret", "transition-duration"));
  /* A phone width must not flatten the shapes: a bare .tt-caret rule
     in the phone media query once turned every shape into a 2px bar. */
  await page.setViewportSize({ width: 390, height: 800 });
  for (const shape of ["block", "dot", "underline"]) {
    await setPrefs({}, { caret: shape });
    await openPractice();
    const r = await page.evaluate(() => { const c = document.querySelector(".tt-caret"); return { w: c.offsetWidth, h: c.offsetHeight }; });
    const okShape = shape === "underline" ? r.w > 6 && r.h <= 3 : shape === "dot" ? r.w > 4 && Math.abs(r.w - r.h) <= 1 : r.w > 6 && r.h > 12;
    chk(okShape, `${shape} caret keeps its shape at 390 px`, JSON.stringify(r));
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await setPrefs({}, { caret: "outline" });
  await openPractice();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await css(".tt-caret", "transition-duration");
  // base.css cuts every transition to .01ms under reduced motion.
  chk(reduced.split(",").every((d) => parseFloat(d) * (/ms$/.test(d.trim()) ? 0.001 : 1) <= 0.0001), "reduced motion turns the glide off", reduced);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await setPrefs({}, { smoothCaret: false });
  await openPractice();
  chk(!(await page.evaluate(() => document.documentElement.hasAttribute("data-caret-smooth"))), "smoothCaret off removes the glide");
}

/* ---- pace caret ---- */
{
  await setPrefs({ paceCaret: "custom", paceCaretWpm: 120 }, { caret: "line", smoothCaret: true });
  await openPractice();
  chk(await page.evaluate(() => !!window.__ttPaceCaret && !!document.querySelector(".tt-pace-caret")), "pace caret mounted when the preference is on");
  await page.keyboard.type("a", { delay: 10 });
  await page.waitForTimeout(1500);
  const p = await page.evaluate(() => ({ chars: window.__ttPaceCaret.progressChars(), on: document.querySelector(".tt-pace-caret").dataset.on, tf: document.querySelector(".tt-pace-caret").style.transform }));
  // 120 wpm = 10 chars/s; after ~1.5 s expect ~15 chars, allow slack for timers.
  chk(p.chars > 10 && p.chars < 22, `pace caret moved at the configured speed (${p.chars.toFixed(1)} chars after 1.5 s)`);
  chk(p.on === "true" && /translate/.test(p.tf), "pace caret is drawn with a transform only");
  await page.evaluate(() => window.__tt.pauseTimer("user-pause"));
  const a = await page.evaluate(() => window.__ttPaceCaret.progressChars());
  await page.waitForTimeout(400);
  const b = await page.evaluate(() => window.__ttPaceCaret.progressChars());
  chk(Math.abs(a - b) < 0.01, "pace caret freezes while paused");
  await page.evaluate(() => window.__tt.resumeTimer());
  /* The animation loop ends with the run: a results screen left open
     must not keep asking for frames. */
  const stopped = await page.evaluate(async () => {
    const pc = window.__ttPaceCaret;
    window.__tt.finish();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return { handle: pc._handle, on: pc.el.dataset.on || "" };
  });
  chk(stopped.handle === null && stopped.on === "", "pace caret loop stops and hides when the run ends", JSON.stringify(stopped));
  await setPrefs({ paceCaret: "off" });
  await openPractice();
  chk(await page.evaluate(() => !window.__ttPaceCaret), "pace caret absent when off");
}

/* ---- live readouts ---- */
{
  await setPrefs({ showLiveAccuracy: false, showLiveBurst: true, timerStyle: "bar" }, { showLiveWPM: true });
  await openPractice();
  const vis = await page.evaluate(() => Array.from(document.querySelectorAll("#tt-live .live-stats__metric")).map((m) => getComputedStyle(m).display !== "none"));
  chk(vis[0] === true && vis[1] === false && vis[2] === true && vis[3] === false, "readout visibility follows the preferences", vis.join(","));
  const h0 = await page.evaluate(() => document.getElementById("tt-live").getBoundingClientRect().height);
  await page.keyboard.type("the ", { delay: 30 });
  await page.waitForTimeout(500);
  const h1 = await page.evaluate(() => document.getElementById("tt-live").getBoundingClientRect().height);
  chk(h0 === h1, "readouts update without changing the row height");
  const burst = await page.evaluate(() => document.querySelector("[data-live='burst']").textContent);
  chk(/^\d+$/.test(burst), "burst readout shows a number", burst);
  await setPrefs({ timerStyle: "off" }, { showLiveWPM: false });
  await openPractice();
  const wpmHidden = await page.evaluate(() => getComputedStyle(document.querySelector("#tt-live .live-stats__metric")).display === "none");
  const barHidden = await page.evaluate(() => getComputedStyle(document.querySelector(".timer-bar")).visibility === "hidden");
  chk(wpmHidden && barHidden, "showLiveWPM off and timer off hide the wpm readout and the bar");
  await setPrefs({ showLiveAccuracy: true, showLiveBurst: false, timerStyle: "both" }, { showLiveWPM: true });
}

/* ---- sounds ---- */
{
  await page.goto(BASE + "/about/");
  const r = await page.evaluate(async () => {
    const S = await import("/assets/js/engine/sounds.js");
    const out = { themes: S.SOUND_THEMES.length, errors: S.ERROR_SOUNDS.length, threw: null };
    try {
      for (const t of S.SOUND_THEMES) { S.setSoundPrefs({ theme: t.id, errorSound: "buzz", volume: 0.5 }); S.playKey(); S.playMistake(); }
      S.playTimeWarning(); S.playFinish();
    } catch (e) { out.threw = String(e); }
    return out;
  });
  chk(r.themes >= 10, `at least 10 sound themes (${r.themes})`);
  chk(r.errors >= 3, `error sound choices (${r.errors})`);
  chk(r.threw === null, "sound functions do not throw before a gesture", r.threw || "");
  await setPrefs({ soundTheme: "thock", errorSound: "tick", timeWarning: 5 });
  await page.goto(BASE + "/settings/");
  /* settings-boot.js arrives by a dynamic import from main.js, which
     can settle after the load event that goto() waits for; read the
     selects too early and they still show the markup defaults. The
     line-width readout is empty in the markup and filled by
     settings-boot.js after it has set every select, so it is the
     signal that the page has been populated. */
  await page.waitForFunction(() => (document.getElementById("pref-maxLineWidth-out") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
  const sel = await page.evaluate(() => [document.getElementById("pref-soundTheme").value, document.getElementById("pref-errorSound").value, document.getElementById("pref-timeWarning").value]);
  chk(sel.join(",") === "thock,tick,5", "sound preferences survive reload on the settings page", sel.join(","));
  await setPrefs({ soundTheme: "off", errorSound: "thud", timeWarning: 0 });
}

await browser.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
