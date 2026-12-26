#!/usr/bin/env node
/* Right-to-left texts (plans/your-texts.md, release 13; finding 30). A text
   of your own in Arabic, Hebrew, Persian, or Urdu is drawn and typed right
   to left on the practice page, as a word list in those languages is, and
   every place that shows its words reads the right way. Each paragraph
   takes its direction from its own letters (engine/text-direction.js,
   dirOfText), each word from its own (wordDir), and code stays left to
   right.

   NODE (always; no browser, no network):

     N1. dirOfText: Arabic, Hebrew, Persian, Urdu, Syriac, Thaana, N'Ko, the
         presentation forms and a Hebrew letter with points are "rtl";
         Latin, Greek, Cyrillic and CJK are "ltr"; digits, spaces and
         punctuation do not count; a letterless or empty text is "ltr"; a
         majority decides; a tie is "ltr".
     N2. wordDir: a word of one side, a number, a word of both sides, and a
         word of punctuation.

   BROWSER (BASE_URL, a built site; 390 and 1440 px):

     A. Every way of typing an Arabic text and a Hebrew text (a chapter or
        page read, a part, a passage, Hard words, the word test, a lesson
        made from a text, Type once) has the right direction on the typing
        text, its first character at the right edge, and the cursor on the
        next character to type at the start, in the middle, after a
        wrapped line and on the last one; typing it through gives no error
        and finishes. Persian and Urdu too.
     B. A Latin text is as it was: no direction set, the first character at
        the left edge, the cursor at each character's left side.
     C. A text with a Latin and an Arabic paragraph: each paragraph its own
        direction, the cursor right in each.
     D. A line that mixes Hebrew with Latin words and digits: the cursor
        stands on each character as it is typed, by count (what the
        browser's own layout does is reported, not hidden).
     D2. Latin words and numbers in Arabic and Hebrew lines, and two Arabic
        words in an English one: a run reads in its own order, no two
        characters overlap, the characters of a line touch end to end (no
        doubled gap, no word against the next), each space lies between
        the characters on its two sides, the cursor is on every character.
     E. Verse and a list in Arabic run right to left with the indentation
        on the right; code stays left to right.
     F. On tape: the line runs right to left and the cursor is on the next
        character.
     G. The text's page, its Contents, the list row, a search result, the
        Edit box and the chapter title read right to left for such a text;
        a Latin text and the site's own words are unchanged.
     H. Nothing runs off the side at 390 px; no error on any page.
     I. The guide says what is true.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-text-rtl.mjs
   (GT_ACCOUNTS=1 with the accounts build: the same.) */

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

/* ═══ the node half ═════════════════════════════════════════════════ */
const { dirOfText, wordDir } = await import("../src/assets/js/engine/text-direction.js");
console.log("\n## N1. dirOfText");
const AR_S = ["مرحبا بك يا صديقي في هذا اليوم الجميل.", "الطقس جميل اليوم والسماء صافية والشمس مشرقة فوق المدينة.", "نحب أن نشرب الشاي مع العائلة في الصباح.", "الأطفال يلعبون في الحديقة بعد المدرسة."];
const HE_S = ["שלום לכולם וברוכים הבאים ליום יפה.", "מזג האוויר יפה היום והשמיים בהירים והשמש זורחת מעל העיר.", "אנחנו אוהבים לשתות תה עם המשפחה בבוקר.", "הילדים משחקים בגינה אחרי בית הספר."];
const FA_S = ["سلام دوست من، امروز هوا خیلی خوب است.", "آسمان صاف است و خورشید بالای شهر می‌تابد.", "ما صبح‌ها با خانواده چای می‌نوشیم.", "بچه‌ها بعد از مدرسه در باغ بازی می‌کنند."];
const UR_S = ["آج موسم بہت اچھا ہے اور آسمان صاف ہے۔", "ہم صبح کو خاندان کے ساتھ چائے پیتے ہیں۔", "بچے اسکول کے بعد باغ میں کھیلتے ہیں۔", "سورج شہر کے اوپر چمک رہا ہے۔"];
const LA_S = ["The weather is fine today and the sky is clear.", "We like to have tea with the family in the morning.", "The children play in the garden after school.", "The sun shines over the town and the river."];
const rep = (arr, n = 2) => Array.from({ length: n }, () => arr.join(" ")).join(" ");
for (const [name, s] of [["Arabic", AR_S[0]], ["Hebrew", HE_S[0]], ["Persian", FA_S[0]], ["Urdu", UR_S[0]]]) eq(dirOfText(s), "rtl", `N1. ${name} is rtl`);
eq(dirOfText(LA_S[0]), "ltr", "N1. Latin is ltr");
eq(dirOfText("Καλημέρα κόσμε"), "ltr", "N1. Greek is ltr");
eq(dirOfText("Доброе утро"), "ltr", "N1. Cyrillic is ltr");
eq(dirOfText("你好世界"), "ltr", "N1. Chinese is ltr");
eq(dirOfText("שָׁלוֹם עוֹלָם"), "rtl", "N1. Hebrew with points is rtl");
eq(dirOfText("ﺍﺎﺑﺒ"), "rtl", "N1. Arabic presentation forms are rtl");
eq(dirOfText("שׁשׂשּׁ"), "rtl", "N1. Hebrew presentation forms are rtl");
eq(dirOfText("ܐܒܓܕ"), "rtl", "N1. Syriac is rtl");
eq(dirOfText("ހށނރ"), "rtl", "N1. Thaana is rtl");
eq(dirOfText("ߊߋߌߍ"), "rtl", "N1. N'Ko is rtl");
eq(dirOfText("1234 5678 ... !?"), "ltr", "N1. digits and punctuation alone are ltr");
eq(dirOfText("١٢٣٤ ٥٦٧٨"), "ltr", "N1. Arabic-Indic digits alone are ltr");
eq(dirOfText(""), "ltr", "N1. empty is ltr");
eq(dirOfText("   \n\t "), "ltr", "N1. spaces alone are ltr");
eq(dirOfText(null), "ltr", "N1. null is ltr");
eq(dirOfText("שלום עולם hello 2026 !!!"), "rtl", "N1. two Hebrew words beat one Latin word and digits");
eq(dirOfText("שלום hello world today"), "ltr", "N1. one Hebrew word loses to three Latin ones");
eq(dirOfText("abc אבג"), "ltr", "N1. a tie is ltr");
eq(dirOfText("2026 سنة جميلة 12345 67890"), "rtl", "N1. a long run of digits does not outvote the letters");
console.log("\n## N2. wordDir");
eq(["שלום", "مرحبا", "hello", "2026", "٢٠٢٦", "—", "", "ו-test", "ב-2026", "שלום."].map(wordDir), ["rtl", "rtl", "ltr", "ltr", "ltr", "", "", "", "rtl", "rtl"], "N2. a word of one side, a number, punctuation and a word of both sides");

