#!/usr/bin/env node
/* A quieter test header (release 80; the owner's answers of 17 November
   2026 to the board in plans/boards.md, "Release 80, a quieter test
   header": H.1 A to H.6 A). At 320 and 390 px on a phone and at
   1440 px on a computer, in the build it is given (release-check runs
   it in both).

     H.1 The phone, before a run: the header holds the mark, the mode
         label in full ("Time · 15 s", "Dialogue · medium"), sound and
         the Menu, never an ellipsis, and no Restart. At the first key
         the label fades (200 ms) and Restart, Pause and End test take
         the room it leaves, between the mark and sound; when the run
         ends the label is back and they are gone. While the run goes
         the header goes faint (0.12, the board's H1, the Apple way,
         family H), every button in it still pressable, and the timer is
         at three quarters strength; when the run ends both are whole again.
     H.2 No More menu anywhere on the test. Options (on a computer) and
         the sheet the label opens (on a phone) hold Modifiers, Rules,
         Auto-advance and Tape; a lesson has Options too. Pin moved into
         the Pinned and recent menu (release 228): on a computer its
         button stands beside Options, and on a phone under 400 px the
         sheet has a Pinned and recent row that opens it, the header
         having no room for the button (batch 6a). Pause
         and End test are the run's own controls. Search, Settings and
         the guide are in the main menu. With accounts, Suggest to a
         friend is in the results card's More, after Share; without
         them it is nowhere.
     H.3 A computer, during a run: at the first key the site's header,
         the mode bar, the run's own buttons (Restart, Pause, End test
         and sound, in the muted grey, in the line above the text), the
         key hints and the footer fade out over 200 ms, at once with
         reduced motion; the time left stays in that line at half
         strength (the owner's answer of 23 November 2026 to the board's
         H3); nothing on the page moves (no layout shift, the text and
         the line in place). A run's buttons that take focus come back
         by themselves; Pause brings everything back.
     H.4 A mouse move brings the header, the bar and the run's buttons
         back, a key fades them again, focus moving into the header brings them back, and
         the run's end (Esc) brings them back, with no layout shift.
         (Tab, then Tab, from the text reaches the run's line first.)
     H.5 Sound is in reach: in the phone's header before and during a
         run, and in the run's line on a computer; while a background
         sound is chosen, its button takes the Sound switch's place.
     H.6 Under 360 px, when the whole label does not fit, the mode's
         name goes and the length stays ("120 s", "50 words"; "Quote"
         and "Dialogue" keep their names); at 360 px and wider the
         label is never shortened; never an ellipsis.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-quiet-header.mjs
          (npm run quiet-header; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
  return ok;
}

const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const phone = (w, extra = {}) => ({ viewport: { width: w, height: w < 360 ? 640 : 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA, ...extra });
const DESK = (extra = {}) => ({ viewport: { width: 1440, height: 900 }, ...extra });

const browser = await chromium.launch();
const errors = [];
/* Every layout shift, input or not, summed on the page, but for the
   cursor's own steps as it moves through the text, which are typing,
   not the page moving. */
const SHIFTS = () => {
  window.__shift = 0;
  window.__shiftBy = [];
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        const nodes = (e.sources || []).map((s) => s.node).filter((n) => n && n.nodeType === 1);
        if (nodes.length && nodes.every((n) => n.closest(".tt-caret"))) continue;
        window.__shift += e.value;
        window.__shiftBy.push(nodes.map((n) => n.id || n.className).join(","));
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};
async function open(opts, url, prefs = null) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(SHIFTS);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  if (prefs) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async (o) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), ...o }; return q; }); }, prefs);
  }
  await p.goto(B + url, { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
  await p.waitForTimeout(500);
  return { ctx, p };
}
const target = (p) => p.evaluate(() => { const t = window.__tt.target; return Array.isArray(t) ? t.join(" ") : String(t); });
const shift = (p) => p.evaluate(() => window.__shift || 0);
const shiftBy = (p) => p.evaluate(() => (window.__shiftBy || []).join(" | "));
async function startRun(p, tap) {
  if (tap) await p.tap("#tt-text", { position: { x: 10, y: 10 } });
  else await p.focus("#tt-input");
  const t = await target(p);
  await p.keyboard.type(t.slice(0, 3), { delay: 60 });
}
/* What a control looks like now: shown (laid out, visible, not faded),
   and its box. */
const look = (p, ids) => p.evaluate((ids) => Object.fromEntries(ids.map((id) => {
  const e = document.getElementById(id);
  if (!e) return [id, null];
  const cs = getComputedStyle(e);
  const r = e.getBoundingClientRect();
  const shown = cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0.5 && r.width > 0;
  return [id, { shown, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), op: Number(cs.opacity) }];
})), ids);

