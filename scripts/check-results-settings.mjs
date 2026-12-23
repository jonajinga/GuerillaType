#!/usr/bin/env node
/* Settings > After a run > Results card, and its preview (the owner's
   report of December 9, 2026, from a phone in the dark theme).

   At 320, 390, 768 and 1440 px, light and dark:

     A. No name breaks inside a word: "Layout" and "Chart smoothing"
        stood one letter to a line beside a long list. At 390 px and
        wider every name is one line. A list shows its choice in full,
        never cut, and the lists' choices are short names (the detail
        is in the guide).
     B. A changed row has no dot or bullet before its name: Reset beside
        it is the mark, named for a screen reader.
     C. The parts list keeps its columns: with Raw speed and Consistency
        changed (each showing Reset), every part's up arrow, down arrow
        and switch stand at the same x as every other part's, and Reset
        never pushes them aside or wraps the name.
     D. The preview is the card, drawn by the card's own code
        (util/results-card-view.js, util/results-layout.js): the earned
        row with its marks, the actions, Details and its
        sections closed (What to train, Speed, Words, Earned, Missions, Run log),
        and none of the old card's parts. It holds no id.
     E. Every control changes the preview as it changes the card: each
        layout, each part's switch, a move, the top row's places and each
        section's switch.
     F. XP and Missed words are not parts (the owner, December 12, 2026:
        "XP belongs in the earned section of the results card and missed
        words belongs in the word section"): the parts list has neither,
        the preview's face has neither, its Earned section has the XP
        tally once, and its Words section has Missed words as 4/15, the
        words in its tooltip, on one line.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-results-settings.mjs
          (npm run results-settings; needs _site served) */
import { chromium, settingsAsBuilt } from "./lib/gate-browser.mjs";

settingsAsBuilt();
const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const browser = await chromium.launch();

async function open(w, theme) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/settings/after-a-run/#results-card", { waitUntil: "load" });
  await p.waitForSelector("#card-preview .results--preview .results__title", { timeout: 15000 });
  await p.waitForSelector("#card-preview .results__earned-line", { timeout: 15000 }).catch(() => {});
  return { ctx, p, errs };
}

/* Each row's name: words broken inside, lines, a mark before it, and its
   list's choice against the room it has. */
