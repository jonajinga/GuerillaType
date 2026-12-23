#!/usr/bin/env node
/* check-fonts-layout: the typing fonts, your own font file, and the text
   layout settings (the owner's requests of 9 November 2026, "add as many
   fonts as you can" and "text layout settings: justified text, indents,
   line height").

     A. The registry: at least 90 fonts, each under an allowed license,
        in a group, every self-hosted part on the site, and the Settings
        list holds every one under its group, with Your font file.
     B. Find a font: the box narrows the list, says how many match, keeps
        the font in use, and Enter picks the first found.
     C. A font from this site downloads only when chosen, and only the
        parts the text needs (Adwaita Mono's Latin part for English, not
        its Cyrillic and Greek one); nothing is fetched for the default.
     D. While a monospaced font downloads (Bunny is answered empty here,
        so it never arrives), the text is drawn in a local face scaled to
        its width: an n is the chosen font's advance wide.
     E. The first paint: with the page's modules blocked, the early
        script in base.njk has already put the chosen font, size and
        layout on <html>.
     F. Your font file: a real font chosen in Settings is kept, picked,
        and types the practice page in it; a file that is not a font is
        refused with a sentence; Delete takes it away and the default
        comes back.
     G. Text layout on the practice page, every option at once: justify
        (every full line of a word test ends at the same edge), indent,
        line height, paragraph spacing, letter spacing; the cursor stays
        on its letter while typing, in a word test (with Inter, a
        proportional face, and mistakes typed in place of letters), a
        book page and the tape; the next words are still highlighted.
     H. The reader: justify, indent, the typing font for long texts, and
        its width; a poem keeps its own shape.
     I. A profile from before: none of it set, and nothing on <html>.
     J. One look while typing (the owner's answer 9 of 14 November
        2026): a book page, a quote and a poem on the practice page have
        no box and the test's font, size and column; a poem keeps its
        lines; the reader keeps EB Garamond. Font for books and long
        texts: "site" types them in the book face, EB Garamond, as in
        the reader; the default's choice in Settings is "test".
     K. A title of a work in italics looks so in every font: slanted in
        one with no italic of its own, such as the interface's, and in
        the true italic of one that has it. Nothing else is slanted or
        made bold by the browser (reset.css).

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-fonts-layout.mjs
          (npm run fonts-layout; needs _site served; OG_SKIP=1 is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import { existsSync, writeFileSync, mkdtempSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { TYPING_FONTS, GROUPS, selfParts } from "../src/assets/js/engine/typing-fonts.js";
import { confirmOk } from "./lib/confirm-ok.mjs";

const B = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };

/* ── A. the registry ── */
console.log("\n## A. The registry");
{
  const fonts = TYPING_FONTS.filter((f) => f.family);
  chk(fonts.length >= 90, `at least 90 typing fonts (${fonts.length})`);
  const bad = fonts.filter((f) => !["OFL-1.1", "Apache-2.0", "UFL-1.0"].includes(f.licence)).map((f) => f.id);
  chk(!bad.length, "every font is under the OFL, the Apache License or the Ubuntu Font Licence", bad.join(", "));
  const groups = new Set(GROUPS.map(([g]) => g));
  const noGroup = TYPING_FONTS.filter((f) => !groups.has(f.group)).map((f) => f.id);
  chk(!noGroup.length, "every font is in a group", noGroup.join(", "));
  const missing = TYPING_FONTS.flatMap((f) => selfParts(f).map((p) => p.url)).filter((u) => !existsSync(join("_site", u)));
  chk(!missing.length, "every self-hosted part is on the site", missing.join(", "));
  const ids = TYPING_FONTS.map((f) => f.id);
  chk(new Set(ids).size === ids.length, "no font is listed twice");
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));