/* ── H.1, H.2, H.5 and H.6: the phone ─────────────────────────────── */
for (const w of [320, 390]) {
  console.log(`\nThe phone at ${w} px`);
  for (const [url, label] of [["/practice/?mode=time&duration=15", "Time · 15 s"], ["/practice/?mode=dialogue&dialogue=medium", "Dialogue · medium"]]) {
    const { ctx, p } = await open(phone(w), url);
    const row = await p.evaluate(() => {
      const t = document.getElementById("tt-mode-summary-text");
      const slot = document.getElementById("header-slot");
      const shown = [...document.querySelectorAll("#site-header a, #site-header button")].filter((e) => { const cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && e.getBoundingClientRect().width > 0 && !e.closest("[hidden], .section-panel, dialog"); }).map((e) => e.id || e.className.split(" ")[0]);
      return { text: t.textContent, whole: t.scrollWidth <= t.clientWidth + 1, overflow: getComputedStyle(t).textOverflow, shown, inHeader: !!slot.querySelector("#tt-bar"), sw: document.documentElement.scrollWidth, vw: innerWidth, guideRoom: document.documentElement.hasAttribute("data-guide-room") };
    });
    chk(row.inHeader && row.text === label && row.whole && row.overflow !== "ellipsis", `H.1 ${w} px: the label says "${label}" in full, never with an ellipsis`, JSON.stringify(row));
    /* Since release 200 sound is in your picture's menu, and your picture
       is the header's one tool. */
    /* With accounts, Ask the guide stands before your picture when the
       label leaves it room (typing-shell.njk, html[data-guide-room];
       check-guide measures that room). */
    /* Release 400: on a phone in portrait the bar's You tab holds your
       picture; before a run the header holds Search (and Ask the guide
       after it) where your picture stood. */
    /* While Ask the guide is put away (src/_data/site.js, help), the page has no button and no room is measured for it. */
    const guideHere = await p.evaluate(() => ({ meta: !!document.querySelector('meta[name="gt-help"]'), button: !!document.getElementById("help-fab-button"), room: document.documentElement.hasAttribute("data-guide-room") }));
    if (!guideHere.meta) chk(!guideHere.button && !guideHere.room, `H.1 ${w} px: with Ask the guide put away, no button and no room kept for it`, JSON.stringify(guideHere));
    const want = ["site-brand", "tt-mode-summary", "header-search", ...(row.guideRoom ? ["help-fab-button"] : [])];
    chk(JSON.stringify(row.shown) === JSON.stringify(want) && row.sw <= row.vw, `H.1 ${w} px: before a run the header holds the mark, the label, Search${row.guideRoom ? " and Ask the guide" : ""}, not your picture, and no Restart (release 400)`, row.shown.join(", "));
    if (url.includes("time")) {
      const s0 = await shift(p);
      const before = await look(p, ["tt-mode-summary", "section-button-you", "header-search", "help-fab-button", "tt-text", "site-header"]);
      const fade = await p.evaluate(() => getComputedStyle(document.getElementById("tt-mode-summary")).transitionDuration);
      await startRun(p, true);
      await p.waitForTimeout(450);
      const during = await look(p, ["tt-mode-summary", "tt-restart", "tt-bar-pause", "tt-bar-stop", "section-button-you", "tt-text", "site-header", "tt-live-restart"]);
      chk(/0\.2s/.test(fade) && !during["tt-mode-summary"].shown && during["tt-restart"].shown && during["tt-bar-pause"].shown && during["tt-bar-stop"].shown, `H.1 ${w} px: at the first key the label fades over 200 ms, and Restart, Pause and End test show`, JSON.stringify({ fade, during }));
      const mark = await p.evaluate(() => Math.round(document.querySelector(".site-brand").getBoundingClientRect().right));
      const trio = [during["tt-bar-pause"], during["tt-bar-stop"], during["tt-restart"]];
      chk(trio.every((b) => b.l >= mark - 1 && b.r <= during["section-button-you"].l + 1) && trio[0].r <= trio[1].l + 1 && trio[1].r <= trio[2].l + 1, `H.1 ${w} px: they stand in the room the label left, between the mark and your picture (back in the header during a run, in Search's place: release 400)`, JSON.stringify({ mark, trio, pic: during["section-button-you"] }));
      const same = (a, b) => a && b && a.l === b.l && a.t === b.t && a.r === b.r && a.b === b.b;
      /* The grey strip a phone's Safari left at the label's left edge
         (21 November 2026): the faded label has its own layer and no
         background, and the header beside the mark is all one color. */
      const faded = await p.evaluate(() => { const cs = getComputedStyle(document.getElementById("tt-mode-summary")); return { will: cs.willChange, bg: cs.backgroundColor, vis: cs.visibility, op: cs.opacity }; });
      const lab = before["tt-mode-summary"];
      const png = await p.screenshot({ clip: { x: lab.l, y: lab.t, width: Math.max(1, Math.min(16, lab.r - lab.l, trio[0].l - lab.l)), height: Math.max(1, lab.b - lab.t) } });
      const flat = await p.evaluate(async (b64) => {
        const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        /* The header's color is translucent now (a color() value with an
           alpha, over the page): resolve it through a canvas and lay it
           over the page's own color, so the expected pixel is what shows. */
        const t = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        t.fillStyle = "#fff"; t.fillRect(0, 0, 1, 1);
        t.fillStyle = getComputedStyle(document.documentElement).backgroundColor; t.fillRect(0, 0, 1, 1);
        t.fillStyle = getComputedStyle(document.body).backgroundColor; t.fillRect(0, 0, 1, 1);
        t.fillStyle = getComputedStyle(document.querySelector(".site-header")).backgroundColor; t.fillRect(0, 0, 1, 1);
        const bg = [...t.getImageData(0, 0, 1, 1).data];
        let off = 0;
        for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 6) off++;
        return off;
      }, png.toString("base64"));
      chk(/opacity/.test(faded.will) && faded.bg === "rgba(0, 0, 0, 0)" && faded.vis === "hidden" && flat === 0, `H.1 ${w} px: the faded label leaves nothing behind at its left edge: its own layer, no background, and the header's color there`, JSON.stringify({ faded, flat }));
      chk(same(before["header-search"], during["section-button-you"]) && same(before["tt-text"], during["tt-text"]) && same(before["site-header"], during["site-header"]) && (await shift(p)) - s0 === 0, `H.1 ${w} px: your picture stands exactly where Search stood before the run (release 400), the header and the text do not move, and nothing shifts`, `${(await shift(p)) - s0} ${await shiftBy(p)}`);
      chk(during["section-button-you"].shown && !during["tt-live-restart"].shown, `H.5 ${w} px: your picture, and sound in its menu, stay in the header during the run (and the computer's run line is not drawn)`, JSON.stringify(during["section-button-you"]));
      const faint = await p.evaluate(() => ({ header: Number(getComputedStyle(document.getElementById("site-header")).opacity), timer: Number(getComputedStyle(document.getElementById("tt-live")).opacity), text: Number(getComputedStyle(document.getElementById("tt-text")).opacity), events: getComputedStyle(document.getElementById("tt-bar-pause")).pointerEvents }));
      chk(Math.abs(faint.header - 0.12) < 0.01 && Math.abs(faint.timer - 0.75) < 0.01 && faint.text === 1 && faint.events !== "none", `H.1 ${w} px: while the run goes the header is faint and still pressable, the timer at three quarters strength, the text whole`, JSON.stringify(faint));
      // H.2: the sheet holds what sets up a test.
      await p.evaluate(() => window.ttFinish && window.ttFinish());
      await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(400);
      const after = await look(p, ["tt-mode-summary", "tt-restart", "tt-bar-pause", "tt-bar-stop"]);
      chk(after["tt-mode-summary"].shown && !after["tt-restart"].shown && !after["tt-bar-pause"].shown && !after["tt-bar-stop"].shown && (await shift(p)) - s0 === 0, `H.1 ${w} px: when the run ends the label is back, Restart, Pause and End test are gone, and nothing shifted`, JSON.stringify(after));
      const whole = await p.evaluate(() => Number(getComputedStyle(document.getElementById("site-header")).opacity));
      chk(whole === 1, `H.1 ${w} px: and the header is whole again`, String(whole));
      await p.goto(B + url, { waitUntil: "load" });
      await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 30000 });
      await p.tap("#tt-mode-summary");
      await p.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
      await p.waitForTimeout(300);
      const sheet = await p.evaluate(() => {
        const labels = [...document.querySelectorAll("#tt-mode-sheet .glist__row")].filter((r) => r.getClientRects().length).map((r) => (r.querySelector(".glist__label") || r).textContent.trim());
        return { labels, more: !!document.getElementById("tt-more") || !!document.querySelector(".test-bar__more") };
      });
      chk(!sheet.more && ["Rules", "Modifiers", "Auto-advance", "Tape", "Pinned and recent"].every((x) => sheet.labels.includes(x)), `H.2 ${w} px: no More; the sheet holds Rules, Modifiers, Auto-advance, Tape and Pinned and recent`, sheet.labels.join(", "));
      /* the row opens the pins menu, in place of the sheet */
      await p.tap("#tt-pinned-open");
      await p.waitForSelector("#tt-pins-menu[open]", { timeout: 5000 }).catch(() => {});
      const pm = await p.evaluate(() => ({ menu: document.getElementById("tt-pins-menu").open, sheet: document.getElementById("tt-mode-sheet").open }));
      chk(pm.menu && !pm.sheet, `H.2 ${w} px: Pinned and recent opens the pins menu, and the sheet closes`, JSON.stringify(pm));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(200);
      const back = await p.evaluate(() => ({ menu: document.getElementById("tt-pins-menu").open, focus: document.activeElement && document.activeElement.id }));
      chk(!back.menu && back.focus === "tt-mode-summary", `H.2 ${w} px: Escape closes it, back on the mode's name`, JSON.stringify(back));
    }
    await ctx.close();
  }
  /* H.2 on a phone: search, Settings and Sound are in your picture's
     menu (release 200). */
  {
    const { ctx, p } = await open(phone(w), "/practice/?mode=time&duration=15");
    await p.tap("#you-tab"); /* release 400: the bar's You tab opens the menu on a phone in portrait */
    await p.waitForSelector("#picture-menu[open]", { timeout: 5000 });
    const m = await p.evaluate(() => ({ search: !!document.querySelector("#picture-menu #pm-search"), settings: !!document.querySelector("#picture-menu #pm-settings-open"), sound: !!document.querySelector("#picture-menu #pm-sound-open"), bar: !!document.querySelector("#tt-bar [data-sound-switch], #tt-bar [data-bg-control]") }));
    chk(m.search && m.settings && m.sound && !m.bar, `H.2 ${w} px: search, Settings and Sound are in your picture's menu, and the test bar has no sound button`, JSON.stringify(m));
    await ctx.close();
  }
}

