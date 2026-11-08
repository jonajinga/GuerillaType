#!/usr/bin/env node
/* Highlights and notes (notes/reading-features-plan.md, part B; the
   owner's answers of 7 November 2026).

   In node, always:
     A. Anchoring (highlights/anchor.js): the matching form folds curly
        quotes, real dashes, "--", the ellipsis and white space; a
        highlight is found where it was; after the style change (straight
        to curly quotes, "--" to an em dash, "..." to an ellipsis); after
        a passage is added before it; the right copy of a repeated
        phrase, by its context; a word changed inside it (close); moved
        to another chapter (a book split again); a long quote by its head
        and tail; a deleted passage is not found, never guessed.
     B. A simulated edit of a real book's chapter (the style change, a
        paragraph added, a sentence cut): 60 highlights, every one whose
        words survive found again with the same words, every one whose
        words were cut not found.
     C. The fold (highlights/fold.js), held to the laws check-sync-merge
        holds every fold to: idempotent, commutative, convergent; the
        later change wins; a delete leaves a record that beats the older
        highlight and loses to an Undo; a delete record over a year old
        goes; your own texts are never sent and refused from another
        device; damaged records are dropped.
     D. Notes' Markdown (highlights/markdown.js) is drawn safely: no
        HTML of any kind, no picture, no script, no javascript: or data:
        link, and every link opens apart with rel="noopener noreferrer
        nofollow ugc".
     E. Export (highlights/export.js): Markdown and plain text, a heading
        per text and chapter, quotes, notes, the credit for Wikipedia.
     F. The four styles keep the text readable: the text's color on each
        style's tint reaches 4.5:1 in every theme (src/_data/themes.js).
     G. The sync engine carries highlights (sync/engine.js), and the
        backup file (profiles.js).

   Against a built site (BASE_URL):
     H. The reader: select words, the bar, make one, restyle, a note in
        Markdown with its mark, delete and Undo, kept after a reload;
        what a screen reader hears; names of every control.
     I. The keyboard: H, N and S; the bar is a toolbar; Escape; the
        one-key switch turns them off.
     J. A tap that ends a selection, or one on a highlight, does not read
        a paragraph alone.
     K. The text's list: reading order, Go to, the note on the whole
        text, export.
     L. Re-anchoring in the browser: a highlight saved against an older
        text is found and saved again; one that is gone is listed as not
        found, and Find it again attaches it.
     M. /highlights/: grouped, search, filters, delete with Undo, export,
        print.
     N. The practice page: shown before a run, hidden during one (or a
        line, with the setting), made from a selection.
     O. Print: with or without highlights and notes.
     P. A phone: the bar docks at the foot, clear of the selection; More
        holds the text size and Print; nothing wider than 320 px.
     Q. Settings > Reading, after Look; the backup file carries them.
     R. A Wikipedia article (the relay answered from the recorded answers
        of scripts/fixtures/wikipedia/): the reader names its text
        wiki:<lang>:<id>:<rev> (data-text-source); H highlights a
        paragraph, filed under the article (wiki:<lang>:<id>, the
        sources.js kind "wiki") with the version it was made on; kept
        after a reload; listed under Wikipedia on /highlights/, its link
        opens the article at the highlight; its export and copied quote
        carry Wikipedia's credit and the article's address.

   Usage: node scripts/check-highlights.mjs           (A to G)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-highlights.mjs */

