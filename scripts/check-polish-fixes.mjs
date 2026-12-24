#!/usr/bin/env node
/* The polish and housekeeping list of TODO.md, worked through on
   2026-10-15. Each section is one item that a visitor could see, and
   each says what was wrong, so that a later change that brings it back
   fails here rather than on somebody's phone.

   A. On a phone, a wrapped line started one space in. Each space is a
      non-breaking space; as a sibling of its word the line could break
      before it as well as after, and a non-breaking space does not
      collapse at the start of a line. The space now lives inside the
      word before it (engine/renderer.js). Anti-vacuity: the same pages,
      rearranged into the old structure, must show the fault, or the
      measurement proves nothing.
   B. A link to #something landed the target under the sticky header
      (the global :target rule in base.css).
   C. Tabbing out of the theme picker left it open. The picker is gone
      (the themes are in Settings, decision 8 of 31 October); the
      header's section panels hold the same promise: focus leaving one
      closes it and says so.
   D. With a theme built in Settings, choosing a preset from the header
      did nothing: the built theme's inline tokens covered every preset
      (util/custom-theme.js). The header's light and dark button now
      takes a built theme off, and puts it back on the way back.
   E. Modules that main.js imports read the profile while they load,
      before main.js runs migrate(). That read wrote a Default with no
      schema marker, so migrate() took a brand-new browser for data from
      before schema 5 and ran the v4 and v5 upgrades on it. The Default
      now carries the marker from the moment it is written (profiles.js).
   F. History could not say a words run's word count or a quote's
      length; new runs carry a length tag (session-recorder.js) and the
      history table reads it (stats/history.js).

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-polish-fixes.mjs
   (needs _site served; an OG_SKIP=1 build is fine) */
import { switchSide } from "./lib/theme-side.mjs";
import { chromium } from "./lib/gate-browser.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

const browser = await chromium.launch();
const fresh = (viewport = { width: 1280, height: 900 }) => browser.newContext({ viewport, serviceWorkers: "block" });

/* Lines on the typing surface, and how many of them open with a space. */
function lineStarts() {
  const chars = [...document.querySelectorAll("#tt-text .tt-char")].filter((e) => e.getBoundingClientRect().height > 0);
  let lines = 0, spaceStarts = 0, prevTop = null;
  for (const c of chars) {
    const t = Math.round(c.getBoundingClientRect().top);
    if (prevTop === null || t > prevTop + 2) { lines++; if (c.classList.contains("tt-char--space")) spaceStarts++; }
    prevTop = t;
  }
  return { lines, spaceStarts };
}

// ── A. wrapped lines ────────────────────────────────────────────────
console.log("\nA. no wrapped line starts with a space");
{
  let lines = 0, now = 0, old = 0;
  for (const width of [320, 360, 375, 390, 414]) {
    for (const mode of ["words&words=100", "time&duration=60", "quote"]) {
      const ctx = await fresh({ width, height: 800 });
      const p = await ctx.newPage();
      await p.goto(`${B}/practice/?mode=${mode}`, { waitUntil: "load" });
      await p.waitForSelector(".tt-char", { timeout: 15000 });
      await p.waitForTimeout(300);
      const r = await p.evaluate(lineStarts);
      lines += r.lines; now += r.spaceStarts;
      await p.evaluate(() => {
        for (const w of [...document.querySelectorAll("#tt-text .tt-word")]) {
          const sp = w.querySelector(".tt-char--space");
          if (sp) w.after(sp);
        }
      });
      const was = await p.evaluate(lineStarts);
      old += was.spaceStarts;
      await ctx.close();
    }
  }
  chk(lines > 100, "the pages measured have real wrapped text", `${lines} lines`);
  chk(now === 0, "no line opens with a space, at 320 to 414 px, in three modes", `${now} lines do`);
  chk(old > 0, "the old structure, on the same pages, does show the fault (the measurement can see it)", `${old} lines`);
}

// ── B. fragment links ───────────────────────────────────────────────
console.log("\nB. a #link clears the sticky header");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(`${B}/settings/#result-tags`, { waitUntil: "load" });
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const t = document.getElementById("result-tags");
    const h = document.querySelector(".site-header, header");
    return t && h ? { top: t.getBoundingClientRect().top, headerBottom: h.getBoundingClientRect().bottom, scrolled: window.scrollY } : null;
  });
  chk(!!r && r.scrolled > 0, "the page scrolled to the target", JSON.stringify(r));
  chk(!!r && r.top >= r.headerBottom, "the target sits below the header, not under it", JSON.stringify(r));
  await ctx.close();
}