const rowsNow = (p) => p.evaluate(() => {
  const out = [];
  for (const row of document.querySelectorAll("#results-card .glist__row")) {
    const lab = row.querySelector(".glist__label");
    if (!lab || !row.getClientRects().length) continue;
    const broken = [];
    const walker = document.createTreeWalker(lab, NodeFilter.SHOW_TEXT);
    const tops = new Set();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement.closest(".visually-hidden")) continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(n.data))) {
        const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const rs = [...rg.getClientRects()].filter((x) => x.width > 0);
        if (new Set(rs.map((x) => Math.round(x.top))).size > 1) broken.push(m[0]);
        rs.forEach((x) => tops.add(Math.round(x.top)));
      }
    }
    /* A dot or bullet: a drawn pseudo-element of a dot's size (the row's
       hairline is 1 px tall and the width of the row), or a list marker. */
    const mark = (el, w) => {
      const cs = getComputedStyle(el, w);
      if (cs.content === "none" || cs.content === "normal") return false;
      if (w === "::marker") return true;
      const W = parseFloat(cs.width), H = parseFloat(cs.height);
      return (cs.content.replace(/"/g, "").trim() !== "") || (W > 1 && W <= 12 && H > 1 && H <= 12);
    };
    const sel = row.querySelector("select");
    let selCut = false, choice = "";
    if (sel) {
      choice = sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : "";
      const probe = document.createElement("span");
      const cs = getComputedStyle(sel);
      probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font}`;
      probe.textContent = choice;
      document.body.append(probe);
      const need = probe.getBoundingClientRect().width;
      probe.remove();
      const room = sel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      selCut = need > room + 1;
    }
    out.push({ name: [...lab.childNodes].filter((c) => !(c.classList && c.classList.contains("visually-hidden"))).map((c) => c.textContent).join("").trim(), broken, lines: tops.size, dot: mark(lab, "::before") || mark(row, "::before") || mark(row, "::marker"), selCut, choice, options: sel ? [...sel.options].map((o) => o.textContent) : null });
  }
  return out;
});

const SIZES = [[320, "light"], [320, "dark"], [390, "dark"], [390, "light"], [768, "light"], [1440, "light"], [1440, "dark"]];
for (const [w, theme] of SIZES) {
  console.log(`\nA to C. ${w} px, ${theme}`);
  const { ctx, p, errs } = await open(w, theme);
  /* Changes that show Reset: two places of the top row, and two parts.
     (Characters a minute is no part, so choosing it leaves the parts'
     switches as they were.) */
  await p.selectOption("#pref-cardHead3", "cpm");
  await p.selectOption("#pref-cardHead4", "errors");
  await p.click("label.toggle:has(#pref-cardShow-raw)");
  await p.waitForTimeout(250);
  const rows = await rowsNow(p);
  const broken = rows.filter((r) => r.broken.length);
  chk(broken.length === 0, `A. ${w} px ${theme}: no name breaks inside a word`, JSON.stringify(broken.map((r) => [r.name, r.broken])));
  if (w >= 390) {
    const two = rows.filter((r) => r.lines > 1);
    chk(two.length === 0, `A. ${w} px ${theme}: every name is one line`, JSON.stringify(two.map((r) => [r.name, r.lines])));
  }
  const cut = rows.filter((r) => r.selCut);
  chk(cut.length === 0, `A. ${w} px ${theme}: every list shows its choice in full`, JSON.stringify(cut.map((r) => [r.name, r.choice])));
  const lists = rows.filter((r) => r.name === "Layout" || r.name === "Chart smoothing");
  chk(lists.length === 2 && lists.every((r) => r.options.every((o) => !o.includes(":") && o.split(" ").length <= 2)), `A. ${w} px ${theme}: Layout and Chart smoothing offer short names`, JSON.stringify(lists.map((r) => r.options)));
  const dots = rows.filter((r) => r.dot);
  chk(dots.length === 0, `B. ${w} px ${theme}: no dot or bullet before any name, changed or not`, JSON.stringify(dots.map((r) => r.name)));
  const resets = await p.evaluate(() => ["pref-cardHead3", "pref-cardHead4", "pref-cardShow-raw"].map((id) => {
    const b = document.getElementById(id).closest(".settings__row").querySelector(".settings-reset");
    return b && b.getClientRects().length ? b.textContent.replace(/\s+/g, " ").trim() : "";
  }));
  chk(resets.every((t) => /^Reset .+ to its default$/.test(t)), `B. ${w} px ${theme}: each changed row has Reset, named for a screen reader`, JSON.stringify(resets));
  /* Consistency on as well: two parts with Reset. */
  await p.click("label.toggle:has(#pref-cardShow-consistency)");
  await p.waitForTimeout(250);
  const cols = await p.evaluate(() => [...document.querySelectorAll("#card-parts > .card-part")].map((r) => {
    const x = (el) => (el ? Math.round(el.getBoundingClientRect().left) : null);
    const [up, down] = r.querySelectorAll(".card-part__btn");
    const name = r.querySelector(".card-part__text");
    const rg = document.createRange(); rg.selectNodeContents(name.firstChild || name);
    const lines = new Set([...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size;
    const reset = r.querySelector(".settings-reset");
    const rr = reset && reset.getClientRects().length ? reset.getBoundingClientRect() : null;
    const row = r.getBoundingClientRect();
    return { part: r.dataset.part, up: x(up), down: x(down), sw: x(r.querySelector("label.toggle")), lines, reset: rr ? { right: Math.round(row.right - rr.right), inRow: rr.left >= row.left && rr.right <= row.right + 1 } : null };
  }));
  const same = (k) => new Set(cols.map((c) => c[k])).size === 1;
  chk(same("up") && same("down") && same("sw"), `C. ${w} px ${theme}: every part's arrows and switch stand in the same columns, Reset or not`, JSON.stringify(cols.map((c) => [c.part, c.up, c.down, c.sw])));
  const withReset = cols.filter((c) => c.reset);
  chk(withReset.length === 2 && withReset.every((c) => c.reset.inRow) && new Set(withReset.map((c) => c.reset.right)).size === 1, `C. ${w} px ${theme}: the two changed parts show Reset, inside the row, in one column`, JSON.stringify(withReset));
  if (w >= 390) chk(cols.every((c) => c.lines === 1), `C. ${w} px ${theme}: every part's name is one line`, JSON.stringify(cols.filter((c) => c.lines !== 1).map((c) => c.part)));
  chk(errs.length === 0, `${w} px ${theme}: no page errors`, errs.join(" | "));
  await ctx.close();
}

/* The preview, as the card. */
console.log("\nD to F. the preview");
for (const [w, theme] of [[390, "dark"], [1440, "light"]]) {
  const { ctx, p, errs } = await open(w, theme);
  const shape = () => p.evaluate(() => {
    const card = document.querySelector("#card-preview .results--preview");
    const vis = (el) => !!el && el.checkVisibility();
    return {
      layout: card.dataset.layout,
      title: card.querySelector(".results__head .results__title")?.dataset.measure || null,
      side: [...card.querySelectorAll(".results__head .results__side .results__metric")].map((m) => m.dataset.measure),
      numbers: [...card.querySelectorAll(".results__numbers .results__metric")].map((m) => m.dataset.measure),
      parts: [...card.querySelectorAll(".results__parts > *")].filter(vis).map((el) => el.dataset.part || el.dataset.partMade || "").filter(Boolean),
      earned: vis(card.querySelector(".results__head .results__earned-line")),
      marks: card.querySelectorAll(".results__head .results__earned-line svg").length,
      /* Details is closed, so a section counts while it is not hidden. */
      sections: [...card.querySelectorAll(".results__section")].filter((s) => !s.hidden).map((s) => s.querySelector(".results__section-title").textContent.trim()),
      open: card.querySelectorAll(".results__section[open], .results__details[open]").length,
      ids: document.querySelectorAll("#card-preview [id]").length,
      text: card.innerText,
      shown: [...card.querySelectorAll(".results__actions > *")].filter(vis).map((e) => (e.querySelector(".results__btn-label") || e).textContent.trim()),
      actions: [...card.querySelectorAll(".results__actions .results__btn-label")].map((e) => e.textContent.trim()),
    };
  });
  const st = await shape();
  chk(st.layout === "standard" && st.title === "speed" && JSON.stringify(st.side) === '["accuracy","raw","time"]' && JSON.stringify(st.parts) === '["actions","details"]',
    `D. ${w} px: a new profile's preview is the Standard card: the speed, accuracy, raw speed and time, the actions and Details`, JSON.stringify(st));
  chk(st.earned && st.marks >= 3, `D. ${w} px: with the earned row under the numbers, each figure beside its mark`, JSON.stringify([st.earned, st.marks]));
  chk(JSON.stringify(st.sections) === '["What to train","Speed","Words","Earned","Missions","Run log"]' && st.open === 0, `D. ${w} px: Details holds the card's sections, all closed`, JSON.stringify([st.sections, st.open]));
  chk(st.ids === 0, `D. ${w} px: the preview holds no id`, st.ids);
  chk(!/XP 1,240|Practice my mistakes\s*$/.test(st.text) && JSON.stringify(st.actions) === '["Next test","Share","Repeat","Practice my mistakes"]', `D. ${w} px: the actions are the card's, and nothing of the old preview is left`, JSON.stringify(st.actions));

  await p.selectOption("#pref-resultsCard", "minimal");
  await p.waitForTimeout(200);
  const mi = await shape();
  chk(mi.layout === "minimal" && JSON.stringify(mi.side) === '["accuracy"]' && JSON.stringify(mi.parts) === '["actions","details"]' && !mi.earned, `E. ${w} px: Minimal is the speed, accuracy, the actions and Details, with nothing of what was earned, as on the card`, JSON.stringify(mi));
  await p.selectOption("#pref-resultsCard", "everything");
  await p.waitForTimeout(200);
  const ev = await shape();
  chk(ev.layout === "everything" && JSON.stringify(ev.side) === '["accuracy","time","errors"]' && JSON.stringify(ev.numbers) === '["raw","consistency"]' && ["numbers", "actions", "details"].every((x) => ev.parts.includes(x)) && !ev.parts.some((x) => x === "xp" || x === "missed"),
    `E. ${w} px: Everything shows every part, as on the card`, JSON.stringify(ev));
  /* F. The measured speed in Earned, Missed words in Words, neither a part. */
  const xp = await p.evaluate(() => {
    const card = document.querySelector("#card-preview .results--preview");
    const earned = card.querySelector('.results__section[data-section="earned"]');
    const words = card.querySelector('.results__section[data-section="words"]');
    const missed = words && [...words.querySelectorAll(".results__row")].find((r) => (r.querySelector(".results__row-title") || {}).textContent === "Missed words");
    const fig = missed && missed.querySelector(".results__figure");
    return {
      rows: [...document.querySelectorAll("#card-parts .card-part")].map((r) => r.dataset.part),
      face: !!card.querySelector('.results__parts > [data-part="xp"], .results__parts > [data-part="missed"], .results__parts > * > .results__xp, .results__missed-word'),
      xpInEarned: earned ? earned.querySelectorAll('[data-tally="compass"], .results__figure').length : 0,
      xpElsewhere: [...card.querySelectorAll('[data-tally="compass"]')].filter((x) => !earned || !earned.contains(x)).length,
      fig: fig ? fig.textContent : "", tip: fig ? fig.getAttribute("data-tip") : "",
    };
  });
  chk(!xp.rows.includes("xp") && !xp.rows.includes("missed") && xp.rows.length === 9 && xp.rows.includes("earned") && !xp.face, `F. ${w} px: the measured speed change and Missed words are not parts, in the list or on the preview's face`, JSON.stringify(xp));
  chk(xp.xpInEarned === 1 && xp.xpElsewhere === 0, `F. ${w} px: the preview's Earned section says the measured speed once, and nothing else does`, JSON.stringify(xp));
  chk(xp.fig === "4/15" && /^4 of 15 words had a wrong key: which, their, every, might\.$/.test(xp.tip), `F. ${w} px: its Words section has Missed words, 4/15, the words in its tooltip`, JSON.stringify(xp));

  /* Each part's switch and a move. */
  for (const id of ["consistency", "actions", "details"]) {
    await p.click(`label.toggle:has(#pref-cardShow-${id})`);
    await p.waitForTimeout(150);
    const s = await shape();
    /* With the actions off, a phone keeps the first button alone. */
    const kept = id === "actions" && w === 390 ? s.shown.length === 1 && s.shown[0] === "Next test" : !s.parts.includes(id);
    chk(kept, `E. ${w} px: turning off ${id} takes it off the preview${id === "actions" && w === 390 ? ", all but the first button" : ""}`, JSON.stringify([s.parts, s.shown]));
    await p.click(`label.toggle:has(#pref-cardShow-${id})`);
    await p.waitForTimeout(150);
  }
  /* Details, moved up above the actions (with XP change and Missed
     words gone, Actions moved up lands among the numbers, which split
     round it, so Details is the part that shows a move plainly). */
  const before = (await shape()).parts;
  await p.click('#card-parts .card-part[data-part="details"] [data-move="-1"]');
  await p.waitForTimeout(150);
  const after = (await shape()).parts;
  chk(after.indexOf("details") === before.indexOf("details") - 1 && after.indexOf("details") < after.indexOf("actions"), `E. ${w} px: moving Details up moves it up the preview, above the actions`, JSON.stringify([before, after]));
  await p.selectOption("#pref-cardHead1", "errors");
  await p.waitForTimeout(150);
  chk((await shape()).title === "errors", `E. ${w} px: the first number of the top row is the preview's large one`);
  await p.click("label.toggle:has(#pref-cardSection-earned)");
  await p.waitForTimeout(150);
  chk(!(await shape()).sections.includes("Earned"), `E. ${w} px: a section turned off leaves the preview's Details`, JSON.stringify((await shape()).sections));
  chk(errs.length === 0, `${w} px: no page errors`, errs.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
