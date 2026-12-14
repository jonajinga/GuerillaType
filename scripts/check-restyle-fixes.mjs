#!/usr/bin/env node
/* Five narrow design-rule violations a verifier found in task/tga-restyle
   (handoffs/tga-restyle-verify.md, findings F5-F9), fixed in
   task/tga-restyle-fixes. No other gate owns these pages' CSS: the obvious
   home (check-content-style.mjs) is off-limits here because a sibling
   branch (task/tga-restyle-copy) is still changing it, so this is a small
   dedicated gate rather than an edit to that one.

   F5 -- .site-brand__sub (nav.css) was hard-coded to .66rem (10.6px). The
   brief's floor is 14px, with one named exception: eyebrows at .75rem
   uppercase. This element already reads as an eyebrow (uppercase, wide
   tracking, muted colour) so it must match that exception EXACTLY, not
   just "under 14 but not too under" -- a fix that moved it to, say,
   .8rem would dodge a bare ">=14 or bust" check while still not being an
   eyebrow by the codebase's own definition (see .eyebrow in
   typography.css, which this gate reads to derive the exact numbers
   rather than hard-coding them a second time).
   Since the new header (31 October 2026, plans/app.md decision 6) there
   is no subtitle at all: the mark and the name only. What F5 guarded,
   small text in the header below the floor, now holds for the name: at
   least 14px, sentence case, weight 600 or more, not tracked out. Since
   the owner's look-round of 15 November 2026 the owner's line, "Power to
   the typists", sits under the name from 768 px: in the muted ink, at
   the site's floor of 12px (plans/quiet.md, section 3) and no smaller,
   in sentence case and not tracked out, and hidden from screen readers,
   since the link's name is its aria-label.

   F6 -- .btn--small (buttons.css) was hard-coded to .85rem (13.6px),
   below the floor outright (not an eyebrow). Must be >=14px.

   F7 -- .saved-item__how on /custom/ ("Segments"/"Chapters") had no
   font-family and inherited the page's serif default. Must be Inter.
   Those labels went with the cards (release 482, rows on /texts/); the
   row's own quiet words, the size under the title, are held to Inter in
   their place.

   F8 -- .saved-item__sample ("SAMPLE" badge) on /texts/ had a solid
   --fg-2 fill. It was then an outline; since the flat look of 31
   October 2026 (plans/app.md, decision 3) it is a chip: a quiet fill
   that differs from the card, readable text, and no outline.

   F9 -- /settings/: #profile-select and #theme-builder-paste carried a
   --bg-2 fill no sibling control has. Must be transparent, matching
   #set-language etc.

   Plus the settings hint that named a font no longer served ("Inter /
   Lora" -> whatever is actually served).

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-restyle-fixes.mjs
   (needs _site served; OG_SKIP=1 build is fine, this touches no OG code) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

const browser = await chromium.launch();
const THEMES = ["light", "dark"];

// ── A. the eyebrow, gone from the last page that had one ─────────
/* The guide lost its eyebrow on 31 October 2026 (headings keep only
   titles), and the book page its on 1 November 2026. The thanks wall,
   the last page that kept one as this gate's reference, lost it in the
   quiet sweep (plans/quiet.md, section 7, stream G): a page title is the
   title alone, with one sentence under it. Nothing is left to compare F5
   against, and F5 no longer needs it (the header has no subtitle). */
console.log("\nA. no eyebrow over the thanks wall's title");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/thanks-wall/", { waitUntil: "domcontentloaded" });
  const got = await p.evaluate(() => ({ eyebrow: !!document.querySelector("main .eyebrow, main .section-label"), title: !!document.querySelector("main .page-title h1") }));
  chk(!got.eyebrow && got.title, "the thanks wall has a page title and no eyebrow", JSON.stringify(got));
  await ctx.close();
}

