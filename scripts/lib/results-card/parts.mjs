/* The results card (plans/app.md, decisions 20 to 23 of 31 October
   2026; plans/quiet.md, S8, 13 November 2026): one screen, details
   below.

   At 320x568, 360x640 and 390x844 (a phone: touch, a mobile viewport) and
   1440x900 (a desk), after real runs typed at a steady pace:

     A. The first screen holds the board's card (plans/apple-
        sitewide.md, phase 3): the speed very large, accuracy, raw
        speed and mistakes under it, two main buttons side
        by side and equal (Next test and Share), a row of smaller buttons
        under them (Repeat and Practice my mistakes), and Details, all
        inside the window and none under the sticky header or the
        practice bar, with no scrolling of our own. A run that went well
        has no words above the numbers but the short line of what the run
        was, with one i that says what the figures count. There is no More
        menu (December 22, 2026): Share this test is at the end of the
        Share sheet's ways to share, and Arrange this card is the last button
        of Details. The chart is in the
        Chart section of Details (December 8, 2026), drawn at
        the section's width with its tick text at 12 px or more, and no
        button on the card has a tooltip.
     The line over the speed is the setup, in words ("10 words ·
     English 1k"), on the first screen, at every size.
     B. The card is about one screen tall: with Details closed it is no
        taller than the window.
     C. New achievements are one line, "N new achievements", closed,
        that opens to the ones this run earned and no others: on a
        later run, only achievements the profile did not hold before
        it. Never the whole catalog.
     D. A new personal best is said once, in the line under the speed.
     E. Details is closed for a new visitor, one line; opened, it holds the characters, raw speed and consistency,
        the XP tally when the run raised XP (release 346, with the level
        and its band in its words), each word, the keys
        that slowed you down, the tags, a replay and every other action
        (Practice weak keys, Arrange this card), and none that is not about the run;
        and it is remembered, open on the next run and closed on the one
        after it was closed.
     F. Enter, with the card's heading focused as the card leaves it,
        presses Next test.
     G. (at 1440x900) A failed run and a run too short to count keep
        their own words, in a heading above the numbers: what happened,
        that it was not saved, no Share.
     H. (at 1440x900) Keys to work on come from this run and
        show why (the owner's request of 1 November 2026): a key typed
        slowly carries its time in ms, a key missed says how often, its
        tooltip gives its numbers in a few words, and the line under
        them names the run's average.
     J. A run that sets no best (here a Repeat) says why in one line
        under the numbers, and the line, the speed, the buttons
        and Details still fit the first screen at every size
        (Details one scroll away under 600 px tall, as in A;
        engine/test-rules.js). The card never says "Saved to this
        profile": the guide does.
     K. A Repeat of a quote, the fullest card a test makes (its setup,
        why it set no best for its length, and the quote's own best),
        still fits the first screen at every size.
     M. The time typed today is a row of Against your record, Today: "Under a
        minute", "18 min", "1 h 5 min", the tests' time only, as Stats
        counts it. It was on the card's face from release 91 to December 22,
        2026, where it was not about the run.
     N. (release 323; a tally since release 346) A Service row in the
        Earned section of Details shows the service points
        all time and this week, as the profile counts them, and the run's
        gain, with the words in its tooltip, drawn with the card, not
        added after; a run that earned none has no row.
     S. Move to the results off (polish S1): the page stays put, and a
        line at the foot of the window leads to the card.
     L. The layout (util/results-layout.js; the owner's request of 8
        November 2026): Standard is the board's card above; Minimal and
        Everything; a custom layout's order, hidden parts, top row and
        chart; Enter with the actions hidden; and Arrange this card, in
        Details, which opens the editor over the card, with a preview of
        the run just typed.
     R. (the audit of December 9, 2026) Every part shown and every
        section open, at 320 to 1440 px, light and dark, in a words
        test, a lesson and a quote: no word breaks inside itself, names
        and row titles are one line from 390 px, no sideways scroll,
        XP said once and only in Earned, Missed words only in Words as a
        count such as 4/15 with the words in its tooltip (the owner,
        December 12, 2026), and the service tally a total said once.

   Until December 22, 2026 this was one gate, check-results-card.mjs, that
   typed well over a hundred runs one after another and took 25 to 40
   minutes. The checks are the same, word for word; six gates run them,
   side by side, and each takes the parts named in its own file:

     check-results-card          A to F, J and K at 320x568 and 360x640
     check-results-card-screens  A to G, J and K at 390x844 and 1440x900
     check-results-card-layout   L (both sizes), M, N, H, I and U (both sizes)
     check-results-card-best     P (every width and theme) and Q
     check-results-card-whole    R (every width and theme) and S
     check-results-card-back     T (both sizes)

   A gate sets RESULTS_CARD_PARTS and imports this file. Before anything
   is typed, the names in the six files are read and compared with PARTS
   below: a part no gate takes, one that two take, or a name that is no
   part fails every one of them, so no check can fall between two gates.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-results-card.mjs
          (npm run results-card, results-card-screens, results-card-layout,
          results-card-best, results-card-whole; each needs _site served,
          an OG_SKIP=1 build is fine) */
import { readdirSync, readFileSync } from "node:fs";
import { chromium } from "../gate-browser.mjs";
import { openDetails, pressShare } from "../test-bar.mjs";

import { typedOnce } from "../not-first-run.mjs";
const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`);
}

/* Every part, once. */
const PARTS = [
  "first 320x568", "first 360x640", "first 390x844", "first 1440x900",
  "H", "I", "L 1440x900", "L 390x844", "M", "N",
  "P 320 light", "P 360 light", "P 390 light", "P 390 dark", "P 768 light", "P 1280 light", "P 1280 dark", "P 1440 light", "P effect",
  "Q", "R 320 light", "R 390 dark", "R 768 light", "R 1440 light", "R 1440 dark", "S 390", "S 1440", "T 390", "T 1440", "U 390", "U 1440",
];
const partsIn = (text) => ((/RESULTS_CARD_PARTS = "([^"]*)"/.exec(text) || [])[1] || "").split(",").map((t) => t.trim()).filter(Boolean);
{
  const dir = new URL("../../", import.meta.url);
  const taken = readdirSync(dir).filter((f) => /^check-results-card(-[a-z]+)?\.mjs$/.test(f)).flatMap((f) => partsIn(readFileSync(new URL(f, dir), "utf8")));
  const wrong = [...PARTS.filter((x) => taken.filter((t) => t === x).length !== 1), ...taken.filter((t) => !PARTS.includes(t))];
  chk(wrong.length === 0, `the results card's gates take each of its ${PARTS.length} parts once`, [...new Set(wrong)].join(", "));
}
const MINE = new Set((process.env.RESULTS_CARD_PARTS || PARTS.join(",")).split(",").map((t) => t.trim()).filter(Boolean));
const ran = new Set();
const want = (name) => { if (!PARTS.includes(name)) throw new Error(`no part named ${name}`); const yes = MINE.has(name); if (yes) ran.add(name); return yes; };

const browser = await chromium.launch();

/* A run of ten words at 75 ms a key (well under the 285 wpm at which
   the engine flags a run), with one wrong key, fixed, in the second
   word, so the run has a mistake to practice. */
let lastRun = null;
async function typeRun(p, { url = "/practice/?mode=words&words=10", go = true, wrong = true, delay = 0 } = {}) {
  if (go) await p.goto(B + url, { waitUntil: "networkidle" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  /* The slip lands on the run's most common letter when it has five or
     more (release 247: Keys that slowed you down names a key only after
     five presses), so the card has a key to list; otherwise in the
     second word, as before. */
  /* A run under five seconds has no chart, and ten short words at 75 ms a
     key took less than that now and then: six seconds, at least. */
  delay = delay || Math.max(75, Math.ceil(6000 / t.length));
  const tally = {};
  for (const c of t) if (/\S/.test(c)) tally[c] = (tally[c] || 0) + 1;
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  const slip = top && top[1] >= 5 ? t.indexOf(top[0]) : t.indexOf(" ") + 2;
  /* The card lists keys only once three keys have five presses or more
     (slowKeysOfRun), so a short run may rightly list none. */
  lastRun = { t, slip, word: t.slice(t.lastIndexOf(" ", slip) + 1).split(" ")[0],
    keysShown: Object.values(tally).filter((n) => n >= 5).length >= 3 };
  for (let i = 0; i < t.length; i++) {
    if (wrong && i === slip) { await p.keyboard.type(t[i] === "x" ? "q" : "x", { delay }); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(t[i], { delay });
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await p.waitForTimeout(500);
  return t;
}
const achievementsHeld = (p) => p.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().achievements || []).slice());

/* The chart is in the Chart section of Details (December 8,
   2026), closed at first and so with no box. Opened here, measured, and
   put back as it was (the card remembers each section it is left in). */
const chartInSection = (p) => p.evaluate(async () => {
  const details = document.getElementById("tt-results-details");
  const sec = document.getElementById("results-sec-chart");
  if (!details || !sec) return null;
  const wasDetails = details.open, wasSec = sec.open;
  details.open = true;
  sec.open = true;
  for (let k = 0; k < 200 && document.querySelector("#results-speed figure") && !document.querySelector("#results-speed .run-detail__chart svg path"); k++) await new Promise((r) => setTimeout(r, 25));
  await new Promise((r) => setTimeout(r, 100));
  const el = document.querySelector("#results-speed .run-detail__chart");
  const rect = el ? el.getBoundingClientRect() : null;
  const out = {
    w: rect ? rect.width : 0, h: rect ? rect.height : 0,
    ticks: [...document.querySelectorAll("#results-speed .chart__tick")].map((t) => t.getBoundingClientRect().height),
    onFace: !!document.querySelector("#tt-results .results__parts > #results-speed, #tt-results .results__parts > [data-part=\"chart\"]"),
    inSection: !!sec.querySelector("#results-speed"),
    lines: { wpm: sec.querySelectorAll("#results-speed .run-chart__wpm").length, raw: sec.querySelectorAll("#results-speed .run-chart__raw").length, legend: [...sec.querySelectorAll("#results-speed .run-detail__key")].filter((e) => e.checkVisibility()).map((e) => e.textContent.trim()) },
    raw: /Raw \S+ Consistency \S+ Fastest second \S+/.test((sec.querySelector("#results-figures-row") || { textContent: "" }).textContent.replace(/\s+/g, " ")),
    svgW: (() => { const v = document.querySelector("#results-speed .run-detail__chart svg"); return v ? v.getBoundingClientRect().width : 0; })(),
  };
  sec.open = wasSec;
  details.open = wasDetails;
  return out;
});

/* Where everything on the first screen sits, against the window and the
   sticky bars above it. */
const firstScreen = (p) => p.evaluate(() => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, w: r.width, h: r.height }; };
  const bars = [".site-header", ".practice-bar"].map((s) => document.querySelector(s)).filter(Boolean)
    .filter((el) => ["sticky", "fixed"].includes(getComputedStyle(el).position))
    .map((el) => el.getBoundingClientRect().bottom);
  const metric = (word) => [...document.querySelectorAll("#tt-results .results__head .results__metric")].find((m) => word === "raw speed" ? m.dataset.measure === "raw" : new RegExp(`^${word}$`).test(m.querySelector(".results__label")?.textContent.trim() || ""));
  const buttons = [...document.querySelectorAll("#tt-results .results__actions > .results__btn")].filter((b) => b.checkVisibility());
  const main = buttons.filter((b) => b.classList.contains("btn--primary") || b.hasAttribute("data-main"));
  const summary = document.querySelector("#tt-results-details > summary");
  const card = document.getElementById("tt-results");
  return {
    vh: innerHeight,
    floor: Math.max(0, ...bars),
    parts: {
      speed: box(document.querySelector("#tt-results .results__title-num")),
      accuracy: box(metric("accuracy")),
      "raw speed": box(metric("raw speed")),
      time: box(metric("time")),
      ...Object.fromEntries(buttons.map((b, i) => [`button ${i + 1}`, box(b)])),
      Details: box(summary),
    },
    main: main.map((b) => { const r = b.getBoundingClientRect(); return { id: b.id || b.getAttribute("aria-label"), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }; }),
    summaryText: summary ? summary.textContent.trim() : "",
    sizes: { speed: parseFloat(getComputedStyle(document.querySelector("#tt-results .results__title") || document.body).fontSize), number: parseFloat(getComputedStyle(metric("accuracy")?.querySelector(".results__value") || document.body).fontSize) },
    above: [...document.querySelectorAll("#tt-results .results__intro > *")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height > 2).map((e) => e.textContent.trim()),
    heading: (document.querySelector("#tt-results .results__heading") || {}).textContent,
    tips: [...document.querySelectorAll("#tt-results .results__actions [data-tip], #tt-results .results__head [data-tip]")].filter((e) => !e.classList.contains("results__fig") && !e.classList.contains("info-btn")).map((e) => e.id || e.className),
    saved: /Saved to this profile/.test(document.getElementById("tt-results").textContent),
    labels: buttons.map((b) => b.getAttribute("aria-label")),
    /* Duel (release 402) is on the card of a saved plain test in a build with accounts, for a person signed in. */
    duel: !!document.getElementById("tt-duel"),
    today: (document.getElementById("results-today") || {}).textContent || "",
    info: [...document.querySelectorAll("#tt-results .results__head .info-btn")].map((b) => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), tip: b.dataset.tip || "", name: b.getAttribute("aria-label") }; }),
    menu: !!document.querySelector("#tt-card-more, #tt-card-menu, #tt-assembly"),
    grounds: buttons.slice(main.length).map((b) => getComputedStyle(b).backgroundColor),
    ground: getComputedStyle(document.getElementById("tt-results")).backgroundColor,
    api: !!document.querySelector('meta[name="gt-api"]'),
    primary: buttons[0] ? { primary: b0(buttons[0]), keys: buttons[0].getAttribute("aria-keyshortcuts") } : null,
    speedText: (document.querySelector("#tt-results .results__title-num") || {}).textContent,
    accText: (metric("accuracy")?.querySelector(".results__value") || {}).textContent,
    rawText: (metric("raw speed")?.querySelector(".results__value") || {}).textContent,
    errText: (metric("time")?.querySelector(".results__value") || {}).textContent,
    inDetails: (() => { const row = document.getElementById("results-errors-row"); return row ? { first: (document.querySelector('#results-detail [data-section="words"] .results__row:not([hidden]) .results__row-title') || {}).textContent, inChars: !!row.closest("#results-chars-row"), text: row.textContent.replace(/\s+/g, " ").trim(), fixed: ((document.querySelector('#results-chars [data-chars="fixed"]') || {}).textContent || "0") * 1 } : null; })(),
    /* The offer of an account under a good run (release 106, accounts
       on, signed out, once a week) is not the card's own: the card is
       measured above it. */
    cardH: card.getBoundingClientRect().height - (() => { const inv = card.querySelector(".account-invite"); if (!inv) return 0; const st = getComputedStyle(inv); return inv.getBoundingClientRect().height + parseFloat(st.marginTop) + parseFloat(st.marginBottom); })(),
    detailsOpen: document.getElementById("tt-results-details").open,
    detailsDrawn: document.querySelector("#tt-results-details .results__more").checkVisibility(),
  };
  function b0(b) { return b.classList.contains("btn--primary"); }
});