async function setPrefs(prefs = {}, settings = {}) {
  if (!page.url().startsWith(B)) await page.goto(B + "/privacy/");
  await page.evaluate(async ([p, s]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => {
      prof.preferences = prof.preferences || {};
      prof.settings = prof.settings || {};
      for (const [k, v] of Object.entries(p)) { if (v === undefined) delete prof.preferences[k]; else prof.preferences[k] = v; }
      Object.assign(prof.settings, s);
      prof.settings.punctuation = false; prof.settings.numbers = false;
      return prof;
    });
  }, [prefs, settings]);
}
async function openPractice(url = "/practice/?mode=words&words=60") {
  await page.goto(B + url);
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await page.evaluate(() => document.fonts && document.fonts.ready);
}
/* Settings has mounted its controls once the changed count is written
   (settings-boot.js); before that, typing in the box does nothing. */
const settingsReady = () => page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
const LAYOUT_OFF = { textJustify: undefined, textIndent: undefined, lineHeight: undefined, paraGap: undefined, letterSpacing: undefined, readingFont: undefined, readerWidth: undefined };

/* ── B. find a font ── */
console.log("\n## B. Find a font in Settings");
await page.goto(B + "/settings/");
await page.waitForSelector("#pref-typingFont");
await settingsReady();
{
  const list = await page.evaluate(() => {
    const sel = document.getElementById("pref-typingFont");
    return { groups: [...sel.querySelectorAll("optgroup")].map((g) => g.label), ids: [...sel.options].map((o) => o.value) };
  });
  const want = TYPING_FONTS.map((f) => f.id);
  chk(want.every((id) => list.ids.includes(id)) && list.ids.includes("file"), "the list holds every font and Your font file", `${list.ids.length} options`);
  chk(GROUPS.every(([, label]) => list.groups.includes(label)), "under its groups", list.groups.join(" / "));
  await page.fill("#font-find", "serif");
  const found = await page.evaluate(() => {
    const sel = document.getElementById("pref-typingFont");
    const shown = [...sel.options].filter((o) => !o.hidden);
    return { n: shown.length, ok: shown.every((o) => /serif/i.test(o.textContent + " " + (o.dataset.find || "") + " " + (o.parentElement.label || "")) || o.value === sel.value), count: document.getElementById("font-find-count").textContent };
  });
  chk(found.n > 10 && found.n < 60 && found.ok, "\"serif\" leaves only serif fonts, and the one in use", `${found.n} shown`);
  chk(/^\d+ fonts match/.test(found.count), "and says how many", found.count);
  await page.fill("#font-find", "zzzz");
  chk(/No font matches/.test(await page.textContent("#font-find-count")), "a word nothing matches says so");
  await page.fill("#font-find", "opendys");
  await page.press("#font-find", "Enter");
  await page.waitForTimeout(200);
  const picked = await page.evaluate(async () => ({ v: document.getElementById("pref-typingFont").value, saved: (await import("/assets/js/profiles.js")).getActive().preferences.typingFont }));
  chk(picked.v === "opendyslexic" && picked.saved === "opendyslexic", "Enter picks the first font found, and saves it", JSON.stringify(picked));
  await page.fill("#font-find", "");
}