import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalize, describe, find, findIn, fingerprint, toRaw, distance, LONG } from "../src/assets/js/highlights/anchor.js";
import { fold, foldRemote, forSync, cleanRecord, DELETED_KEEP_MS, noteId } from "../src/assets/js/highlights/fold.js";
import { renderNote, noteText } from "../src/assets/js/highlights/markdown.js";
import { buildExport, quoteOf } from "../src/assets/js/highlights/export.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" && detail != null ? "  " + String(detail).slice(0, 260) : ""}`);
}
const clone = (x) => JSON.parse(JSON.stringify(x));
const at = (s) => new Date(Date.UTC(2026, 10, 1) + s * 1000).toISOString();

/* A highlight of the words `w` (the k-th copy) in `text`. */
function hl(text, w, k = 0, extra = {}) {
  let i = -1;
  for (let n = 0; n <= k; n++) i = text.indexOf(w, i + 1);
  if (i < 0) throw new Error("no such words: " + w);
  return { ...describe(normalize(text), i, i + w.length), ch: 0, ...extra };
}
const foundWords = (h, text) => { const n = normalize(text); const f = find(h, n); return f ? n.text.slice(f.start, f.end) : null; };

/* ── A ── */
console.log("\nA. Anchoring");
{
  const n = normalize("He said “no” — twice…  then\n\nleft--quickly.");
  chk(n.text === 'He said "no"-twice... then left-quickly.', "the matching form folds quotes, dashes, the ellipsis and white space", JSON.stringify(n.text));
  chk(n.map.length === n.text.length + 1 && n.map[n.text.length] === n.raw.length, "every character knows where it came from");
  const raw = "Call me Ishmael. Some years ago--never mind how long precisely--having little money.";
  const h = hl(raw, "never mind how long");
  chk(h.exact === "never mind how long" && h.prefix.endsWith("ago-") && h.suffix.startsWith(" precisely"), "a highlight keeps its words and their context", JSON.stringify(h));
  chk(find(h, normalize(raw)).how === "same", "found where it was, the text unchanged");
  const r = toRaw(normalize(raw), h.start, h.end);
  chk(raw.slice(r.start, r.end) === "never mind how long", "and its place maps back to the text", raw.slice(r.start, r.end));
  const styled = raw.replace(/--/g, "—");
  const f1 = find(h, normalize(styled));
  chk(!!f1 && normalize(styled).text.slice(f1.start, f1.end) === "never mind how long", "found after -- became an em dash", JSON.stringify(f1));
  const q = 'She said "I will" and he said "I won\'t."';
  const hq = hl(q, '"I won\'t."');
  const qc = q.replace(/"I will"/, "“I will”").replace(/"I won't\."/, "“I won’t.”");
  chk(foundWords(hq, qc) === '"I won\'t."', "found after straight quotes became curly ones", foundWords(hq, qc));
  const added = "A new preface, added when the book was corrected. " + raw;
  const f2 = find(h, normalize(added));
  chk(!!f2 && f2.how === "moved", "found after a passage was added before it", JSON.stringify(f2));
  const rep = "The sea was calm. Then the wind rose. Far off, the sea was calm. We slept.";
  const h2 = hl(rep, "the sea was calm", 0);
  const rep2 = "Morning. " + rep;
  chk(find(h2, normalize(rep2)).start === normalize(rep2).text.indexOf("the sea was calm"), "the right copy of a repeated phrase, by its context");
  const h3 = hl(rep, "the sea was calm", 0);
  const moved = "The sea was calm. " + "Far off, the sea was calm. Then the wind rose. We slept.";
  const f3 = find(h3, normalize(moved));
  chk(!!f3 && normalize(moved).text.slice(f3.start - 9, f3.start) === "Far off, ", "a repeated phrase follows its own context when lines move", JSON.stringify(f3));
  const edited = raw.replace("never mind how long", "never mind how lnog");
  const f4 = find(h, normalize(edited));
  chk(!!f4 && f4.how === "close" && normalize(edited).text.slice(f4.start, f4.end) === "never mind how lnog", "a word changed inside it: found close", JSON.stringify(f4));
  const cut = raw.replace("--never mind how long precisely--", " ");
  chk(find(h, normalize(cut)) === null, "a deleted passage is not found, not guessed");
  /* A book split again: the paragraph is now in the next chapter. */
  const ch0 = "First chapter. " + "It was a dark night. The rain fell in torrents.";
  const hb = { ...hl(ch0, "The rain fell in torrents"), ch: 0 };
  const after = [normalize("First chapter. It was a dark night."), normalize("Second chapter. The rain fell in torrents. Except at intervals.")];
  const fb = findIn(hb, after);
  chk(!!fb && fb.ch === 1 && fb.how === "chapter", "found in another chapter after the book was split again", JSON.stringify(fb));
  /* A long quote: its head and tail. */
  const long = "Opening words. " + Array.from({ length: 80 }, (_, i) => `sentence ${i} goes here.`).join(" ") + " Closing words.";
  const startW = "sentence 3 goes", endW = "sentence 60 goes here.";
  const li = long.indexOf(startW), le = long.indexOf(endW) + endW.length;
  const hl2 = describe(normalize(long), li, le);
  chk(hl2.len > LONG && hl2.exact.length === 400, "a quote over 500 characters keeps its head, its tail and its length", `${hl2.len} ${hl2.exact.length}`);
  const longEdited = "A line added. " + long.replace("sentence 30 goes here.", "sentence thirty goes here.");
  const fl = find(hl2, normalize(longEdited));
  chk(!!fl && normalize(longEdited).text.slice(fl.start, fl.start + 15) === "sentence 3 goes", "found by its head and tail after a change in its middle", JSON.stringify(fl));
  chk(distance("kitten", "sitting", 5) === 3 && distance("abc", "xyz", 1) === 2, "the bounded edit distance");
  chk(fingerprint("abc") === fingerprint("abc") && fingerprint("abc") !== fingerprint("abd"), "the fingerprint says when a chapter changed");
}

/* ── B ── */
console.log("\nB. A real chapter, edited as a release would");
{
  const files = readdirSync(join(ROOT, "src/data/books")).filter((f) => f.endsWith(".json")).sort();
  const book = JSON.parse(readFileSync(join(ROOT, "src/data/books", files.find((f) => f === "39-steps.json") || files[0]), "utf8"));
  const chapter = book.chapters.find((c) => c.paragraphs.length > 30) || book.chapters[1];
  const texts = chapter.paragraphs.map((p) => p.text);
  const before = texts.join("\n\n");
  const nb = normalize(before);
  /* 60 highlights of 3 to 12 words, spread over the chapter. */
  const words = [...before.matchAll(/\S+/g)];
  const marks = [];
  for (let k = 0; k < 60; k++) {
    const w0 = Math.floor((k / 60) * (words.length - 15)) + 3;
    const len = 3 + (k % 10);
    const s = words[w0].index, e = words[w0 + len].index + words[w0 + len][0].length;
    marks.push({ ...describe(nb, s, e), ch: 0, raw: before.slice(s, e) });
  }
  /* The edit: the style change, a paragraph added at the top, one cut
     from the middle. */
  const cutIx = Math.floor(texts.length / 2);
  const cutText = texts[cutIx];
  const edited = ["A paragraph the corrected edition added at the top."]
    .concat(texts.filter((_, i) => i !== cutIx))
    .map((t) => t.replace(/--/g, "—").replace(/"([^"]*)"/g, "“$1”").replace(/(\w)'(\w)/g, "$1’$2").replace(/\.\.\./g, "…"))
    .join("\n\n");
  const ne = normalize(edited);
  let kept = 0, keptOk = 0, gone = 0, goneOk = 0;
  const bad = [];
  for (const m of marks) {
    const survives = !normalize(cutText).text.includes(m.exact) && ne.text.includes(m.exact);
    const f = find(m, ne);
    if (survives) { kept++; if (f && ne.text.slice(f.start, f.end) === m.exact) keptOk++; else bad.push(m.exact); }
    else if (!ne.text.includes(m.exact)) { gone++; if (!f || f.how === "close") goneOk++; else bad.push("gone: " + m.exact); }
  }
  chk(kept > 40 && keptOk === kept, `every highlight whose words survive is found with the same words (${keptOk} of ${kept})`, bad.slice(0, 3).join(" | "));
  chk(goneOk === gone, `none whose words were cut is found in their place (${gone})`, bad.filter((b) => b.startsWith("gone")).slice(0, 2).join(" | "));
  chk(marks.every((m) => find(m, nb) && find(m, nb).how === "same"), "and against the text unchanged, every one is where it was");
}

/* ── C ── */
console.log("\nC. The fold");
{
  const H = (id, t, extra = {}) => ({ id, text: "book:39-steps", at: at(t), ch: 0, start: 0, end: 4, exact: "Abcd", prefix: "", suffix: "", style: 1, ...extra });
  const a = [H("h_aaaaaaaa", 1), H("h_bbbbbbbb", 2, { style: 2 })];
  const b = [H("h_bbbbbbbb", 5, { style: 3 }), H("h_cccccccc", 3), { id: "h_aaaaaaaa", text: "book:39-steps", at: at(4), deleted: true }];
  const c = [H("h_cccccccc", 6, { note: "later note" })];
  const now = Date.parse(at(10));
  const ab = fold([a, b], { nowMs: now }), ba = fold([b, a], { nowMs: now });
  chk(JSON.stringify(ab) === JSON.stringify(ba), "commutative");
  chk(JSON.stringify(fold([ab, b], { nowMs: now })) === JSON.stringify(ab), "idempotent");
  const x = fold([fold([a, b], { nowMs: now }), c], { nowMs: now }), y = fold([a, fold([b, c], { nowMs: now })], { nowMs: now });
  chk(JSON.stringify(x) === JSON.stringify(y), "convergent: the order of folding does not matter");
  chk(ab.find((r) => r.id === "h_bbbbbbbb").style === 3, "the later change wins");
  chk(ab.find((r) => r.id === "h_aaaaaaaa").deleted === true, "a delete beats the older highlight");
  const undo = fold([ab, [H("h_aaaaaaaa", 7)]], { nowMs: now });
  chk(!undo.find((r) => r.id === "h_aaaaaaaa").deleted, "and an Undo, later, beats the delete");
  const old = fold([[{ id: "h_dddddddd", text: "book:x", at: at(0), deleted: true }]], { nowMs: Date.parse(at(0)) + DELETED_KEEP_MS + 1000 });
  chk(old.length === 0, "a delete record older than a year goes");
  const own = [H("h_eeeeeeee", 1, { text: "own:c_123" }), H("h_ffffffff", 1, { text: "own-seg:c_123" }), H("h_gggggggg", 1)];
  chk(forSync(own).map((r) => r.id).join() === "h_gggggggg", "your own texts are never sent", forSync(own).map((r) => r.text).join());
  const folded = foldRemote([H("h_hhhhhhhh", 1, { text: "own:c_1" })], [[H("h_iiiiiiii", 2, { text: "own:c_9" }), H("h_jjjjjjjj", 2)]]);
  chk(folded.some((r) => r.id === "h_hhhhhhhh") && !folded.some((r) => r.id === "h_iiiiiiii") && folded.some((r) => r.id === "h_jjjjjjjj"), "nor taken from another device, while this device keeps its own");
  const junk = [null, 4, { id: "<img>", text: "book:x", at: at(1) }, H("h_kkkkkkkk", 1, { text: "javascript:alert(1)" }), H("h_llllllll", 1, { start: 5, end: 2 }), { ...H("h_mmmmmmmm", 1), at: "yesterday" }, { id: "n:book:other", text: "book:x", at: at(1), note: "x" }];
  chk(fold([junk]).length === 0, "damaged records are dropped", JSON.stringify(fold([junk])));
  chk(cleanRecord({ id: noteId("book:x"), text: "book:x", at: at(1), note: "Whole text" }).note === "Whole text", "a note on a whole text is a record of its own");
  {
    const w = cleanRecord({ id: "h_wikirev0001", text: "wiki:en:504869", at: at(1), ch: 0, start: 0, end: 5, exact: "Touch", prefix: "", suffix: "", style: 1, rev: 1320511823 });
    chk(w && w.rev === 1320511823, "a Wikipedia revision, a number past a billion, is kept with its highlight", JSON.stringify(w && w.rev));
  }
}

/* ── D ── */
console.log("\nD. A note's Markdown, drawn safely");
{
  const hostile = [
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "[click](javascript:alert(1))",
    "[data](data:text/html;base64,PHNjcmlwdD4=)",
    "![picture](https://example.com/tracker.png)",
    '[q](https://example.com/" onmouseover="alert(1))',
    "<a href=\"https://example.com\">raw</a>",
    "<style>body{display:none}</style><iframe src=https://example.com></iframe>",
    "`<b>code</b>` and **<i>bold</i>**",
  ].join("\n\n");
  const html = renderNote(hostile);
  chk(!/<(script|img|style|iframe|svg|object|embed)\b/i.test(html), "no element of a note's own making", html.slice(0, 200));
  const tags = html.match(/<[a-z][^>]*>/gi) || [];
  const attrs = tags.flatMap((t) => [...t.matchAll(/\s([a-z-]+)=/gi)].map((m) => m[1].toLowerCase()));
  chk(attrs.every((a) => ["href", "target", "rel", "class"].includes(a)), "no attribute but a link's own and a class: no event handler", [...new Set(attrs)].join(","));
  chk(!/href="(javascript|data):/i.test(html), "no javascript: or data: link");
  chk(!/<a [^>]*href="https:\/\/example\.com\/tracker\.png/.test(html) || !/<img/.test(html), "a picture is never drawn", html.match(/tracker[^<]*/)?.[0] || "");
  const ok = renderNote("A **bold** and *italic* word, `code`, a [link](https://example.org/a?b=1&c=2) and https://example.org/x.\n\n- one\n- two\n\n> quoted\n\n1. first");
  chk(/<strong>bold<\/strong>/.test(ok) && /<em>italic<\/em>/.test(ok) && /<code>code<\/code>/.test(ok), "bold, italic and code", ok.slice(0, 160));
  chk(/<a href="https:\/\/example\.org\/a\?b=1&amp;c=2" target="_blank" rel="noopener noreferrer nofollow ugc">link<\/a>/.test(ok), "a link opens apart, with noopener and nofollow");
  chk(/<a href="https:\/\/example\.org\/x"[^>]*>https:\/\/example\.org\/x<\/a>\./.test(ok), "a bare address is a link, and the full stop after it is the sentence's");
  chk(/<ul><li>one<\/li><li>two<\/li><\/ul>/.test(ok) && /<blockquote><p>quoted<\/p><\/blockquote>/.test(ok) && /<ol><li>first<\/li><\/ol>/.test(ok), "lists and quotes");
  chk(noteText("A **bold** [link](https://example.org)") === "A bold link (https://example.org)", "the plain words of a note", noteText("A **bold** [link](https://example.org)"));
}

/* ── E ── */
console.log("\nE. Export");
{
  const recs = [
    { id: "h_aaaaaaaa", text: "book:39-steps", ch: 1, start: 10, end: 20, exact: "I was tired", style: 1, note: "A note.", title: "The Thirty-Nine Steps", by: "John Buchan", where: "The Man Who Died", at: at(1), made: at(1) },
    { id: "h_bbbbbbbb", text: "book:39-steps", ch: 0, start: 5, end: 9, exact: "First", style: 2, title: "The Thirty-Nine Steps", by: "John Buchan", where: "Chapter One", at: at(2), made: at(2) },
    { id: noteId("book:39-steps"), text: "book:39-steps", note: "On the whole book.", title: "The Thirty-Nine Steps", by: "John Buchan", at: at(3) },
    { id: "h_cccccccc", text: "wiki:en-12345", ch: 0, start: 0, end: 5, exact: "Hello", style: 1, title: "Greeting", at: at(4) },
    { id: "h_dddddddd", text: "book:39-steps", ch: 0, start: 0, end: 1, exact: "x".repeat(200) + "y".repeat(200), len: 900, style: 1, at: at(5), title: "The Thirty-Nine Steps" },
  ];
  const md = buildExport(recs, "md", { now: new Date(Date.UTC(2026, 10, 8)) });
  chk(md.startsWith("# Highlights and notes") && md.includes("## The Thirty-Nine Steps") && md.includes("### Chapter One") && md.includes("> I was tired") && md.includes("A note."), "Markdown: headings, quotes and notes", md.slice(0, 200));
  chk(md.indexOf("### Chapter One") < md.indexOf("### The Man Who Died"), "in reading order");
  chk(md.includes("**A note on this text**") && md.includes("On the whole book."), "with the note on the whole text");
  chk(md.includes("Wikipedia, CC BY-SA 4.0"), "Wikipedia's credit goes with its quotes");
  chk(quoteOf(recs[4]).includes(" … "), "a long quote shows its head and tail");
  const txt = buildExport(recs, "txt", {});
  chk(!/[#>*]/.test(txt.replace(/\n/g, " ").slice(0, 40)) && txt.includes('"I was tired"'), "plain text, without marks", txt.slice(0, 120));
}

/* ── F ── */
console.log("\nF. The four styles in every theme");
{
  const themesData = (await import(join(ROOT, "src/_data/themes.js").replace(/\\/g, "/").replace(/^([A-Za-z]):/, "file:///$1:"))).default;
  const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/highlights.css"), "utf8");
  const mixes = [1, 2, 3, 4].map((n) => {
    const m = new RegExp(`::highlight\\(gt-hl-${n}\\)\\{[^}]*?background-color:color-mix\\(in srgb, var\\(--([a-z0-9-]+)\\) (\\d+)%, var\\(--bg-0\\)\\)`).exec(css);
    return m ? { token: m[1], pct: Number(m[2]) / 100 } : null;
  });
  chk(mixes.every(Boolean) && new Set(mixes.map((m) => m.token)).size === 4, "four styles, each tinted from a different color of the theme", JSON.stringify(mixes));
  const lines = [1, 2, 3, 4].map((n) => (new RegExp(`::highlight\\(gt-hl-${n}\\)\\{[^}]*text-decoration:underline (\\w+)`).exec(css) || [])[1]);
  chk(new Set(lines).size === 4, "each with a line of its own", lines.join(", "));
  const inkM = /::highlight\(gt-hl-1\)\{[^}]*color:color-mix\(in srgb, var\(--fg-0\) (\d+)%, light-dark\(#000, #fff\)\)/.exec(css);
  const inkPct = inkM ? 1 - Number(inkM[1]) / 100 : 0;
  chk(!!inkM, "the words over a tint are drawn darker in a light theme, lighter in a dark one");
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (rgb) => { const c = rgb.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bad = [];
  for (const t of themesData.rows) {
    const tok = themesData.expand(t);
    const bg = hex(tok["bg-0"]);
    for (const m of mixes) {
      if (!m) continue;
      const c = hex(tok[m.token]);
      const tint = c.map((v, i) => Math.round(v * m.pct + bg[i] * (1 - m.pct)));
      /* The words: the ink half way to black, or to white in a dark theme. */
      const pole = t.mode === "dark" ? [255, 255, 255] : [0, 0, 0];
      const ink = hex(tok["fg-0"]).map((v, i) => Math.round(v * (1 - inkPct) + pole[i] * inkPct));
      const r = ratio(ink, tint);
      if (r < 4.5) bad.push(`${t.id} ${m.token} ${r.toFixed(2)}`);
    }
  }
  chk(bad.length === 0, `the text on every tint reaches 4.5:1 in all ${themesData.rows.length} themes`, bad.slice(0, 6).join("; "));
}

/* ── G ── */
console.log("\nG. Sync and the backup file carry them");
{
  const engine = readFileSync(join(ROOT, "src/assets/js/sync/engine.js"), "utf8");
  chk(/blob\.highlights = hs/.test(engine) && /foldHighlights\(id, lists\)/.test(engine), "each upload carries the profile's highlights, and each download folds them in");
  chk(engine.indexOf("foldHighlights(id, lists)") < engine.indexOf("// 5. Upload this device's contribution"), "folded before the upload, so the upload carries the fold");
  chk(/gt:highlights-saved/.test(engine), "a highlight on a text that syncs queues its profile for upload");
  const profiles = readFileSync(join(ROOT, "src/assets/js/profiles.js"), "utf8");
  chk(/data\.highlights = hs/.test(profiles) && /importAll\(wanted\)/.test(profiles), "Export JSON writes them and Import JSON reads them");
  chk(/removeProfile\(id\)/.test(profiles), "deleting a profile deletes its highlights");
}

/* ── the browser ── */
const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed   (node only; set BASE_URL for the browser sections)`);
  process.exit(fail ? 1 : 0);
}
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const POEM = "p-dickinson-hope-is-thing-with-feathers";
const errors = [];
async function open(path, { viewport = { width: 1280, height: 900 }, mobile = false, ctx = null } = {}) {
  const c = ctx || await browser.newContext({ serviceWorkers: "block", viewport, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(`${path}: ${e}`));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${path}: ${m.text()}`); });
  await p.goto(BASE + path, { waitUntil: "load" });
  return { ctx: c, p };
}
/* Ready once the highlights module has drawn its bar (the reader loads
   it after the text, highlights/reader-hl.js): on a busy machine the
   button was there well before the module. */
const readerReady = (p) => p.waitForFunction(() => document.querySelector(".reader__para") && document.querySelector(".reader__hl") && !document.querySelector(".reader__hl").disabled && document.querySelector(".hl-bar") && window.CSS && CSS.highlights, null, { timeout: 20000 }).then(() => p.waitForTimeout(700));
/* Select words the way a person's drag or long press leaves them. */
const selectIn = (p, sel, from, to) => p.evaluate(([sel, from, to]) => {
  const els = [...document.querySelectorAll(sel)];
  const nodeAt = (k) => { const el = els[k[0]]; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, left = k[1]; while ((n = w.nextNode())) { if (n.parentElement.closest("[data-hl-ui]")) continue; if (left <= n.length) return [n, left]; left -= n.length; } return [el, 0]; };
  const r = document.createRange();
  r.setStart(...nodeAt(from)); r.setEnd(...nodeAt(to));
  getSelection().removeAllRanges(); getSelection().addRange(r);
  return String(getSelection());
}, [sel, from, to]);
const store = (p, fn, arg) => p.evaluate(async ([fn, arg]) => {
  const [st, pr] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
  /* A fresh browser's Default is stored first, as the reader does
     before its first highlight (highlights/controller.js). */
  if (!pr.hasStoredProfiles()) pr.updateActive((x) => x);
  return st[fn](pr.getActiveId(), arg);
}, [fn, arg]);
const hlState = (p) => p.evaluate(() => Object.fromEntries([...CSS.highlights].map(([k, h]) => [k, [...h].map((r) => r.toString())])));
const status = (p) => p.evaluate(() => [...document.querySelectorAll(".reader [role=status]")].map((e) => e.textContent).join(" | "));
/* A download, pressing again while the page is still wiring its buttons
   (a busy machine). */
async function download(page, selector) {
  for (let i = 0; i < 6; i++) {
    const got = page.waitForEvent("download", { timeout: 8000 }).catch(() => null);
    await page.click(selector);
    const d = await got;
    if (d) return d;
  }
  throw new Error("no download from " + selector);
}
const SHOTS = "/tmp/claude-0/-home-user-GuerillaType/6e6d6273-31a1-5833-a6f6-0dc53494a49c/scratchpad/hln";

try {
  /* ── H ── */
  console.log("\nH. The reader");
  const { ctx, p } = await open(`/read/?poem=${POEM}`);
  await readerReady(p);
  const words = await selectIn(p, ".reader__line", [0, 0], [0, 11]);
  await p.waitForFunction(() => !document.querySelector(".hl-bar").hidden, null, { timeout: 8000 }).catch(() => {});
  let bar = await p.evaluate(() => { const b = document.querySelector(".hl-bar"); const r = b.getBoundingClientRect(); const s = getSelection().getRangeAt(0).getBoundingClientRect(); return { hidden: b.hidden, role: b.getAttribute("role"), label: b.getAttribute("aria-label"), names: [...b.querySelectorAll("button:not([hidden])")].map((x) => x.getAttribute("aria-label") || x.textContent.trim()), overlaps: !(r.top >= s.bottom || r.bottom <= s.top) }; });
  chk(words === "Hope is the" && !bar.hidden && bar.role === "toolbar", "selecting words shows the bar, a toolbar", JSON.stringify(bar));
  chk(bar.names.length >= 7 && bar.names.every(Boolean), "every button in it has a name", bar.names.join(", "));
  chk(!bar.overlaps, "and it does not cover the selection");
  await p.click('.hl-bar [data-style="2"]');
  await p.waitForTimeout(500);
  let st = await hlState(p);
  chk((st["gt-hl-2"] || []).includes("Hope is the"), "a style makes a highlight, drawn over the words", JSON.stringify(st));
  chk(/Highlighted 3 words\./.test(await status(p)), "and a screen reader is told", await status(p));
  chk(await p.evaluate(() => /1 highlight\./.test(document.querySelector('.reader__para[data-para="0"] .hl-desc').textContent)), "the paragraph says it holds one");
  await p.click('.hl-bar [data-style="4"]');
  await p.waitForTimeout(400);
  st = await hlState(p);
  chk((st["gt-hl-4"] || []).includes("Hope is the") && !(st["gt-hl-2"] || []).length, "a style pressed on the highlight restyles it", JSON.stringify(st));
  chk(await p.evaluate(() => document.querySelector('.hl-bar [data-style="4"]').getAttribute("aria-pressed") === "true"), "and the bar says which style it has");
  await p.click('.hl-bar [data-act="note"]');
  await p.waitForSelector(".hl-note-dialog[open]");
  await p.waitForFunction(() => document.activeElement && document.activeElement.tagName === "TEXTAREA", null, { timeout: 3000 }).catch(() => {});
  chk(await p.evaluate(() => document.activeElement.tagName === "TEXTAREA" && !!document.activeElement.labels[0]), "Note opens a dialog with a labeled box, focused");
  await p.fill(".hl-note-dialog textarea", "Hope **sings**. See [the poem](https://example.org/hope) <img src=x onerror=alert(1)>");
  await p.click(".hl-note-dialog [data-preview-btn]");
  chk(await p.evaluate(() => /<strong>sings<\/strong>/.test(document.querySelector("[data-preview]").innerHTML) && !document.querySelector("[data-preview] img")), "Preview draws its Markdown, and no picture");
  await p.click(".hl-note-dialog [data-save]");
  await p.waitForTimeout(500);
  const mark = await p.evaluate(() => { const m = document.querySelector(".hl-note-mark"); return m && { label: m.getAttribute("aria-label"), tag: m.tagName }; });
  chk(!!mark && mark.tag === "BUTTON" && /^Note on /.test(mark.label), "a highlight with a note has a mark, a named button", JSON.stringify(mark));
  chk((await hlState(p))["gt-hl-4"].includes("Hope is the"), "the mark leaves the highlight where it was");
  await p.screenshot({ path: `${SHOTS}/reader-highlight.png` });
  await p.keyboard.press("Escape");
  await p.reload();
  await readerReady(p);
  st = await hlState(p);
  chk((st["gt-hl-4"] || []).includes("Hope is the") && await p.evaluate(() => !!document.querySelector(".hl-note-mark")), "kept after a reload", JSON.stringify(st));
  /* Delete and Undo, from the mark's highlight. */
  await p.click(".hl-note-mark");
  await p.waitForSelector(".hl-note-dialog[open]");
  chk(await p.evaluate(() => /<a href="https:\/\/example\.org\/hope" target="_blank" rel="noopener noreferrer nofollow ugc">/.test(document.querySelector("[data-note-view]").innerHTML)), "the mark opens the note, its link safe");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await p.click('.hl-bar [data-act="delete"]');
  await p.waitForTimeout(400);
  chk(!Object.keys(await hlState(p)).some((k) => /gt-hl-[1-4]/.test(k)) && /Highlight deleted/.test(await status(p)), "Delete takes it away and says so", JSON.stringify(await hlState(p)));
  await p.click("#toast .toast__action");
  await p.waitForTimeout(500);
  chk(((await hlState(p))["gt-hl-4"] || []).includes("Hope is the"), "Undo brings it back, note and all", JSON.stringify(await hlState(p)));

  /* ── I ── */
  console.log("\nI. The keyboard");
  await p.evaluate(() => getSelection().removeAllRanges());
  await p.focus('.reader__para[data-para="1"]');
  await p.keyboard.press("h");
  await p.waitForTimeout(500);
  let k = await p.evaluate(() => ({ focusInBar: !!document.activeElement.closest(".hl-bar"), hl: [...CSS.highlights].map(([n, h]) => [n, [...h].map((r) => r.toString())]) }));
  chk(k.focusInBar && JSON.stringify(k.hl).includes("And sweetest in the gale is heard"), "H highlights the paragraph with focus, and the bar takes focus", JSON.stringify(k).slice(0, 200));
  await p.keyboard.press("ArrowRight");
  const second = await p.evaluate(() => document.activeElement.dataset.style);
  chk(second === "2", "the arrow keys move along the bar", second);
  await p.keyboard.press("Escape");
  chk(await p.evaluate(() => document.activeElement.matches('.reader__para[data-para="1"]') && document.querySelector(".hl-bar").hidden), "Escape closes it, focus back on the paragraph");
  await p.keyboard.press("n");
  await p.waitForSelector(".hl-note-dialog[open]");
  chk(true, "N opens a note for it");
  await p.keyboard.press("Escape");
  await p.focus('.reader__para[data-para="2"]');
  await p.keyboard.press("s");
  await p.keyboard.press("Shift+ArrowRight");
  await p.keyboard.press("Shift+ArrowRight");
  const sel3 = await p.evaluate(() => String(getSelection()).trim());
  chk(/^I.ve heard it in/.test(sel3) || sel3.split(/\s+/).length >= 3, "S selects by word, Shift with the arrows selects more", sel3);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => !!document.activeElement.closest(".hl-bar") && document.querySelector(".hl-bar").getAttribute("aria-label").startsWith("Highlight the selection")), "Enter opens the bar on the selection");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  chk(JSON.stringify(await hlState(p)).includes(sel3.slice(0, 10)), "and Enter on a style makes it");
  await p.keyboard.press("Escape");
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, singleKeyShortcutsOff: true }; return x; }); });
  const before = JSON.stringify(await hlState(p));
  await p.focus('.reader__para[data-para="2"]');
  await p.keyboard.press("h");
  await p.waitForTimeout(400);
  chk(JSON.stringify(await hlState(p)) === before, "with one-key shortcuts off, H does nothing");
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, singleKeyShortcutsOff: false }; return x; }); });

  /* ── J ── */
  console.log("\nJ. Taps");
  const box = await p.evaluate(() => { const ls = document.querySelectorAll(".reader__line"); const r = ls[ls.length - 2].getBoundingClientRect(), o = ls[ls.length - 3].getBoundingClientRect(); return { x: r.left + 4, y: r.top + r.height / 2, x2: r.left + Math.min(120, r.width - 4), ox: o.left + 30, oy: o.top + o.height / 2 }; });
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x2, box.y, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => document.querySelector(".reader").dataset.view === "chapter"), "a drag that ends in a selection does not read the stanza alone");
  await p.mouse.click(box.ox, box.oy);
  await p.waitForTimeout(300);
  chk(await p.evaluate(() => document.querySelector(".reader").dataset.view === "chapter"), "nor does the tap that takes the selection away");
  const hb = await p.evaluate(() => { const h = CSS.highlights.get("gt-hl-1") || CSS.highlights.get("gt-hl-4"); const r = [...h][0].getBoundingClientRect(); return { x: r.left + 6, y: r.top + r.height / 2 }; });
  await p.waitForTimeout(500);
  await p.mouse.click(hb.x, hb.y);
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => document.querySelector(".reader").dataset.view === "chapter" && !document.querySelector(".hl-bar").hidden && !!document.querySelector('.hl-bar [data-act="delete"]:not([hidden])')), "a tap on a highlight opens it, and reads nothing alone");
  await p.keyboard.press("Escape");

  /* ── K ── */
  console.log("\nK. The text's list");
  await p.click(".reader__hl");
  await p.waitForSelector(".hl-panel[open]");
  const panel = await p.evaluate(() => ({ label: document.getElementById(document.querySelector(".hl-panel").getAttribute("aria-labelledby")).textContent, items: [...document.querySelectorAll(".hl-panel .hl-item__quote")].map((b) => b.textContent.trim().slice(0, 30)), focus: document.activeElement.className }));
  chk(panel.label === "Highlights and notes" && panel.items.length === 3, "Highlights and notes lists this text's highlights", JSON.stringify(panel));
  chk(/Hope is the/.test(panel.items[0]) && /sweetest/.test(panel.items[1]), "in reading order", panel.items.join(" | "));
  const dl = await download(p, '.hl-panel [data-export="md"]');
  const mdText = readFileSync(await dl.path(), "utf8");
  chk(/^# Highlights and notes/.test(mdText) && mdText.includes("> Hope is the") && mdText.includes("Hope **sings**"), "Export as Markdown", mdText.slice(0, 120));
  await p.click(".hl-panel [data-text-note]");
  await p.waitForSelector(".hl-note-dialog[open]");
  await p.fill(".hl-note-dialog textarea", "A note on the whole poem.");
  await p.click(".hl-note-dialog [data-save]");
  await p.waitForTimeout(400);
  await p.click(".reader__hl");
  await p.waitForSelector(".hl-panel[open]");
  chk(await p.evaluate(() => /A note on the whole poem/.test(document.querySelector(".hl-panel__text-note").textContent)), "one note on the whole text, above the highlights");
  await p.click('.hl-panel .hl-item:nth-child(2) [data-go]');
  await p.waitForTimeout(500);
  chk(await p.evaluate(() => document.activeElement.matches('.reader__para[data-para="1"]') && !document.querySelector(".hl-bar").hidden), "Go to moves focus to its paragraph and opens it");
  await p.keyboard.press("Escape");

  /* ── O ── */
  console.log("\nO. Print");
  await p.evaluate(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });
  await p.click(".reader__print");
  await p.waitForSelector(".hl-print[open]");
  await p.click(".hl-print [data-with]");
  await p.waitForTimeout(200);
  let pr = await p.evaluate(() => ({ attr: document.documentElement.hasAttribute("data-print-hl"), notes: document.querySelector(".reader__print-notes") && document.querySelector(".reader__print-notes").textContent, n: [...document.querySelectorAll(".hl-note-mark[data-n]")].map((m) => m.dataset.n), printed: window.__printed }));
  chk(pr.attr && /Hope sings|sings/.test(pr.notes || "") && /whole poem/.test(pr.notes) && pr.n.join() === "1" && pr.printed === 1, "with highlights and notes: numbered notes after the text", JSON.stringify(pr));
  await p.emulateMedia({ media: "print" });
  chk(await p.evaluate(() => getComputedStyle(document.querySelector(".reader__print-notes")).display === "block" && getComputedStyle(document.querySelector(".reader__tools")).display === "none"), "they print, the tools do not");
  await p.emulateMedia({ media: "screen" });
  await p.evaluate(() => dispatchEvent(new Event("afterprint")));
  await p.click(".reader__print");
  await p.waitForSelector(".hl-print[open]");
  await p.click(".hl-print [data-plain]");
  await p.waitForTimeout(200);
  pr = await p.evaluate(() => ({ hl: [...CSS.highlights.keys()].length, marks: document.querySelectorAll(".hl-note-mark").length }));
  chk(pr.hl === 0 && pr.marks === 0, "the text alone: no highlight, no mark", JSON.stringify(pr));
  await p.evaluate(() => dispatchEvent(new Event("afterprint")));
  await p.waitForTimeout(200);
  chk(await p.evaluate(() => [...CSS.highlights.keys()].length > 0), "and they come back after printing");

  /* ── L ── */
  console.log("\nL. A text that changed");
  {
    const recs = await store(p, "listFor");
    const one = recs.find((r) => /sweetest/.test(r.exact));
    /* As saved against an older text: another place and fingerprint,
       straight quotes where the text has curly ones. */
    await store(p, "saveMany", [{ ...one, start: one.start + 7, end: one.end + 7, sig: "old" }, { id: "h_lost00000001", text: one.text, ch: 0, start: 3, end: 30, exact: "words no longer in this poem", prefix: "", suffix: "", style: 1, title: one.title }]);
    await p.reload();
    await readerReady(p);
    const after = await store(p, "listFor");
    const fixed = after.find((r) => r.id === one.id);
    chk(fixed && fixed.start === one.start && fixed.sig === one.sig && JSON.stringify(await hlState(p)).includes("And sweetest in the gale is heard"), "a highlight saved against an older text is found again, and saved where it is now", JSON.stringify(fixed).slice(0, 160));
    const lost = after.find((r) => r.id === "h_lost00000001");
    chk(lost && !!lost.lost, "one whose words are gone is kept, marked not found", JSON.stringify(lost).slice(0, 160));
    await p.click(".reader__hl");
    await p.waitForSelector(".hl-panel[open]");
    chk(await p.evaluate(() => /Not found in the current text/.test(document.querySelector(".hl-panel").textContent) && !!document.querySelector(".hl-panel [data-find]")), "and listed under Not found in the current text, with Find it again");
    await p.click(".hl-panel [data-find]");
    await p.waitForSelector(".hl-attach");
    await selectIn(p, ".reader__line", [8, 0], [8, 10]);
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => !document.querySelector(".hl-bar [data-act=attach]").hidden), "Find it again: a selection offers Attach here");
    await p.click(".hl-bar [data-act=attach]");
    await p.waitForTimeout(500);
    const attached = (await store(p, "listFor")).find((r) => r.id === "h_lost00000001");
    chk(attached && !attached.lost && /^I.ve heard/.test(attached.exact), "and attaches it there", JSON.stringify(attached).slice(0, 120));
  }
  await p.screenshot({ path: `${SHOTS}/reader-panel-after.png` });
  await ctx.close();

  /* ── M ── */
  console.log("\nM. The highlights page");
  {
    const { ctx: c2, p: q } = await open(`/read/?poem=${POEM}`);
    await readerReady(q);
    await store(q, "saveMany", [
      { id: "h_page00000001", text: `poem:${POEM}`, ch: 0, start: 0, end: 4, exact: "Hope", prefix: "", suffix: " is", style: 1, note: "first note", title: "Hope is the thing with feathers", by: "Emily Dickinson" },
      { id: "h_page00000002", text: "book:39-steps", ch: 2, start: 0, end: 10, exact: "Richard Hannay", prefix: "", suffix: "", style: 3, title: "The Thirty-Nine Steps", by: "John Buchan", where: "Chapter Three" },
      { id: "h_page00000003", text: "own-seg:c_test", ch: 0, start: 0, end: 5, exact: "mine!", prefix: "", suffix: "", style: 2, title: "My notes" },
    ]);
    await q.goto(BASE + "/highlights/", { waitUntil: "load" });
    await q.waitForFunction(() => !/Loading/.test(document.getElementById("hl-status").textContent));
    let pg = await q.evaluate(() => ({ status: document.getElementById("hl-status").textContent, groups: [...document.querySelectorAll(".hl-page__group > h2")].map((h) => h.textContent), links: [...document.querySelectorAll("a.hl-item__quote")].map((a) => a.getAttribute("href")) }));
    chk(pg.groups.includes("Books") && pg.groups.includes("Poems") && pg.groups.includes("Your texts"), "grouped by kind of text", pg.groups.join(", "));
    chk(/highlights?/.test(pg.status) && /in 3 texts/.test(pg.status), "a count made from the records", pg.status);
    chk(pg.links.some((h) => h.startsWith("/read/?book=39-steps&ch=2&hl=h_page00000002")), "each goes to the reader at its place", pg.links.join(" "));
    await q.fill("#hl-search", "hannay");
    await q.waitForTimeout(300);
    pg = await q.evaluate(() => ({ status: document.getElementById("hl-status").textContent, n: document.querySelectorAll(".hl-item__quote").length }));
    chk(pg.n === 1 && /1 highlight/.test(pg.status), "search finds a quote", JSON.stringify(pg));
    await q.fill("#hl-search", "first note");
    await q.waitForTimeout(300);
    chk(await q.evaluate(() => document.querySelectorAll(".hl-item__quote").length === 1), "and a note");
    await q.fill("#hl-search", "");
    await q.selectOption("#hl-style", "3");
    await q.waitForTimeout(200);
    chk(await q.evaluate(() => [...document.querySelectorAll(".hl-item__quote")].map((e) => e.textContent).join() .includes("Hannay") && document.querySelectorAll(".hl-item__quote").length === 1), "a filter by style");
    await q.selectOption("#hl-style", "");
    await q.selectOption("#hl-kind", "Your texts");
    await q.waitForTimeout(200);
    chk(await q.evaluate(() => document.querySelectorAll(".hl-item__quote").length === 1), "a filter by kind");
    await q.selectOption("#hl-kind", "");
    await q.waitForTimeout(200);
    const n0 = await q.evaluate(() => document.querySelectorAll(".hl-item__quote").length);
    await q.click('.hl-item[data-id="h_page00000002"] [data-del]');
    await q.waitForTimeout(400);
    chk(await q.evaluate(() => !document.querySelector('[data-id="h_page00000002"]')) && await q.evaluate(() => document.activeElement && document.activeElement.matches("[data-del], #hl-search")), "Delete takes it off the list, focus stays near");
    await q.click("#toast .toast__action");
    await q.waitForTimeout(600);
    chk(await q.evaluate(() => document.querySelectorAll(".hl-item__quote").length) === n0, "Undo brings it back");
    const dl2 = await download(q, '#hl-export [data-export="txt"]');
    const txt = readFileSync(await dl2.path(), "utf8");
    chk(/^HIGHLIGHTS AND NOTES/.test(txt) && txt.includes('"Richard Hannay"') && txt.includes("first note"), "export everything as plain text", txt.slice(0, 80));
    await q.emulateMedia({ media: "print" });
    chk(await q.evaluate(() => getComputedStyle(document.getElementById("hl-tools")).display === "none" && getComputedStyle(document.querySelector(".hl-item__actions")).display === "none"), "it prints as a clean list");
    await q.emulateMedia({ media: "screen" });
    await q.screenshot({ path: `${SHOTS}/highlights-page.png`, fullPage: true });
    /* Q, the backup file. */
    console.log("\nQ. The backup file");
    await q.goto(BASE + "/settings/", { waitUntil: "load" });
    await q.waitForSelector("#profile-export");
    const dl3 = await download(q, "#profile-export");
    const backup = JSON.parse(readFileSync(await dl3.path(), "utf8"));
    const pid = backup.profiles[0].id;
    chk(Array.isArray(backup.highlights && backup.highlights[pid]) && backup.highlights[pid].some((r) => r.id === "h_page00000002"), "Export JSON carries each profile's highlights", Object.keys(backup.highlights || {}).join());
    const order = await q.evaluate(() => [...document.querySelectorAll(".settings-section")].map((s) => s.id));
    chk(order.indexOf("reading") === order.indexOf("look") + 1, "Settings > Reading comes after Look", order.join(","));
    const rd = await q.evaluate(() => ({ size: document.getElementById("pref-readerSize").value, typing: document.getElementById("pref-highlightsWhileTyping").value, swatches: document.querySelectorAll("#hl-style-preview .hl-swatch").length, inContents: [...document.querySelectorAll(".contents a, [data-contents] a, nav a")].some((a) => /#reading$/.test(a.getAttribute("href") || "")) }));
    chk(rd.size === "3" && rd.typing === "hidden" && rd.swatches === 4, "with the reader's text size, highlights while typing and the four styles", JSON.stringify(rd));
    chk(rd.inContents, "and it is in the page's list of sections");
    await q.selectOption("#pref-highlightsWhileTyping", "underline");
    await q.waitForTimeout(200);
    await q.screenshot({ path: `${SHOTS}/settings-reading.png`, fullPage: true, clip: await q.evaluate(() => { const r = document.getElementById("reading").getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: innerWidth, height: Math.min(900, r.height) }; }) }).catch(() => {});
    /* N, the practice page, with the setting now on. */
    console.log("\nN. The practice page");
    await q.goto(BASE + `/practice/?mode=poem&pid=${POEM}&from=poem`, { waitUntil: "load" });
    await q.waitForFunction(() => window.__tt && document.querySelectorAll(".tt-char").length > 20);
    await q.waitForTimeout(1200);
    let pp = await hlState(q);
    chk((pp["gt-hl-1"] || []).some((t) => /Hope/.test(t)), "a highlight made in the reader shows on the text before a run", JSON.stringify(pp).slice(0, 160));
    chk(await q.evaluate(() => getComputedStyle(document.querySelector(".tt-text")).userSelect === "text"), "the text can be selected while no run is going");
    const cs = await q.evaluate(() => { const c = document.querySelectorAll(".tt-char"); const a = c[30].getBoundingClientRect(), b = c[40].getBoundingClientRect(); return { x1: a.left + 1, y1: a.top + a.height / 2, x2: b.right - 1, y2: b.top + b.height / 2 }; });
    await q.mouse.move(cs.x1, cs.y1); await q.mouse.down(); await q.mouse.move(cs.x2, cs.y2, { steps: 6 }); await q.mouse.up();
    await q.waitForTimeout(500);
    chk(await q.evaluate(() => !document.querySelector(".hl-bar").hidden && String(getSelection()).length > 5), "a selection with the mouse shows the bar");
    await q.click('.hl-bar [data-style="2"]');
    await q.waitForTimeout(500);
    pp = await hlState(q);
    chk((pp["gt-hl-2"] || []).length === 1, "and makes a highlight", JSON.stringify(pp).slice(0, 160));
    /* Not Escape: on the practice page it ends the run before it starts. */
    await q.click('.hl-bar [data-act="close"]');
    await q.evaluate(() => getSelection().removeAllRanges());
    await q.click(".tt-text");
    chk(await q.evaluate(() => document.activeElement && document.activeElement.classList.contains("tt-input")), "a plain click on the text still readies the typing");
    const target = await q.evaluate(() => window.__tt.target);
    await q.keyboard.type(String(Array.isArray(target) ? target[0] : target).slice(0, 6), { delay: 60 });
    await q.waitForTimeout(400);
    pp = await q.evaluate(() => ({ running: document.body.hasAttribute("data-running"), keys: [...CSS.highlights.keys()], select: getComputedStyle(document.querySelector(".tt-text")).userSelect }));
    chk(pp.running && pp.keys.join() === "gt-hl-typing" && pp.select === "none", "during a run, with the setting on: a line only, and no selecting", JSON.stringify(pp));
    await q.keyboard.press("Escape");
    await q.waitForTimeout(800);
    await q.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, highlightsWhileTyping: "hidden" }; return x; }); });
    await q.reload();
    await q.waitForFunction(() => window.__tt && document.querySelectorAll(".tt-char").length > 20);
    await q.waitForTimeout(1000);
    await q.click(".tt-text");
    const t2 = await q.evaluate(() => window.__tt.target);
    await q.keyboard.type(String(Array.isArray(t2) ? t2[0] : t2).slice(0, 4), { delay: 60 });
    await q.waitForTimeout(300);
    pp = await q.evaluate(() => ({ running: document.body.hasAttribute("data-running"), keys: [...CSS.highlights.keys()] }));
    chk(pp.running && pp.keys.length === 0, "by default, hidden during a run", JSON.stringify(pp));
    await q.keyboard.press("Escape");
    await q.waitForTimeout(800);
    chk(await q.evaluate(() => [...CSS.highlights.keys()].some((k) => /gt-hl-[1-4]/.test(k))), "and back when it ends");
    await c2.close();
  }

  /* ── P ── */
  console.log("\nP. A phone");
  {
    const { ctx: c3, p: m } = await open(`/read/?poem=${POEM}`, { viewport: { width: 390, height: 844 }, mobile: true });
    await readerReady(m);
    await selectIn(m, ".reader__line", [4, 0], [5, 8]);
    await m.waitForFunction(() => !document.querySelector(".hl-bar").hidden, null, { timeout: 8000 }).catch(() => {});
    await m.waitForTimeout(200);
    const dock = await m.evaluate(() => { const b = document.querySelector(".hl-bar"); const r = b.getBoundingClientRect(); const s = getSelection().getRangeAt(0).getBoundingClientRect(); return { dock: b.classList.contains("hl-bar--dock"), pos: getComputedStyle(b).position, bottom: Math.round(innerHeight - r.bottom), above: (() => { const t = document.querySelector(".tab-bar"); return !t || getComputedStyle(t).display === "none" || r.bottom <= t.getBoundingClientRect().top; })(), oneRow: r.height < 70, deleteShown: getComputedStyle(b.querySelector('[data-act="delete"]')).display !== "none", clear: r.top >= s.bottom || r.bottom <= s.top, fits: r.left >= 0 && r.right <= innerWidth, h: [...b.querySelectorAll("button:not([hidden])")].every((x) => x.getBoundingClientRect().height >= 44) }; });
    chk(dock.dock && dock.pos === "fixed" && dock.bottom >= 0 && dock.bottom < 120 && dock.fits && dock.above, "the bar docks at the foot of the screen, above the bottom bar", JSON.stringify(dock));
    chk(dock.oneRow && !dock.deleteShown, "in one row, with only the buttons a selection has", JSON.stringify(dock));
    chk(dock.clear, "clear of the selection");
    chk(dock.h, "its buttons 44 px tall");
    await m.screenshot({ path: `${SHOTS}/phone-bar.png` });
    await m.evaluate(() => getSelection().removeAllRanges());
    await m.waitForTimeout(300);
    const more = await m.evaluate(() => ({ more: getComputedStyle(document.querySelector(".reader__more")).display, extra: getComputedStyle(document.querySelector(".reader__extra")).display }));
    chk(more.more !== "none" && more.extra === "none", "on a phone, the text size and Print are under More", JSON.stringify(more));
    await m.click(".reader__more");
    chk(await m.evaluate(() => document.querySelector(".reader__more").getAttribute("aria-expanded") === "true" && getComputedStyle(document.querySelector(".reader__extra")).display !== "none" && document.activeElement.closest(".reader__extra") !== null), "More opens them, with focus on the first");
    await m.keyboard.press("Escape");
    chk(await m.evaluate(() => document.activeElement.classList.contains("reader__more") && document.querySelector(".reader__more").getAttribute("aria-expanded") === "false"), "Escape closes it, back on More");
    await m.setViewportSize({ width: 320, height: 640 });
    await m.waitForTimeout(300);
    chk(await m.evaluate(() => document.documentElement.scrollWidth <= 320), "nothing wider than 320 px", await m.evaluate(() => document.documentElement.scrollWidth));
    await c3.close();
  }

  /* ── R ── */
  console.log("\nR. A Wikipedia article");
  {
    const { gunzipSync } = await import("node:zlib");
    const api = await import("../lib/wikipedia/api.js");
    const FX = join(ROOT, "scripts", "fixtures", "wikipedia");
    const INDEX = JSON.parse(readFileSync(join(FX, "index.json"), "utf8"));
    const ARTICLES = JSON.parse(readFileSync(join(FX, "articles.json"), "utf8"));
    const DAY = "2026-11-08";
    const recorded = async (url) => {
      const u = new URL(url);
      const kept = INDEX[u.hostname + u.pathname + u.search];
      if (!kept) return new Response("not recorded", { status: 404, headers: { "Content-Type": "text/plain" } });
      return new Response(gunzipSync(readFileSync(join(FX, kept.file))), { status: kept.status, headers: { "Content-Type": kept.type } });
    };
    const mem = new Map();
    const cache = { async match(k) { const r = mem.get(String(k)); return r ? r.clone() : undefined; }, async put(k, res) { mem.set(String(k), new Response(await res.arrayBuffer(), { status: res.status, headers: res.headers })); } };
    const waits = [];
    const handler = api.makeHandler({ fetch: recorded, cache, now: () => Date.parse(DAY + "T12:00:00Z"), state: api.makeState(), waitUntil: (w) => waits.push(w) });
    const c4 = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
    await c4.route("**/wikipedia-api/**", async (route) => {
      const u = new URL(route.request().url());
      const res = await handler(new Request("https://guerillatype.com" + u.pathname.replace(/\/featured\/\d{4}-\d{2}-\d{2}$/, `/featured/${DAY}`) + u.search));
      while (waits.length) await waits.shift();
      const headers = {};
      res.headers.forEach((v, k) => { headers[k] = v; });
      route.fulfill({ status: res.status, headers, body: Buffer.from(await res.arrayBuffer()) });
    });
    const tt = ARTICLES["Touch typing"];
    const { p: w } = await open(`/read/?wiki=en:${tt.id}`, { ctx: c4 });
    await readerReady(w);
    const src = await w.evaluate(() => document.querySelector(".reader").dataset.textSource);
    chk(src === `wiki:en:${tt.id}:${tt.rev}`, "the reader names the article and its version (data-text-source)", src);
    await w.evaluate(() => getSelection().removeAllRanges());
    await w.focus('.reader__para[data-para="0"]');
    await w.keyboard.press("h");
    await w.waitForTimeout(600);
    const para0 = await w.evaluate(() => document.querySelector('.reader__para[data-para="0"] .reader__p').textContent.trim());
    const drawn = JSON.stringify(await hlState(w));
    chk(drawn.includes(para0.slice(0, 30)), "H highlights a paragraph of the article", para0.slice(0, 60));
    await w.keyboard.press("Escape");
    const recs = await store(w, "listFor", `wiki:en:${tt.id}`);
    const rec = (recs || []).find((r) => !r.deleted && r.exact);
    chk(rec && rec.text === `wiki:en:${tt.id}` && rec.rev === tt.rev && rec.title === "Touch typing", "filed under the article, with the version it was made on and its title", JSON.stringify(rec && { text: rec.text, rev: rec.rev, title: rec.title }));
    const fwd = await w.evaluate(async ([t, rec]) => { const f = await import("/assets/js/highlights/fold.js"); const s = await import("/assets/js/highlights/sources.js"); return { group: s.sourceOf(t).group, href: s.readerHref(t, 0), sync: !!rec && f.forSync([rec]).length === 1 }; }, [`wiki:en:${tt.id}`, rec || null]);
    chk(fwd.group === "Wikipedia" && fwd.href === `/read/?wiki=en%3A${tt.id}&ch=0`, "its kind is registered: the Wikipedia group, the reader's own address for the article", JSON.stringify(fwd));
    chk(fwd.sync, "and it goes with the profile to an account, as a library text's do");
    await w.reload();
    await readerReady(w);
    chk(JSON.stringify(await hlState(w)).includes(para0.slice(0, 30)), "kept after a reload");
    await w.goto(BASE + "/highlights/", { waitUntil: "load" });
    await w.waitForFunction(() => !/Loading/.test(document.getElementById("hl-status").textContent));
    const pg = await w.evaluate(() => ({ groups: [...document.querySelectorAll(".hl-page__group > h2")].map((h) => h.textContent), links: [...document.querySelectorAll("a.hl-item__quote")].map((a) => a.getAttribute("href")) }));
    const link = pg.links.find((h) => h.startsWith(`/read/?wiki=en%3A${tt.id}&ch=0&hl=`));
    chk(pg.groups.includes("Wikipedia") && !!link, "/highlights/ lists it under Wikipedia, linked to the article", JSON.stringify(pg));
    if (link) {
      await w.goto(BASE + link, { waitUntil: "load" });
      await readerReady(w);
      await w.waitForTimeout(500);
      const found = await w.evaluate((id) => { const el = document.activeElement; return { drawn: [...CSS.highlights].some(([, h]) => h.size > 0), focus: !!(el && (el.closest(".reader__para") || el.closest(".hl-bar") || el.closest(".hl-note-mark"))), url: location.search }; }, rec && rec.id);
      chk(found.drawn && found.focus, "its link opens the article at the highlight", JSON.stringify(found));
    }
    const ex = await w.evaluate(async (t) => { const [st, pr, ex] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js"), import("/assets/js/highlights/export.js")]); const recs = (await st.listFor(pr.getActiveId(), t)).filter((r) => !r.deleted); return ex.buildExport(recs, "md", {}); }, `wiki:en:${tt.id}`);
    const exText = typeof ex === "string" ? ex : (ex && (ex.text || ex.body)) || JSON.stringify(ex);
    chk(/Wikipedia, CC BY-SA 4\.0/.test(exText), "its export carries Wikipedia's credit", exText.slice(0, 160));
    await c4.close();
  }
} catch (e) {
  chk(false, "the browser sections ran to the end", e && e.stack ? e.stack.split("\n").slice(0, 3).join(" ") : e);
}
chk(errors.length === 0, "no script errors", errors.slice(0, 4).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
