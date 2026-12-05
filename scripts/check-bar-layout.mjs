#!/usr/bin/env node
/* check-bar-layout: the test bar is the same on every page and in every
   mode (release 279; the owner, December 5, 2026: "make sure the ui across
   modes is similar/same ... deviations like this shouldn't be present
   across the site"). check-mode-bar holds what the bar's choices do; this
   holds where its controls sit.

   The bar has two clusters and no middle. Left: the way back where there is
   one, then the Mode button, the length choices, Options and Pin. Right:
   the paragraph actions, Read, and Restart. A long text (a poem, an idiom,
   a parable, a book, a speech, a song, an encyclopedia article, a myth, a
   recipe, a letter, a text of your own) has no Mode button, and has the
   paragraph actions; one from the library has Read too.

   Browser only (BASE_URL; Chromium through scripts/lib/gate-browser.mjs),
   for every mode and text kind, at 1440x900 and 390x844. For each it lists
   the bar's controls in order, with their cluster, and fails on:
     A. a control in a centered middle group: the left cluster must start at
        the bar's left edge and run on without a gap (the bar's own spacing
        and a length's custom field are well under the gap that a centered
        group leaves), and the right cluster must end at the bar's right edge;
     B. a long text without the paragraph actions, or a library one without
        Read;
     C. a Mode button on a long text, or none on every other mode (at 390 px
        the Mode button is the summary, "Mode · length");
     D. a back link whose label is not in the common case: "Back to " and
        then lower case ("Back to myths", "Back to poetry"), except a book's
        own title;
     E. controls out of order (at 1440 px): back link, Mode, lengths,
        Options, Pin, the paragraph actions, Read, Restart.
   At 390 px the bar sits in the header, and the paragraph actions and Options
   of a long text are in a row of their own over the text (.tt-mode-row);
   that row is listed as "row" and is not a cluster of the bar.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-bar-layout.mjs */

import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "";
if (!B) {
  console.log("check-bar-layout: BASE_URL is not set, so there is no page to look at. Skipped.");
  process.exit(0);
}

/* [name, query, kind of bar, options]
     short   one of the modes with a Mode button
     long    a long text from the library: no Mode button, paragraph actions, Read
     own     a text of your own: no Mode button, paragraph actions, no Read
   `back`: the label the back link must have (a regular expression);
   `read`: a mode with Read that is not a long text. */
const TEXTS = [
  ["time", "mode=time", "short"],
  ["words", "mode=words", "short"],
  ["quote", "mode=quote", "short", { read: true }],
  ["quote-by-id", "mode=quote&quote=id&qid=q-abbott-but-the-very-fact-that-a-line-is-visible", "short", { read: true }],
  ["zen", "mode=zen", "short"],
  ["adaptive", "mode=adaptive", "short"],
  ["letters", "mode=letters", "short"],
  ["dialogue", "mode=dialogue", "short"],
  ["dictionary", "mode=dictionary", "short"],
  ["blank", "mode=blank", "short"],
  ["morse", "mode=morse", "short"],
  ["numbers", "mode=numbers", "short"],
  ["math", "mode=math", "short"],
  ["numpad", "mode=numpad", "short"],
  ["proverb", "mode=proverb&pz=charity-begins-at-home&from=proverb", "short", { back: /^Back to proverbs$/ }],
  ["riddle", "mode=riddle&pz=a-riddle-a-riddle-as-i-suppose&from=riddle", "short", { back: /^Back to riddles$/ }],
  ["poem", "mode=poem&pid=p-shelley-ozymandias&from=poem", "long", { back: /^Back to poetry$/ }],
  ["idiom", "mode=idiom&iid=id-butter-up&from=idiom", "long", { back: /^Back to idioms$/ }],
  ["parable", "mode=parable&pid=p-aesop-thief-and-the-innkeeper&from=parable", "long", { back: /^Back to parables$/ }],
  ["myth", "mode=myth&pz=nisus-and-euryalus-1&from=myth", "long", { back: /^Back to myths$/ }],
  ["recipe", "mode=recipe&pz=9-squash-soup&from=recipe", "long", { back: /^Back to recipes$/ }],
  ["correspondence", "mode=correspondence&pz=franklin-to-hubbard-1756-02-22&from=correspondence", "long", { back: /^Back to correspondence$/ }],
  ["myth-no-from", "mode=myth", "long", { back: /^Back to myths$/ }],
  ["recipe-no-from", "mode=recipe", "long", { back: /^Back to recipes$/ }],
  ["correspondence-no-from", "mode=correspondence", "long", { back: /^Back to correspondence$/ }],
  ["encyclopedia", "mode=encyclopedia", "long", { back: /^Back to the article$/ }],
  ["book", "book=a-christmas-carol", "long", { title: true }],
  ["speech", "book=address-at-gettysburg-1913", "long", { title: true }],
  ["song", "book=song:auld-lang-syne", "long", { back: /^Back to the song$/ }],
  ["custom", "mode=custom", "own"],
];
const WIDTHS = [[1440, 900], [390, 844]];