const B = process.env.BASE_URL;
if (!B) {
  console.log("\ntext-rtl: no BASE_URL, so the browser half is skipped (the node half ran).");
  console.log(`\ntext-rtl: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ═══ the browser ═══════════════════════════════════════════════════ */
const { chromium } = await import("./lib/gate-browser.mjs");
const { openText, openMore, pressItem, clearTexts, seedTexts, openTexts } = await import("./lib/texts-pages.mjs");
const b = await chromium.launch();
const errors = [];
const open = async (width = 1440, height = 900) => {
  const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => { errors.push(String(e).slice(0, 200)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) { errors.push(m.text().slice(0, 200)); console.log("  CONSOLE:", m.text().slice(0, 200)); } });
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p };
};
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const goPractice = async (p, url) => {
  await p.goto(B + url, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(450);
};

/* The words, as texts of your own. */
const AR = { id: "c_rtlar", title: "نص عربي للتجربة", chapters: [
  { title: "الفصل الأول", paragraphs: [rep(AR_S, 2), rep(AR_S.slice().reverse(), 1)] },
  { title: "الفصل الثاني", paragraphs: [rep(AR_S, 1)] },
] };
const HE = { id: "c_rtlhe", title: "טקסט בעברית לניסוי", chapters: [
  { title: "פרק ראשון", paragraphs: [rep(HE_S, 2), rep(HE_S.slice().reverse(), 1)] },
  { title: "פרק שני", paragraphs: [rep(HE_S, 1)] },
] };
const FA = { id: "c_rtlfa", title: "متن فارسی", chapters: [{ title: "Full text", paragraphs: [rep(FA_S, 2)] }] };
const UR = { id: "c_rtlur", title: "اردو متن", chapters: [{ title: "Full text", paragraphs: [rep(UR_S, 2)] }] };
const LA = { id: "c_rtlla", title: "A Plain Latin Text", chapters: [{ title: "Chapter one", paragraphs: [rep(LA_S, 2), rep(LA_S.slice().reverse(), 1)] }] };
const MIX = { id: "c_rtlmix", title: "One of each", chapters: [{ title: "Full text", paragraphs: [rep(LA_S, 1), rep(AR_S, 1), rep(LA_S.slice().reverse(), 1)] }] };
const MIXLINE_P = "היום ב-2026 קראתי hello world ו-test 42 בבוקר, ואז שתיתי tea עם חברים בגינה.";
const MIXLINE = { id: "c_rtlline", title: "Mixed line", chapters: [{ title: "Full text", paragraphs: [MIXLINE_P] }] };
const CODE = { id: "c_rtlcode", title: "Code with Arabic", kind: "code", chapters: [{ title: "Full text", paragraphs: ["function greet() {\n  // مرحبا بك يا صديقي في هذا اليوم الجميل\n  return \"مرحبا\";\n}"] }] };
const VERSE = { id: "c_rtlverse", title: "قصيدة", kind: "verse", chapters: [{ title: "Full text", paragraphs: ["مرحبا بك يا صديقي\n    في هذا اليوم الجميل\nالطقس جميل اليوم\n    والسماء صافية", "الأطفال يلعبون في الحديقة\n    بعد المدرسة"] }] };
const LIST = { id: "c_rtllist", title: "قائمة", kind: "list", chapters: [{ title: "Full text", paragraphs: ["- خبز\n- حليب\n- شاي\n- تفاح"] }] };
const MARKS = { AR: AR_S[0], HE: HE_S[0] };

const urlReader = (id) => `/practice/?book=custom%3A${id}&ch=0&page=0`;
const urlPart = (id) => `/practice/?book=custom%3A${id}&ch=0&p=p0`;
const urlWay = (id, cm) => `/practice/?mode=custom&custom=${id}&cm=${cm}`;

/* The characters still to type, and what the page makes of each. */
/* The characters in the order they are typed: the renderer's own list, since a space can stand in front of a run of words of the other side. */
const charsOf = (p) => p.evaluate(() => window.__tt.renderer.chars.map((c) => c.ch));
const typeKeys = (p, keys) => p.evaluate((keys) => {
  const input = document.getElementById("tt-input");
  for (const k of keys) input.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
}, keys);
const focusRun = async (p) => { await p.click("#tt-stage").catch(() => {}); await p.focus("#tt-input").catch(() => {}); };

/* The cursor against the character at index k, measured in the page.
   Which edge is the character's leading one: the right, in a right-to-left
   word, except for a number or a Latin letter, which run left to right. */
const MEASURE = (k) => {
  const els = window.__tt.renderer.chars.map((c) => c.el);
  const el = els[k];
  const caret = document.querySelector("#tt-text .tt-caret:not(.tt-caret--trail)");
  if (!el || !caret) return { ok: false, why: "no element" };
  const r = el.getBoundingClientRect(), c = caret.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return { skip: true };
  const word = el.closest(".tt-word");
  const wdir = word ? getComputedStyle(word).direction : getComputedStyle(el).direction;
  const ch = el.textContent;
  const rtlScript = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u.test(ch);
  const ltrChar = !rtlScript && /[\p{L}\p{Nd}]/u.test(ch);
  const rtl = rtlScript || (!ltrChar && wdir === "rtl");
  const edge = rtl ? r.right : r.left;
  const dx = Math.min(Math.abs(c.left - edge), Math.abs(c.right - edge), Math.abs((c.left + c.right) / 2 - edge));
  const overlap = Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top);
  return { ok: dx <= 3.5 && overlap >= 0.5 * Math.min(c.height, r.height), dx: Math.round(dx * 10) / 10, rtl, ch: el.textContent, k, cy: Math.round(c.top), ry: Math.round(r.top) };
};
/* The index of the first character on the second line of the first block. */
const secondLineAt = (p) => p.evaluate(() => {
  const els = window.__tt.renderer.chars.map((c) => c.el);
  const first = els.find((e) => e.getBoundingClientRect().height > 0);
  if (!first) return -1;
  const f = first.getBoundingClientRect();
  return els.findIndex((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top > f.top + f.height * 0.6 && !e.classList.contains("tt-char--space"); });
});
/* How the first character sits against its block's right (or left) edge. */
const FIRST_EDGE = () => {
  const els = window.__tt.renderer.chars.map((c) => c.el);
  const first = els.find((e) => e.getBoundingClientRect().height > 0);
  const f = first.getBoundingClientRect();
  const host = first.closest(".tt-paragraph") || document.getElementById("tt-text");
  const hr = host.getBoundingClientRect(), cs = getComputedStyle(host);
  const dir = getComputedStyle(first).direction;
  const right = hr.right - (parseFloat(cs.paddingRight) || 0), left = hr.left + (parseFloat(cs.paddingLeft) || 0);
  return { dir, toRight: Math.round((right - f.right) * 10) / 10, toLeft: Math.round((f.left - left) * 10) / 10, host: host.className };
};
const runState = (p) => p.evaluate(() => ({ errors: window.__tt.errors, done: !!window.__tt.finished || document.getElementById("tt-stage").dataset.state === "done" }));

/* The cursor glides to its next place (Smooth cursor motion), 80 ms at
   the pace a new profile starts with, and further where a mixed line jumps
   from one side of a run to the other. Where it stands is read once the
   glide is over; it must end, within two seconds. */
const caretAtRest = (p) => p.waitForFunction(() => {
  const c = document.querySelector("#tt-text .tt-caret:not(.tt-caret--trail)");
  return !!c && c.getAnimations().every((a) => a.playState !== "running" || a.effect.getComputedTiming().iterations === Infinity);
}, null, { timeout: 2000, polling: "raf" });

/* Walk a run: measure the cursor at the start, a third of the way, the
   first character of the second line, and the last character, typing as a
   person would; then type the rest. */
async function walk(p, label, { every = false, wait = 260 } = {}) {
  await focusRun(p);
  const chars = await charsOf(p);
  const n = chars.length;
  const line2 = await secondLineAt(p);
  const marks = every ? Array.from({ length: n }, (_, i) => i) : [...new Set([0, Math.floor(n / 3), line2 > 0 ? line2 : Math.floor(n / 2), line2 > 0 ? line2 + 7 : Math.floor(n * 0.6), n - 1])].sort((a, c) => a - c);
  const results = [];
  let at = 0;
  for (const k of marks) {
    if (k > at) { await typeKeys(p, chars.slice(at, k)); at = k; }
    await p.waitForTimeout(every ? 150 : wait);
    await caretAtRest(p);
    const m = await p.evaluate(MEASURE, k);
    if (!m.skip) results.push(m);
  }
  if (at < n) await typeKeys(p, chars.slice(at));
  await p.waitForTimeout(500);
  const st = await runState(p);
  return { n, line2, results, bad: results.filter((m) => !m.ok), st, label };
}

const reportWalk = (w, name) => {
  chk(w.bad.length === 0, `${name}: the cursor is on the next character at ${w.results.map((m) => m.k).join(", ")}`, JSON.stringify(w.bad.slice(0, 4)));
  chk(w.st.errors === 0 && w.st.done, `${name}: typed through, no error, finished`, JSON.stringify(w.st));
};

/* A. Every way of typing an Arabic and a Hebrew text. */
console.log("\n## A. Every way of typing a text of your own, right to left");
for (const width of [1440, 390]) {
  const { ctx, p } = await open(width, width === 390 ? 844 : 900);
  await seedTexts(p, [AR, HE, FA, UR, { ...AR, id: "c_rtlarlesson", forLesson: true, title: "درس عربي" }]);
  const seedHard = (id, words) => p.evaluate(async ([id, words]) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((pr) => { const m = {}; words.forEach((w, i) => { m[w] = { n: 9 - i, last: 1700000000000 + i }; }); pr.textMissed = { ...(pr.textMissed || {}), [id]: m }; return pr; });
  }, [id, words]);
  const hardOf = { [AR.id]: AR_S[1].replace(/[.]/g, "").split(" ").slice(0, 8), [HE.id]: HE_S[1].replace(/[.]/g, "").split(" ").slice(0, 8) };
  const ways = (t) => [
    ["a chapter, by page", urlReader(t.id), "blocks"],
    ["a part", urlPart(t.id), "blocks"],
    ["a passage", urlWay(t.id, "p"), "string"],
    ["Hard words", urlWay(t.id, "h"), "string"],
    ["the word test", urlWay(t.id, "1"), "string"],
  ];
  for (const [t, nm] of [[AR, "Arabic"], [HE, "Hebrew"]]) {
    for (const [label, url, shape] of ways(t)) {
      /* A clean run takes a word off the list of the hard ones, so it is set again each time. */
      if (label === "Hard words") await seedHard(t.id, hardOf[t.id]);
      await goPractice(p, url);
      const fe = await p.evaluate(FIRST_EDGE);
      const name = `A. ${width}px ${nm}, ${label}`;
      chk(fe.dir === "rtl", `${name}: the typing text runs right to left`, JSON.stringify(fe));
      chk(Math.abs(fe.toRight) <= 3, `${name}: the first character is at the right edge`, JSON.stringify(fe));
      chk(await p.evaluate(() => (document.querySelector(".tt-progress") || { getAttribute: () => "rtl" }).getAttribute("dir") === "rtl"), `${name}: the progress line fills from the right`);
      chk(await p.evaluate(() => !!document.querySelector("#tt-text .tt-paragraph[dir='rtl']") || document.getElementById("tt-text").getAttribute("dir") === "rtl"), `${name}: the direction is set on the paragraph or the text`);
      reportWalk(await walk(p, name), name);
    }
  }
  /* The lesson made from a text, read as a chapter. */
  await goPractice(p, urlReader("c_rtlarlesson"));
  const feL = await p.evaluate(FIRST_EDGE);
  chk(feL.dir === "rtl" && Math.abs(feL.toRight) <= 3, `A. ${width}px a lesson made from an Arabic text runs right to left from the right edge`, JSON.stringify(feL));
  reportWalk(await walk(p, "lesson"), `A. ${width}px a lesson made from an Arabic text`);
  /* Persian and Urdu */
  for (const [t, nm] of [[FA, "Persian"], [UR, "Urdu"]]) {
    await goPractice(p, urlReader(t.id));
    const fe = await p.evaluate(FIRST_EDGE);
    chk(fe.dir === "rtl" && Math.abs(fe.toRight) <= 3, `A. ${width}px ${nm}: right to left from the right edge`, JSON.stringify(fe));
    reportWalk(await walk(p, nm), `A. ${width}px ${nm}`);
  }
  /* Type once */
  for (const [blocks, nm] of [[[AR_S[1] + " " + AR_S[2]], "one block"], [[rep(AR_S, 1), rep(AR_S, 1)], "two blocks"]]) {
    await p.evaluate((blocks) => sessionStorage.setItem("gt:once-text", JSON.stringify({ title: "ملف", kind: "prose", blocks })), blocks);
    await goPractice(p, "/practice/?mode=custom&cm=o");
    const fe = await p.evaluate(FIRST_EDGE);
    chk(fe.dir === "rtl" && Math.abs(fe.toRight) <= 3, `A. ${width}px Type once, ${nm}: right to left from the right edge`, JSON.stringify(fe));
    reportWalk(await walk(p, "once"), `A. ${width}px Type once, ${nm}`);
  }
  await p.evaluate(() => sessionStorage.removeItem("gt:once-text"));
  /* The way back from a run: nothing else on the page changed direction. */
  chk(await p.evaluate(() => document.documentElement.dir !== "rtl" && document.body.dir !== "rtl"), `A. ${width}px the page itself is not turned around`);
  chk(await sideways(p) <= 0, `A. ${width}px nothing runs off the side`, String(await sideways(p)));
  await ctx.close();
}

/* B. A Latin text is as it was. */
console.log("\n## B. A Latin text is unchanged");
for (const width of [1440, 390]) {
  const { ctx, p } = await open(width, width === 390 ? 844 : 900);
  await seedTexts(p, [LA]);
  for (const [label, url] of [["by page", urlReader(LA.id)], ["a passage", urlWay(LA.id, "p")], ["the word test", urlWay(LA.id, "1")]]) {
    await goPractice(p, url);
    const name = `B. ${width}px Latin, ${label}`;
    const attrs = await p.evaluate(() => ({ text: document.getElementById("tt-text").hasAttribute("dir"), paras: [...document.querySelectorAll("#tt-text .tt-paragraph")].some((e) => e.hasAttribute("dir")), words: !!document.querySelector("#tt-text .tt-word[dir]"), progress: (document.querySelector(".tt-progress") || document.body).hasAttribute("dir") && !!document.querySelector(".tt-progress") }));
    chk(!attrs.text && !attrs.paras && !attrs.words && !attrs.progress, `${name}: no direction is set anywhere`, JSON.stringify(attrs));
    const fe = await p.evaluate(FIRST_EDGE);
    chk(fe.dir === "ltr" && Math.abs(fe.toLeft) <= 3, `${name}: left to right from the left edge`, JSON.stringify(fe));
    reportWalk(await walk(p, name), name);
  }
  await ctx.close();
}

/* C. Each paragraph its own direction. */
console.log("\n## C. A text with a Latin and an Arabic paragraph");
for (const width of [1440, 390]) {
  const { ctx, p } = await open(width, width === 390 ? 844 : 900);
  await seedTexts(p, [MIX]);
  await goPractice(p, urlReader(MIX.id));
  const dirs = await p.$$eval("#tt-text .tt-paragraph", (els) => els.map((e) => getComputedStyle(e).direction));
  eq(dirs, ["ltr", "rtl", "ltr"], `C. ${width}px the paragraphs are ltr, rtl, ltr`);
  const edges = await p.$$eval("#tt-text .tt-paragraph", (els) => els.map((e) => {
    const c = e.querySelector(".tt-char"); const r = c.getBoundingClientRect(), h = e.getBoundingClientRect();
    return Math.round(getComputedStyle(e).direction === "rtl" ? h.right - r.right : r.left - h.left);
  }));
  chk(edges.every((x) => Math.abs(x) <= 3), `C. ${width}px each paragraph's first character is at its own start edge`, JSON.stringify(edges));
  const w = await walk(p, "mix", { every: false });
  reportWalk(w, `C. ${width}px mixed paragraphs`);
  if (width === 1440) await p.screenshot({ path: "/tmp/claude-0/s/783942909521/scratchpad/shots/r13-mixed-1440-gate.png" }).catch(() => {});
  chk(await sideways(p) <= 0, `C. ${width}px nothing runs off the side`);
  await ctx.close();
}

/* D. A line that mixes Hebrew, Latin words and digits. */
console.log("\n## D. A Hebrew line with Latin words and digits");
{
  const { ctx, p } = await open(1440, 900);
  await seedTexts(p, [MIXLINE]);
  await goPractice(p, urlReader(MIXLINE.id));
  const w = await walk(p, "line", { every: true });
  const wrong = w.bad.map((m) => `${m.k}:${m.ch}(${m.dx})`);
  console.log(`  INFO  every character of the mixed line: ${w.results.length - w.bad.length} of ${w.results.length} have the cursor on them${wrong.length ? "; off: " + wrong.join(" ") : ""}`);
  chk(w.bad.length === 0, "D. the cursor is on each character of a mixed line as it is typed", JSON.stringify(w.bad.slice(0, 6)));
  chk(w.st.errors === 0 && w.st.done, "D. the mixed line types through with no error", JSON.stringify(w.st));
  await ctx.close();
}

/* D2. Mixed lines laid out as the browser lays them out. */
console.log("\n## D2. Latin words and numbers in an Arabic or Hebrew line, and Arabic words in an English one");
const LINES = [
  ["Hebrew with two Latin words in a row", "היום קראתי hello world בבוקר ואז שתיתי tea עם חברים 42 בגינה היפה של העיר.", ["hello", "world"]],
  ["Arabic with two numbers", "في عام 2026 كان عمري 42 سنة والطقس جميل اليوم والسماء صافية فوق المدينة.", ["2026", "42"]],
  ["English with two Arabic words in a row", "We say مرحبا بك to a friend every morning and we smile at the people in the street.", ["مرحبا", "بك"]],
];
/* Every character of every block, in visual terms: its rectangle, and whether the line is left to right. */
const GEOM = () => {
  const els = window.__tt.renderer.chars.map((c) => c.el).filter((e) => !e.classList.contains("tt-char--paraspace"));
  const words = [...document.querySelectorAll("#tt-text .tt-word")];
  return els.map((e, i) => { const r = e.getBoundingClientRect(); return { i, ch: e.classList.contains("tt-char--space") ? " " : e.textContent, wd: words.indexOf(e.closest(".tt-word")), l: r.left, r: r.right, t: r.top, h: r.height, w: r.width }; }).filter((c) => c.w > 0);
};
for (const width of [1440, 390]) {
  const { ctx, p } = await open(width, width === 390 ? 844 : 900);
  for (const [name, line, pair] of LINES) {
    const T = { id: "c_rtlmixed", title: "Mixed", chapters: [{ title: "Full text", paragraphs: [line] }] };
    await seedTexts(p, [T]);
    await goPractice(p, urlReader(T.id));
    const g = await p.evaluate(GEOM);
    const lines = [...new Set(g.map((c) => Math.round(c.t)))];
    let overlap = 0, gap = 0, worst = null;
    for (const t of lines) {
      const row = g.filter((c) => Math.abs(c.t - t) < 3).sort((a, b) => a.l - b.l);
      for (let i = 1; i < row.length; i++) {
        const d = row[i].l - row[i - 1].r;
        if (d < -1) { overlap++; worst = worst || { a: row[i - 1].ch, b: row[i].ch, d }; }
        if (d > 1.5) { gap++; worst = worst || { a: row[i - 1].ch, b: row[i].ch, d }; }
        const A = row[i - 1], Bc = row[i];
        if ((A.ch === " " && Bc.ch === " ") || (A.ch !== " " && Bc.ch !== " " && A.wd !== Bc.wd)) { gap++; worst = worst || { a: A.ch, b: Bc.ch, twoSpaces: A.ch === " " && Bc.ch === " ", at: Math.round(A.l) }; }
      }
    }
    chk(overlap === 0, `D2. ${width}px ${name}: no two characters of a line overlap`, JSON.stringify(worst));
    chk(gap === 0, `D2. ${width}px ${name}: the characters of a line touch end to end, no gap is doubled and no word touches the next`, JSON.stringify(worst));
    const between = g.filter((c, k) => c.ch === " " && g[k - 1] && g[k + 1] && g[k - 1].i === c.i - 1 && g[k + 1].i === c.i + 1 && Math.abs(g[k - 1].t - c.t) < 3 && Math.abs(g[k + 1].t - c.t) < 3)
      .filter((c) => { const k = g.findIndex((x) => x.i === c.i); const cx = (c.l + c.r) / 2, a = (g[k - 1].l + g[k - 1].r) / 2, z = (g[k + 1].l + g[k + 1].r) / 2; return cx < Math.min(a, z) - 0.5 || cx > Math.max(a, z) + 0.5; });
    chk(between.length === 0, `D2. ${width}px ${name}: every space lies between the characters on its two sides`, JSON.stringify(between.slice(0, 3)));
    const wordsX = await p.evaluate((pair) => {
      const ws = [...document.querySelectorAll("#tt-text .tt-word")].map((e) => ({ t: e.textContent.replace(/\u00a0/g, "").trim(), l: e.getBoundingClientRect().left, top: Math.round(e.getBoundingClientRect().top) }));
      const a = ws.find((w) => w.t === pair[0]), z = ws.find((w) => w.t === pair[1]);
      return a && z ? { a: a.l, z: z.l, sameLine: a.top === z.top } : null;
    }, pair);
    chk(wordsX && (!wordsX.sameLine || (wordsX.a < wordsX.z) === (pair[0] === "hello")), `D2. ${width}px ${name}: "${pair[0]}" and "${pair[1]}" read in the right order`, JSON.stringify(wordsX));
    const w = await walk(p, name, { every: true });
    chk(w.bad.length === 0, `D2. ${width}px ${name}: the cursor is on the next character at every position (${w.results.length})`, JSON.stringify(w.bad.slice(0, 5)));
    chk(w.st.errors === 0 && w.st.done, `D2. ${width}px ${name}: typed through, no error, finished`, JSON.stringify(w.st));
  }
  await ctx.close();
}

/* E. Verse, a list and code. */
console.log("\n## E. Verse and a list in Arabic, and code");
for (const width of [1440, 390]) {
  const { ctx, p } = await open(width, width === 390 ? 844 : 900);
  await seedTexts(p, [VERSE, LIST, CODE]);
  await goPractice(p, urlReader(VERSE.id));
  const v = await p.$$eval("#tt-text .tt-paragraph", (els) => els.map((e) => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect(), c = e.querySelector(".tt-char").getBoundingClientRect();
    return { dir: cs.direction, indent: e.classList.contains("tt-paragraph--indented"), padL: parseFloat(cs.paddingLeft) || 0, padR: parseFloat(cs.paddingRight) || 0, firstFromRight: Math.round(r.right - c.right) };
  }));
  chk(v.length > 0 && v.every((x) => x.dir === "rtl"), `E. ${width}px verse in Arabic runs right to left`, JSON.stringify(v));
  chk(v.some((x) => x.indent) && v.filter((x) => x.indent).every((x) => x.padR > 0 && x.padL === 0), `E. ${width}px the indentation of verse is on the right`, JSON.stringify(v));
  reportWalk(await walk(p, "verse"), `E. ${width}px verse in Arabic`);
  await goPractice(p, urlReader(LIST.id));
  const l = await p.$$eval("#tt-text .tt-paragraph", (els) => els.map((e) => getComputedStyle(e).direction));
  chk(l.length > 0 && l.every((d) => d === "rtl"), `E. ${width}px a list in Arabic runs right to left`, JSON.stringify(l));
  reportWalk(await walk(p, "list"), `E. ${width}px a list in Arabic`);
  await goPractice(p, urlReader(CODE.id));
  const c = await p.evaluate(() => ({ text: document.getElementById("tt-text").getAttribute("dir"), paras: [...document.querySelectorAll("#tt-text .tt-paragraph")].map((e) => getComputedStyle(e).direction), words: !!document.querySelector("#tt-text .tt-word[dir]"), first: getComputedStyle(document.querySelector("#tt-text .tt-char")).direction }));
  chk(c.text === null && c.paras.every((d) => d === "ltr") && !c.words && c.first === "ltr", `E. ${width}px code stays left to right, with Arabic in it`, JSON.stringify(c));
  const cw = await walk(p, "code");
  chk(cw.st.errors === 0 && cw.st.done, `E. ${width}px code with Arabic in it types through`, JSON.stringify(cw.st));
  await goPractice(p, urlWay(CODE.id, "p"));
  chk(await p.evaluate(() => !document.getElementById("tt-text").hasAttribute("dir") && getComputedStyle(document.querySelector("#tt-text .tt-char")).direction === "ltr"), `E. ${width}px a passage of code stays left to right`);
  await ctx.close();
}