/* ── C. self-hosted fonts download only when chosen ── */
console.log("\n## C. A font from this site downloads only when chosen");
{
  const asked = [];
  page.on("request", (r) => { if (/\/assets\/fonts\/typing\//.test(r.url())) asked.push(r.url().replace(/^.*\/typing\//, "")); });
  await setPrefs({ typingFont: "jetbrains-mono", typingFontLocal: "", ...LAYOUT_OFF });
  await openPractice();
  chk(asked.length === 0, "the default font fetches nothing from the typing folder", asked.join(", "));
  await setPrefs({ typingFont: "adwaita-mono" });
  asked.length = 0;
  await openPractice();
  await page.waitForFunction(() => document.fonts.check('20px "Adwaita Mono GT"'), null, { timeout: 8000 }).catch(() => {});
  const fam = await page.evaluate(() => getComputedStyle(document.getElementById("tt-text")).fontFamily);
  chk(/Adwaita Mono GT/.test(fam), "Adwaita Mono is the typing font", fam.slice(0, 60));
  chk(asked.includes("adwaita-mono-latin.woff2") && !asked.includes("adwaita-mono-cg.woff2") && asked.every((u) => u.startsWith("adwaita-mono-")), "only its Latin part is fetched for English", asked.join(", "));
  await setPrefs({ typingFont: "maple-mono" });
  asked.length = 0;
  await openPractice();
  await page.waitForFunction(() => document.fonts.check('20px "Maple Mono GT"'), null, { timeout: 8000 }).catch(() => {});
  chk(asked.length === 1 && asked[0] === "maple-mono-all.woff2", "a whole-file font is one file", asked.join(", "));
  const loadedOk = await page.evaluate(() => [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Maple Mono GT" && f.status === "loaded"));
  chk(loadedOk, "and the browser loads it");
}

/* ── D. the scaled local stand-in ── */
console.log("\n## D. While a Bunny font downloads, a local face of its width");
{
  for (const id of ["martian-mono", "iosevka-charon-mono"]) {
    const row = TYPING_FONTS.find((f) => f.id === id);
    await setPrefs({ typingFont: id });
    await openPractice();
    const m = await page.evaluate(() => {
      const t = document.getElementById("tt-text");
      const c = [...t.querySelectorAll(".tt-char:not(.tt-char--space)")].slice(0, 40);
      const w = c.map((e) => e.getBoundingClientRect().width);
      return { fs: parseFloat(getComputedStyle(t).fontSize), w: w.reduce((a, b) => a + b, 0) / w.length, rules: (document.getElementById("gt-typing-fallback") || {}).textContent || "" };
    });
    const ratio = m.w / m.fs;
    chk(/size-adjust/.test(m.rules) && Math.abs(ratio - row.advance) < 0.02, `${row.family}: each letter is ${row.advance} of the size wide before it arrives`, ratio.toFixed(3));
  }
}

/* ── E. the first paint ── */
console.log("\n## E. The first paint has the font and layout");
{
  await setPrefs({ typingFont: "martian-mono", fontSize: 2.2, lineHeight: 2, textJustify: true });
  await openPractice();
  const p2 = await ctx.newPage();
  await p2.route(/\/assets\/js\/.*\.js/, (r) => r.abort());
  await p2.goto(B + "/privacy/");
  const early = await p2.evaluate(() => ({ font: document.documentElement.style.getPropertyValue("--font-typing"), size: document.documentElement.style.getPropertyValue("--fs-typing"), lh: document.documentElement.style.getPropertyValue("--text-lh"), j: document.documentElement.getAttribute("data-text-justify"), fb: !!document.getElementById("gt-typing-fallback") }));
  chk(/Martian Mono/.test(early.font) && early.size === "2.2rem" && early.lh === "2" && early.j === "on" && early.fb, "with no module run, <html> has the font, size, line height, justify and the scaled face", JSON.stringify(early).slice(0, 200));
  await p2.close();
  await setPrefs({ fontSize: undefined, lineHeight: undefined, textJustify: undefined });
}

/* ── F. your font file ── */
console.log("\n## F. Your font file");
{
  const dir = mkdtempSync(join(tmpdir(), "gt-font-"));
  const real = ["/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "_site/assets/fonts/typing/mononoki-all.woff2"].find((f) => existsSync(f));
  const fontFile = join(dir, "My Test Font." + real.split(".").pop());
  writeFileSync(fontFile, readFileSync(real));
  const junk = join(dir, "not-a-font.ttf");
  writeFileSync(junk, "this is not a font");
  await setPrefs({ typingFont: "jetbrains-mono" });
  await page.goto(B + "/settings/#own-font");
  await page.waitForSelector("#own-font-file", { state: "attached" });
  await settingsReady();
  await page.setInputFiles("#own-font-file", junk);
  await page.waitForFunction(() => /could not be read as a font/.test(document.getElementById("own-font-status").textContent), null, { timeout: 8000 }).catch(() => {});
  chk(/could not be read as a font\. Choose a WOFF2, WOFF, TTF or OTF file\./.test(await page.textContent("#own-font-status")), "a file that is not a font is refused, with what to do", await page.textContent("#own-font-status"));
  await page.setInputFiles("#own-font-file", fontFile);
  await page.waitForFunction(() => /is kept in this browser/.test(document.getElementById("own-font-status").textContent), null, { timeout: 8000 }).catch(() => {});
  const st = await page.evaluate(async () => ({ status: document.getElementById("own-font-status").textContent, sel: document.getElementById("pref-typingFont").value, saved: (await import("/assets/js/profiles.js")).getActive().preferences.typingFont, del: !document.getElementById("own-font-delete").hidden }));
  chk(/^My Test Font is kept in this browser\. It is your typing font\./.test(st.status) && st.sel === "file" && st.saved === "file" && st.del, "a font file is kept and picked", JSON.stringify(st));
  const inProfile = await page.evaluate(async () => JSON.stringify((await import("/assets/js/profiles.js")).getActive()).includes("My Test Font"));
  chk(!inProfile, "its name and bytes are not in the profile");
  await openPractice();
  await page.waitForFunction(() => [...document.fonts].some((f) => f.family.replace(/"/g, "") === "GT Your Font" && f.status === "loaded"), null, { timeout: 8000 }).catch(() => {});
  const used = await page.evaluate(() => ({ fam: getComputedStyle(document.getElementById("tt-text")).fontFamily, loaded: [...document.fonts].some((f) => f.family.replace(/"/g, "") === "GT Your Font" && f.status === "loaded"), id: document.documentElement.getAttribute("data-typing-font-id") }));
  chk(/^"?GT Your Font"?/.test(used.fam) && used.loaded && used.id === "file", "the practice page types in it", JSON.stringify(used).slice(0, 160));
  await page.goto(B + "/settings/#own-font");
  await page.waitForFunction(() => !document.getElementById("own-font-delete").hidden, null, { timeout: 8000 }).catch(() => {});
  await page.click("#own-font-delete");
  /* Deleting is for good, so the dialog asks for a typed word first. */
  await confirmOk(page);
  await page.waitForFunction(() => /deleted from this browser/.test(document.getElementById("own-font-status").textContent), null, { timeout: 8000 }).catch(() => {});
  const after = await page.evaluate(async () => ({ sel: document.getElementById("pref-typingFont").value, saved: (await import("/assets/js/profiles.js")).getActive().preferences.typingFont, rec: await (await import("/assets/js/own-font.js")).loadOwnFont((await import("/assets/js/profiles.js")).getActiveId()) }));
  chk(after.sel === "jetbrains-mono" && after.saved === "jetbrains-mono" && !after.rec, "Delete takes it away and the default font comes back", JSON.stringify({ ...after, rec: !!after.rec }));
}

/* ── G. text layout on the practice page ── */
console.log("\n## G. Text layout on the practice page, every option at once");
const LAYOUT = { textJustify: true, textIndent: 3, lineHeight: 2, paraGap: 2, letterSpacing: 0.05, highlightWord: "next2" };
/* Where the cursor is drawn against the letter it is on, after the
   glide is finished (check-caret-proportional says why). */
const probe = () => page.evaluate(() => {
  const cs = [...document.querySelectorAll("#tt-text .tt-char")];
  const caret = document.querySelector("#tt-text .tt-caret");
  const n = window.__tt.cursor;
  if (!caret || !cs[n]) return null;
  if (caret.getAnimations) caret.getAnimations().forEach((a) => { const t = a.effect && a.effect.getTiming(); if ("transitionProperty" in a || (t && t.iterations !== Infinity)) a.finish(); });
  const c = caret.getBoundingClientRect(), t = cs[n].getBoundingClientRect();
  return { dx: c.left - t.left, dy: c.top - t.top };
});
async function typeAlong(count, wrongEvery = 0) {
  const keys = await page.evaluate(() => window.__tt.target);
  let worst = 0, worstY = 0, samples = 0;
  const base = await probe();
  for (let i = 0; i < Math.min(count, keys.length - 1); i++) {
    const wrong = wrongEvery && i % wrongEvery === 2 && /[a-z]/i.test(keys[i]);
    await page.keyboard.type(wrong ? "i" : keys[i], { delay: 1 });
    const r = await probe();
    if (!r || !base) continue;
    samples++;
    if (Math.abs(r.dx - base.dx) > Math.abs(worst)) worst = r.dx - base.dx;
    if (Math.abs(r.dy - base.dy) > Math.abs(worstY)) worstY = r.dy - base.dy;
  }
  return { worst, worstY, samples };
}
{
  await setPrefs({ typingFont: "jetbrains-mono", indicateTypos: "replace", ...LAYOUT }, { caret: "line" });
  await openPractice("/practice/?mode=words&words=80");
  const look = await page.evaluate(() => {
    const t = document.getElementById("tt-text");
    const cs = getComputedStyle(t);
    const words = [...t.querySelectorAll(".tt-word")];
    const lines = new Map();
    for (const w of words) {
      const r = w.getBoundingClientRect();
      const y = Math.round(r.top);
      const last = [...w.querySelectorAll(".tt-char")].filter((c) => !c.classList.contains("tt-char--space")).pop();
      lines.set(y, Math.max(lines.get(y) || 0, last ? last.getBoundingClientRect().right : 0));
    }
    const ends = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, x]) => x);
    return { align: cs.textAlign, lh: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize), ls: parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize), gaps: t.querySelectorAll(".tt-gap").length, ends: ends.slice(0, -1).filter((x, i, a) => i < a.length) };
  });
  const visible = look.ends.slice(0, 2);
  chk(look.align === "justify" && look.gaps > 50, "a word test is justified, with a gap between words", `${look.align}, ${look.gaps} gaps`);
  chk(visible.length >= 2 && Math.max(...visible) - Math.min(...visible) < 1.5, "every full line ends at the same edge", visible.map((x) => x.toFixed(1)).join(" "));
  chk(Math.abs(look.lh - 2) < 0.01 && Math.abs(look.ls - 0.05) < 0.005, "line height 2 and letter spacing 0.05 em", `${look.lh.toFixed(2)}, ${look.ls.toFixed(3)}`);
  const hl = await page.evaluate(() => {
    const cur = document.querySelector("#tt-text .tt-word--current");
    const next = cur && cur.nextElementSibling && cur.nextElementSibling.nextElementSibling;
    return next ? getComputedStyle(next).backgroundColor : "";
  });
  chk(hl && hl !== "rgba(0, 0, 0, 0)", "the next words are still highlighted across the gaps", hl);
  await page.click("#tt-text").catch(() => {});
  const r = await typeAlong(140);
  chk(r.samples > 100 && Math.abs(r.worst) <= 2 && Math.abs(r.worstY) <= 2, "the cursor stays on its letter in a justified word test, over line ends", `worst ${r.worst.toFixed(1)}px, ${r.worstY.toFixed(1)}px down, ${r.samples} samples`);

  /* A proportional face, with mistakes typed in place of letters: each
     changes a word's width and so the room on its justified line. */
  await setPrefs({ typingFont: "inter" });
  await openPractice("/practice/?mode=words&words=80");
  await page.click("#tt-text").catch(() => {});
  const r2 = await typeAlong(140, 6);
  chk(r2.samples > 100 && Math.abs(r2.worst) <= 3 && Math.abs(r2.worstY) <= 2, "and in Inter, a proportional face, with mistakes that change a line's widths", `worst ${r2.worst.toFixed(1)}px, ${r2.worstY.toFixed(1)}px down`);

  await setPrefs({ typingFont: "jetbrains-mono", indicateTypos: "below" });
  await openPractice("/practice/?book=princess-of-mars&ch=1&page=0");
  const book = await page.evaluate(() => {
    const t = document.getElementById("tt-text");
    const ps = [...t.querySelectorAll(".tt-paragraph")];
    const p = ps[1] || ps[0];
    const fs = parseFloat(getComputedStyle(p).fontSize);
    const first = p.querySelector(".tt-char").getBoundingClientRect().left - p.getBoundingClientRect().left;
    return { n: ps.length, indent: first / fs, gap: parseFloat(getComputedStyle(p).marginBottom) / fs, align: getComputedStyle(t).textAlign };
  });
  chk(book.n > 1 && Math.abs(book.indent - 3) < 0.1 && Math.abs(book.gap - 2) < 0.01 && book.align === "justify", "a book page: each paragraph indented 3 em, 2 em after it, justified", JSON.stringify(book));
  await page.click("#tt-text").catch(() => {});
  const r3 = await typeAlong(160);
  chk(r3.samples > 100 && Math.abs(r3.worst) <= 2 && Math.abs(r3.worstY) <= 2, "the cursor stays on its letter in a book, across a paragraph's indent", `worst ${r3.worst.toFixed(1)}px, ${r3.worstY.toFixed(1)}px down`);

  await setPrefs({ tapeDisplay: true }, {});
  await openPractice("/practice/?mode=tape&duration=30");
  const tape = await page.evaluate(() => {
    const t = document.getElementById("tt-text");
    return { tape: t.classList.contains("tt-text--tape"), lines: new Set([...t.querySelectorAll(".tt-char")].slice(0, 80).map((c) => Math.round(c.getBoundingClientRect().top))).size };
  });
  chk(tape.tape && tape.lines === 1, "the tape stays one line", JSON.stringify(tape));
  await page.click("#tt-text").catch(() => {});
  const r4 = await typeAlong(60);
  chk(r4.samples > 40 && Math.abs(r4.worstY) <= 2, "and its cursor stays on the line", `${r4.worstY.toFixed(1)}px down`);
  await setPrefs({ tapeDisplay: undefined });
}

/* ── H. the reader ── */
console.log("\n## H. The reader");
{
  await setPrefs({ typingFont: "martian-mono", readingFont: "typing", readerWidth: "wide" });
  await page.goto(B + "/read/?book=princess-of-mars");
  await page.waitForSelector(".reader__p");
  const r = await page.evaluate(() => {
    const p = document.querySelector(".reader__para .reader__p");
    const text = document.querySelector(".reader__text");
    const cs = getComputedStyle(p);
    const fs = parseFloat(getComputedStyle(text).fontSize);
    return { align: cs.textAlign, indent: parseFloat(cs.textIndent) / fs, font: getComputedStyle(text).fontFamily, width: parseFloat(getComputedStyle(text).maxWidth) / fs, lh: parseFloat(getComputedStyle(text).lineHeight) / fs, gap: parseFloat(getComputedStyle(p.parentElement).marginBottom) / fs };
  });
  chk(r.align === "justify" && Math.abs(r.indent - 3) < 0.05 && Math.abs(r.lh - 2) < 0.01 && Math.abs(r.gap - 2) < 0.01, "a book in the reader: justified, indented, line height 2, 2 em after a paragraph", JSON.stringify(r));
  chk(/Martian Mono/.test(r.font) && Math.abs(r.width - 32) < 0.1, "in the typing font, 32 em wide", `${r.font.slice(0, 40)}, ${r.width}`);
  const poemId = await page.evaluate(async () => { const d = await (await fetch("/data/poems.json")).json(); const list = Array.isArray(d) ? d : d.poems || Object.values(d); return list[0] && (list[0].id || list[0].slug); }).catch(() => null);
  if (poemId) {
    await page.goto(B + `/read/?poem=${poemId}`);
    await page.waitForSelector(".reader__text");
    const poem = await page.evaluate(() => { const p = document.querySelector(".reader__p, .reader__line"); return p ? { align: getComputedStyle(p).textAlign, indent: getComputedStyle(p).textIndent } : null; });
    chk(poem && poem.align !== "justify" && (poem.indent === "0px" || parseFloat(poem.indent) < 0), "a poem keeps its own shape", JSON.stringify(poem));
  }
}

/* ── I. a profile from before ── */
console.log("\n## I. A profile from before");
{
  await setPrefs({ typingFont: "jetbrains-mono", ...LAYOUT_OFF, highlightWord: undefined, indicateTypos: undefined });
  await page.evaluate(() => { try { localStorage.removeItem("tt:look"); } catch {} });
  await openPractice();
  const none = await page.evaluate(() => {
    const r = document.documentElement;
    return ["--text-lh", "--text-para-gap", "--text-indent", "--text-ls", "--reader-cols"].filter((k) => r.style.getPropertyValue(k)).concat(["data-text-justify", "data-text-indent", "data-reading-font"].filter((a) => r.hasAttribute(a)))
      .concat(document.querySelectorAll("#tt-text .tt-gap").length ? ["gaps"] : []);
  });
  chk(!none.length, "nothing of the text layout is set, and the words have no gaps", none.join(", "));
  const lh = await page.evaluate(() => { const t = document.getElementById("tt-text"); return parseFloat(getComputedStyle(t).lineHeight) / parseFloat(getComputedStyle(t).fontSize); });
  chk(Math.abs(lh - 1.55) < 0.01, "and the line height is the page's own 1.55", lh.toFixed(3));
}

/* ── J. one look while typing ── */
console.log("\n## J. One look while typing");
{
  await setPrefs({ typingFont: "jetbrains-mono", ...LAYOUT_OFF });
  const look = () => page.evaluate(() => {
    const t = document.getElementById("tt-text"), cs = getComputedStyle(t), col = t.parentElement.getBoundingClientRect();
    const r = t.getBoundingClientRect();
    const ch = t.querySelector(".tt-char");
    const lines = new Set([...t.querySelectorAll(".tt-char")].map((c) => Math.round(c.getBoundingClientRect().top))).size;
    return { reader: t.classList.contains("tt-text--reader"), border: cs.borderTopWidth, pad: cs.paddingLeft, font: getComputedStyle(ch).fontFamily.split(",")[0].replace(/["']/g, "").trim(), size: cs.fontSize, left: Math.round(r.left - col.left), width: Math.round(r.width), colWidth: Math.round(col.width), clipped: t.scrollHeight > t.clientHeight + 1, lines, paras: t.querySelectorAll(".tt-paragraph").length, joined: t.querySelectorAll(".tt-paragraph--joined").length };
  });
  await openPractice();
  const test = await look();
  for (const [name, url] of [["a book page", "/practice/?book=princess-of-mars&ch=0&page=0"], ["a quote", "/practice/?mode=quote&quote=daily"], ["a poem", "/practice/?mode=poem&pid=p-blake-tyger&from=poem"]]) {
    await openPractice(url);
    const l = await look();
    chk(l.reader && l.border === "0px" && l.pad === "0px", `${name}: no box`, JSON.stringify(l));
    chk(l.font === test.font && l.size === test.size, `${name}: the test's font and size`, `${l.font} ${l.size}, the test's ${test.font} ${test.size}`);
    chk(l.left === test.left && l.width === test.width && !l.clipped, `${name}: the test's column, shown in full`, JSON.stringify({ left: l.left, width: l.width, test: [test.left, test.width], clipped: l.clipped }));
    /* The Tyger is six stanzas of four lines: each line its own block. */
    if (name === "a poem") chk(l.paras >= 24, "a poem keeps its lines", JSON.stringify({ paras: l.paras, joined: l.joined }));
  }
  /* The reader is untouched. */
  await page.goto(B + "/read/?book=princess-of-mars");
  await page.waitForSelector(".reader__p");
  const rf = await page.evaluate(() => getComputedStyle(document.querySelector(".reader__text")).fontFamily);
  chk(/EB Garamond/.test(rf.split(",")[0]), "the reader keeps EB Garamond", rf.slice(0, 40));
  /* "site": the book face while typing, EB Garamond, as in the reader. */
  await setPrefs({ readingFont: "site" });
  await openPractice("/practice/?book=princess-of-mars&ch=0&page=0");
  const site = await look();
  chk(/^EB Garamond/.test(site.font) && site.border === "0px", "Font for books and long texts set to EB Garamond: the book page in EB Garamond, with no box", JSON.stringify(site));
  await page.goto(B + "/read/?book=princess-of-mars");
  await page.waitForSelector(".reader__p");
  const rs = await page.evaluate(() => getComputedStyle(document.querySelector(".reader__text")).fontFamily);
  chk(/EB Garamond/.test(rs.split(",")[0]), "and the reader in EB Garamond", rs.slice(0, 40));
  await setPrefs({ readingFont: undefined });
  await page.goto(B + "/settings/");
  await page.waitForSelector("#pref-readingFont");
  await settingsReady();
  const sel = await page.evaluate(() => { const s = document.getElementById("pref-readingFont"); return { value: s.value, options: [...s.options].map((o) => o.value), labels: [...s.options].map((o) => o.textContent.trim()) }; });
  chk(sel.value === "test" && sel.options.join() === "test,site,typing" && sel.labels.join("|") === "As in a test|EB Garamond|Typing font, all", "Settings shows the new default, with EB Garamond and the typing font in the reader to choose", JSON.stringify(sel));
}

console.log("\n## K. A title in italics looks so");
{
  /* The letters themselves, not the style asked for: a font with no italic
     draws them upright while font-style still says italic. In a browser of
     its own, since the sections above answer for some font files. */
  const own = await browser.newContext(), p = await own.newPage();
  const slant = async (font, tag) => {
    await p.evaluate(([f, t]) => { document.body.innerHTML = `<div id="k" style="position:absolute;left:20px;top:20px;padding:12px;background:#fff;color:#000"><${t} id="kt">HILlF</${t}></div>`; const e = document.getElementById("k"); e.style.font = "48px/1.2 serif"; e.style.fontFamily = f; }, [font, tag]);
    await p.evaluate(() => document.fonts.ready);
    const shot = async (style) => { await p.evaluate((s) => { document.getElementById("kt").style.fontStyle = s; }, style); await p.evaluate(() => document.fonts.ready); return (await p.locator("#k").screenshot()).toString("base64"); };
    /* A stand-in for the font may be on no such computer: that load may fail. */
    await p.evaluate((f) => Promise.allSettled([document.fonts.load(`48px ${f}`, "HILlF"), document.fonts.load(`italic 48px ${f}`, "HILlF")]).then(() => true), font);
    return await shot("italic") !== await shot("normal");
  };
  await p.goto(B + "/about/");
  const [sans, book] = await p.evaluate(() => { const s = getComputedStyle(document.documentElement); return [s.getPropertyValue("--font-sans").trim(), s.getPropertyValue("--font-serif").trim()]; });
  for (const t of ["cite", "em", "i"]) chk(await slant(sans, t) && await p.evaluate(() => /Inter/.test(getComputedStyle(document.getElementById("kt")).fontFamily.split(",")[0])), `<${t}> is slanted in the interface's font`);
  chk(await slant(book, "cite"), "and in the reading font, by its own italic");
  chk(await p.evaluate(() => { const f = getComputedStyle(document.getElementById("kt")).fontFamily; return /EB Garamond/.test(f.split(",")[0]) && [...document.fonts].some((x) => /EB Garamond/.test(x.family) && x.style === "italic" && x.status === "loaded"); }), "whose italic file is the one drawn");
  chk(!(await slant(sans, "span")), "a word that is no title and no stress is not slanted by the browser");
  chk(await p.evaluate(() => { const s = getComputedStyle(document.body); return s.fontSynthesisWeight === "none" && s.fontSynthesisSmallCaps === "none" && s.fontSynthesisStyle === "none"; }), "and the page still draws no bold, no small capitals, and no slant of its own");
  await own.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