for (const size of [
  /* The smallest phone the site is made for (release 213): the card
     must fit it too. */
  { name: "320x568", viewport: { width: 320, height: 568 }, phone: true },
  { name: "360x640", viewport: { width: 360, height: 640 }, phone: true },
  { name: "390x844", viewport: { width: 390, height: 844 }, phone: true },
  { name: "1440x900", viewport: { width: 1440, height: 900 }, phone: false },
]) {
  if (!want(`first ${size.name}`)) continue;
  console.log(`\n${size.name}`);
  const ctx = await browser.newContext({
    viewport: size.viewport, isMobile: size.phone, hasTouch: size.phone, deviceScaleFactor: size.phone ? 2 : 1,
    serviceWorkers: "block", reducedMotion: "reduce",
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  await typedOnce(p);

  // ── Run 1: a new profile's first run ──────────────────────────────
  await typeRun(p);
  const firstRun = lastRun;
  const s = await firstScreen(p);
  for (const [name, b] of Object.entries(s.parts)) {
    chk(!!b && b.w > 0 && b.h > 0, `A. ${size.name}: the ${name} is drawn`, JSON.stringify(b));
    /* On a phone the actions hold to the foot of the screen (release 150,
       the owner: "next test and share should always be visible"), so
       Details, under them in the card, may be one scroll
       away on the smallest screen; everything else is on the first. */
    if (b && !(size.phone && size.viewport.height < 700 && name === "Details")) chk(b.top >= s.floor - 1 && b.bottom <= s.vh + 1, `A. ${size.name}: the ${name} is on the first screen`, `top ${Math.round(b.top)} bottom ${Math.round(b.bottom)}, window ${Math.round(s.floor)} to ${s.vh}`);
  }
  chk(JSON.stringify(s.labels) === JSON.stringify(["Next test", "Share", "Repeat", "Practice my mistakes"]) && s.duel === s.api,
    `A. ${size.name}: the buttons, in order: Next test and Share, then Repeat and Practice my mistakes; Duel waits for a person signed in`, JSON.stringify([s.labels, s.duel, s.api]));
  chk(!s.menu, `A. ${size.name}: there is no More menu, and no line that asks for feedback`);
  chk(s.grounds.length === 2 && s.grounds.every((g) => g !== "rgba(0, 0, 0, 0)" && g !== s.ground), `A. ${size.name}: Repeat and Practice my mistakes have a button's ground`, JSON.stringify([s.grounds, s.ground]));
  chk(s.info.length === 1 && s.info[0].w >= 44 && s.info[0].h >= 44 && /^Speed counts .*Raw counts .*Accuracy is /.test(s.info[0].tip) && s.info[0].name === "What the figures mean", `A. ${size.name}: one i by the test's name says what the figures count`, JSON.stringify(s.info));
  chk(s.main.length === 2 && s.main[0].id === "Next test" && s.main[1].id === "tt-share" && Math.abs(s.main[0].w - s.main[1].w) <= 1 && s.main[0].top === s.main[1].top && s.main.every((b) => b.h >= 48),
    `A. ${size.name}: Next test and Share are the two main buttons, side by side, equal, 48 px or taller`, JSON.stringify(s.main));
  chk(s.parts["button 3"] && s.parts["button 3"].top >= s.main[0].top + s.main[0].h - 1 && s.parts["button 4"] && Math.abs(s.parts["button 4"].top - s.parts["button 3"].top) <= 1,
    `A. ${size.name}: Repeat and Practice my mistakes are a row under them`, JSON.stringify([s.parts["button 3"], s.parts["button 4"]]));
  chk(s.sizes.speed >= 2.4 * s.sizes.number && s.sizes.speed >= (size.phone ? 52 : 96), `A. ${size.name}: the speed is very large, many times the numbers under it`, JSON.stringify(s.sizes));
  chk(s.summaryText === "Details", `A. ${size.name}: Details is under the buttons`, s.summaryText);
  chk(s.above.length === 0 && s.heading === "Here's how you did" && !s.saved, `A. ${size.name}: no words above the numbers (the heading is for a screen reader), and no "Saved to this profile"`, JSON.stringify([s.above, s.heading, s.saved]));
  chk(s.tips.length === 0, `A. ${size.name}: no button or number on the first screen has a tooltip, except the earned row's figures, which name themselves`, s.tips.join(", "));
  {
    const c = await chartInSection(p);
    chk(!!c && c.inSection && !c.onFace, `A. ${size.name}: the chart is in the Chart section of Details, and not on the card's face`, JSON.stringify(c));
    chk(!!c && c.h >= (size.phone ? 160 : 200) && c.w >= Math.min(300, size.viewport.width - 60) && Math.abs(c.svgW - c.w) <= 2, `A. ${size.name}: drawn at the section's width and taller than the face's chart was (136 px, 120 on a phone)`, JSON.stringify([c && c.w, c && c.h, c && c.svgW]));
    chk(!!c && c.ticks.length >= 4 && Math.min(...c.ticks) >= 12, `A. ${size.name}: the chart's tick text is drawn at 12 px or more`, JSON.stringify(c && c.ticks));
    chk(!!c && c.raw, `A. ${size.name}: and raw speed and consistency sit under it, in the same section`);
  }
  /* What the More menu held: Share this test is among the ways to share,
     and Arrange this card is the last button of Details (E). */
  {
    await pressShare(p);
    await p.waitForSelector("#share-sheet[open]", { timeout: 8000 });
    const also = await p.evaluate(() => {
      const el = document.getElementById("share-sheet"), more = el.querySelector("[data-share-more]");
      if (more.getAttribute("aria-expanded") !== "true") more.click();
      return [...el.querySelectorAll("[data-share-also] button")].filter((b) => b.checkVisibility()).map((b) => ({ id: b.id, t: b.textContent.trim(), h: b.getBoundingClientRect().height }));
    });
    chk(JSON.stringify(also.map((x) => `${x.id}:${x.t}`)) === '["tt-share-test:Share this test"]' && also[0].h >= 44, `A. ${size.name}: the Share sheet's ways to share end with Share this test, 44 px or more (Suggest to a friend waits for a person signed in)`, JSON.stringify(also));
    await p.click("#tt-share-test");
    const test = await p.waitForFunction(() => { const el = document.getElementById("share-sheet"); return el.open && el.querySelector("[data-share-heading]").textContent === "Share this test" && document.querySelectorAll("dialog[open]").length === 1; }, null, { timeout: 5000 }).then(() => true, () => false);
    chk(test, `A. ${size.name}: which turns the same sheet to the test, with no sheet over a sheet`);
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.getElementById("share-sheet").open && document.activeElement && document.activeElement.id === "tt-share", null, { timeout: 5000 }).catch(() => {});
    const shut = await p.evaluate(() => ({ focus: document.activeElement && document.activeElement.id, card: !document.getElementById("tt-results").hidden }));
    chk(shut.focus === "tt-share" && shut.card, `A. ${size.name}: Escape closes it, back on Share, and the card stays`, JSON.stringify(shut));
  }
  chk(!!s.primary && s.primary.primary && s.primary.keys === "Enter", `A. ${size.name}: Next test is the first action, on Enter`, JSON.stringify(s.primary));
  const setupLine = await p.evaluate(() => {
    const el = document.getElementById("tt-setup-line");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { text: el.textContent.trim(), top: r.top, bottom: r.bottom, h: r.height, fs: parseFloat(getComputedStyle(el).fontSize) };
  });
  chk(!!setupLine && setupLine.text === "10 words · English 1k", `A. ${size.name}: the line over the speed says the setup in words`, JSON.stringify(setupLine));
  chk(!!setupLine && setupLine.top >= s.floor - 1 && setupLine.bottom <= s.vh + 1 && setupLine.h <= setupLine.fs * 2.2 && !!s.parts.speed && setupLine.bottom <= s.parts.speed.top + 1, `A. ${size.name}: on one line, over the speed, on the first screen`, JSON.stringify([setupLine, s.parts.speed]));
  /* Service (release 323): Details has a Service row that
     says what the run earned and the week's total, drawn with the card
     (it is in the page at once and stays where it was). The first
     screen holds no more lines than it did. */
  {
    const at = () => p.evaluate(() => {
      const row = document.getElementById("results-service-row");
      if (!row) return null;
      const main = row.querySelector(".results__tally-main");
      return { tip: main && main.getAttribute("data-tip"), said: (main && main.querySelector(".visually-hidden") || {}).textContent || "", quiet: !!main && main.hasAttribute("data-tip-quiet"),
        fig: (row.querySelector(".results__tally-fig") || {}).textContent?.replace(/\s+/g, " ").trim() || "", gain: (row.querySelector(".results__tally-gain") || {}).textContent?.trim() || "",
        mark: !!row.querySelector(".results__tally-mark svg.logbook"), inSection: !!row.closest('#tt-results-details .results__section[data-section="earned"]') };
    });
    const one = await at();
    await p.waitForTimeout(400);
    const two = await at();
    /* What the run earned, from the profile: a run the gate types may earn
       none (how fast a machine types it decides), and the row must say
       which, exactly; and the totals, as Stats' Service section counts them. */
    const earned = await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js?v=" + (window.__cssVersion || ""));
      const { totalsOf } = await import("/assets/js/engine/service.js?v=" + (window.__cssVersion || ""));
      const pr = m.getActive() || {}, last = pr.serviceLast, t = totalsOf(pr);
      return { pts: last ? (last.why ? -1 : Number(last.points) || 0) : null, all: t.all.pts, week: t.week.pts };
    }).catch(() => null);
    const f = (n) => Number(n).toLocaleString("en-US");
    const ok = !!earned && earned.pts !== null && (earned.pts > 0
      ? !!one && one.inSection && one.mark && one.gain === `+${f(earned.pts)}` && one.fig === (earned.all === earned.week ? `${f(earned.week)} service points this week` : `${f(earned.all)} · ${f(earned.week)} service points this week`)
        && one.tip === `Service points: ${f(earned.all - earned.pts)} before this run, ${f(earned.all)} now, all time. ${f(earned.week)} this week.` && one.said === one.tip && !one.quiet
      : one === null);
    chk(ok, `N. ${size.name}: the Earned section's Service tally: all time and this week, as the profile counts them (one number when they are the same, said once), the run's gain, and the words in its tooltip (none for a run that earned none)`, JSON.stringify({ one, earned }));
    chk(JSON.stringify(one) === JSON.stringify(two), `N. ${size.name}: and it is the same a moment later (it is in the card as drawn, not added after: check-service, I)`, JSON.stringify([one, two]));
  }
  const kept = await p.evaluate(async () => { const r = ((await import("/assets/js/profiles.js")).getActive().sessions || [])[0] || {}; return { rule: r.rule, extras: r.extras || null, lang: r.lang, layout: r.layout }; });
  chk(kept.rule === "standard" && kept.extras === null && kept.lang === "en-1k" && !!kept.layout, `A. ${size.name}: and the run keeps its setup: standard rules, no extras, its list and layout`, JSON.stringify(kept));
  chk(/^\d+\.\d\d$/.test(s.speedText || "") && /^\d+\.\d%$/.test(s.accText || "") && /^\d+\.\d\d$/.test(s.rawText || "") && /^(\d+ min )?\d+(\.\d)?s$|^\d+ min$|^\d+ h/.test(s.errText || ""),
    `A. ${size.name}: speed and raw speed to two places, accuracy to one (Show decimals, on by default), and time read as numbers (time in the site's own format)`, JSON.stringify([s.speedText, s.accText, s.rawText, s.errText]));
  /* Release 201 (the owner's approval of 28 November 2026): time takes
     mistakes' place under the speed. Since December 22, 2026 the Words
     section answers first, with the missed words by name; the count of
     mistakes starts the Characters line, which says how many were fixed. */
  chk(!!s.inDetails && s.inDetails.first === "Missed words" && s.inDetails.inChars && /^\d+ mistakes?$/.test(s.inDetails.text) && s.inDetails.fixed <= parseInt(s.inDetails.text, 10), `A. ${size.name}: Words starts with the missed words, and the count of mistakes starts the line of characters`, JSON.stringify(s.inDetails));
  chk(s.cardH <= s.vh, `B. ${size.name}: with Details closed the card (above any offer of an account) is no taller than the window`, `${Math.round(s.cardH)} of ${s.vh}`);
  chk(s.detailsOpen === false && s.detailsDrawn === false, `E. ${size.name}: Details is closed for a new visitor`, JSON.stringify([s.detailsOpen, s.detailsDrawn]));

  /* The achievements are part of the Earned section of More about this
     run (December 7, 2026): their count is in the earned line on the face,
     and the list is under it, in the section. */
  const ach = await p.evaluate(async () => {
    const d = document.getElementById("tt-achievements");
    const { ACHIEVEMENTS, earnedCount } = await import("/assets/js/engine/achievements.js");
    /* Release 353: an achievement that is a tier of a ladder is a line of its own ("Runs, 1 run: a new tier"); a single keeps its name. */
    const FMT = await import("/assets/js/engine/achievement-tiers.js");
    const line = document.getElementById("tt-coins");
    const row = document.getElementById("results-achievements-row");
    const prof = (await import("/assets/js/profiles.js")).getActive();
    return {
      /* The medal row (release 346): the count Stats shows, and the gain. */
      tally: row ? { fig: row.querySelector(".results__tally-fig").textContent.replace(/\s+/g, " ").trim(), gain: row.querySelector(".results__tally-gain").textContent.trim(), tip: row.querySelector(".results__tally-main").getAttribute("data-tip"), medal: !!row.querySelector(".results__tally-mark svg.honor"), glint: !!row.querySelector(".results__glint") } : null,
      stats: earnedCount(ACHIEVEMENTS, prof),
      faceMedal: line ? !!line.querySelector(".results__fig svg.honor") && !line.querySelector(".results__fig svg.icon, .results__medal") : false,
      present: !!d,
      inSection: !!(d && d.closest('#tt-results-details .results__section[data-section="earned"]')),
      onFace: !!(d && d.closest(".results__head, .results__parts > :not(#tt-results-details)")),
      line: line ? line.querySelector(".results__earned-link").getAttribute("aria-label") : null,
      figs: line ? [...line.querySelectorAll(".results__fig")].map((f) => [f.getAttribute("data-tip"), f.textContent.replace(/\s+/g, " ").trim()]) : [],
      names: d ? [...d.querySelectorAll(".results__achievement-name")].map((e) => e.textContent.trim()) : [],
      catalog: new Set(ACHIEVEMENTS.map((a) => a.id)).size,
      /* The names are one line under the medal row. */
      namesUnder: !!(d && d.closest("#results-achievements-row")),
      more: (() => { const a = document.querySelector("#tt-achievements .results__achievement-more"); return a ? { text: a.textContent.replace(/\s+/g, " ").trim(), visible: a.firstChild.textContent, href: a.getAttribute("href"), button: a.classList.contains("btn") } : null; })(),
      rowText: row ? [...row.querySelectorAll(".results__tally-fig, .results__tally-gain")].map((e) => e.textContent.trim()).join(" ") : "",
      /* The first entry for an id, as the card's byId() reads it: a few
         ids are defined twice in the catalog. */
    };
  });
  const held1 = await achievementsHeld(p);
  chk(ach.present && ach.inSection && !ach.onFace, `C. ${size.name}: a first run's new achievements are listed in the Earned section, not on the card's face`, JSON.stringify([ach.present, ach.inSection, ach.onFace]));
  chk(ach.figs.length > 0 && ach.figs.every(([tip, said]) => tip === said) && /^[\d,]+ achievements?$/.test(ach.figs[ach.figs.length - 1][0]), `C. ${size.name}: each figure of the earned row says its words to a screen reader and in its tooltip, the achievements last`, JSON.stringify(ach.figs));
  const n = Number((ach.line || "").match(/(\d+) achievements?\.$/)?.[1]);
  chk(n > 0 && ach.names.length >= 1 && ach.names.length <= 3 && (ach.more === null || ach.names.length === 3), `C. ${size.name}: the section shows at most three lines of this run's achievements, and "and N more" only after three`, `${JSON.stringify(ach.line)}, ${ach.names.length} listed, ${JSON.stringify(ach.more)}`);
  chk(ach.faceMedal, `C. ${size.name}: the earned line's achievements figure has the brass medal, not the award icon`, JSON.stringify(ach.faceMedal));
  chk(!!ach.tally && ach.tally.medal && ach.tally.glint && ach.tally.gain === `+${n}` && ach.tally.fig === "Achievements"
    && ach.tally.tip === `Achievements: ${(ach.stats - n).toLocaleString("en-US")} before this run, ${ach.stats.toLocaleString("en-US")} now.` && ach.namesUnder && ach.rowText === `Achievements +${n}`,
    `C. ${size.name}: the medal row is "Achievements" and the gain, the count once (the total is in its tooltip), the lines under it`, JSON.stringify([ach.tally, ach.stats, ach.namesUnder, ach.rowText]));
  chk(ach.names.every((nm) => !/a new tier/i.test(nm)) && !/a new tier/i.test(ach.rowText), `C. ${size.name}: no line says "a new tier"`, JSON.stringify(ach.names));
  chk(ach.more === null || (ach.more.href === "/stats/#achievements" && /^and [\d,]+ more$/.test(ach.more.visible) && ach.more.button && /achievements, in Stats$/.test(ach.more.text)), `C. ${size.name}: "and N more" is a button that goes to Achievements in Stats, and a screen reader hears it in words`, JSON.stringify(ach.more));
  const shape = await p.evaluate(async (ids) => {
    const FMT = await import("/assets/js/engine/achievement-tiers.js");
    const exp = FMT.runLines(ids, "wpm");
    return { lines: exp.lines.map((l) => l.text + (l.count > 1 ? ` (${l.count} new)` : "")), more: exp.more, sum: exp.lines.reduce((n, l) => n + l.count, 0) + exp.more, shown: [...document.querySelectorAll("#tt-achievements .results__achievement-name")].map((e) => e.textContent.trim()), moreShown: (() => { const m = document.querySelector("#tt-achievements .results__achievement-more"); return m ? Number(m.firstChild.textContent.replace(/\D/g, "")) : 0; })() };
  }, held1.filter((id) => id !== "first-session"));
  chk(JSON.stringify(shape.lines) === JSON.stringify(shape.shown) && shape.more === shape.moreShown && shape.sum === n, `C. ${size.name}: the lines are the highest tier of each ladder the run climbed and each single, in the families' order; a ladder climbed more than once says how many are new, so the lines and N add up to the gain`, JSON.stringify(shape));
  /* Nothing wraps (320 px may wrap but never clips): open the section, measure, put it back. */
  const fit = await p.evaluate(() => {
    const det = document.getElementById("tt-results-details"), sec = document.querySelector('#tt-results-details .results__section[data-section="earned"]');
    const was = [det.open, sec.open]; det.open = true; sec.open = true;
    const out = [...document.querySelectorAll("#tt-achievements .results__achievement-name, #tt-achievements .results__achievement-more, #results-achievements-row .results__tally-fig")].map((e) => {
      /* The lines the words stand on, not the box, which may be a tall one to press. */
      const rg = document.createRange(); rg.selectNodeContents(e);
      const mids = [...rg.getClientRects()].filter((x) => x.width > 1).map((x) => (x.top + x.bottom) / 2).sort((a, b) => a - b);
      return { t: e.textContent.trim().slice(0, 40), lines: mids.filter((y, i) => !i || y - mids[i - 1] > 8).length, clipped: e.scrollWidth > e.clientWidth + 1 };
    });
    det.open = was[0]; sec.open = was[1];
    return out;
  });
  chk(fit.length >= 2 && fit.every((f) => !f.clipped) && (size.viewport.width < 390 || fit.every((f) => f.lines <= 1)), `C. ${size.name}: every line is one line${size.viewport.width < 390 ? " (it may wrap at this width, never clipped)" : ""}`, JSON.stringify(fit.filter((f) => f.clipped || f.lines > 1)));
  chk(ach.names.length < ach.catalog, `C. ${size.name}: never the whole catalog`, `${ach.names.length} of ${ach.catalog}`);
  chk(ach.names.length <= held1.length, `C. ${size.name}: no more lines than achievements this profile holds`, `${ach.names.length} of ${held1.length}`);
  /* The line's link opens Details at Earned and moves focus
     to its heading. */
  const closedAtFirst = await p.evaluate(() => [...document.querySelectorAll(".results__section")].every((s) => s.open === false));
  chk(closedAtFirst, `C. ${size.name}: with no choice remembered, every section starts closed, What to train too (release 450)`, closedAtFirst);
  const control = await p.evaluate(() => { const b = document.querySelector(".results__earned-link"); const d = b && document.getElementById(b.getAttribute("aria-describedby")); return { tag: b && b.tagName, text: b && b.getAttribute("aria-label"), line: [...b.querySelectorAll(".results__fig")].map((f) => f.getAttribute("data-tip")).join(" | "), hint: d ? d.textContent.trim() : "", links: document.querySelectorAll(".results__earned-box a").length }; });
  chk(control.tag === "BUTTON" && /^Earned .+\.$/.test(control.text) && control.line.length > 0 && control.line.split(" | ").every((tip) => control.text.includes(tip.split(" ")[0])) && /what each was for/i.test(control.hint) && control.links === 0, `C. ${size.name}: the earned line is the button that opens Earned, described by a hidden sentence`, JSON.stringify(control));
  /* December 22, 2026 (question 8 of the card's evaluation): the word
     Earned is written on it, it has a ground and a chevron, it is 44 px
     tall, and nothing in it is cut off. */
  const look = await p.evaluate(() => {
    const b = document.querySelector(".results__earned-link"), r = b.getBoundingClientRect(), w = b.querySelector(".results__earned-word"), c = b.querySelector(".results__earned-chevron svg");
    const inside = [...b.querySelectorAll(".results__earned-word, .results__fig, .results__earned-chevron svg")].every((e) => { const q = e.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5 && q.top >= r.top - 0.5 && q.bottom <= r.bottom + 0.5; });
    return { word: w && w.textContent, h: Math.round(r.height), ground: getComputedStyle(b).backgroundColor, chevron: !!c && c.getBoundingClientRect().width > 0, inside, wide: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  chk(look.word === "Earned" && look.h >= 44 && !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(look.ground) && look.chevron && look.inside && !look.wide, `C. ${size.name}: the earned line looks like the button it is: the word Earned, a ground, a chevron, 44 px, and nothing cut off`, JSON.stringify(look));
  /* What each gain was for is written on its row, not in a tooltip, and
     its book is a small button; the totals are not links. */
  const whyRow = await p.evaluate(() => {
    const row = document.getElementById("results-coins-row"); if (!row) return null;
    const w = row.querySelector(".results__tally-why"), a = [...row.querySelectorAll("a")];
    return { why: w && w.textContent.trim(), links: a.map((e) => [e.textContent.trim(), e.getAttribute("href"), e.classList.contains("btn")]), total: !!row.querySelector(".results__tally-main a, a.results__tally-main") };
  });
  chk(whyRow === null || (!!whyRow.why && /^\d.*\.$/.test(whyRow.why) && JSON.stringify(whyRow.links) === '[["Pay book","/you/pay/",true]]' && !whyRow.total), `C. ${size.name}: the coins' row says in words what they were for, with the Pay book a button beside it`, JSON.stringify(whyRow));
  /* December 9, 2026 (the owner): only the figure pointed at is underlined, never all of them at once; on the keyboard the line's focus ring shows and its figures show their underline. */
  const lines = () => p.evaluate(() => [...document.querySelectorAll(".results__earned-link .results__fig-n")].map((e) => getComputedStyle(e).textDecorationLine));
  await p.mouse.move(2, 2);
  const rest = await lines();
  const figBoxes = await p.$$(".results__earned-link .results__fig");
  chk(figBoxes.length >= 2 && rest.every((d) => d === "none"), `C. ${size.name}: at rest no figure of the earned row is underlined`, JSON.stringify(rest));
  const plus = await p.evaluate(() => [...document.querySelectorAll(".results__earned-link .results__fig-n")].map((e) => [getComputedStyle(e, "::before").content, e.textContent.trim()]));
  chk(plus.length >= 2 && plus.every(([c, t]) => /^"\+"/.test(c) && /^[\d,]+$/.test(t)), `C. ${size.name}: each figure of the earned row starts with "+", drawn apart from the words a screen reader hears`, JSON.stringify(plus));
  const underlinedWhenHovered = [];
  for (let i = 0; i < figBoxes.length; i++) { await figBoxes[i].hover(); underlinedWhenHovered.push(await lines()); }
  chk(figBoxes.length >= 2 && underlinedWhenHovered.every((got, i) => got.every((d, j) => (j === i) === (d === "underline"))), `C. ${size.name}: hovering one figure of the earned row underlines that one only`, JSON.stringify(underlinedWhenHovered));
  await p.mouse.move(2, 2);
  await p.keyboard.press("Shift");
  await p.focus(".results__earned-link");
  const kb = await p.evaluate(() => { const b = document.querySelector(".results__earned-link"); const cs = getComputedStyle(b); return { visible: b.matches(":focus-visible"), ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2, under: [...b.querySelectorAll(".results__fig-n")].map((e) => getComputedStyle(e).textDecorationLine) }; });
  chk(kb.visible && kb.ring && kb.under.every((d) => d === "underline"), `C. ${size.name}: focused from the keyboard, the earned row shows its focus ring and underlines its figures`, JSON.stringify(kb));
  await p.mouse.move(2, 2);
  await p.click(".results__earned-link");
  const linked = await p.evaluate(() => ({ open: document.getElementById("tt-results-details").open, sec: document.getElementById("results-sec-earned").open, focus: document.activeElement && document.activeElement.id, shown: [...document.querySelectorAll("#tt-achievements .results__achievement-name")].filter((e) => e.checkVisibility()).length }));
  chk(linked.open && linked.sec && linked.focus === "results-sec-earned-title" && linked.shown === ach.names.length && linked.shown >= 1, `C. ${size.name}: pressing the earned line opens Earned, focus on its heading, and its ${ach.names.length} lines show`, JSON.stringify(linked));
  await p.evaluate(() => { document.getElementById("tt-results-details").open = false; });

  const pb = await p.evaluate(() => {
    const card = document.getElementById("tt-results");
    /* Every element whose own words say it, wherever on the card. */
    const sayings = [...card.querySelectorAll("*")].filter((e) => [...e.childNodes]
      .some((c) => c.nodeType === 3 && /new personal best|your first result|new best for this test|personal record/i.test(c.textContent))).length;
    const pr = card.querySelectorAll(".results__pr");
    const cs = pr[0] ? getComputedStyle(pr[0]) : null;
    return { prs: pr.length, inHead: pr[0] ? !!pr[0].closest(".results__head .results__lead") : false, text: pr[0] ? pr[0].textContent.trim() : "", sayings,
      caps: cs ? cs.textTransform : "", spaced: cs ? parseFloat(cs.letterSpacing) > 0 : false, pics: pr[0] ? pr[0].querySelectorAll("svg, img, .results__you, .results__mascot").length : -1 };
  });
  /* The owner, November 30, 2026: the words alone, in capitals, with no
     picture beside them; the source keeps the words, so a screen reader
     reads words, not letters. */
  chk(pb.caps === "uppercase" && pb.spaced && pb.pics === 0, `D. ${size.name}: the personal best is in capitals, a little spaced, with no picture beside it`, JSON.stringify({ caps: pb.caps, spaced: pb.spaced, pics: pb.pics }));
  chk(pb.prs === 1 && pb.inHead && pb.text === "Your first result", `D. ${size.name}: the first run of a setup says Your first result, in the line under the speed`, JSON.stringify(pb));
  chk(pb.sayings === 1, `D. ${size.name}: and said once`, String(pb.sayings));
  /* The owner, November 29, 2026: the personal best has a line of its own; since December 22, 2026 it is right under the speed. The page order is the picture order. */
  const above = await p.evaluate(() => {
    const card = document.getElementById("tt-results");
    const pr = card.querySelector(".results__pr"), name = card.querySelector("#tt-setup-line"), big = card.querySelector(".results__title");
    if (!pr || !name || !big) return null;
    const r = (e) => e.getBoundingClientRect();
    const line = pr.closest(".results__lead");
    return { lineAlone: line !== name.closest(".results__lead"), best: r(pr).top >= r(big).bottom - 2, name: r(name).bottom <= r(big).top + 1,
      dom: !!(name.compareDocumentPosition(big) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(big.compareDocumentPosition(pr) & Node.DOCUMENT_POSITION_FOLLOWING),
      cut: document.documentElement.scrollWidth - innerWidth, inside: r(pr).left >= 0 && r(pr).right <= innerWidth };
  });
  chk(above && above.lineAlone && above.best && above.name && above.dom && above.cut <= 0 && above.inside, `D. ${size.name}: the test's name is above the speed and the personal best on a line of its own right under it, in that order, nothing cut off`, JSON.stringify(above));

  // ── Details, opened ──────────────────────────────────────────────
  chk(await p.evaluate(() => { const d = document.getElementById("tt-results-details"), sm = d.querySelector("summary"); return d.getBoundingClientRect().height < 64 && sm.getBoundingClientRect().height >= 44 && sm.textContent.trim() === "Details"; }), `E. ${size.name}: closed, Details is one line, 44 px tall`);
  await openDetails(p);
  await p.waitForSelector("#tt-results-replay [data-replay]", { timeout: 8000 }).catch(() => {});
  const det = await p.evaluate(async () => {
    const d = document.getElementById("tt-results-details");
    const drawn = (sel) => { const e = d.querySelector(sel); return !!e && e.checkVisibility(); };
    const more = [...d.querySelectorAll(".results__more .results__more-btn")].map((e) => e.textContent.trim());
    const prof = (await import("/assets/js/profiles.js")).getActive();
    return {
      open: d.open,
      chars: (d.querySelector("[data-run-chars]") || {}).textContent?.replace(/\s+/g, " ").trim() || "",
      raw: drawn("#results-figures-row") && /Raw \S+ Consistency \S+/.test(d.querySelector("#results-figures-row").textContent.replace(/\s+/g, " ")),
      /* The XP tally (release 346), and the earned line's XP figure, which
         is there when the run raised XP. */
      xp: drawn("#results-xp-row"),
      xpTip: ((d.querySelector("#results-xp-row .results__tally-main") || { getAttribute: () => "" }).getAttribute("data-tip") || ""),
      xpGain: ((d.querySelector("#results-xp-row .results__tally-gain") || {}).textContent || "").trim(),
      xpBar: !!d.querySelector("#results-xp-row .xp-meter__fill"),
      xpFace: [...document.querySelectorAll("#tt-coins .results__fig")].map((e) => e.getAttribute("data-tip")).find((t) => / measured speed$/.test(t || "")) || "",
      words: d.querySelectorAll(".run-words__word").length,
      weak: [...d.querySelectorAll(".results__weaklabel")].some((e) => e.textContent.trim() === "Keys to work on" && e.checkVisibility()),
      tags: d.querySelectorAll("#tt-run-tags .run-tags__list [data-tag]").length,
      replay: drawn("[data-replay]") && drawn("#tt-replay-play"),
      more,
      remembered: !!(prof.preferences && prof.preferences.resultDetailsOpen === true),
      share: document.querySelectorAll("#tt-share").length,
      shareInDetails: !!d.querySelector("#tt-share"),
      timeRow: d.querySelectorAll("#results-time-row, [data-time-row]").length,
      today: (d.querySelector("#results-sec-compared #results-today") || {}).textContent || "",
      face: /today/i.test(document.querySelector("#tt-results .results__head").textContent),
      last: (() => { const m = [...d.querySelectorAll(".results__more .results__more-btn")].pop(); return m ? `${m.textContent.trim()} ${m.getAttribute("href")}` : ""; })(),
    };
  });
  chk(det.open, `E. ${size.name}: Details opens`);
  chk(/correct.*incorrect.*extra.*missed/.test(det.chars), `E. ${size.name}: it holds the four character counts`, det.chars);
  chk(det.raw, `E. ${size.name}: raw speed and consistency`, JSON.stringify(det.raw));
  chk(det.timeRow === 0 && !det.today && !det.face, `E. ${size.name}: Run log has no Time row, and a first run has nothing to stand against, nor the time typed today on its face`, JSON.stringify([det.timeRow, det.today, det.face]));
  chk(det.last === "Arrange this card /settings/#results-card", `E. ${size.name}: Arrange this card is the last button, and leads to the card's layout`, det.last);
  /* The measured speed is what skill measures (engine/skill.js): a run that raised it has the
     tally, its rise the earned line's, and its words the speed before and after and the level and band;
     a run that did not has none. */
  const xpN = (det.xpFace.match(/^([\d.,]+) wpm measured speed$/) || [])[1] || "";
  chk(xpN
    ? det.xp && det.xpGain === `+${xpN} wpm` && det.xpBar && /^Measured speed on .+: [\d.,]+ wpm before this run, [\d.,]+ wpm now\.( New level\.)? Level \d+ on .+: \d+ up to \d+ wpm\./.test(det.xpTip) && !/\bXP\b/.test(det.xpTip)
    : !det.xp, `E. ${size.name}: the measured speed tally, with its level bar and its words, when the run raised it, and none when it did not`, JSON.stringify([det.xp, det.xpGain, det.xpTip, det.xpFace]));
  chk(det.words === 10 && (det.weak || !firstRun.keysShown), `E. ${size.name}: each word and the keys that slowed you down (once three keys have five presses, release 247), under What to train`, JSON.stringify([det.words, det.weak, firstRun.keysShown]));
  chk(det.tags > 0, `E. ${size.name}: the run's tags, in one button's list`, String(det.tags));
  chk(det.replay, `E. ${size.name}: and a replay of the run`);
  for (const a of [...(det.weak ? ["Practice weak keys"] : []), "Arrange this card"]) {
    chk(det.more.includes(a), `E. ${size.name}: ${a} is in Details`, JSON.stringify(det.more));
  }
  chk(!det.more.some((a) => /^(View stats|Send feedback|Leave a review)$/.test(a)), `E. ${size.name}: and nothing there that is not about the run`, JSON.stringify(det.more));
  chk(det.share === 1 && !det.shareInDetails && await p.evaluate(() => !!document.querySelector("#tt-results .results__actions > #tt-share")), `E. ${size.name}: Share is on the card once, beside Next test`, JSON.stringify([det.share, det.shareInDetails]));
  chk(await p.evaluate(() => { const sm = document.querySelector("#tt-results-details > summary"); return sm.checkVisibility() && sm.textContent.trim() === "Details" && sm.getBoundingClientRect().height >= 44; }), `E. ${size.name}: open, its heading shows, and closes it`);
  chk(det.remembered, `E. ${size.name}: opening Details is remembered in the profile`);

  // ── Run 2: Details stays open; only this run's achievements ──────
  await p.click("#tt-results .results__actions .btn--primary");
  await typeRun(p, { go: false });
  const r2 = await p.evaluate(() => ({
    open: document.getElementById("tt-results-details").open,
    names: [...document.querySelectorAll("#tt-achievements .results__achievement-name")].map((e) => e.textContent.trim()),
  }));
  const held2 = await achievementsHeld(p);
  chk(r2.open, `E. ${size.name}: the next run's Details is open, as it was left`);
  const freshIds = held2.filter((id) => !held1.includes(id));
  const want2 = await p.evaluate(async (ids) => (await import("/assets/js/engine/achievement-tiers.js")).runLines(ids, "wpm").lines.map((l) => l.text + (l.count > 1 ? ` (${l.count} new)` : "")), freshIds);
  chk(JSON.stringify(r2.names) === JSON.stringify(want2) && r2.names.length <= 3, `C. ${size.name}: a later run lists only achievements it earned, none held before it`, JSON.stringify([r2.names, want2]));
  chk(!(await p.$("#tt-achievements")) || r2.names.length > 0, `C. ${size.name}: no achievements list without an achievement`);
  await p.click("#tt-results-details > summary");
  chk(await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.resultDetailsOpen === false),
    `E. ${size.name}: closing it is remembered too`);

  // ── Run 3: Details closed again; Enter presses Next test ─────────
  await p.click("#tt-results .results__actions .btn--primary");
  await typeRun(p, { go: false });
  const r3 = await p.evaluate(() => ({ open: document.getElementById("tt-results-details").open, focus: document.activeElement && document.activeElement.className, target: window.__tt.target }));
  chk(r3.open === false, `E. ${size.name}: and the run after that has it closed`);
  chk(/results__heading/.test(r3.focus || ""), `F. ${size.name}: the card's heading has focus when the card appears`, r3.focus);
  await p.waitForTimeout(1100);
  await p.keyboard.press("Enter");
  await p.waitForFunction((old) => window.__tt && window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", r3.target, { timeout: 6000 }).catch(() => {});
  const after = await p.evaluate(() => ({ hidden: document.getElementById("tt-results").hidden, state: document.getElementById("tt-stage").dataset.state }));
  chk(after.hidden && after.state === "ready", `F. ${size.name}: Enter on the card starts the next test`, JSON.stringify(after));

  // ── J. A Repeat sets no best, and the card says why ──────────────
  await typeRun(p, { go: false });
  await p.click("#tt-repeat");
  await typeRun(p, { go: false });
  const why = await p.evaluate(() => {
    const line = document.getElementById("tt-no-best");
    const r = line ? line.getBoundingClientRect() : null;
    return { reason: line ? line.dataset.reason : null, text: line ? line.textContent.trim() : "", top: r ? r.top : null, bottom: r ? r.bottom : null, pr: document.querySelectorAll("#tt-results .results__pr").length };
  });
  const s4 = await firstScreen(p);
  chk(why.reason === "repeat" && /^Saved\. The same words again, so this run sets no best\.$/.test(why.text) && why.pr === 0,
    `J. ${size.name}: a Repeat says why it set no best, with no best badge`, JSON.stringify(why));
  chk(why.top != null && s4.parts.accuracy && why.top >= s4.parts.accuracy.bottom - 1, `J. ${size.name}: under the numbers, which come first`, JSON.stringify([why.top, s4.parts.accuracy]));
  chk(why.top != null && why.top >= s4.floor - 1 && why.bottom <= s4.vh + 1, `J. ${size.name}: the line is on the first screen`, JSON.stringify([why.top, why.bottom, s4.floor, s4.vh]));
  /* As in A: on a phone under 600 px tall (320 by 568), More about this
     run, under the actions that hold to the foot of the screen, may be
     one scroll away. */
  const lowest = Math.max(...Object.entries(s4.parts).filter(([n, b]) => b && !(size.phone && size.viewport.height < 600 && n === "Details")).map(([, b]) => b.bottom));
  chk(lowest <= s4.vh + 1 && s4.labels.filter((l) => l !== "Previous text").length === 4 && (!s4.labels.includes("Previous text") || s4.labels.indexOf("Previous text") === 2) && s4.cardH <= s4.vh, `J. ${size.name}: and the speed, the buttons and Details still fit it`, JSON.stringify({ lowest: Math.round(lowest), vh: s4.vh, labels: s4.labels, cardH: Math.round(s4.cardH) }));

  // ── K. A quote's Repeat: two more lines, still one screen ────────
  await typeRun(p, { url: "/practice/?mode=quote&qid=q-emerson-friend" });
  await p.click("#tt-repeat");
  await typeRun(p, { go: false });
  const qlines = await p.evaluate(() => {
    const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
    const note = document.getElementById("tt-quote-best"), why = document.getElementById("tt-no-best");
    return { note: box(note), noteText: note ? note.textContent.trim() : "", why: box(why), reason: why ? why.dataset.reason : null };
  });
  const s5 = await firstScreen(p);
  chk(qlines.reason === "repeat" && /^(A new best|Your best) on this quote: \d+\.\d\d wpm\.$/.test(qlines.noteText), `K. ${size.name}: a quote's Repeat says why and names the quote's best`, JSON.stringify(qlines));
  chk(!!qlines.note && !!qlines.why && [qlines.note, qlines.why].every((b) => b.top >= s5.floor - 1 && b.bottom <= s5.vh + 1), `K. ${size.name}: both lines are on the first screen`, JSON.stringify([qlines.note, qlines.why, s5.floor, s5.vh]));
  /* As in A: on a phone under 600 px tall (320 by 568), More about this
     run, under the actions that hold to the foot of the screen, may be
     one scroll away. With accounts, a quote with a board of its own has
     Duel as well, once the board's check has read the run (release 476),
     so the card must fit with it and without it. */
  const qlowest = Math.max(...Object.entries(s5.parts).filter(([n, b]) => b && !(size.phone && size.viewport.height < 600 && n === "Details")).map(([, b]) => b.bottom));
  chk(qlowest <= s5.vh + 1 && s5.labels.filter((l) => l !== "Previous text" && !(s5.api && l === "Duel")).length === 4 && (!s5.labels.includes("Previous text") || s5.labels.indexOf("Previous text") === 2) && s5.cardH <= s5.vh, `K. ${size.name}: and the speed, the buttons and Details still fit it`, JSON.stringify({ lowest: Math.round(qlowest), vh: s5.vh, labels: s5.labels, cardH: Math.round(s5.cardH) }));

  // ── G. The failed and too-short states, once ─────────────────────
  if (!size.phone) {
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.difficulty = "master"; return pr; });
    });
    await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]');
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await p.keyboard.type(t.slice(0, 8), { delay: 90 });
    await p.keyboard.type(t[8] === "x" ? "q" : "x");
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
    const f = await p.evaluate(() => ({
      shown: !!document.getElementById("tt-failed")?.checkVisibility() && !document.getElementById("tt-failed").classList.contains("sr-only"),
      heading: document.getElementById("tt-failed")?.textContent.trim() || "",
      sub: document.querySelector("#tt-results .results__sub")?.textContent.trim(),
      share: !!document.getElementById("tt-share"),
      repeat: !!document.getElementById("tt-repeat"),
      size: parseFloat(getComputedStyle(document.querySelector("#tt-results .results__title")).fontSize),
      secs: [...document.querySelectorAll("#tt-results .results__section")].map((x) => x.dataset.section),
      replay: !!document.getElementById("tt-results-replay"),
    }));
    chk(f.shown && /^Failed: /.test(f.heading) && /not saved/.test(f.sub || ""), "G. a failed run says why, in a heading above the numbers, and that it was not saved", JSON.stringify(f));
    chk(!f.share && f.repeat, "G. it has no Share, and can be repeated", JSON.stringify(f));
    chk(f.size <= 30 && !f.secs.includes("words") && !f.secs.includes("chart") && !f.replay, "G. its figures are small, and it has no chart, no words and no replay", JSON.stringify(f));
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => { pr.preferences.difficulty = "normal"; return pr; });
    });
    await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]');
    await p.click(".tt-stage").catch(() => {});
    const t2 = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await p.keyboard.type(t2.slice(0, 3), { delay: 90 });
    await p.keyboard.press("Escape");
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
    const sh = await p.evaluate(() => ({
      shown: !!document.getElementById("tt-failed")?.checkVisibility() && !document.getElementById("tt-failed").classList.contains("sr-only"),
      heading: document.getElementById("tt-failed")?.textContent.trim() || "",
      share: !!document.getElementById("tt-share"),
    }));
    chk(sh.shown && sh.heading === "Too short to count" && !sh.share, "G. a run too short to count says so, with no Share", JSON.stringify(sh));
  }

  chk(errs.length === 0, `${size.name}: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* H. The keys that slowed this run down, with their evidence. */
if (want("H")) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=words&words=25", { waitUntil: "networkidle" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target);
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  /* Every "o" slow, and every third "e" first mistyped then fixed. */
  let eSeen = 0;
  for (const ch of t) {
    if (ch === "e" && eSeen++ % 3 === 0) { await p.keyboard.type("x"); await p.keyboard.press("Backspace"); }
    await p.waitForTimeout(ch === "o" ? 450 : 80);
    await p.keyboard.type(ch);
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  /* Missed and Slow are two looks at one keyboard: both are read, and a key in
     both is counted once. */
  await p.evaluate(() => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-coaching").open = true; });
  await p.waitForTimeout(400);
  const row = await p.evaluate(() => {
    const keysNow = () => [...document.querySelectorAll(".results__weakkey")].map((k) => ({
      key: (/^'(.+?)':/.exec(k.dataset.tip || "") || [])[1],
      ms: (/(\d+ ms)/.exec(k.dataset.tip || "") || [])[1],
      missed: (/missed (\d+ of \d+)/.exec(k.dataset.tip || "") || [])[1] || "",
      said: k.getAttribute("aria-label"), tab: k.getAttribute("tabindex"), board: !!k.closest("svg.results__slowkb"),
      tip: k.dataset.tip || "",
    }));
    const first = keysNow(), other = document.querySelector('[data-keys-view][aria-pressed="false"]');
    if (other) other.click();
    const keys = [...first, ...(other ? keysNow() : [])].filter((k, i, l) => l.findIndex((q) => q.key === k.key) === i);
    return { keys, avg: document.querySelector(".results__weakavg")?.textContent.trim() || "", info: (document.querySelector("#results-keys-row .info-btn") || { getAttribute: () => "" }).getAttribute("data-tip") || "", inCoaching: !!document.querySelector("#results-sec-coaching #results-keys-row") };
  });
  const o = row.keys.find((k) => k.key === "o");
  const e = row.keys.find((k) => k.key === "e");
  /* A key is named after five presses (release 247). */
  const hasO = (t.match(/o/g) || []).length >= 5, hasE = (t.match(/e/g) || []).length >= 5;
  chk(!hasO || (o && /^\d+ ms$/.test(o.ms) && parseInt(o.ms, 10) >= 300), "H. a key typed slowly is listed with its time in ms", JSON.stringify(o || row));
  chk(!hasE || (e && /^\d+ of \d+$/.test(e.missed)), "H. a key missed says how often", JSON.stringify(e || row));
  /* A tooltip gives a few words (plans/quiet.md, decision 3): the key's
     own time and misses. The run's average, and its slowest key, stand under the keys. */
  chk(row.keys.every((k) => /^'.+': (\d+ ms, )?(missed \d+ of \d+|\d+ typed, none missed)$/.test(k.tip) && k.tip.split(" ").length <= 7), "H. each tooltip is the key's numbers in a few words", JSON.stringify(row.keys.map((k) => k.tip)));
  /* Every keystroke's time, spaces included, leaving out pauses over
     2 seconds (release 241), and it says so. */
  chk(/^Average key \d+ ms Slowest \S+ \d+ ms$/.test(row.avg) && /The average leaves out pauses over 2 seconds\./.test(row.info) && /Slowest counts only keys you pressed five times or more\./.test(row.info) && /A dashed edge means you missed it\./.test(row.info), "H. the line under them names the run's average; what it leaves out, and what the marks mean, are behind the i", JSON.stringify([row.avg, row.info]));
  /* December 22, 2026: the keyboard is the list. Each marked key takes
     focus and shows its numbers; there is no second row of the same keys. */
  chk(row.keys.length > 0 && row.keys.every((k) => k.board && k.tab === "0" && k.said === k.tip) && row.inCoaching, "H. the keys are on the keyboard in What to train, each with the numbers it shows and says", JSON.stringify(row));
  chk(row.keys.every((k) => k.key && k.key.trim() !== ""), "H. no space or line end is listed: a pause before a word is reading", JSON.stringify(row.keys.map((k) => k.key)));
  await ctx.close();
}

/* I. The first action names what comes next in the test's own words. */
if (want("I")) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const firstAction = async (url) => {
    await typeRun(p, { url, wrong: false });
    return p.evaluate(() => {
      const b = document.querySelector("#tt-results .results__actions .btn--primary");
      return b ? { label: b.getAttribute("aria-label"), href: b.getAttribute("href"), tag: b.tagName, repeats: document.querySelectorAll("#tt-results .results__actions [id=tt-repeat]").length } : null;
    });
  };
  const q = await firstAction("/practice/?mode=quote&quote=short");
  chk(q && q.label === "Next quote" && q.tag === "BUTTON", "I. a quote's first action is Next quote", JSON.stringify(q));
  const qid = await p.evaluate(async () => ((await (await fetch("/data/quotes.json")).json()).find((x) => x.text.length < 90) || {}).id);
  const pinned = await firstAction(`/practice/?mode=quote&qid=${encodeURIComponent(qid)}`);
  chk(pinned && pinned.label === "Next quote" && /mode=quote&quote=random/.test(pinned.href || ""), "I. a quote opened from its page links to a fresh one, not the same again", JSON.stringify(pinned));
  const dr = await firstAction("/practice/?mode=words&words=10&drill=home-row");
  chk(dr && dr.label === "Next drill" && dr.repeats === 1, "I. a finished drill's is Next drill, with Drill again beside it", JSON.stringify(dr));
  const le = await firstAction("/practice/?lesson=1");
  chk(le && le.label === "Next lesson" && le.tag === "A" && /[?&]lesson=\d+/.test(le.href || "") && le.repeats === 1, "I. a passed lesson's is Next lesson, with Repeat beside it", JSON.stringify(le));
  const w = await firstAction("/practice/?mode=words&words=10");
  chk(w && w.label === "Next test", "I. a words test's is still Next test", JSON.stringify(w));
  await ctx.close();
}

/* L. The layout (util/results-layout.js; the owner's request of 8
   November 2026), at a desk and on a phone. Standard is the card as it
   was; Minimal and Everything are what they say; a custom layout hides,
   orders and puts its own numbers in the top row; a hidden Actions part
   still answers Enter; and Edit opens the editor over the card, which
   the card follows at once. */
for (const size of [{ name: "1440x900", viewport: { width: 1440, height: 900 }, phone: false }, { name: "390x844", viewport: { width: 390, height: 844 }, phone: true }]) {
  if (!want(`L ${size.name}`)) continue;
  console.log(`\nL. the layout, ${size.name}`);
  const ctx = await browser.newContext({ viewport: size.viewport, isMobile: size.phone, hasTouch: size.phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  const setPrefs = (o) => p.evaluate(async (o) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences = pr.preferences || {}; for (const [k, v] of Object.entries(o)) { if (v === null) delete pr.preferences[k]; else pr.preferences[k] = v; } return pr; });
  }, o);
  const shape = () => p.evaluate(() => {
    const card = document.getElementById("tt-results");
    const vis = (el) => !!el && el.checkVisibility();
    return {
      layout: card.dataset.layout,
      title: card.querySelector(".results__head .results__title")?.dataset.measure || null,
      side: [...card.querySelectorAll(".results__head .results__side .results__metric")].map((m) => m.dataset.measure),
      numbers: [...card.querySelectorAll(".results__numbers .results__metric")].map((m) => m.dataset.measure),
      /* Details, closed, is a row of More and takes no room; it counts
         as shown while the layout has it on. */
      parts: [...card.querySelectorAll(".results__parts > *")].filter((el) => vis(el) || (el.dataset.part === "details" && !el.hasAttribute("data-off") && card.querySelector(".results__actions:not([data-off]) #tt-card-details"))).map((el) => el.dataset.part || el.dataset.partMade || "").filter(Boolean),
      pbInHead: !!card.querySelector(".results__head .results__pr"),
      primary: !!card.querySelector(".results__actions .btn--primary"),
      earned: vis(card.querySelector(".results__earned-line")),
      buttons: [...card.querySelectorAll(".results__actions .results__btn")].filter(vis).length,
      edit: card.querySelector("#tt-card-edit")?.getAttribute("href") || null,
      editName: card.querySelector("#tt-card-edit")?.textContent.trim() || null,
      missedFig: (card.querySelector("#results-missed-row .results__figure") || {}).textContent || "",
      missedTip: (card.querySelector("#results-missed-row .results__figure") || { getAttribute: () => "" }).getAttribute("data-tip") || "",
      missedInWords: !!card.querySelector("#results-sec-words #results-missed-row:not([hidden])"),
      cardH: card.getBoundingClientRect().height,
      vh: innerHeight,
    };
  });

  const t1 = await typeRun(p);
  const st = await shape();
  chk(st.layout === "standard" && st.title === "speed" && JSON.stringify(st.side) === '["accuracy","raw","time"]' && st.numbers.length === 0 && st.pbInHead,
    `L. ${size.name}: a new profile's card is Standard, the board's card: the speed very large, accuracy, raw speed and time under it, the personal best right under the speed`, JSON.stringify(st));
  chk(JSON.stringify(st.parts) === '["actions","details"]', `L. ${size.name}: then the actions and Details (the chart is in Details, in Chart)`, JSON.stringify(st.parts));
  chk(st.edit === "/settings/#results-card" && st.editName === "Arrange this card", `L. ${size.name}: the card has Arrange this card, in Details, which opens its layout in Settings`, JSON.stringify([st.edit, st.editName]));

  await setPrefs({ resultsCard: "minimal" });
  await typeRun(p);
  const mi = await shape();
  chk(mi.layout === "minimal" && mi.title === "speed" && JSON.stringify(mi.side) === '["accuracy"]' && mi.numbers.length === 0 && JSON.stringify(mi.parts) === '["actions","details"]' && !mi.earned,
    `L. ${size.name}: Minimal is the speed, accuracy, the actions and Details, with nothing of what was earned`, JSON.stringify(mi));
  chk(mi.cardH < st.cardH, `L. ${size.name}: and is shorter than Standard`, `${Math.round(mi.cardH)} < ${Math.round(st.cardH)}`);

  await setPrefs({ resultsCard: "everything" });
  const t3 = await typeRun(p);
  const ev = await shape();
  const slipped = lastRun.word;
  chk(ev.layout === "everything" && ev.title === "speed" && JSON.stringify(ev.side) === '["accuracy","time","errors"]' && JSON.stringify(ev.numbers) === '["raw","consistency"]',
    `L. ${size.name}: Everything puts errors in the top row and raw speed and consistency under it`, JSON.stringify(ev));
  chk(["numbers", "actions", "details"].every((x) => ev.parts.includes(x)) && !ev.parts.includes("xp") && !ev.parts.includes("missed"), `L. ${size.name}: and shows every part, XP and Missed words no longer among them (they are rows of Earned and Words)`, JSON.stringify(ev.parts));
  chk(/^1\/10$/.test(ev.missedFig) && ev.missedTip.includes(slipped) && ev.missedInWords, `L. ${size.name}: Missed words, in Words, counts 1/10 and names the word with the wrong key in its tooltip`, JSON.stringify([ev.missedFig, ev.missedTip, slipped]));

  await setPrefs({
    resultsCard: "custom",
    cardParts: ["actions:off", "chart", "pb", "speed", "accuracy", "time", "raw:off", "consistency:off", "details"],
    cardHead: ["errors", "cpm", "", ""],
    cardChart: { speed: true, raw: false, errors: true, smooth: "strong", height: "tall" },
  });
  await typeRun(p);
  const cu = await shape();
  chk(cu.layout === "custom" && cu.title === "errors" && JSON.stringify(cu.side) === '["cpm"]' && JSON.stringify(cu.numbers) === '["speed","accuracy","time"]',
    `L. ${size.name}: a custom top row: errors large, cpm beside it, and the speed, accuracy and time in a row of their own`, JSON.stringify(cu));
  const order = cu.parts.filter((x) => x !== "pb" && x !== "earned");
  /* On a touch screen the first button stays: there is no Enter there. */
  chk(JSON.stringify(order) === (size.phone ? '["actions","numbers","details"]' : '["numbers","details"]') && cu.primary && cu.buttons === (size.phone ? 1 : 0), `L. ${size.name}: in the order given, the actions hidden but still on the card${size.phone ? ", the first of them in reach of a finger" : ""}`, JSON.stringify([cu.parts, cu.buttons]));
  const tall = await chartInSection(p), cl = (tall || { lines: {} }).lines;
  chk(cl.raw === 0 && cl.wpm === 1 && cl.legend.includes("wpm") && !cl.legend.includes("raw"), `L. ${size.name}: a line this layout had off before the chart kept its own is off, and so is its name`, JSON.stringify(cl));
  chk(!!tall && tall.h >= (size.phone ? 200 : 300), `L. ${size.name}: and is tall (Chart height, in Settings, now sets the chart in the Chart section)`, JSON.stringify(tall && tall.h));
  const before = await p.evaluate(() => window.__tt.target);
  await p.waitForTimeout(1100);
  await p.keyboard.press("Enter");
  await p.waitForFunction((old) => window.__tt && window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", before, { timeout: 6000 }).catch(() => {});
  const gone = await p.evaluate(() => document.getElementById("tt-results").hidden);
  chk(gone, `L. ${size.name}: with the actions hidden, Enter still starts the next test`);

  if (!size.phone) {
    /* Edit, over the card. */
    await setPrefs({ resultsCard: null, cardParts: null, cardHead: null, cardChart: null });
    await typeRun(p);
    await openDetails(p);
    await p.click("#tt-card-edit");
    await p.waitForSelector(".gt-panel[open] #results-card", { timeout: 15000 });
    await p.waitForSelector(".gt-panel[open] #card-preview .results--preview .results__title", { timeout: 15000 });
    const ed = await p.evaluate(() => ({
      caption: document.getElementById("card-preview-caption").textContent,
      preset: document.getElementById("pref-resultsCard").value,
      preview: document.querySelector("#card-preview .results--preview").dataset.layout,
      inert: document.getElementById("card-preview").hasAttribute("inert"),
      speed: document.querySelector("#card-preview .results__title-num").textContent,
      card: document.querySelector("#tt-results .results__title-num").textContent,
    }));
    chk(ed.caption === "Preview" && ed.preset === "standard" && ed.preview === "standard" && ed.inert && ed.speed === ed.card,
      "L. Edit opens the editor over the card, its preview drawn from the run just typed", JSON.stringify(ed));
    await p.selectOption("#pref-resultsCard", "minimal");
    await p.waitForTimeout(200);
    const live = await p.evaluate(() => ({ card: document.getElementById("tt-results").dataset.layout, preview: document.querySelector("#card-preview .results--preview").dataset.layout }));
    chk(live.card === "minimal" && live.preview === "minimal", "L. choosing Minimal changes the preview and the card under it at once", JSON.stringify(live));
    await p.click('label.toggle:has(#pref-cardShow-consistency)');
    await p.waitForTimeout(200);
    const cust = await p.evaluate(() => ({ preset: document.getElementById("pref-resultsCard").value, chart: !!document.querySelector('#tt-results [data-part="chart"], #pref-cardShow-chart') }));
    chk(cust.preset === "custom" && cust.chart === false, "L. a change after a preset makes the layout Custom", JSON.stringify(cust));
    const upName = await p.evaluate(() => document.querySelector('#card-parts .card-part[data-part="details"] [data-move="-1"]').getAttribute("aria-label"));
    const idx0 = await p.evaluate(() => [...document.querySelectorAll("#card-parts .card-part")].findIndex((r) => r.dataset.part === "details"));
    await p.focus('#card-parts .card-part[data-part="details"] [data-move="-1"]');
    await p.keyboard.press("Enter");
    await p.waitForTimeout(250);
    const moved = await p.evaluate(async () => ({
      at: [...document.querySelectorAll("#card-parts .card-part")].findIndex((r) => r.dataset.part === "details"),
      focus: document.activeElement && document.activeElement.getAttribute("aria-label"),
      status: document.getElementById("card-editor-status").textContent,
      saved: (await import("/assets/js/profiles.js")).getActive().preferences.cardParts,
    }));
    chk(upName === "Move Details up" && moved.at === idx0 - 1 && moved.focus === "Move Details up" && /^Details, \d+ of 9(, hidden)?\.$/.test(moved.status) && moved.saved.findIndex((x) => x.split(":")[0] === "details") === idx0 - 1,
      "L. Move Details up, from the keyboard: it moves, keeps focus, is said and is saved", JSON.stringify({ upName, idx0, ...moved }));
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.querySelector(".gt-panel[open]"), null, { timeout: 5000 }).catch(() => {});
    await p.waitForFunction(() => document.activeElement && document.activeElement.id === "tt-card-edit", null, { timeout: 2000 }).catch(() => {});
    const back = await p.evaluate(() => ({ focus: document.activeElement && document.activeElement.id, card: !document.getElementById("tt-results").hidden }));
    chk(back.focus === "tt-card-edit" && back.card, "L. closing the editor returns focus to Arrange this card, on the card", JSON.stringify(back));
  }
  chk(errs.length === 0, `L. ${size.name}: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* M. Time typed today (release 91, board post 5): under the run's time,
   smaller, the time typed today on this device, from today's bucket of
   profile.daily, tests only, as Stats counts it; the run just finished
   is in it. Standard keeps the time in Details (the board's card,
   plans/apple-sitewide.md, phase 3), with the line under it; a layout
   with the time on the card shows both there, and at 360x640, the
   tightest window, the card still fits and accuracy and time still read
   along one line. */
if (want("M")) {
  console.log("\nM. time typed today, 360x640");
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce", timezoneId: "UTC" });
  /* The clock starts at noon on November 18, 2026 (UTC) and runs on, so
     today's bucket is one day for every run here. */
  await ctx.clock.setSystemTime(new Date("2026-11-18T12:00:00Z"));
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  const today = () => p.evaluate(async () => {
    const { getActive } = await import("/assets/js/profiles.js");
    const { todayIso } = await import("/assets/js/util/format.js");
    const d = (getActive().daily || {})[todayIso()] || {};
    const details = document.getElementById("tt-results-details"), sec = document.getElementById("results-sec-compared"), line = document.getElementById("results-today");
    const cardH = document.getElementById("tt-results").getBoundingClientRect().height;
    const was = [details.open, sec && sec.open];
    details.open = true; if (sec) sec.open = true;
    const out = {
      ms: Number(d.timeMs) || 0, sub: line && line.checkVisibility() ? line.textContent : null, title: line ? line.parentElement.firstChild.textContent.trim() : "",
      subs: document.querySelectorAll("#results-today").length, inCompared: !!line && !!line.closest("#results-sec-compared"),
      face: /today/i.test(document.querySelector("#tt-results .results__head").textContent),
      fs: line ? parseFloat(getComputedStyle(line).fontSize) : null, cardH, vh: innerHeight,
    };
    details.open = was[0]; if (sec) sec.open = was[1];
    return out;
  });
  const addToday = (mins) => p.evaluate(async (mins) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    const { todayIso } = await import("/assets/js/util/format.js");
    updateActive((pr) => { pr.daily = pr.daily || {}; const d = pr.daily[todayIso()] = pr.daily[todayIso()] || { sessions: 0, timeMs: 0, chars: 0 }; d.timeMs = mins * 60000; d.gameMs = 50 * 60000; return pr; });
  }, mins);
  const layout = (cardParts, cardHead) => p.evaluate(async ([cardParts, cardHead]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.resultsCard = "custom"; pr.preferences.cardHead = cardHead; pr.preferences.cardParts = cardParts; return pr; });
  }, [cardParts, cardHead]);

  /* The section waits for three earlier runs of the test, so three are kept
     from days before, with nothing in today's time. */
  await typeRun(p);
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { const base = pr.sessions[0]; for (const i of [1, 2, 3]) pr.sessions.push({ ...base, id: `before-${i}`, at: `2026-11-1${i}T12:00:00.000Z`, pb: 0 }); return pr; }); });
  await typeRun(p);
  let t = await today();
  chk(t.ms > 0 && t.ms < 60000 && t.title === "Typed today" && t.sub === "Under a minute" && t.inCompared && t.subs === 1 && !t.face, "M. after two short runs, Against your record says Typed today: \"Under a minute\"; the runs are in it, and the card's face says nothing of today", JSON.stringify(t));
  chk(t.fs >= 12 && t.cardH <= t.vh, "M. the row is 12 px or more, and the card is no taller than the window", JSON.stringify(t));
  await addToday(18);
  await typeRun(p);
  t = await today();
  chk(t.sub === "18 min" && Math.floor(t.ms / 60000) === 18, "M. 18 minutes typed before, then a run: \"18 min\"; the games' time is left out, as on Stats", JSON.stringify(t));
  await addToday(65);
  await typeRun(p);
  t = await today();
  chk(t.sub === "1 h 5 min", "M. 65 minutes: \"1 h 5 min\"", JSON.stringify(t));
  await layout(["speed", "pb", "accuracy", "time:off", "raw:off", "consistency:off", "actions", "details"], ["speed", "accuracy"]);
  await typeRun(p);
  t = await today();
  chk(t.sub === "1 h 5 min" && !t.face, "M. a card that does not show Time has the row all the same", JSON.stringify(t));
  chk(errs.length === 0, "M. no page errors", errs.join(" | "));
  await ctx.close();
}

