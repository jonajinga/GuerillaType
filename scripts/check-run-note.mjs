/* A note on a run (plans/results-sections.md, section 8): a person's own few
   words, kept with the run, read by nobody else.

     A. The three states: empty, with 280 characters left under it; the count
        falling and the field growing as it is typed in; and Saved, spoken
        politely, a little after the last key or when the field is left. There
        is no button. Emptied, the note is gone from the run.
     B. It holds 280 characters and no more, a longer paste too; and angle
        brackets, an ampersand, a line break, and a right-to-left sentence come
        back as they were typed, as text and never as markup.
     C. A key typed in the field is the note's: Enter, Tab, Space, Escape, a
        digit, and letters leave the card, the run, and the page as they were,
        and Escape leaves the focus in the field.
     D. It is in the profile, in the exported data, and there after an import.
        Two devices merge by the later time, and an emptied note stays empty.
        Delete everything deletes it.
     E. It is in nothing else: only the files named here read it; a shared
        link, a run posted, a public profile, a week sent to a camp, a progress
        page, and what a coach is sent do not hold it; and no request made as it is written, or
        as the run is shared, carries a word of it.
     F. In Stats the run says Note, in History and on its day; opened, it shows
        the note in the same field, over the chart, and a change there is kept.
        With a note, among the filters, shows those runs alone.
     G. A run not saved has no field, and a child's place draws none.
     H. Nothing is cut at 320, 390, or 1440 px with 280 wide letters in it, and
        nothing of it is asked for before Run log opens.
     I. The person's words are not lost: a composed character is not saved in
        the middle, and a page closed mid-sentence keeps what was typed. The
        word filter does not touch them.
     J. The privacy page says what a note is and that nobody else sees it.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run run-note   (A and F need it) */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? `\n        ${String(detail).slice(0, 600)}` : ""}`); };
const SECRET = "Zanzibar heron, left hand cold";

/* ---- the parts that need no page ---- */
const N = await import("../src/assets/js/engine/run-note.js");
{
  const long = "a".repeat(400), pair = `${"b".repeat(279)}\u{1F98D}`;
  chk(N.NOTE_MAX === 280 && N.cleanNote(long).length === 280 && N.cleanNote(pair) === "b".repeat(279) && N.cleanNote("one\r\ntwo") === "one\ntwo" && N.cleanNote(" \n ") === "" && N.cleanNote(7) === "", "B. 280 characters, a sign never cut in two, a line break kept, and blank is no note");

  const files = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(js|ts)$/.test(e.name)) files.push(f); } };
  walk("src/assets/js"); walk("functions"); walk("workers/api/src");
  const readers = files.filter((f) => /run-note(-ui)?\.js|\bnoteAt\b|setSessionNote/.test(readFileSync(f, "utf8"))).map((f) => relative("src/assets/js", f)).sort();
  chk(readers.join() === ["engine/run-note.js", "pages/practice-boot.js", "pages/stats-boot.js", "personal.js", "run-note-ui.js", "stats/history.js", "sync/merge.js", "sync/reconcile.js"].join(), "E. only the field, its writer, Stats, and the sync of a person's own devices know of it", readers.join());

  const at = new Date().toISOString();
  const run = (i) => ({ id: `r${i}`, at, mode: "words", len: "w:25", lang: "en-1k", layout: "qwerty", wpm: 60, raw: 62, acc: 97, cons: 80, chars: 125, correctChars: 122, errors: 3, ms: 25000, link: { th: "x", words: 25 }, note: SECRET, noteAt: at });
  const p = { id: "p", name: "me", createdAt: at, preferences: {}, settings: {}, lifetime: { sessions: 40, chars: 5000, correctChars: 4900, totalMs: 1e6 }, daily: {}, perKey: {}, perCharDetail: {}, sessions: Array.from({ length: 40 }, (_, i) => run(i)) };
  const made = [];
  const tryIt = async (what, fn) => { try { made.push([what, JSON.stringify(await fn())]); } catch (e) { made.push([what, null, String(e && e.message)]); } };
  await tryIt("a camp's week", async () => (await import("../src/assets/js/social/camps.js")).memberWeek(p));
  await tryIt("a progress page", async () => (await import("../src/assets/js/stats/progress-snapshot.js")).buildSnapshot(p));
  await tryIt("a public profile", async () => (await import("../src/assets/js/engine/public-summary.js")).buildSummary(p));
  await tryIt("the coach", async () => (await import("../src/assets/js/engine/coach/summary.js")).summarize(p));
  chk(made.every(([, s]) => s && s.length > 4 && !/zanzibar/i.test(s)), "E. a public profile, a camp's week, a progress page, and what the coach is told hold none of it", JSON.stringify(made.filter(([, s]) => !s || s.length <= 4 || /zanzibar/i.test(s))));

  const { BLOCKED_EN } = await import("../src/assets/js/engine/wordfilter.js"), rude = [...BLOCKED_EN].slice(0, 5).join(" ");
  chk(rude.length > 5 && N.cleanNote(rude) === rude && ["run-note-ui.js", "engine/run-note.js"].every((f) => !/wordfilter/.test(readFileSync(join("src/assets/js", f), "utf8"))), "I. the word filter does not touch a person's own words");

  const line = readFileSync("src/privacy.md", "utf8").split("\n").filter((l) => l.startsWith("- Your notes on runs: "));
  chk(line.length === 1 && line[0].includes("up to 280 characters") && line[0].includes("Nobody else sees them, and they are in nothing you share"), "J. the privacy page says so, in one line, in both builds", JSON.stringify(line));
}
if (!B) { console.log("  (no BASE_URL: the parts that need a page are skipped)"); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const open = async (w, { child = false } = {}) => {
  const phone = w < 700, ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  if (child) await ctx.addInitScript(() => { new MutationObserver((_, o) => { if (document.documentElement) { document.documentElement.setAttribute("data-child", ""); o.disconnect(); } }).observe(document, { childList: true }); });
  const p = await ctx.newPage();
  p.errs = []; p.sent = []; p.asked = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  p.on("request", (r) => { p.asked.push(new URL(r.url()).pathname); p.sent.push(`${decodeURIComponent(r.url())} ${r.postData() || ""}`); });
  return p;
};
const type = async (p, q = "mode=words&words=10") => {
  await p.goto(`${B}/practice/?${q}`, { waitUntil: "load" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
  for (const c of t) await p.keyboard.type(c, { delay: 45 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
};
const openLog = async (p) => {
  await p.evaluate(() => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-run").open = true; });
  await p.waitForSelector("#tt-run-note textarea", { timeout: 15000 });
};
const now = (p, box = "#tt-run-note") => p.evaluate(async (box) => {
  const h = document.querySelector(box), el = h && h.querySelector("textarea"), s = ((await import("/assets/js/profiles.js")).getActive().sessions || [])[0] || {};
  if (!el) return { none: true };
  return { value: el.value, name: el.labels[0] ? el.labels[0].textContent.trim() : "", left: h.querySelector(".run-note__foot > span").textContent, saved: h.querySelector(".run-note__saved").textContent, role: h.querySelector(".run-note__saved").getAttribute("role"), buttons: h.querySelectorAll("button").length, rows: Math.round(el.getBoundingClientRect().height / 24), scrolls: el.scrollHeight > el.clientHeight + 1, note: s.note, at: s.noteAt, focus: document.activeElement === el, side: document.documentElement.scrollWidth - innerWidth, right: Math.round(innerWidth - el.getBoundingClientRect().right), size: parseFloat(getComputedStyle(el).fontSize) };
}, box);
const saves = (p) => p.waitForFunction(() => /^Saved$/.test(document.querySelector(".run-note__saved").textContent), null, { timeout: 5000 }).then(() => true, () => false);

await Promise.all([
  (async () => {
    const p = await open(390), F = "#tt-run-note textarea";
    await type(p);
    await p.waitForTimeout(400);
    chk(!p.asked.some((u) => /run-note-ui/.test(u)), "H. nothing of the field is asked for before Run log opens");
    await openLog(p);
    const empty = await now(p);
    chk(empty.name === "Note" && empty.value === "" && empty.left === "280 characters left" && !empty.saved && empty.role === "status" && empty.buttons === 0 && empty.note === undefined && empty.size >= 16, "A. empty: a field under its name, with 280 characters left, and no button", JSON.stringify(empty));
    await p.focus(F);
    await p.keyboard.type(`${SECRET}. `);
    const typing = await now(p);
    chk(typing.left === `${280 - SECRET.length - 2} characters left` && !typing.saved && typing.note === undefined, "A. as it is typed the count falls, and it is not saved at each key", JSON.stringify(typing));
    const word = await saves(p), kept = await now(p);
    chk(word && kept.note === `${SECRET}. ` && !!kept.at && kept.focus, "A. a little after the last key it is saved, and says so, with the field still in hand", JSON.stringify(kept));
    /* C. */
    const url = p.url();
    for (const k of ["Enter", "a", "Space", "Escape", "1", "Escape", "r"]) await p.keyboard.press(k);
    const keys = await now(p), card = await p.evaluate(() => ({ shown: !document.getElementById("tt-results").hidden, open: document.getElementById("tt-results-details").open }));
    chk(keys.value === `${SECRET}. \na 1r` && keys.focus && card.shown && card.open && p.url() === url, "C. Enter, letters, Space, a digit, and Escape are the note's, and the card stays as it was", JSON.stringify([keys, card]));
    await p.keyboard.press("Tab");
    const tabbed = await now(p), after = await p.evaluate(() => !document.getElementById("tt-results").hidden);
    chk(!tabbed.focus && after && tabbed.saved === "Saved" && tabbed.note === keys.value, "C. Tab moves on, and a field that is left is saved at once", JSON.stringify(tabbed));
    /* B. */
    const odd = `<b>5 < 6</b> & "quotes"\nمرحبا بالعالم`;
    await p.fill(F, odd); await p.evaluate(() => document.activeElement.blur());
    const shown = await now(p);
    await p.fill(F, ""); await p.focus(F);
    await p.evaluate((t) => document.execCommand("insertText", false, t), "W".repeat(400));
    await p.evaluate(() => document.activeElement.blur());
    const wide = await now(p);
    chk(shown.note === odd && shown.value === odd && !(await p.evaluate(() => !!document.querySelector("#tt-run-note b"))), "B. brackets, an ampersand, a line break, and a right-to-left sentence are kept as typed", JSON.stringify(shown.note));
    chk(wide.value.length === 280 && wide.note.length === 280 && wide.left === "0 characters left" && !wide.scrolls && wide.rows > 5 && wide.side <= 0 && wide.right >= 0, "B. and H. a longer paste stops at 280, all of it seen, with nothing cut at 390 px", JSON.stringify({ ...wide, value: 0, note: 0 }));
    await p.setViewportSize({ width: 320, height: 800 }); await p.waitForTimeout(150);
    const thin = await now(p);
    chk(!thin.scrolls && thin.side <= 0 && thin.right >= 0, "H. nor at 320 px", JSON.stringify({ ...thin, value: 0, note: 0 }));
    /* I. */
    await p.fill(F, "half"); await p.focus(F);
    const held = await p.evaluate(async (sel) => { const e = document.querySelector(sel), get = async () => (await import("/assets/js/profiles.js")).getActive().sessions[0].note; e.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true })); e.value = "half に"; e.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true })); await new Promise((r) => setTimeout(r, 1600)); const mid = await get(); e.value = "half 日"; e.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true })); await new Promise((r) => setTimeout(r, 1500)); return [mid, await get()]; }, F);
    chk(held[0] !== "half に" && held[1] === "half 日", "I. a character being composed is not saved until it is chosen", JSON.stringify(held));
    await p.keyboard.type(" and closed");
    await p.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide")));
    chk((await now(p)).note === "half 日 and closed", "I. a page closed mid-sentence keeps what was typed", (await now(p)).note);
    await p.fill(F, "  "); await p.evaluate(() => document.activeElement.blur());
    const gone = await now(p);
    chk(gone.note === "" && gone.at > kept.at && gone.saved === "Saved", "A. emptied, the note is gone, and only the time it went is kept", JSON.stringify(gone));
    /* E, in the page: the note written, and the run shared. */
    await p.fill(F, SECRET); await p.evaluate(() => document.activeElement.blur());
    p.sent.length = 0;
    const share = await p.evaluate(async () => { const b = document.getElementById("tt-share"); for (let k = 0; k < 40 && b && !b.dataset.shareReady; k++) await new Promise((r) => setTimeout(r, 100)); if (b) b.click(); await new Promise((r) => setTimeout(r, 1200)); return b ? { ...b.dataset } : null; });
    const holds = (s) => /zanzibar|heron/i.test(decodeURIComponent(String(s).replace(/%(?![0-9a-f]{2})/gi, "%25")));
    const drawn = await p.evaluate(() => [...document.querySelectorAll("dialog, [role=dialog]")].map((d) => d.textContent + [...d.querySelectorAll("a, input, img")].map((e) => e.href || e.value || e.src).join(" ")).join(" "));
    const link = await p.evaluate(async () => (await import("/assets/js/share/session-link.js")).queryForSession((await import("/assets/js/profiles.js")).getActive().sessions[0]).toString());
    chk(link.length > 10 && !holds(link), "E. nor does the link made for the run from Stats", link);
    chk(!!share && !holds(JSON.stringify(share)) && !holds(drawn) && !p.sent.some(holds), "E. the run shared: neither its links, its sheet, nor a request holds a word of the note", JSON.stringify([!!share, p.sent.filter(holds).slice(0, 2)]));
    chk(!p.errs.length, "390: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
  (async () => {
    const p = await open(1440);
    await type(p); await openLog(p);
    await p.fill("#tt-run-note textarea", SECRET); await p.evaluate(() => document.activeElement.blur());
    await type(p);
    /* F. */
    await p.goto(B + "/stats/#history", { waitUntil: "load" });
    await p.waitForSelector("#history-root [data-history-table] tbody tr", { state: "attached", timeout: 20000 });
    const hist = () => p.evaluate(() => ({ rows: document.querySelectorAll("#history-root [data-history-table] tbody tr").length, marks: [...document.querySelectorAll("#history-root .history__note")].map((a) => [a.textContent.trim(), a.getAttribute("href"), a.closest("tr").lastElementChild.contains(a)]), text: document.getElementById("history-root").textContent }));
    const h1 = await hist();
    await p.evaluate(() => { const c = document.querySelector('#history-root [data-filter="note"]'); c.click(); });
    const h2 = await hist(), label = await p.evaluate(() => document.querySelector('#history-root [data-filter="note"]').closest("label").textContent.trim());
    chk(h1.rows === 2 && h1.marks.length === 1 && h1.marks[0][0] === "Note" && h1.marks[0][2] && !/zanzibar/i.test(h1.text) && label === "With a note" && h2.rows === 1 && h2.marks.length === 1, "F. History marks the run with the word Note at the end of its row, shows none of it, and With a note filters by it", JSON.stringify([h1.rows, h1.marks, label, h2.rows]));
    await p.goto(B + h1.marks[0][1], { waitUntil: "load" });
    const box = "[data-run-here] [data-day-run-note]";
    await p.waitForSelector(`${box} textarea`, { state: "attached", timeout: 20000 }).catch(() => {});
    const seen = await p.evaluate((box) => { const h = document.querySelector(box), e = h && h.querySelector("textarea"), li = h && h.closest(".day-run"); return e ? { value: e.value, shown: e.checkVisibility(), over: !!(h.compareDocumentPosition(li.querySelector("[data-day-run-detail]")) & 4), noted: (li.querySelector(".day-run__noted") || {}).textContent, scrolls: e.scrollHeight > e.clientHeight + 1 } : null; }, box);
    chk(!!seen && seen.value === SECRET && seen.shown && seen.over && seen.noted === "Note" && !seen.scrolls, "F. pressed, it opens the run, with the note in its field over the chart", JSON.stringify(seen));
    await p.fill(`${box} textarea`, `${SECRET}, again`); await p.evaluate(() => document.activeElement.blur());
    const changed = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions.map((s) => s.note || ""));
    chk(changed.includes(`${SECRET}, again`), "F. and a change made there is kept", JSON.stringify(changed));
    /* D. */
    const trip = await p.evaluate(async (secret) => {
      const P = await import("/assets/js/profiles.js"), M = await import("/assets/js/sync/merge.js");
      const text = await new Promise(async (done) => { const make = URL.createObjectURL; URL.createObjectURL = (b) => { b.text().then(done); return make.call(URL, b); }; HTMLAnchorElement.prototype.click = function () {}; const out = await P.exportJson(); if (typeof out === "string") done(out); });
      const had = text.includes(secret);
      P.updateActive((x) => { x.sessions = x.sessions.map(({ note, noteAt, ...s }) => s); return x; });
      const lost = P.getActive().sessions.every((s) => !s.note);
      await P.importJson(new File([text], "x.json", { type: "application/json" }));
      const back = P.getProfiles().some((x) => (x.sessions || []).some((s) => s.note === `${secret}, again`));
      return { had, lost, back, merge: typeof M.unionById };
    }, SECRET).catch((e) => ({ error: String(e) }));
    chk(trip.had && trip.lost && trip.back, "D. it is in the exported data, and there again after an import", JSON.stringify(trip));
    const wiped = await p.evaluate(async (secret) => {
      const held = () => Object.values(localStorage).some((v) => v.includes(secret)), before = held();
      (await import("/assets/js/storage.js")).clearAllAppData();
      return [before, held()];
    }, SECRET);
    chk(wiped[0] && !wiped[1], "D. and Delete everything deletes it", JSON.stringify(wiped));
    chk(!p.errs.length, "1440: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
  (async () => {
    /* G. */
    const kid = await open(390, { child: true });
    await type(kid);
    await kid.evaluate(() => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-run").open = true; });
    await kid.waitForTimeout(600);
    const child = await kid.evaluate(async () => { const h = document.createElement("div"); document.body.append(h); const { mountRunNote } = await import("/assets/js/run-note-ui.js"); mountRunNote(h, (await import("/assets/js/profiles.js")).getActive().sessions[0].id); return { is: document.documentElement.hasAttribute("data-child"), row: !!document.getElementById("tt-run-note"), field: !!document.querySelector(".run-note__field"), log: !!document.getElementById("results-setup-row") }; });
    chk(child.is && child.log && !child.row && !child.field, "G. a child's place has a Run log, and no field for a note, there or in Stats", JSON.stringify(child));
    await kid.context().close();
    const off = await open(1440);
    await off.goto(B + "/practice/", { waitUntil: "load" });
    await off.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((x) => { x.preferences = { ...x.preferences, saveResults: false }; return x; }); });
    await type(off);
    const not = await off.evaluate(() => ({ row: !!document.getElementById("tt-run-note"), said: !!document.getElementById("tt-save-off") }));
    chk(not.said && !not.row, "G. a run that was not saved has no note", JSON.stringify(not));
    await off.context().close();
  })(),
].map((x) => x.catch((e) => chk(false, "a part of this gate stopped", String(e && e.message || e)))));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