for (const theme of THEMES) {
  console.log(`\nB. / and /practice/ -- ${theme} theme`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);

  for (const path of ["/", "/practice/"]) {
    const p = await ctx.newPage();
    p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));
    await p.goto(B + path, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(150);

    const sub = await p.evaluate(() => {
      const el = document.querySelector(".site-brand__name");
      if (!el) return null;
      const cs = getComputedStyle(el);
      const line = document.querySelector(".site-brand__line");
      const ls = line && getComputedStyle(line);
      return { gone: !document.querySelector(".site-brand__sub"), fontSize: cs.fontSize, fontWeight: cs.fontWeight, textTransform: cs.textTransform, letterSpacing: cs.letterSpacing,
        line: line && { text: line.textContent, shown: line.getClientRects().length > 0, size: parseFloat(ls.fontSize), color: ls.color, muted: (() => { const t = document.createElement("span"); t.style.color = "var(--fg-2)"; document.body.append(t); const c = getComputedStyle(t).color; t.remove(); return c; })(), hidden: line.getAttribute("aria-hidden"), transform: ls.textTransform, tracked: parseFloat(ls.letterSpacing) / parseFloat(ls.fontSize) } };
    });
    chk(!!sub && sub.gone, `${path} [${theme}] F5: the header has the name and no old subtitle (decision 6)`);
    const ln = sub && sub.line;
    chk(!!ln && ln.text === "Power to the typists" && ln.shown && ln.size >= 12 && ln.size <= 12.5 && ln.color === ln.muted && ln.hidden === "true" && ln.transform === "none" && !(ln.tracked > 0.02),
      `${path} [${theme}] F5: under the name, the owner's line at 12px in the muted ink, hidden from screen readers (look-round, 15 November 2026)`, JSON.stringify(ln));
    if (sub) {
      chk(parseFloat(sub.fontSize) >= 14, `${path} [${theme}] F5: the name is at least 14px`, sub.fontSize);
      // Sentence case since 31 October 2026 (plans/app.md, decision 3).
      chk(sub.textTransform === "none", `${path} [${theme}] F5: the name is in sentence case`, sub.textTransform);
      chk(parseFloat(sub.fontWeight) >= 600, `${path} [${theme}] F5: the name is at least weight 600`, sub.fontWeight);
      const ls = parseFloat(sub.letterSpacing) / parseFloat(sub.fontSize);
      chk(!(ls > 0.02), `${path} [${theme}] F5: the name is not tracked out`, `${(ls || 0).toFixed(3)}em`);
    }

    const btnSmall = await p.evaluate(() => {
      const els = [...document.querySelectorAll(".btn--small")].filter((e) => e.offsetParent !== null);
      return els.map((e) => ({ fontSize: parseFloat(getComputedStyle(e).fontSize), text: e.textContent.trim().slice(0, 30) }));
    });
    if (btnSmall.length === 0) {
      console.log(`  (skip)  ${path} [${theme}] no visible .btn--small on this page`);
    }
    for (const b of btnSmall) {
      chk(b.fontSize >= 14, `${path} [${theme}] F6: .btn--small "${b.text}" is >=14px`, `${b.fontSize}px`);
    }
    await p.close();
  }
  await ctx.close();
}