/* What the page shows, collected in the page: each control of the bar (and
   of the phone's row) that is visible, with where it is and what it is. */
function collect() {
  const vis = (e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && s.display !== "none" && !e.closest("[hidden], dialog:not([open]), .mode-pick__panel, .mode-bar__panel, .pins-menu");
  };
  const bar = document.getElementById("tt-bar");
  const actions = bar && bar.querySelector(".test-bar__actions");
  const row = document.querySelector(".tt-mode-row");
  const role = (e) => {
    if (e.id === "tt-back-link") return "back";
    if (e.id === "tt-mode-pick") return "mode";
    /* The phone's summary: the Mode button with its words, or for a long
       text the sliders alone (Options, its name unseen). */
    if (e.id === "tt-mode-summary") return e.querySelector(".test-bar__summary-text").getBoundingClientRect().width > 8 ? "mode" : "options";
    if (e.id === "tt-options" || e.closest(".mode-bar__options")) return "options";
    if (e.id === "tt-pins-btn") return "pin";
    if (e.id === "tt-para-restart" || e.id === "tt-skip-sentence" || e.id === "tt-skip-para") return "para";
    if (e.id === "tt-read-btn") return "read";
    if (e.id === "tt-restart") return "restart";
    if (e.closest(".test-bar__runs")) return "run";
    if (e.matches("[role=radio], .mode-bar__opt")) return "choice";
    return "other";
  };
  const els = [...(bar ? bar.querySelectorAll("a, button, [role=radio]") : []), ...(row ? row.querySelectorAll("button") : [])];
  const seen = new Set();
  const out = [];
  for (const e of els) {
    if (seen.has(e) || !vis(e)) continue;
    seen.add(e);
    const r = e.getBoundingClientRect();
    const inRow = !!(row && row.contains(e));
    const name = (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    out.push({
      role: role(e),
      where: inRow ? "row" : actions && actions.contains(e) ? "right" : "left",
      label: e.id === "tt-back-link" ? (e.querySelector(".tt-back-link__label") || e).textContent.trim() : name,
      x: Math.round(r.left), r: Math.round(r.right),
    });
  }
  const br = bar ? bar.getBoundingClientRect() : { left: 0, right: 0 };
  const sum = document.getElementById("tt-mode-summary-text");
  const pick = document.getElementById("tt-mode-pick");
  return {
    controls: out,
    bar: { left: Math.round(br.left), right: Math.round(br.right) },
    /* The Mode button as a person sees it: the named button on a computer,
       the summary with its words on a phone (a long text's is the sliders
       alone, its name for a screen reader). */
    modeButton: !!((pick && vis(pick)) || (sum && sum.getBoundingClientRect().width > 8 && vis(sum.closest("button")))),
    plain: bar ? bar.getAttribute("data-plain") : null,
  };
}

const RANK = { back: 0, mode: 1, choice: 2, other: 2, options: 3, pin: 4, para: 5, read: 6, run: 7, restart: 8 };
let pass = 0, fail = 0;
const chk = (ok, name, why = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !why ? "" : "  -- " + why}`);
  ok ? pass++ : fail++;
};

const browser = await chromium.launch();
const errors = [];
for (const [w, h] of WIDTHS) {
  console.log(`\n## ${w} px`);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  for (const [name, query, kind, opt = {}] of TEXTS) {
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${name}: ${String(e.stack || e).slice(0, 300)}`));
    await p.goto(`${B}/practice/?${query}`, { waitUntil: "load" }).catch(() => {});
    await p.waitForFunction(() => { const b = document.getElementById("tt-bar"); return b && b.hasAttribute("data-plain"); }, null, { timeout: 15000 }).catch(() => {});
    /* The text, and with it the bar's last choices, settle. */
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(700);
    const got = await p.evaluate(collect);
    await p.close();
    const c = got.controls.filter((x) => x.where !== "row" && x.role !== "run");
    const order = (list) => list.map((x) => (x.role === "choice" ? x.label : x.role)).join(" | ");
    const left = c.filter((x) => x.where === "left");
    const right = c.filter((x) => x.where === "right");
    const row = got.controls.filter((x) => x.where === "row");
    console.log(`  ${name} [${kind}]  left: ${order(left)}  right: ${order(right)}${row.length ? `  row: ${order(row)}` : ""}`);

    /* A. No centered middle group. */
    const maxGap = w >= 1024 ? 200 : 110;
    let why = "";
    if (left.length) {
      const sorted = [...left].sort((a, b) => a.x - b.x);
      if (sorted[0].x - got.bar.left > 60) why = `the left cluster starts ${sorted[0].x - got.bar.left}px in`;
      for (let i = 1; i < sorted.length && !why; i++) if (sorted[i].x - sorted[i - 1].r > maxGap) why = `a gap of ${sorted[i].x - sorted[i - 1].r}px between ${sorted[i - 1].role} and ${sorted[i].role}`;
    }
    if (right.length) {
      const last = [...right].sort((a, b) => b.r - a.r)[0];
      if (got.bar.right - last.r > 40) why = why || `the right cluster ends ${got.bar.right - last.r}px short of the bar's edge`;
    }
    chk(!why && (c.length > 0 || got.controls.length > 0), `${name} ${w}: left and right clusters, none in the middle`, why || "no controls found");

    const has = (role) => got.controls.some((x) => x.role === role);
    /* B. Paragraph actions and Read. */
    if (kind !== "short") {
      const paras = got.controls.filter((x) => x.role === "para").length;
      chk(paras === 3, `${name} ${w}: Restart paragraph, Skip sentence and Skip paragraph`, `${paras} of 3`);
      if (kind === "long") chk(has("read"), `${name} ${w}: Read`);
    }
    if (opt.read) chk(has("read"), `${name} ${w}: Read`);
    /* C. The Mode button. */
    chk(kind === "short" ? got.modeButton : !got.modeButton, `${name} ${w}: ${kind === "short" ? "has" : "has no"} Mode button`, `modeButton ${got.modeButton}, bar data-plain ${got.plain}`);
    /* D. The back link. */
    const back = got.controls.find((x) => x.role === "back");
    if (opt.back) chk(!!back && opt.back.test(back.label), `${name} ${w}: back link "${back ? back.label : "none"}"`);
    if (back && !opt.title) chk(/^Back to [a-z]/.test(back.label), `${name} ${w}: back link label in the common case`, back.label);
    if (back && opt.title) chk(/^Back to /.test(back.label), `${name} ${w}: back link names the work`, back.label);
    /* E. The order, on a computer, where the bar is one row. */
    if (w >= 1024) {
      const ranked = [...c].sort((a, b) => a.x - b.x);
      let bad = "";
      for (let i = 1; i < ranked.length; i++) if (RANK[ranked[i].role] < RANK[ranked[i - 1].role]) bad = `${ranked[i].role} after ${ranked[i - 1].role}`;
      chk(!bad, `${name} ${w}: back, Mode, lengths, Options, Pin, paragraph actions, Read, Restart, in that order`, bad);
      chk(left.every((x) => RANK[x.role] <= RANK.pin) && right.every((x) => RANK[x.role] >= RANK.para), `${name} ${w}: Options and Pin on the left, the paragraph actions, Read and Restart on the right`, c.map((x) => `${x.role}:${x.where}`).join(" "));
    }
  }
  await ctx.close();
}
await browser.close();

chk(!errors.length, "no script error on any page", errors.slice(0, 3).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