/* N. No line of the card asks for anything: not feedback (it had one from
   22 November to 22 December 2026, and Send feedback left Details on December 23), nor a
   picture (the declutter, December 9, 2026). */
if (want("N")) {
  console.log("\nN. nothing asked on the card");
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  for (const n of ["first", "second"]) {
    await typeRun(p);
    const got = await p.evaluate(() => ({ lines: document.querySelectorAll("#tt-assembly, #tt-picture-invite").length, says: /Idea or problem|Make it yours/.test(document.getElementById("tt-results").textContent), send: [...document.querySelectorAll("#tt-results-details .results__more-btn")].some((b) => b.textContent.trim() === "Send feedback") }));
    chk(got.lines === 0 && !got.says && !got.send, `N. the ${n} card of the day asks for nothing`, JSON.stringify(got));
  }
  await ctx.close();
}

/* ── P. A new personal best has its line, and the Depot effect plays on ──
   The label "New personal best" takes a line to itself, with what it beat
   (the gain) under it, at every width from 320 to 1440 px and in both
   themes, nothing cut off. And the effect a person wears plays to its end
   through a card laid out again (a rank line, the crowd, a board's reply)
   and under the fireworks, neither starting the other over (the owner,
   December 5, 2026). A slow run, then a quicker one that beats it, with
   the effect worn and the fireworks allowed under the browser's driver. */