/* ── H.2, H.3, H.4 and H.5: the computer ─────────────────────────── */
console.log("\nThe computer at 1440 px");
{
  const { ctx, p } = await open(DESK(), "/practice/?mode=time&duration=60");
  const bar = await p.evaluate(() => ({ more: !!document.getElementById("tt-more") || !!document.querySelector(".test-bar__more"), header: [...document.querySelectorAll("#site-header button, #site-header a")].filter((e) => e.getClientRects().length && !e.closest("[hidden]")).map((e) => e.id).filter(Boolean) }));
  chk(!bar.more && bar.header.includes("header-search") && !bar.header.includes("header-settings") && bar.header.includes("section-button-you"), "H.2 no More menu; the header's tools are Search (release 371) and your picture, whose menu holds Settings and Sound (release 200)", JSON.stringify(bar));
  await p.click("#tt-options");
  await p.waitForSelector("#tt-options-panel:not([hidden])");
  const opts = await p.evaluate(() => [...document.querySelectorAll("#tt-options-panel .glist__row")].filter((r) => r.getClientRects().length).map((r) => r.querySelector(".glist__label").textContent.trim()));
  const pinsBtn = await p.evaluate(() => { const b = document.getElementById("tt-pins-btn"); return !!b && b.getClientRects().length > 0 && b.getAttribute("aria-label") === "Pinned and recent"; });
  chk(["Rules", "Modifiers", "Auto-advance", "Tape"].every((x) => opts.includes(x)) && !opts.includes("Pinned and recent") && pinsBtn, "H.2 Options holds Rules, Modifiers, Auto-advance and Tape, and Pinned and recent is its own button beside it", opts.join(", "));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);

  const ids = ["site-header", "tt-bar", "tt-text", "tt-live-restart", "tt-live-pause", "tt-live-end", "tt-live-sound"];
  const s0 = await shift(p);
  const before = await look(p, ids);
  const row0 = await p.evaluate(() => { const r = document.querySelector(".tt-live-row").getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; });
  const fades = await p.evaluate(() => [getComputedStyle(document.getElementById("site-header")).transitionDuration, getComputedStyle(document.getElementById("tt-bar")).transitionDuration]);
  chk(before["site-header"].op === 1 && before["tt-bar"].op === 1 && ["tt-live-restart", "tt-live-pause", "tt-live-end", "tt-live-sound"].every((id) => !before[id].shown), "H.3 before a run the header and the bar are there, and the run's line holds nothing", JSON.stringify(before));
  await startRun(p, false);
  await p.waitForFunction(() => Number(getComputedStyle(document.getElementById("site-header")).opacity) === 0 && Number(getComputedStyle(document.getElementById("tt-bar")).opacity) === 0, null, { timeout: 2000 }).catch(() => {});
  const during = await look(p, ids);
  chk(fades.every((f) => /0\.2s/.test(f)) && during["site-header"].op === 0 && during["tt-bar"].op === 0, "H.3 at the first key the header and the mode bar fade out over 200 ms", JSON.stringify({ fades, header: during["site-header"].op, bar: during["tt-bar"].op }));
  const rest = await p.evaluate(() => { const o = (s) => { const e = document.querySelector(s); return e ? Number(getComputedStyle(e).opacity) : null; }; return { acts: o(".tt-live-acts"), keys: o(".practice-page__bottom"), footer: o(".site-footer"), timer: o("#tt-live"), text: o("#tt-text"), stage: o("#tt-stage") }; });
  chk(rest.acts === 0 && rest.keys === 0 && rest.footer === 0 && rest.timer === 0.75 && rest.text === 1 && rest.stage === 1, "H.3 the run's buttons, the key hints and the footer fade too; the timer stays at three quarters strength, the text whole", JSON.stringify(rest));
  const line = await p.evaluate(() => {
    const probe = document.createElement("span"); probe.style.color = "var(--fg-2)"; document.body.appendChild(probe);
    const muted = getComputedStyle(probe).color; probe.remove();
    const time = document.querySelector("#tt-live .live-stats__metric--time");
    const tr = time.getBoundingClientRect(), row = document.querySelector(".tt-live-row").getBoundingClientRect();
    return { muted, colors: ["tt-live-restart", "tt-live-pause", "tt-live-end", "tt-live-sound"].map((id) => getComputedStyle(document.getElementById(id)).color),
      time: time.textContent.replace(/\s+/g, " ").trim(), timeIn: tr.top >= row.top - 2 && tr.bottom <= row.bottom + 2 };
  });
  const acts = ["tt-live-restart", "tt-live-pause", "tt-live-end", "tt-live-sound"].map((id) => during[id]);
  chk(acts.every((b) => b.shown && b.t >= row0[0] - 3 && b.b <= row0[1] + 3) && line.timeIn && /left/.test(line.time), "H.3 one line stays above the text: the time left, and Restart, Pause, End test and sound in their places, faded", JSON.stringify({ acts, row0, time: line.time }));
  chk(line.colors.every((c) => c === line.muted), "H.3 its controls are in the muted grey", JSON.stringify(line));
  const same = (a, b) => a && b && a.l === b.l && a.t === b.t && a.r === b.r && a.b === b.b;
  chk(same(before["tt-text"], during["tt-text"]) && same(before["tt-bar"], during["tt-bar"]) && same(before["site-header"], during["site-header"]) && (await shift(p)) - s0 === 0, "H.3 nothing on the page moves as they fade: no layout shift", `${(await shift(p)) - s0} ${await shiftBy(p)}`);
  chk(during["tt-live-sound"].shown, "H.5 sound is in the run's line", JSON.stringify(during["tt-live-sound"]));

  // H.4: a mouse move, a key, Shift+Tab, and the run's end.
  await p.mouse.move(500, 400);
  await p.mouse.move(520, 420);
  await p.waitForTimeout(350);
  const awake = await look(p, ["site-header", "tt-bar", "tt-text"]);
  const actsAwake = await p.evaluate(() => Number(getComputedStyle(document.querySelector(".tt-live-acts")).opacity));
  chk(awake["site-header"].op === 1 && awake["tt-bar"].op === 1 && actsAwake === 1, "H.4 a mouse move brings the header, the bar and the run's buttons back", JSON.stringify({ awake, actsAwake }));
  const t = await target(p);
  await p.keyboard.type(t.slice(3, 4));
  await p.waitForTimeout(350);
  const again = await look(p, ["site-header", "tt-bar"]);
  chk(again["site-header"].op === 0 && again["tt-bar"].op === 0, "H.4 and the next key fades them again", JSON.stringify(again));
  /* Tab, then Tab again, leaves the text for the run's line. */
  await p.keyboard.press("Tab");
  await p.keyboard.press("Tab");
  await p.waitForTimeout(200);
  const line2 = await p.evaluate(() => ({ focus: document.activeElement.id, inLine: !!document.activeElement.closest(".tt-live-acts"), header: Number(getComputedStyle(document.getElementById("site-header")).opacity), acts: Number(getComputedStyle(document.querySelector(".tt-live-acts")).opacity) }));
  chk(line2.inLine && line2.header === 0 && line2.acts >= 0.99, "H.3 the keyboard reaches the run's line (Tab, then Tab), which comes back while it has focus, and the header stays faded", JSON.stringify(line2));
  /* Focus in the header, as Tab brings it there, brings both back. */
  await p.focus("#section-button-you");
  await p.waitForTimeout(350);
  const tabbed = await p.evaluate(() => ({ inHeader: !!document.activeElement.closest("#site-header"), focus: document.activeElement.id, header: Number(getComputedStyle(document.getElementById("site-header")).opacity), bar: Number(getComputedStyle(document.getElementById("tt-bar")).opacity) }));
  chk(tabbed.inHeader && tabbed.header === 1 && tabbed.bar === 1, "H.4 focus moving into the header brings the header and the bar back", JSON.stringify(tabbed));
  await p.focus("#tt-input");
  await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(350);
  const ended = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), header: Number(getComputedStyle(document.getElementById("site-header")).opacity), bar: Number(getComputedStyle(document.getElementById("tt-bar")).opacity) }));
  chk(!ended.running && ended.header === 1 && ended.bar === 1, "H.4 Esc ends the run, and the run's end brings everything back", JSON.stringify(ended));
  chk((await shift(p)) - s0 === 0, "H.4 and nothing shifted as they came and went", `${(await shift(p)) - s0} ${await shiftBy(p)}`);
  // H.2: the run's own Pause and End test; Suggest on the card.
  /* A run this short shares nothing (it does not count), so Share may be
     missing; where it is there, Suggest comes after it. */
  /* Share is one of the card's two main buttons since the board's card
     (plans/apple-sitewide.md, phase 3); Suggest is in More, after it. */
  const card = await p.evaluate(() => { const s = document.querySelector("#tt-card-menu #tt-suggest"), sh = document.querySelector("#tt-results .results__actions > #tt-share"); return { api: !!document.querySelector('meta[name="gt-api"]'), suggest: !!s, share: !!sh, after: !sh || (!!s && !!(sh.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)) }; });
  if (card.api) chk(card.suggest && card.after, "H.2 with accounts, Suggest to a friend is in the card's More, after Share", JSON.stringify(card));
  else chk(!card.suggest && !(await p.evaluate(() => !!document.getElementById("tt-suggest"))), "H.2 without accounts, Suggest to a friend is nowhere", JSON.stringify(card));
  await ctx.close();
}
{
  /* With reduced motion the fade is at once. */
  const { ctx, p } = await open(DESK({ reducedMotion: "reduce" }), "/practice/?mode=time&duration=60");
  await startRun(p, false);
  await p.waitForTimeout(30);
  const r = await p.evaluate(() => ({ dur: getComputedStyle(document.getElementById("site-header")).transitionDuration, header: Number(getComputedStyle(document.getElementById("site-header")).opacity), bar: Number(getComputedStyle(document.getElementById("tt-bar")).opacity) }));
  chk(parseFloat(r.dur) < 0.01 && r.header === 0 && r.bar === 0, "H.3 with reduced motion they go at once", JSON.stringify(r));
  await ctx.close();
}
{
  /* Pause brings everything back, the timer whole (the Apple way,
     family H: "everything returns when you stop or pause"). */
  const { ctx, p } = await open(DESK(), "/practice/?mode=time&duration=60");
  await startRun(p, false);
  await p.waitForTimeout(600);
  await p.evaluate(() => window.ttPause && window.ttPause());
  await p.waitForTimeout(350);
  const r = await p.evaluate(() => ({ paused: document.body.hasAttribute("data-paused"), header: Number(getComputedStyle(document.getElementById("site-header")).opacity), bar: Number(getComputedStyle(document.getElementById("tt-bar")).opacity), acts: Number(getComputedStyle(document.querySelector(".tt-live-acts")).opacity), timer: Number(getComputedStyle(document.getElementById("tt-live")).opacity) }));
  chk(r.paused && r.header === 1 && r.bar === 1 && r.acts === 1 && r.timer === 1, "H.4 Pause brings the header, the bar, the run's buttons and the whole timer back", JSON.stringify(r));
  await ctx.close();
}
{
  /* A lesson has Options too; its run line is the same. */
  const { ctx, p } = await open(DESK(), "/practice/?lesson=1");
  await p.click("#tt-options");
  await p.waitForSelector("#tt-options-panel:not([hidden])");
  const opts = await p.evaluate(() => [...document.querySelectorAll("#tt-options-panel .glist__row")].filter((r) => r.getClientRects().length).map((r) => r.querySelector(".glist__label").textContent.trim()));
  chk(["Rules", "Modifiers", "Auto-advance", "Tape"].every((x) => opts.includes(x)) && !opts.includes("Word list"), "H.2 a lesson has Options: Rules, Modifiers, Auto-advance and Tape", opts.join(", "));
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