/* F. On tape. */
console.log("\n## F. On tape");
{
  const { ctx, p } = await open(1440, 900);
  await seedTexts(p, [AR, LA]);
  await p.evaluate(async () => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.tapeDisplay = true; return pr; });
  });
  await goPractice(p, urlWay(AR.id, "p"));
  chk(await p.evaluate(() => document.getElementById("tt-text").classList.contains("tt-text--tape")), "F. the passage is on tape");
  const fe = await p.evaluate(FIRST_EDGE);
  chk(fe.dir === "rtl", "F. an Arabic passage on tape runs right to left", JSON.stringify(fe));
  const w = await walk(p, "tape", { wait: 1100 });
  reportWalk(w, "F. an Arabic passage on tape");
  await goPractice(p, urlWay(LA.id, "p"));
  chk(await p.evaluate(() => !document.getElementById("tt-text").hasAttribute("dir") && getComputedStyle(document.querySelector("#tt-text .tt-char")).direction === "ltr"), "F. a Latin passage on tape is left to right");
  await ctx.close();
}

/* G. Everywhere the words are shown. */
console.log("\n## G. The text's page, the list, search, the Edit box");
const dirOfEl = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).direction : null; }, sel);
/* A box with dir="auto" shows its first strong letter's direction; read it off where the first character stands. */
const readsRtl = (p, sel) => p.evaluate((s) => {
  const e = document.querySelector(s);
  if (!e) return null;
  if (getComputedStyle(e).direction === "rtl") return true;
  if (e.getAttribute("dir") !== "auto") return false;
  const t = (e.value !== undefined ? e.value : e.textContent) || "";
  return /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(t) && getComputedStyle(e).direction === "ltr" && e.getAttribute("dir") === "auto" ? "auto" : false;
}, sel);
for (const width of [1440, 390]) {
  const { ctx, p } = await open(width, width === 390 ? 844 : 900);
  await seedTexts(p, [AR, HE, LA, MIX, VERSE]);
  await openText(p, B, AR.id);
  const title = await readsRtl(p, "#tp-title");
  chk(title === true || title === "auto", `G. ${width}px the title of an Arabic text reads right to left`, String(title));
  chk(await p.evaluate(() => document.getElementById("tp-title").getAttribute("dir") === "auto"), `G. ${width}px the title is set with dir="auto"`);
  const rows = await p.$$eval("#tp-rows .tp-row__name", (els) => els.map((e) => ({ t: e.textContent, dir: e.getAttribute("dir"), d: getComputedStyle(e).direction })));
  chk(rows.length === 2 && rows.every((r) => r.dir === "auto") && rows[0].t === "الفصل الأول", `G. ${width}px the Contents rows are set with dir="auto"`, JSON.stringify(rows));
  const rowRight = await p.evaluate(() => { const e = document.querySelector("#tp-rows .tp-row__name"); const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return Math.round(b.right - t.right); });
  chk(rowRight <= 3, `G. ${width}px a Contents row's Arabic starts at its right side`, String(rowRight));
  chk(await sideways(p) <= 0, `G. ${width}px the text's page does not run off the side`);
  await openText(p, B, LA.id);
  chk(await p.evaluate(() => getComputedStyle(document.getElementById("tp-title")).direction === "ltr" && [...document.querySelectorAll("#tp-rows .tp-row__name")].every((e) => getComputedStyle(e).direction === "ltr")), `G. ${width}px the page of a Latin text is as it was`);
  /* The list. */
  await openTexts(p, B);
  const titleDirs = await p.$$eval(".saved-item__title", (els) => els.map((e) => ({ t: e.textContent.trim(), dir: e.getAttribute("dir"), d: getComputedStyle(e).direction })));
  chk(titleDirs.length === 5 && titleDirs.every((x) => x.dir === "auto"), `G. ${width}px the list rows are set with dir="auto"`, JSON.stringify(titleDirs));
  const arRow = await p.evaluate(() => { const e = [...document.querySelectorAll(".saved-item__title")].find((x) => x.textContent.includes("عربي")); const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return { fromRight: Math.round(b.right - t.right), fromLeft: Math.round(t.left - b.left) }; });
  chk(arRow.fromRight <= 3, `G. ${width}px an Arabic title starts at the right of its row`, JSON.stringify(arRow));
  const laRow = await p.evaluate(() => { const e = [...document.querySelectorAll(".saved-item__title")].find((x) => x.textContent.includes("Latin")); const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().left - e.getBoundingClientRect().left); });
  chk(laRow <= 3, `G. ${width}px a Latin title starts at the left of its row`, String(laRow));
  /* Search. */
  await p.fill("#texts-search", "الطقس");
  await p.waitForSelector(".saved-item__sentence", { timeout: 15000 }).catch(() => {});
  const sent = await p.$$eval(".saved-item__sentence", (els) => els.map((e) => ({ dir: e.getAttribute("dir"), t: e.textContent.slice(0, 20) })));
  chk(sent.length > 0 && sent.every((s) => s.dir === "auto"), `G. ${width}px a search result's sentence is set with dir="auto"`, JSON.stringify(sent));
  chk(await sideways(p) <= 0, `G. ${width}px the list does not run off the side`);
  /* The Edit box. */
  await openText(p, B, AR.id);
  await p.goto(`${B}/texts/add/#edit-${AR.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 }).catch(() => {});
  await p.waitForFunction(() => (document.getElementById("paste-text") || { value: "" }).value.length > 20, null, { timeout: 15000 }).catch(() => {});
  const edit = await p.evaluate(() => { const e = document.getElementById("paste-text"); return { dir: e.getAttribute("dir"), d: getComputedStyle(e).direction, len: e.value.length, first: e.value.slice(0, 12) }; });
  chk(edit.dir === "auto" && edit.len > 20, `G. ${width}px the Edit box is set with dir="auto" and holds the Arabic`, JSON.stringify(edit));
  chk(await p.evaluate(() => document.getElementById("paste-title").getAttribute("dir") === "auto" && document.getElementById("paste-title").value.includes("عربي")), `G. ${width}px the title field is set with dir="auto"`);
  await p.waitForSelector("#preview-text p", { timeout: 15000 }).catch(() => {});
  const prev = await p.$$eval("#preview-text p", (els) => els.map((e) => ({ dir: e.getAttribute("dir"), d: getComputedStyle(e).direction })));
  chk(prev.length > 0 && prev.every((x) => x.dir === "auto"), `G. ${width}px the preview is set with dir="auto"`, JSON.stringify(prev.slice(0, 2)));
  chk(await sideways(p) <= 0, `G. ${width}px Add and Edit do not run off the side`);
  await ctx.close();
}

/* Lam and the alef after it are one shape. Marked wrong, they are drawn
   apart, and the word grows by a letter: every letter's remembered place is
   compared with the true one after each key, in each of the four forms, with
   the lam wrong, the alef wrong, and each taken back. */
for (const width of [390, 1440]) {
  const { ctx, p } = await open(width);
  await p.goto(B + "/practice/?mode=words&words=25&lang=ar-1k", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 25000 }).catch(() => {});
  await p.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const e = window.__tt, R = e.renderer, out = { off: 0, joined: 0, keys: 0, at: "" };
    const look = (what) => {
      out.keys++;
      const ir = R.inner.getBoundingClientRect();
      for (let k = 0; k < R._posCount; k++) {
        const c = R.chars[k].el.getBoundingClientRect(), d = Math.max(Math.abs(c.left - ir.left - R._pos[k * 4]), Math.abs(c.width - R._pos[k * 4 + 2]));
        if (d > 0.5 && d > out.off) { out.off = d; out.at = `${what}, letter ${k}`; }
      }
    };
    const text = "بيت سلام بيت إلا بيت لأن بيت الآن بيت سلام";
    e.start(text); R.moveCaretTo(0);
    for (const c of R.chars) if (!c.isSpace && c.el.getBoundingClientRect().width === 0) out.joined++;
    for (let i = 0; i < text.length - 1; i++) {
      const pair = (text[i] === "ل" && /[اأإآ]/.test(text[i + 1])) || (/[اأإآ]/.test(text[i]) && text[i - 1] === "ل");
      if (pair) { e.onChar("q"); look(`${text[i]} wrong`); e.onBackspace(); look(`${text[i]} taken back`); if (i % 2) { e.onChar("q"); look(`${text[i]} wrong again`); continue; } }
      e.onChar(text[i]); look(`${text[i]} right`);
    }
    return out;
  }).catch((err) => ({ err: String(err).slice(0, 160) }));
  chk(r.off === 0 && r.keys > 40, `G. ${width}px a wrong key on lam and alef, one shape between them, leaves every letter where the page remembers it (${r.joined} joined)`, JSON.stringify(r));
  await ctx.close();
}

/* The site's own words are not turned around. */
{
  const { ctx, p } = await open(1440);
  await seedTexts(p, [AR]);
  await openText(p, B, AR.id);
  const own = await p.evaluate(() => ({ html: document.documentElement.getAttribute("dir"), body: document.body.getAttribute("dir"), go: getComputedStyle(document.getElementById("tp-continue")).direction, h2: getComputedStyle(document.getElementById("tp-contents-title")).direction }));
  chk(!own.html && !own.body && own.go === "ltr" && own.h2 === "ltr", "G. the site's own words on a text's page stay left to right", JSON.stringify(own));
  await ctx.close();
}

/* I. The guide. */
console.log("\n## I. The guide");
{
  const { ctx, p } = await open(1440);
  await p.goto(B + "/guide/your-texts/", { waitUntil: "domcontentloaded" });
  const guide = (await p.evaluate(() => document.body.textContent)).replace(/\s+/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  for (const sentence of [
    "A text in Arabic, Hebrew, Persian, or Urdu is drawn and typed right to left",
    "Each paragraph goes the way its own letters do",
    "Code always runs left to right",
  ]) chk(guide.includes(sentence), `I. the guide says: ${sentence.slice(0, 70)}`);
  chk(!/(drawn|typed|shown) left to right/i.test(guide.replace(/Code always runs left to right/g, "")), "I. and says nowhere that such a text is drawn left to right");
  await ctx.close();
}

chk(errors.length === 0, "H. no page error and no console error in the whole run", JSON.stringify(errors.slice(0, 3)));
await b.close();
console.log(`\ntext-rtl: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