console.log("\nP. the personal best's own line, and the Shop effect");
for (const [w, theme] of [[320, "light"], [360, "light"], [390, "light"], [390, "dark"], [768, "light"], [1280, "light"], [1280, "dark"], [1440, "light"]]) {
  if (!want(`P ${w} ${theme}`)) continue;
  const phone = w < 640;
  const tag = `${w}px ${theme}`;
  const ctx = await browser.newContext({
    viewport: { width: w, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1,
    serviceWorkers: "block", reducedMotion: "no-preference",
  });
  await ctx.addInitScript((t) => { window.__ttFireworks = true; try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  const lineOf = () => p.evaluate(() => {
    const pr = document.querySelector("#tt-results .results__pr"), gain = document.getElementById("tt-best-gain");
    if (!pr) return null;
    const r = (e) => e.getBoundingClientRect(), one = r(pr);
    const lh = parseFloat(getComputedStyle(pr).lineHeight) || 16;
    const box = (e) => { const b = r(e), cs = getComputedStyle(e); return { in: b.left >= -0.5 && b.right <= innerWidth + 0.5, clip: e.scrollWidth <= e.clientWidth + 1, ell: cs.textOverflow === "ellipsis" }; };
    return {
      text: pr.textContent.trim(), oneLine: one.height < lh * 1.6, gain: gain ? gain.textContent.trim() : "",
      under: gain ? r(gain).top >= one.bottom - 1 && r(gain).top > one.top + one.height / 2 : null,
      own: gain ? !(r(gain).top < one.bottom - 1 && r(gain).left > one.left) : true,
      boxes: [box(pr), ...(gain ? [box(gain)] : [])], page: document.documentElement.scrollWidth - innerWidth,
    };
  });
  await typeRun(p, { wrong: false });
  const a = await lineOf();
  chk(a && a.text === "Your first result" && a.oneLine && a.boxes.every((b) => b.in && b.clip && !b.ell) && a.page <= 0, `P. ${tag}: a first result is one line, whole, inside the card`, JSON.stringify(a));
  /* Wear a Coin shower, then beat it: the label, and under it what it beat. */
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), outfit: ["effect-coins"] }; x.depot = { bought: { "effect-coins": { at: "2026-11-01T00:00:00Z", price: 50 } }, banked: {}, drops: {} }; return x; });
    m.updateActive((x) => { for (const b of Object.values(x.testBests || {})) { b.wpm = 5; if (b.nc != null) b.ms = b.nc / 5 / 5 * 60000; } return x; });
  });
  const fxP = p.waitForSelector("#tt-results .results__fx", { state: "attached", timeout: 20000 }).catch(() => null);
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(t, { delay: 60 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await fxP;
  const b = await lineOf();
  chk(b && b.text === "New personal best" && b.oneLine && !!b.gain && b.under && b.own && b.boxes.every((x) => x.in && x.clip && !x.ell) && b.page <= 0, `P. ${tag}: the label has a line to itself and what it beat is under it, nothing cut off`, JSON.stringify(b));
  /* The effect: lay the card out again mid-play, as a later line does. */
  const fx = await p.evaluate(async () => {
    const node = document.querySelector("#tt-results .results__fx");
    if (!node) return null;
    window.__fxNode = node;
    const live = () => node.getAnimations({ subtree: true });
    const before = live(), ct1 = before.length ? Math.min(...before.map((a) => a.currentTime)) : null;
    window.dispatchEvent(new Event("gt:results-card"));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const cur = document.querySelector("#tt-results .results__fx");
    const after = cur ? cur.getAnimations({ subtree: true }) : [];
    const ct2 = after.length ? Math.min(...after.map((a) => a.currentTime)) : null;
    return { same: cur === node, n1: before.length, n2: after.length, ct1, ct2, play: node.querySelector("svg")?.getAttribute("data-fx") || "", fw: !!document.querySelector("canvas.tt-fireworks") };
  });
  chk(fx && fx.same && fx.play === "play" && fx.n1 > 0 && fx.n2 === fx.n1 && fx.ct2 !== null && fx.ct2 >= fx.ct1, `P. ${tag}: a card laid out again keeps the effect, and it goes on from where it was`, JSON.stringify(fx));
  chk(fx && fx.fw, `P. ${tag}: the fireworks are over the page while it plays`, JSON.stringify(fx));
  /* It plays to its end, on screen, with the fireworks still going, then holds. */
  await p.waitForFunction(() => { const n = document.querySelector("#tt-results .results__fx"); return !!n && n.getAnimations({ subtree: true }).every((a) => a.playState === "finished") || (n && n.getAnimations({ subtree: true }).length === 0); }, null, { timeout: 12000 }).catch(() => {});
  const end = await p.evaluate(() => {
    const n = document.querySelector("#tt-results .results__fx");
    const r = n && n.getBoundingClientRect();
    return { same: n === window.__fxNode, shown: !!r && r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth, still: n ? n.getAnimations({ subtree: true }).every((a) => a.playState === "finished") : false };
  });
  chk(end.same && end.shown && end.still, `P. ${tag}: the effect ran to its end on the same node, and stays on the card`, JSON.stringify(end));
  chk(errs.length === 0, `P. ${tag}: no page errors`, errs.join(" | "));
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/pb-${w}-${theme}.png` });
  await ctx.close();
}
if (want("P effect")) {
  /* With reduced motion: the still frame only, even through a layout. */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.addInitScript(() => { window.__ttFireworks = true; });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(async () => {
    try { localStorage.clear(); } catch {}
    const m = await import("/assets/js/profiles.js");
    m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), outfit: ["effect-coins"] }; x.depot = { bought: { "effect-coins": { at: "2026-11-01T00:00:00Z", price: 50 } }, banked: {}, drops: {} }; return x; });
  });
  await typeRun(p, { wrong: false });
  await p.waitForSelector("#tt-results .results__fx", { state: "attached", timeout: 10000 }).catch(() => {});
  const rm = await p.evaluate(async () => {
    window.dispatchEvent(new Event("gt:results-card"));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const n = document.querySelector("#tt-results .results__fx");
    return { fx: !!n, play: n ? n.querySelector("svg").getAttribute("data-fx") : "", anims: n ? n.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length : -1, moved: await (async () => { const c = document.querySelector("canvas.tt-fireworks"), one = c ? c.toDataURL() : ""; await new Promise((r) => setTimeout(r, 300)); return !c || !one || c.toDataURL() !== one; })() };
  });
  chk(rm.fx && !rm.play && rm.anims === 0 && !rm.moved, "P. with reduced motion the effect is its still frame, through a new layout too, and the fireworks are one still mark", JSON.stringify(rm));
  await ctx.close();
}

/* Q. Against your record (December 8, 2026): this run beside the personal
   best for the same test, and beside its other runs (a dot for each, with the
   usual and the best across them), once three earlier runs of the test are kept. A
   first run has nothing to compare. */
if (want("Q")) {
  console.log("\nQ. Against your record");
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  await typeRun(p, { wrong: false });
  const first = await p.evaluate(() => { const s = document.getElementById("results-sec-compared"); return { today: !!document.querySelector("#results-sec-compared #results-today"), present: !!s, shown: !!s && !s.hidden, rows: s ? s.querySelectorAll(":scope > .results__section-body > .results__row:not([hidden])").length : 0 }; });
  chk(!first.shown && first.rows === 0 && !first.today, "Q. a first run has nothing to stand against, so the section is left out", JSON.stringify(first));
  /* Four earlier runs of the same test, a best far above this run. */
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => {
      const base = pr.sessions[0];
      const key = Object.keys(pr.testBests)[0];
      pr.testBests[key] = { ...pr.testBests[key], wpm: 400, nc: undefined, ms: undefined };
      delete pr.testBests[key].nc;
      delete pr.testBests[key].ms;
      [40, 55, 60, 70].forEach((w, i) => pr.sessions.push({ ...base, id: `seed-${i}`, wpm: w, acc: 90 + i * 2, pb: 0 }));
      return pr;
    });
  });
  await typeRun(p, { wrong: false });
  const c = await p.evaluate(async () => {
    const sec = document.getElementById("results-sec-compared");
    document.getElementById("tt-results-details").open = true; if (sec) sec.open = true;
    for (let k = 0; k < 200 && !document.querySelector("#results-record .run-chart__at"); k++) await new Promise((d) => setTimeout(d, 25));
    const run = document.getElementById("results-sec-run");
    const q = (sel) => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; };
    return {
      shown: !!sec && !sec.hidden,
      figs: q("#results-against-row"),
      head: q("#tt-results .results__title-num"), verdict: q("#tt-verdict"),
      line: (() => { const h = document.getElementById("results-record"), c = h && h.querySelector(".run-detail__chart"), f = (e) => Number(e.getAttribute("cx")), d = h ? [...h.querySelectorAll(".run-chart__at")] : []; return c ? { role: c.getAttribute("role"), label: (h.querySelector('[id$="-sum"]') || {}).textContent, dots: d.length, last: d.length > 0 && d.at(-1).classList.contains("run-chart__at--now") && f(d.at(-1)) === Math.max(...d.map(f)) } : null; })(),
      replayIn: !!document.querySelector("#results-sec-replay #tt-results-replay") && !(run && run.querySelector("#tt-results-replay")),
      replayInCompared: sec ? !!sec.querySelector("#tt-results-replay") : false,
      title: [...document.querySelectorAll("#results-sec-compared .results__row-title")].map((e) => e.textContent.trim()),
    };
  });
  chk(c.shown && c.title.length === 0, "Q. with earlier runs, Against your record is a chart and a line of figures, with no titled rows", JSON.stringify(c.title));
  const got = /^This run ([\d.]+) Usual ([\d.]+) Best 400\.00 Accuracy (\d+\.\d)%, usual (\d+\.\d)% Typed today \S.*$/.exec(c.figs || "");
  chk(!!got && got[1] === c.head && (c.verdict === "About your usual" || (c.verdict || "").includes(got[2])), "Q. the figures are this run, the usual, the best, the accuracy beside its usual, and the time typed today, as the card says them", JSON.stringify([c.figs, c.head, c.verdict]));
  chk(!!got && !!c.line && c.line.role === "slider" && c.line.last && c.line.dots === 6 && c.line.label === `6 runs of this test. This run ${got[1]} wpm, your usual ${got[2]}, your best 400.00.`, "Q. a dot for each run, this run the last and the filled one, and a screen reader hears how many there are, this run, the usual, and the best", JSON.stringify(c.line));
  chk(c.replayIn && !c.replayInCompared, "Q. the replay has a section of its own");
  await ctx.close();
}

/* R. The audit of December 9, 2026 (the owner: "the full results card
   view needs to be corrected and tested on its own"): with every part
   shown (Everything) and every section of Details open, at
   320, 390, 768 and 1440 px, light and dark, in a words test, a lesson
   and a quote. No word breaks inside itself; at 390 px and wider every
   name and row title is one line ("Keys that slowed you down", as it was then, wrapped
   at 768 px); the page never scrolls sideways; XP is said once, in the
   Earned section, as its tally or as one row, and never on the card's
   face; Missed words is a row of the Words section, a count such as
   4/15 on one line with the words in its tooltip, and never on the face
   (the owner, December 12, 2026: "XP belongs in the earned section of
   the results card and missed words belongs in the word section"); and
   the service tally says a total once when all time and this week are
   the same. */
for (const [w, theme] of [[320, "light"], [390, "dark"], [768, "light"], [1440, "light"], [1440, "dark"]]) {
  if (!want(`R ${w} ${theme}`)) continue;
  console.log(`\nR. the whole card, ${w} px ${theme}`);
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.resultsCard = "everything"; return pr; }); });
  for (const [kind, url] of [["words", "/practice/?mode=words&words=10"], ["lesson", "/practice/?lesson=1"], ["quote", "/practice/?mode=quote&quote=short"]]) {
    await typeRun(p, { url });
    const a = await p.evaluate(() => {
      const card = document.getElementById("tt-results");
      const d = card.querySelector("#tt-results-details");
      if (d) d.open = true;
      card.querySelectorAll(".results__section").forEach((x) => { x.open = true; });
      const vis = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const quiet = (el) => !!el.closest(".visually-hidden, .sr-only, [aria-hidden=true], svg, .results__chart, .run-detail, .replay__stage");
      const broken = [];
      const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!el || quiet(el) || !vis(el)) continue;
        /* A word with a hyphen of its own may end a line at it. */
        const re = /[^\s-]+-?|-/g; let m;
        while ((m = re.exec(n.data))) {
          const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
          if (new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size > 1) broken.push(m[0]);
        }
      }
      const twoLine = [];
      for (const el of card.querySelectorAll(".results__label, .results__btn-label, .results__row-title, .results__tally-label, .results__figure, .results__details-summary > span, .results__title-unit, .results__section-title, .results__mission-name, .results__mission-figs")) {
        if (quiet(el) || !vis(el)) continue;
        const rg = document.createRange(); rg.selectNodeContents(el);
        if (new Set([...rg.getClientRects()].filter((x) => x.width > 1 && x.height > 4).map((x) => Math.round(x.top / 4))).size > 1) twoLine.push(el.textContent.trim());
      }
      const earned = card.querySelector("#results-sec-earned");
      const xpSaid = [...card.querySelectorAll("#results-xp-row, #results-xp-said")];
      const missedRow = card.querySelector("#results-missed-row");
      const missedFig = missedRow && missedRow.querySelector(".results__figure");
      const svc = card.querySelector("#results-service-row .results__tally-fig");
      const svcText = svc ? svc.textContent.replace(/\s+/g, " ").trim() : "";
      const [allN, weekN] = (svcText.match(/^([\d,]+) · ([\d,]+) service points this week$/) || []).slice(1);
      return {
        broken, twoLine, sideways: document.documentElement.scrollWidth > innerWidth + 1,
        xp: { said: xpSaid.length, inEarned: xpSaid.every((x) => !!earned && earned.contains(x)), face: !!card.querySelector('.results__parts > [data-part="xp"], .results__parts > .results__xp-part, .results__parts > * > .results__xp') },
        missed: { inWords: !!missedRow && !!missedRow.closest("#results-sec-words"), shown: !!missedRow && !missedRow.hidden, fig: missedFig ? missedFig.textContent : "", tip: missedFig ? missedFig.getAttribute("data-tip") || "" : "", face: !!card.querySelector('.results__parts > [data-part="missed"], #tt-missed-words, .results__missed-word') },
        svcOnce: !allN || allN !== weekN, svcText,
      };
    });
    chk(a.broken.length === 0, `R. ${w} px ${theme}, ${kind}: no word on the card breaks inside itself`, JSON.stringify(a.broken));
    if (w >= 390) chk(a.twoLine.length === 0, `R. ${w} px ${theme}, ${kind}: every name and row title is one line`, JSON.stringify(a.twoLine));
    chk(!a.sideways, `R. ${w} px ${theme}, ${kind}: the page does not scroll sideways`);
    chk(a.xp.said <= 1 && a.xp.inEarned && !a.xp.face, `R. ${w} px ${theme}, ${kind}: the measured speed is said once at most, in Earned, and not on the card's face`, JSON.stringify(a.xp));
    chk(a.missed.inWords && a.missed.shown && /^\d+\/\d+$/.test(a.missed.fig) && (/^No word had a wrong key\.$/.test(a.missed.tip) || / words had a wrong key: .+\.$/.test(a.missed.tip)) && !a.missed.face,
      `R. ${w} px ${theme}, ${kind}: Missed words is in Words, a count such as 4/15 with the words in its tooltip, and not on the card's face`, JSON.stringify(a.missed));
    chk(a.svcOnce, `R. ${w} px ${theme}, ${kind}: the service tally says a total once`, a.svcText);
  }
  chk(errs.length === 0, `R. ${w} px ${theme}: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* S. Move to the results off (plans/race-and-replay-polish.md, S1): the
   page stays where it is when the run ends, focus still lands on the
   card's heading, and while the heading is out of view one line at the
   foot of the window, "Results below" or "Results above", leads to it;
   followed, it brings the card into view and goes. */
for (const [w, h] of [[390, 844], [1440, 900]]) {
  if (!want(`S ${w}`)) continue;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.resultsJump = false; return pr; }); });
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(t.slice(0, -1), { delay: 40 });
  /* The practice page fits one screen during a run, so a tall block under
     it lets the window go far enough down that the card arrives out of view. */
  await p.evaluate(() => { const d = document.createElement("div"); d.id = "s-spacer"; d.style.height = "3000px"; document.body.append(d); window.scrollTo(0, document.documentElement.scrollHeight); });
  /* What the person was looking at keeps its place on the screen (the card
     grows above it, and the browser keeps the view anchored). */
  const spot = () => p.evaluate(() => Math.round(document.getElementById("s-spacer").getBoundingClientRect().top));
  const before = await spot();
  await p.keyboard.type(t.slice(-1));
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
  await p.waitForTimeout(1200);
  const a = await p.evaluate(() => {
    const head = document.querySelector("#tt-results .results__heading");
    const r = document.getElementById("tt-results").getBoundingClientRect();
    const ptr = document.getElementById("results-pointer");
    const pr = ptr && !ptr.hidden ? ptr.getBoundingClientRect() : null;
    const bar = document.getElementById("tab-bar");
    const br = bar ? bar.getBoundingClientRect() : null;
    const said = [...document.querySelectorAll('[role="status"]')].map((x) => x.textContent).filter((x) => /^Results (below|above)\./.test(x));
    return { y: Math.round(window.scrollY), inView: r.bottom > 0 && r.top < innerHeight, focus: document.activeElement === head,
      ptr: !!pr, text: ptr ? ptr.textContent : "", tall: pr ? Math.round(pr.height) : 0,
      clearOfBar: !pr || !br || br.height === 0 || pr.bottom <= br.top, oneLine: !pr || pr.height < 60, said: said.length };
  });
  const after = await spot();
  chk(Math.abs(after - before) <= 2, `S. ${w} px, off: the page stays where it is when the run ends`, `${before} -> ${after}`);
  chk(a.focus, `S. ${w} px, off: focus is on the card's heading`);
  chk(!a.inView && a.ptr && /^Results (below|above)$/.test(a.text) && a.tall >= 44, `S. ${w} px, off: with the card out of view, one line leads to it, 44 px tall`, JSON.stringify(a));
  chk(a.clearOfBar, `S. ${w} px, off: the line sits above the bottom tab bar`, JSON.stringify(a));
  chk(a.said === 1, `S. ${w} px, off: it is said once, politely`, JSON.stringify(a));
  if (a.ptr) {
    await p.click("#results-pointer");
    await p.waitForTimeout(600);
    const b = await p.evaluate(() => {
      const r = document.querySelector("#tt-results .results__heading").getBoundingClientRect();
      const ptr = document.getElementById("results-pointer");
      return { inView: r.bottom > 0 && r.top < innerHeight, gone: !ptr || ptr.hidden };
    });
    chk(b.inView && b.gone, `S. ${w} px, off: the line brings the card into view and goes`, JSON.stringify(b));
  }
  chk(errs.length === 0, `S. ${w} px: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* T. Back to a skipped text, and scroll ahead (plans/race-and-replay-
   polish.md, S4), at 390 and 1440 px. Two quotes with Enter between: on
   the second card Shift + Enter goes back to the first (the same text),
   Enter goes on to the second again, and the Previous text button does
   what Shift + Enter does. The same for two word tests, which the page
   keeps in its own history. Before the first key a text taller than its
   box moves with the wheel, and the first key brings it back at once.
   The two sizes run side by side, each in a window of its own: one after
   the other they took 13 minutes. */
await Promise.all([{ name: "390", w: 390, h: 844, phone: true }, { name: "1440", w: 1440, h: 900, phone: false }].map(async (size) => {
  if (!want(`T ${size.name}`)) return;
  console.log(`\nT. back to a text and scroll ahead, ${size.name} px`);
  const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, isMobile: size.phone, hasTouch: size.phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const textNow = () => p.evaluate(() => window.__tt && window.__tt.target);
  const ready = (old) => p.waitForFunction((o) => window.__tt && window.__tt.target !== o && document.getElementById("tt-stage").dataset.state === "ready" && document.getElementById("tt-results").hidden, old, { timeout: 8000 }).catch(() => {});
  const readyAny = () => p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready" && document.getElementById("tt-results").hidden, null, { timeout: 8000 }).catch(() => {});
  for (const [kind, url] of [["quote", "/practice/?mode=quote&quote=short"], ["words", "/practice/?mode=words&words=10"]]) {
    await typeRun(p, { url, wrong: false, delay: 40 });
    const first = await textNow();
    chk(!(await p.$("#tt-prev-text")), `T. ${size.name} ${kind}: the first card has no Previous text`);
    await p.waitForTimeout(1100);
    await p.keyboard.press("Enter");
    await ready(first);
    await typeRun(p, { go: false, wrong: false, delay: 40 });
    const second = await textNow();
    chk(second !== first, `T. ${size.name} ${kind}: Enter drew a second text`, JSON.stringify([first.slice(0, 30), second.slice(0, 30)]));
    const prev = await p.evaluate(() => { const b = document.getElementById("tt-prev-text"); return b ? { label: b.getAttribute("aria-label"), text: b.textContent.trim(), tag: b.tagName } : null; });
    chk(!!prev && prev.label === "Previous text" && prev.tag === "BUTTON", `T. ${size.name} ${kind}: the second card has a Previous text button`, JSON.stringify(prev));
    await p.waitForTimeout(1100);
    await p.keyboard.press("Shift+Enter");
    await ready(second);
    chk((await textNow()) === first, `T. ${size.name} ${kind}: Shift + Enter on the card goes back to the first text`);
    await typeRun(p, { go: false, wrong: false, delay: 40 });
    await p.waitForTimeout(1100);
    await p.keyboard.press("Enter");
    await ready(first);
    chk((await textNow()) === second, `T. ${size.name} ${kind}: Enter after going back returns the second text, not a new one`);
    await typeRun(p, { go: false, wrong: false, delay: 40 });
    await p.waitForTimeout(1100);
    await p.click("#tt-prev-text");
    await ready(second);
    chk((await textNow()) === first, `T. ${size.name} ${kind}: the Previous text button goes back to the first text`);
    await typeRun(p, { go: false, wrong: false, delay: 40 });
    await p.waitForTimeout(1100);
    await p.keyboard.press("Enter");
    await ready(first);
    chk((await textNow()) === second, `T. ${size.name} ${kind}: Enter goes on to the second again`);
  }
  /* A text with a page of its own (a fact): two pages, then Shift + Enter
     on the second card returns the first page, and Enter the second. The
     first fact on /facts/ (a long one, once a batch is built), then the
     first short fact the same way. */
  for (const [kindName, sel] of [["fact", 'a[href^="/practice/?book=fact:"]'], ["short fact", 'a[href^="/practice/?book=fact:"]:not([href^="/practice/?book=fact:lf-"])']]) {
    await p.goto(B + "/facts/", { waitUntil: "networkidle" });
    const hrefs = await p.$$eval(sel, (as) => as.slice(0, 1).map((a) => a.getAttribute("href")));
    if (hrefs.length) {
      await typeRun(p, { url: hrefs[0], wrong: false, delay: 40 });
      const firstUrl = await p.evaluate(() => location.pathname + location.search);
      await p.waitForTimeout(1100);
      await p.click("#tt-next-page");
      await p.waitForFunction((u) => location.pathname + location.search !== u, firstUrl, { timeout: 8000 }).catch(() => {});
      await typeRun(p, { go: false, wrong: false, delay: 40 });
      const secondUrl = await p.evaluate(() => location.pathname + location.search);
      chk(secondUrl !== firstUrl && !!(await p.$("#tt-prev-text")), `T. ${size.name} ${kindName}: the second page has a Previous text button`, JSON.stringify([firstUrl, secondUrl]));
      await p.waitForTimeout(1100);
      await p.keyboard.press("Shift+Enter");
      await p.waitForFunction((u) => location.pathname + location.search !== u, secondUrl, { timeout: 8000 }).catch(() => {});
      chk(await p.evaluate(() => location.pathname + location.search) === firstUrl, `T. ${size.name} ${kindName}: Shift + Enter on the card returns the first page`);
      await typeRun(p, { go: false, wrong: false, delay: 40 });
      await p.waitForTimeout(1100);
      await p.keyboard.press("Enter");
      await p.waitForFunction((u) => location.pathname + location.search !== u, firstUrl, { timeout: 8000 }).catch(() => {});
      chk(await p.evaluate(() => location.pathname + location.search) === secondUrl, `T. ${size.name} ${kindName}: Enter then returns the second page`);
    } else chk(false, `T. ${size.name} ${kindName}: the facts list links to a fact`);
  }
  /* Scroll ahead: a hundred words are taller than the box at both sizes. */
  await p.goto(B + "/practice/?mode=words&words=100", { waitUntil: "networkidle" });
  await readyAny();
  const tf = () => p.evaluate(() => { const i = document.querySelector("#tt-text .tt-text__inner"); return i ? getComputedStyle(i).transform : "none"; });
  const before = await tf();
  await p.hover("#tt-text");
  await p.mouse.wheel(0, 120);
  await p.waitForTimeout(150);
  const moved = await tf();
  chk((before === "none" || before === "matrix(1, 0, 0, 1, 0, 0)") && moved !== before && moved !== "none" && /matrix\(1, 0, 0, 1, 0, -/.test(moved), `T. ${size.name}: before the first key the wheel moves a long text`, JSON.stringify([before, moved]));
  await p.click(".tt-stage").catch(() => {});
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(100);
  const arrow = await tf();
  chk(arrow !== moved, `T. ${size.name}: and the Down arrow moves it on`, JSON.stringify([moved, arrow]));
  const t100 = await p.$$eval("#tt-text .tt-char", (els) => els[0].textContent);
  await p.keyboard.type(t100, { delay: 40 });
  await p.waitForTimeout(100);
  const back = await tf();
  chk(back === "none" || back === "matrix(1, 0, 0, 1, 0, 0)", `T. ${size.name}: the first key brings the text back to the start at once`, back);
  chk(errs.length === 0, `T. ${size.name}: no page errors`, errs.join(" | "));
  await ctx.close();
}));

/* ── U. A first run, and what a beginner is told ────────────────────────
   The first run of a setup is Your first result, and a later best is a
   New personal best with its gain (D and P above). The very first run of
   a profile shows one line of rewards, the coins; its service points and
   achievements are in the profile at once and on the second run's card,
   which says so. A run well under its raw speed because words were left
   wrong says why. Under 25 wpm or 90% accuracy the lessons stand where
   Duel does. And Escape before the first key opens no card. */
console.log("\nU. the first run, a slow run, and Escape before the first key");
for (const [w, h] of [[390, 844], [1440, 900]]) {
  if (!want(`U ${w}`)) continue;
  const phone = w < 640;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const go = async () => {
    await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  };
  const type = async (wrong, delay) => {
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await p.keyboard.type([...t].map((c, i) => (wrong && i % 8 === 3 && c !== " " ? (c === "x" ? "q" : "x") : c)).join(""), { delay });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  };
  const read = () => p.evaluate(async () => {
    const pr = (await import("/assets/js/profiles.js?v=" + (window.__cssVersion || ""))).getActive() || {};
    const box = document.querySelector("#tt-results .results__earned-link") || document.getElementById("tt-coins");
    const q = (s) => document.querySelector(s);
    return {
      badge: (q("#tt-results .results__pr") || {}).textContent || "", said: box ? box.getAttribute("aria-label") || box.textContent : "",
      rows: ["results-service-row", "results-achievements-row", "results-sec-missions", "tt-mission-note", "tt-ach-quiet", "tt-drop"].filter((id) => document.getElementById(id)),
      withFirst: (document.getElementById("tt-with-first") || {}).textContent || "", tip: (q("#results-achievements-row .results__tally-main") || { getAttribute: () => "" }).getAttribute("data-tip") || "",
      left: (document.getElementById("tt-left-in") || {}).textContent || "",
      buttons: [...document.querySelectorAll("#tt-results .results__actions .results__btn")].map((b) => b.getAttribute("aria-label") || b.textContent.trim()),
      filled: [...document.querySelectorAll("#tt-results .results__actions .btn--primary")].map((x) => x.getAttribute("aria-label")), enter: [...document.querySelectorAll('#tt-results .results__actions [aria-keyshortcuts="Enter"]')].map((x) => x.getAttribute("aria-label")),
      lessons: (q("#tt-lessons") || { getAttribute: () => "" }).getAttribute("href"), held: (pr.achievements || []).length, points: Number((pr.serviceLast || {}).points) || 0,
      wait: localStorage.getItem("tt:first-rewards"), sideways: document.documentElement.scrollWidth - innerWidth,
    };
  });
  await go();
  await p.waitForTimeout(300);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(1500);
  const esc = await p.evaluate(() => ({ card: !document.getElementById("tt-results").hidden, state: document.getElementById("tt-stage").dataset.state, out: document.activeElement !== document.getElementById("tt-input") }));
  chk(!esc.card && esc.state === "ready" && esc.out, `U. ${w}px: Escape before the first key opens no card, and lets go of the text`, JSON.stringify(esc));
  await type(true, 420);
  const a = await read();
  chk(a.badge === "Your first result", `U. ${w}px: the first run says Your first result`, a.badge);
  chk(/^Earned [\d,]+ coins?\.$/.test(a.said) && !a.rows.length && a.held > 0 && !!a.wait, `U. ${w}px: it shows one line of rewards, the coins, while the profile holds the rest`, JSON.stringify(a));
  chk(a.left === "Words with a mistake left in do not count toward your speed.", `U. ${w}px: far under its raw speed, it says why`, a.left);
  chk(a.buttons.includes("Start the lessons") && a.lessons === "/lessons/" && !a.buttons.includes("Duel") && a.buttons[0] === "Start the lessons" && a.buttons[1] === "Next test" && a.filled.join() === "Start the lessons" && a.enter.join() === "Next test", `U. ${w}px: Start the lessons is the one filled button, and Next test stands beside it on Enter`, JSON.stringify([a.buttons, a.filled, a.enter]));
  chk(a.sideways <= 0, `U. ${w}px: nothing runs sideways`, String(a.sideways));
  await go();
  await type(false, 80);
  const b = await read();
  const n = Number((/([\d,]+) achievements?/.exec(b.said) || [0, "0"])[1].replace(/,/g, ""));
  chk(n === b.held && b.held >= a.held && !b.wait && /first run\.$/.test(b.withFirst) && /before your first run/.test(b.tip), `U. ${w}px: the second run's card has every achievement of both, and says so`, JSON.stringify(b));
  chk(b.badge === "New personal best" && !b.left && !b.buttons.includes("Start the lessons"), `U. ${w}px: a quick clean run is a New personal best, with no line and no lessons`, JSON.stringify([b.badge, b.left, b.buttons]));
  await p.click("#tt-repeat");
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await type(false, 80);
  const c = await read();
  chk(!c.withFirst && (!c.tip || /before this run/.test(c.tip)), `U. ${w}px: and a third run's card is its own again`, JSON.stringify([c.withFirst, c.tip]));
  chk(errs.length === 0, `U. ${w}px: no page errors`, errs.join(" | "));
  await ctx.close();
}

await browser.close();
const unrun = [...MINE].filter((x) => !ran.has(x));
chk(unrun.length === 0, `every part this gate takes ran (${ran.size})`, unrun.join(", "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