// ── C. a section panel and Tab ──────────────────────────────────────
console.log("\nC. tabbing out of a section panel closes it");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await p.focus("#section-button-learn");
  await p.keyboard.press("ArrowDown");
  chk(await p.evaluate(() => !document.getElementById("section-panel-learn").hidden && document.getElementById("section-panel-learn").contains(document.activeElement)), "the panel opens, with focus on its first link");
  await p.keyboard.press("Shift+Tab");
  chk(await p.evaluate(() => !document.getElementById("section-panel-learn").hidden && document.activeElement.id === "section-button-learn"),
    "moving focus back to its button keeps it open");
  await p.keyboard.press("Shift+Tab");
  const st = await p.evaluate(() => ({
    hidden: document.getElementById("section-panel-learn").hidden,
    expanded: document.getElementById("section-button-learn").getAttribute("aria-expanded"),
    focus: document.activeElement.id,
    /* The section button before Learn's: Play since the owner's order of
       release 188, which put Learn last. */
    before: (() => { const all = [...document.querySelectorAll("[id^='section-button-']")].filter((b) => b.getClientRects().length); return (all[all.findIndex((b) => b.id === "section-button-learn") - 1] || {}).id; })(),
  }));
  chk(st.hidden && st.expanded === "false" && st.focus === st.before && st.before !== undefined, "focus leaving the section closes the panel and says so", JSON.stringify(st));
  await ctx.close();
}

// ── D. a built theme gives way, and comes back ──────────────────────
console.log("\nD. the header's light and dark button and a theme built in Settings");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await p.evaluate(async () => {
    localStorage.setItem("tt:theme", "light");
    const m = await import("/assets/js/profiles.js");
    m.updateActive((q) => {
      q.preferences = q.preferences || {};
      q.preferences.customThemes = [{ id: "t_gate", name: "Gate", tokens: { "--bg-0": "#123456", "--fg-0": "#fedcba" } }];
      q.preferences.theme = "custom:t_gate";
      q.preferences.themePreset = "";
      return q;
    });
  });
  await p.reload({ waitUntil: "load" });
  const bg = () => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim().toLowerCase());
  chk(await bg() === "#123456", "the built theme is painted on load", await bg());
  await switchSide(p);
  await p.waitForTimeout(150);
  const chosen = await p.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), inline: document.documentElement.style.getPropertyValue("--bg-0") }));
  chk(chosen.theme === "dark" && !chosen.inline, "switching to dark takes the built theme off", JSON.stringify(chosen));
  await p.reload({ waitUntil: "load" });
  const after = await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    return { theme: document.documentElement.getAttribute("data-theme"), inline: document.documentElement.style.getPropertyValue("--bg-0"), pref: m.getActive().preferences.theme || null };
  });
  chk(after.theme === "dark" && !after.inline && after.pref === null, "and the choice outlasts a reload: the built theme is no longer selected", JSON.stringify(after));
  await switchSide(p);
  await p.waitForTimeout(150);
  chk(await bg() === "#123456", "switching back to light puts the built theme back", await bg());
  await p.reload({ waitUntil: "load" });
  const kept = await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    return { bg: getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim().toLowerCase(), pref: m.getActive().preferences.theme || null };
  });
  chk(kept.bg === "#123456" && kept.pref === "custom:t_gate", "and it is still chosen after a reload", JSON.stringify(kept));
  await ctx.close();
}