for (const theme of THEMES) {
  console.log(`\nC. /texts/ -- ${theme} theme`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  /* The sample row is drawn by the page's module, which on a busy
     machine can take longer than a fixed pause; wait for it (the checks
     below still require it). */
  await p.waitForSelector(".saved-item__size", { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(150);
  // The sample is offered in the list (no upload needed): confirm it is
  // there before trusting a null/empty read.
  const hows = await p.evaluate(() => [...document.querySelectorAll(".saved-item__size")].map((el) => {
    const cs = getComputedStyle(el);
    return { family: cs.fontFamily, text: el.textContent.trim() };
  }));
  chk(hows.length > 0, `/texts/ [${theme}] at least one .saved-item__size line is on the page (the sample row)`, `${hows.length} found`);
  for (const h of hows) {
    const firstFace = h.family.split(",")[0].replace(/["']/g, "").trim();
    chk(/^Inter( GT)?$/.test(firstFace),
      `/texts/ [${theme}] F7: .saved-item__size "${h.text}" renders in Inter, not serif`, h.family);
  }

  const samples = await p.evaluate(() => [...document.querySelectorAll(".saved-item__sample")].map((el) => {
    const cs = getComputedStyle(el);
    const card = el.closest(".saved-item");
    const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const lum = (c) => { const v = rgb(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const a = lum(cs.color), b = lum(cs.backgroundColor);
    return { bg: cs.backgroundColor, cardBg: card ? getComputedStyle(card).backgroundColor : "", ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      borderWidth: cs.borderTopWidth, borderColor: cs.borderTopColor, text: el.textContent.trim() };
  }));
  chk(samples.length > 0, `/texts/ [${theme}] at least one .saved-item__sample badge is on the page`, `${samples.length} found`);
  for (const s of samples) {
    chk(s.bg !== "rgba(0, 0, 0, 0)" && s.bg !== s.cardBg, `/texts/ [${theme}] F8: .saved-item__sample "${s.text}" has a fill of its own`, `${s.bg} on ${s.cardBg}`);
    chk(s.ratio >= 4.5, `/texts/ [${theme}] F8: and its text is readable on it`, `${s.ratio.toFixed(2)}:1`);
    chk(parseFloat(s.borderWidth) === 0 || s.borderColor === "rgba(0, 0, 0, 0)",
      `/texts/ [${theme}] F8: and it has no outline`, `${s.borderWidth} ${s.borderColor}`);
  }
  await p.close();
  await ctx.close();
}

for (const theme of THEMES) {
  console.log(`\nD. /settings/ -- ${theme} theme`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));
  await p.goto(B + "/settings/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(150);

  const bg = await p.evaluate((ids) => Object.fromEntries(ids.map((id) => {
    const el = document.getElementById(id);
    return [id, el ? getComputedStyle(el).backgroundColor : "MISSING"];
  })), ["profile-select", "theme-builder-paste", "theme-builder-name", "set-language", "set-layout", "pref-typingFont", "set-caret"]);
  /* Since 31 October 2026 every field carries the flat look's tinted fill
     (plans/app.md, decision 3). What F9 guards is unchanged: these two
     fields look like their siblings. */
  /* A list is the value of a grouped-list row now (plans/quiet.md,
     decision 3), with no fill of its own, and a field you type in keeps
     the tinted fill. So #profile-select is held to the other lists, and
     #theme-builder-paste to the fields you type in. */
  chk(bg["theme-builder-name"] !== "rgba(0, 0, 0, 0)", `/settings/ [${theme}] sanity: a field you type in (#theme-builder-name) has the field fill, so the fill is a real signal here`, bg["theme-builder-name"]);
  chk(bg["profile-select"] === bg["set-language"], `/settings/ [${theme}] F9: #profile-select looks like the other lists (#set-language)`, bg["profile-select"]);
  chk(bg["theme-builder-paste"] === bg["theme-builder-name"], `/settings/ [${theme}] F9: #theme-builder-paste has the same fill as the other fields you type in`, bg["theme-builder-paste"]);

  /* The sentence left the Settings page for the guide with the other
     hints (plans/quiet.md, decision 3); what it must say is unchanged. */
  const hint = ((await import("node:fs")).readFileSync(new URL("../src/_includes/partials/guide/typing-fonts.md", import.meta.url), "utf8").match(/[^.]*The rest of the site stays in[^.]*\./) || [""])[0];
  chk(hint.length > 0, `/guide/ [${theme}] the typing-font sentence is present`, hint.slice(0, 80));
  chk(!/Lora/i.test(hint), `/settings/ [${theme}] the hint no longer names a font that isn't served`, hint);
  chk(/EB Garamond/i.test(hint), `/settings/ [${theme}] the hint names the font actually served`, hint);

  await p.close();
  await ctx.close();
}

await browser.close();

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