// ── E. a first visit runs no upgrade ───────────────────────────────
console.log("\nE. a first visit is not mistaken for old data");
{
  const ctx = await fresh();
  /* Every write to storage, with the functions that made it. The site's
     scripts are served unminified, so the names are there to read. */
  await ctx.addInitScript(() => {
    const orig = Storage.prototype.setItem;
    window.__writes = [];
    Storage.prototype.setItem = function (k, v) {
      window.__writes.push({ k, stack: String(new Error().stack || "") });
      return orig.call(this, k, v);
    };
  });
  const p = await ctx.newPage();
  const trace = () => p.evaluate(() => ({
    upgrades: window.__writes.filter((w) => /migrateV\d/.test(w.stack)).map((w) => w.k),
    wrote: window.__writes.map((w) => w.k),
    keys: Object.keys(localStorage).sort(),
    meta: JSON.parse(localStorage.getItem("tt:meta") || "null"),
  }));
  /* A visit stores nothing until the first save (profiles.js,
     getProfiles): the Default a visitor types into is held in memory. */
  for (const path of ["/", "/practice/", "/practice/?book=39-steps&ch=0&page=0", "/library/39-steps/", "/privacy/", "/guide/", GUIDE_ALL]) {
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForTimeout(800);
    const r = await trace();
    chk(r.wrote.length === 0 && r.keys.length === 0, `${path}: a visit stores nothing`, r.wrote.join(","));
    chk(r.upgrades.length === 0, `${path}: no schema upgrade ran on a brand-new browser`, r.upgrades.join(","));
  }
  /* The first save writes the profile, its active id, the schema marker
     and the device id together, and runs no upgrade; nor does the next
     load, which finds the marker current. */
  await p.goto(B + "/practice/", { waitUntil: "load" });
  const first = await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const id = m.getActive().id;
    const saved = m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), autoScroll: false }; return q; });
    return { id, saved: !!saved };
  });
  let r = await trace();
  const stored = await p.evaluate(() => ({ ps: JSON.parse(localStorage.getItem("tt:profiles") || "[]"), active: JSON.parse(localStorage.getItem("tt:active-profile") || "null"), device: localStorage.getItem("tt:device-id") }));
  chk(first.saved && stored.ps.length === 1 && stored.ps[0].id === first.id && stored.ps[0].preferences.autoScroll === false,
    "the first save stores the Default the page was using, with the change", JSON.stringify({ first, n: stored.ps.length }));
  chk(stored.active === first.id && !!stored.device, "with its active id and a device id", JSON.stringify({ active: stored.active, device: !!stored.device }));
  chk(r.meta && r.meta.version === stored.ps[0].version, "and the current schema marker", JSON.stringify(r.meta));
  chk(r.upgrades.length === 0, "the first save runs no schema upgrade", r.upgrades.join(","));
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.waitForTimeout(800);
  r = await trace();
  /* The picture of the day is the one thing it may keep: the copy the next
     page paints from (tt:paint, util/paint-mirror.js), once a day. */
  chk(r.upgrades.length === 0 && r.wrote.every((k) => k === "tt:paint"), "the next visit runs no upgrade and writes nothing but the copy the next page paints from", r.wrote.join(","));
  await ctx.close();
}

// ── F. history lengths ──────────────────────────────────────────────
console.log("\nF. history can say how long a words run or a quote was");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(`${B}/stats/`, { waitUntil: "load" });
  const r = await p.evaluate(async () => {
    const rec = await import("/assets/js/engine/session-recorder.js");
    const words = Array.from({ length: 25 }, () => "word").join(" ");
    const base = { duration: 30, wpm: 50, raw: 52, accuracy: 97, consistency: 80, chars: 120, correctChars: 118, errors: 2, ms: 20000 };
    rec.recordSession({ ...base, mode: "words", target: words });
    rec.recordSession({ ...base, mode: "quote", target: "x".repeat(250) });
    rec.recordSession({ ...base, mode: "time", target: words });
    const prof = await import("/assets/js/profiles.js");
    const s = prof.getActive().sessions;
    const hist = await import("/assets/js/stats/history.js");
    const rows = hist.buildRows(s);
    return { tags: s.map((x) => x.len || null), labels: rows.map((x) => x.lenLabel) };
  });
  chk(r.tags[2] === "w:25" && r.tags[1] === "q:long", "a words run and a quote run carry their length", JSON.stringify(r.tags));
  chk(r.tags[0] === null, "a timed run carries none: its length is its duration", JSON.stringify(r.tags));
  chk(r.labels.includes("25 words") && r.labels.includes("long quote") && r.labels.includes("30s"), "and the history table says so", JSON.stringify(r.labels));
  await ctx.close();
}

console.log("\nG. pasting into a test types nothing, without blocking the paste event");
{
  /* A pasted test would not be typing, so pasted text must never reach
     the engine. But the paste event itself is not cancelled: that is
     what Lighthouse tests ("Prevents users from pasting into input
     fields"), and it cost the home page its best-practices score. The
     text is stopped in beforeinput instead (engine/input-capture.js). */
  const ctx = await fresh();
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
  const p = await ctx.newPage();
  await p.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  const target = await p.evaluate(() => window.__tt.target);
  await p.click(".tt-stage").catch(() => {});
  await p.keyboard.type(target.slice(0, 3), { delay: 40 });
  const typed = () => p.evaluate(() => document.querySelectorAll("#tt-text .tt-char--correct, #tt-text .tt-char--incorrect").length);
  const before = await typed();
  await p.evaluate((t) => navigator.clipboard.writeText(t), target.slice(3, 30));
  await p.keyboard.press("Control+V");
  await p.waitForTimeout(300);
  const after = await typed();
  chk(before === 3 && after === before, "a real paste (Ctrl+V) types nothing into the test", `${before} -> ${after}`);
  const prevented = await p.evaluate(() => {
    const el = document.activeElement;
    const ev = new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: new DataTransfer() });
    el.dispatchEvent(ev);
    return { tag: el.tagName, prevented: ev.defaultPrevented };
  });
  chk(prevented.tag === "TEXTAREA" || prevented.tag === "INPUT", "the typing box has the focus", prevented.tag);
  chk(prevented.prevented === false, "and a paste event on it is not cancelled", JSON.stringify(prevented));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
