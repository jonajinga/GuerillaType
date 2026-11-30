#!/usr/bin/env node
/* The course: one order, one number, one pass rule (plans/lessons.md,
   phase 1).

   Lesson ids are permanent keys, and they are not the teaching order.
   The lessons page numbered its cards in teaching order while "Next
   lesson", auto-advance, the menus and the "Lesson n passed" strip went
   by id, so a learner who passed lesson 9 landed on the numbers row,
   which the lessons page calls Lesson 175. The pass rule existed three
   times (90% at 18 wpm when recording, 90% at 25 wpm in analytics, 95%
   promised for long-form prose and never applied). engine/course.js now
   holds the order and the rule, and everything reads it.

     A. Every lesson is in the course exactly once, inside a stage.
     B. A lesson's number (lesson.n) is its place in the course, and the
        lessons page's card number is the same.
     C. The course goes from lesson 9 to lesson 81, not to lesson 10.
     D. One pass rule: no other comparison against it in the scripts,
        and every sentence that states it states it.
     E. The menu's Next lesson starts at the first lesson of the course.
   In a browser (BASE_URL and a built _site; skipped, and said so,
   without them):
     F. The practice page names the open lesson, its keys and the rule.
     G. Passing lesson 9 offers Next lesson to lesson 81.
     H. With auto-advance on, passing lesson 9 opens lesson 81, and the
        strip says "Lesson 9 passed".
     I. The menu's Next lesson follows the course: the first lesson not
        yet passed, in teaching order, worked out in the browser and
        stored nowhere (decision 43 of 31 October); gone once every
        lesson is passed. In the Learn panel, the phone menu and the
        Learn tab's sheet alike.
     J. The lessons page opens on its title and one line for beginners,
        linking the guide; the guide states the rule.
     K. Lesson trends label lesson id 10 as Lesson 175.
     L. On a layout in another script (Arabic, Russian), which the
        lessons' Latin letters cannot be typed on, the lessons page's
        Course and a lesson opened there say so in one sentence and offer
        Training as their one button (release 32; the owner's answer of
        14 November 2026). Node checks the rule and the sentence; the
        browser, the two pages.

   Usage: node scripts/check-course.mjs     (npm run course)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-course.mjs */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 220) : ""}`);
}

const course = await mod("src/assets/js/engine/course.js");
const lessons = (await mod("src/_data/lessons.js")).default;
const stages = (await mod("src/_data/lessonStages.js")).default;
const nav = (await mod("src/_data/navigation.js")).default;
const order = course.courseOrder(lessons.map((l) => l.id));
const byId = new Map(lessons.map((l) => [l.id, l]));

console.log("\nA. every lesson is in the course once, inside a stage");
chk(order.length === lessons.length && new Set(order).size === order.length, "the course holds every lesson exactly once", `${order.length} of ${lessons.length}`);
const unstaged = lessons.filter((l) => !course.stageOf(l.id)).map((l) => l.id);
chk(unstaged.length === 0, "no lesson is outside every stage", unstaged.join(","));
chk(!stages.some((s) => s.label === "Other"), "the lessons page has no \"Other\" stage");

console.log("\nB. a lesson's number is its place in the course");
const badN = order.filter((id, i) => byId.get(id).n !== i + 1);
chk(badN.length === 0, "lesson.n is the place in the course for every lesson", badN.slice(0, 5).join(","));
const cards = stages.flatMap((s) => s.lessons);
const badCard = cards.filter((l) => l.displayNum !== l.n);
chk(cards.length === lessons.length && badCard.length === 0, "the lessons page numbers each card by lesson.n", `${cards.length} cards, ${badCard.length} differ`);
chk(cards.every((l, i) => l.displayNum === i + 1), "and the cards read 1 to 500 in page order");
chk(byId.get(10).n === 175, "lesson id 10 (the numbers row) is Lesson 175", byId.get(10).n);

console.log("\nC. the course goes from lesson 9 to lesson 81");
chk(course.nextInCourse(9, order) === 81, "after lesson 9 comes lesson 81", course.nextInCourse(9, order));
chk(course.nextInCourse(order[order.length - 1], order) === null, "and the last lesson has no next");
chk(course.courseNumber(81, order) === 10, "lesson 81 is Lesson 10");

console.log("\nD. one pass rule, stated as it is applied");
chk(course.PASS_ACC === 90 && course.PASS_WPM === 18, "the rule is 90% at 18 wpm", `${course.PASS_ACC}% at ${course.PASS_WPM} wpm`);
chk(course.lessonPassed(18, 90) && !course.lessonPassed(17.9, 99) && !course.lessonPassed(80, 89.9), "lessonPassed() holds at the edges");
{
  const walk = (d, out = []) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { if (e.name !== "vendor") walk(p, out); } else if (e.name.endsWith(".js")) out.push(p); } return out; };
  const stray = [];
  for (const f of walk(resolve(ROOT, "src/assets/js"))) {
    if (f.endsWith(join("engine", "course.js"))) continue;
    /* A comparison of accuracy and speed against fixed numbers, on a
       line that or whose three lines above mention a lesson. (The
       achievements have thresholds of their own; they are not lessons.) */
    const lines = readFileSync(f, "utf8").split("\n");
    lines.forEach((line, i) => {
      const m = line.match(/acc(?:uracy)?\s*>=\s*\d+\s*&&[^;]*wpm\s*>=\s*\d+|wpm\s*>=\s*\d+\s*&&[^;]*acc(?:uracy)?\s*>=\s*\d+/);
      if (m && /lesson/i.test(lines.slice(Math.max(0, i - 3), i + 1).join("\n"))) stray.push(`${f.slice(ROOT.length + 1)}:${i + 1}: ${m[0]}`);
    });
  }
  chk(stray.length === 0, "no script compares a lesson result against a rule of its own", stray.join(" | "));
  /* The guide states the rule twice: in Lessons, and in Where to start,
     which took over from the blog post of that name (31 October 2026). */
  const rule = new RegExp(`^${course.PASS_ACC}% accuracy (?:at|and) ${course.PASS_WPM} wpm$`);
  {
    const f = "src/guide.md";
    /* Since release 244 the guide reads the rule from course.js
       ({{ course.passAcc }}, {{ course.passWpm }}); a number written by
       hand must still be the rule. */
    const src = pageSource(f);
    const said = src.match(/\d+% accuracy (?:at|and) \d+ wpm/g) || [];
    const read = src.match(/\{\{ course\.passAcc \}\}% accuracy (?:at|and) \{\{ course\.passWpm \}\} wpm/g) || [];
    chk(said.length + read.length >= 2 && said.every((s) => rule.test(s)), `${f} states the rule, and no other, wherever it states one`, [...said, ...read].join(" | ") || "none");
  }
  const prose = course.STAGES.find((s) => /prose/i.test(s.label));
  chk(!/95/.test(prose.desc || ""), "no stage promises a different rule", prose.desc);
  const navJs = readFileSync(resolve(ROOT, "src/assets/js/nav.js"), "utf8");
  chk(!/unlock/i.test(navJs.slice(navJs.indexOf("Next lesson"), navJs.indexOf("The line beside Stats"))), "the menu's Next lesson says nothing about unlocking");
}

console.log("\nE. the menu's Next lesson starts at the first lesson of the course");
{
  const items = nav.sections.flatMap((s) => s.groups.flatMap((g) => g.items));
  const next = items.find((i) => i.id === "next-lesson");
  chk(!!next && next.href === `/practice/?lesson=${order[0]}` && byId.get(order[0]).n === 1, "Next lesson opens Lesson 1 until the browser knows better", next ? next.href : "missing");
  chk(JSON.stringify(nav.courseOrder) === JSON.stringify(order), "the order the browser fetches is the course's order", `${nav.courseOrder.length} ids`);
}

console.log("\nL. the Course on a layout in another script (node)");
const Letters = await mod("src/assets/js/engine/letters.js");
{
  const types = ["qwerty", "dvorak", "azerty", "numpad"].every((l) => Letters.courseTypes(l));
  const not = ["arabic", "hebrew", "russian", "greek", "persian"].every((l) => !Letters.courseTypes(l));
  chk(types && not, "the Course is for Latin layouts: QWERTY, Dvorak, AZERTY and the pad, not Arabic, Hebrew, Russian, Greek or Persian");
  const src = readFileSync(resolve(ROOT, "src/lessons.njk"), "utf8");
  chk(src.includes(`<p id="course-latin-line">${Letters.COURSE_LATIN}</p>`) && Letters.COURSE_LATIN.split(/[.!?]\s/).length === 1, "the lessons page says the same one sentence the practice page does", Letters.COURSE_LATIN);
}

const B = process.env.BASE_URL;
if (!B) {
  console.log("\n(F to L's browser half skipped: no BASE_URL. Serve _site and set BASE_URL to run them.)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const setProfile = (fn, arg) => page.evaluate(async ([src, a]) => {
    const m = await import("/assets/js/profiles.js");
    const f = new Function("p", "a", src);
    m.updateActive((p) => { f(p, a); return p; });
  }, [fn, arg]);
  const surfaceText = () => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const passLesson = async () => {
    await page.click(".tt-stage").catch(() => {});
    await page.keyboard.type(await surfaceText(), { delay: 70 });
    await page.waitForTimeout(1500);
  };

  console.log("\nF. the practice page names the open lesson");
  await page.goto(B + "/", { waitUntil: "load" });
  await setProfile("p.preferences = p.preferences || {}; p.preferences.autoAdvance = Object.assign({}, p.preferences.autoAdvance, { lesson: false });");
  await page.goto(B + "/practice/?lesson=9", { waitUntil: "load" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  /* One title line above the text, and the keys and the pass rule in the
     caption under it (the owner's request of 1 November 2026). */
  const head = await page.evaluate(() => { const h = document.getElementById("tt-lesson-header"); return h ? h.textContent.replace(/\s+/g, " ").trim() : ""; });
  const cap = await page.evaluate(() => { const c = document.getElementById("tt-caption"); return c && !c.hidden ? c.textContent.replace(/\s+/g, " ").trim() : ""; });
  chk(/^Lesson 9: /.test(head), "the title gives the lesson's number in the course", head);
  chk(/^Lesson 9: Top-row right$/.test(head), "and its title", head);
  chk(/Keys: y u i o p j k l h n m/.test(cap), "the caption gives its keys", cap);
  chk(/Pass at 18 wpm and 90% accuracy\./.test(cap), "and the pass rule", cap);

  console.log("\nG. passing lesson 9 offers lesson 81 next");
  await passLesson();
  const card = await page.evaluate(() => ({
    next: [...document.querySelectorAll("#tt-results a")].filter((a) => /Next lesson/.test(a.textContent)).map((a) => a.getAttribute("href")),
    note: [...document.querySelectorAll("#tt-results p")].map((p) => p.textContent.trim()).find((t) => /Lesson passed|to pass this lesson/.test(t)) || "",
  }));
  chk(card.next.length === 1 && card.next[0] === "/practice/?lesson=81", "Next lesson goes to lesson 81", JSON.stringify(card.next));
  chk(/^Lesson passed\. You are ready for the next one\.$/.test(card.note), "and the card says it was passed", card.note);

  console.log("\nH. auto-advance follows the course");
  await setProfile("p.preferences.autoAdvance = Object.assign({}, p.preferences.autoAdvance, { lesson: true });");
  await page.goto(B + "/practice/?lesson=9", { waitUntil: "load" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  await passLesson();
  await page.waitForTimeout(800);
  chk(/[?&]lesson=81\b/.test(page.url()), "passing lesson 9 opens lesson 81 in place", page.url());
  const strip = ((await page.textContent("#tt-last-run").catch(() => "")) || "").replace(/\s+/g, " ");
  chk(/Lesson 9 passed/.test(strip), "the strip says Lesson 9 passed", strip.slice(0, 80));
  const head2 = await page.evaluate(() => ((document.getElementById("tt-lesson-header") || {}).textContent || "").replace(/\s+/g, " ").trim());
  chk(/^Lesson 10: /.test(head2), "and the title now reads Lesson 10", head2.slice(0, 60));
  await setProfile("p.preferences.autoAdvance = Object.assign({}, p.preferences.autoAdvance, { lesson: false });");

  console.log("\nI. the menu's Next lesson follows the course");
  const nextHrefs = () => page.evaluate(() => [...document.querySelectorAll("[data-next-lesson]")].map((a) => (a.closest("[data-nav-item]").hidden ? "hidden" : a.getAttribute("href"))));
  await setProfile("p.lessonBests = {};");
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const none = await nextHrefs();
  /* One link on every page since the quiet redesign (14 November 2026):
     the header's Learn panel. The phone menu no longer lists the
     sections and the Learn tab's sheet is gone; the Learn tab opens
     /menu/learn/, which offers it as its first row (checked below). */
  chk(none.length === 1 && none.every((h) => h === "/practice/?lesson=1"), "with nothing passed, the Learn panel offers Lesson 1", JSON.stringify(none));
  /* Start lessons until a lesson is passed (the owner's look-round of
     15 November 2026). */
  const startLabel = await page.evaluate(() => document.querySelector("#section-panel-learn [data-next-lesson]").textContent.trim());
  chk(startLabel === "Start lessons", "and calls it Start lessons", startLabel);
  await page.goto(B + "/menu/learn/", { waitUntil: "load" });
  await page.waitForTimeout(1000);
  const page1 = await nextHrefs();
  chk(page1.length >= 1 && page1.every((h) => h === "/practice/?lesson=1"), "and so does the Learn page", JSON.stringify(page1));
  await setProfile("p.lessonBests = {}; for (const id of a) p.lessonBests[id] = { wpm: 40, acc: 97, at: '2026-10-15T00:00:00.000Z' };", order.slice(0, 9));
  const storedBefore = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForFunction(() => [...document.querySelectorAll("[data-next-lesson]")].every((a) => a.getAttribute("href") !== "/practice/?lesson=1"), null, { timeout: 8000 }).catch(() => {});
  const nine = await nextHrefs();
  chk(nine.length === 1 && nine.every((h) => h === "/practice/?lesson=81"), "with lessons 1 to 9 passed, Next lesson is Lesson 10, id 81", JSON.stringify(nine));
  await page.click("#section-button-learn");
  const label = await page.evaluate(() => document.querySelector("#section-panel-learn [data-next-lesson]").textContent.trim());
  chk(label === "Next lesson" && !/unlock/i.test(label), "the link says Next lesson, with no unlocking", label);
  const storedAfter = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
  chk(storedAfter === storedBefore, "working it out stores nothing", storedAfter === storedBefore ? "" : `${storedBefore} -> ${storedAfter}`);
  await setProfile("p.lessonBests = {}; for (const id of a) p.lessonBests[id] = { wpm: 40, acc: 97, at: '2026-10-15T00:00:00.000Z' };", order);
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForFunction(() => [...document.querySelectorAll('[data-nav-item="next-lesson"]')].every((r) => r.hidden), null, { timeout: 8000 }).catch(() => {});
  const all = await nextHrefs();
  chk(all.length === 1 && all.every((h) => h === "hidden"), "with every lesson passed, Next lesson is gone", JSON.stringify(all));
  await setProfile("p.lessonBests = {};");

  console.log("\nJ. the lessons page");
  await page.goto(B + "/lessons/", { waitUntil: "load" });
  /* Since release 224 (plans/quiet.md, "The quiet pass", item 3) the
     line for beginners is the first line of the i box beside the title,
     which holds a line for each stage that has a description, led by
     its name; the title has no line under it. */
  const lp = await page.evaluate(() => {
    const box = document.getElementById("lessons-about");
    return {
      under: [...document.querySelectorAll(".page-title__lede")].map((p) => p.textContent.replace(/\s+/g, " ").trim()),
      info: [...document.querySelectorAll(".page-title a.info-btn")].map((a) => [a.getAttribute("href"), a.getAttribute("data-opens")]),
      hint: box ? [...box.querySelectorAll(".info-sheet__lede")].map((p) => p.textContent.replace(/\s+/g, " ").trim()) : [],
      stages: box ? [...box.querySelectorAll(".lessons-about__item")].map((i) => [i.querySelector("dt").textContent.trim(), i.querySelector("dd").textContent.trim()]) : [],
      card10: ((document.querySelector('.lesson-row[data-lesson="10"] .lesson-row__num') || {}).textContent || "").trim(),
      reading: box ? [...box.querySelectorAll(".info-sheet__lede a")].map((a) => a.getAttribute("href")) : [],
    };
  });
  /* Since 31 October 2026 the page opens on its title and one line for
     beginners; the rule and "nothing is locked" are told in the guide. */
  const guideText = (await (await page.request.get(B + "/guide/")).text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  {
    /* The rule as course.js holds it (release 244: the guide reads it from there). */
    const { PASS_ACC, PASS_WPM } = await mod("src/assets/js/engine/course.js");
    chk(new RegExp(`A lesson counts as cleared at ${PASS_ACC}% accuracy and ${PASS_WPM} wpm\\. Nothing is locked`).test(guideText), "the guide states the rule and that nothing is locked");
  }
  chk(lp.under.length === 0 && lp.info.length === 1 && lp.info[0][0] === "/guide/#lessons" && lp.info[0][1] === "lessons-about", "the title has no line under it, and one i button, to the guide's Lessons", JSON.stringify({ under: lp.under, info: lp.info }));
  chk(lp.hint.length === 1 && /^New to touch typing\? Start with the Field Manual\.$/.test(lp.hint[0]), "the i box opens with one line for beginners", JSON.stringify(lp.hint));
  {
    const { STAGES } = await mod("src/assets/js/engine/course.js");
    const want = STAGES.filter((st) => st.desc).map((st) => [st.label, st.desc]);
    chk(JSON.stringify(lp.stages) === JSON.stringify(want), `and a line for each stage with a description, led by its name, in order (${want.length})`, `${lp.stages.length} lines`);
  }
  chk(lp.card10 === "Lesson 175", "lesson id 10's card reads Lesson 175", lp.card10);
  /* The reading was three blog posts until the blog was removed
     (31 October 2026); it is now three sections of the guide. Each
     anchor must be in the guide's HTML as built, not added by its
     table-of-contents script, so the link lands with scripts off too. */
  const READING = ["new-to-touch-typing", "where-to-start", "posture-and-the-keyboard", "accuracy-before-speed"];
  chk(lp.reading.length === 1 && lp.reading[0] === "/guide/#new-to-touch-typing", "it links the guide's section for beginners", lp.reading.join(" "));
  const guideHtml = await (await page.request.get(B + "/guide/")).text();
  const noAnchor = READING.filter((id) => !new RegExp(`\\sid=["']?${id}["'\\s>]`).test(guideHtml));
  chk(noAnchor.length === 0, "and the guide has each of those sections, by id, in its HTML", noAnchor.join(" ") || READING.join(" "));
  chk(!lp.reading.some((h) => /^\/blog\//.test(h)), "and nothing on it links the blog", lp.reading.filter((h) => /^\/blog\//.test(h)).join(" "));

  /* Release 224 (plans/quiet.md, "The quiet pass", item 3): each stage of
     Every lesson is folded, as the Depot's shelves are: a <details>
     whose row holds the stage's name (a heading) and its count, the
     first open for a new visitor, the stage of the next lesson open
     once there is progress, every stage open while a search is on. */
  {
    const folds = () => page.evaluate(() => [...document.querySelectorAll("[data-lc-groups] > .lessons-stage")].map((d) => ({
      tag: d.tagName, key: d.dataset.stageFold, open: d.open,
      name: ((d.querySelector(":scope > summary h2") || {}).textContent || "").trim(),
      count: ((d.querySelector(":scope > summary [data-stage-value]") || {}).textContent || "").trim(),
      rows: d.querySelectorAll(".lesson-row").length, ids: [...d.querySelectorAll(".lesson-row")].map((r) => r.dataset.lesson),
    })));
    const { STAGES } = await mod("src/assets/js/engine/course.js");
    let f = await folds();
    chk(f.length === STAGES.length && f.every((x, i) => x.tag === "DETAILS" && x.name === STAGES[i].label && x.count === `${x.rows} ${x.rows === 1 ? "lesson" : "lessons"}`),
      `each of the ${STAGES.length} stages is a fold, its name and its count of lessons on its row`, JSON.stringify(f.slice(0, 2).map(({ ids, ...x }) => x)));
    chk(f.filter((x) => x.open).map((x) => x.key).join() === f[0].key, "with no progress, the first stage alone is open", f.filter((x) => x.open).map((x) => x.key).join());
    const passed = [...f[0].ids, ...f[1].ids];
    await setProfile("p.lessonBests = {}; for (const id of a) p.lessonBests[id] = { wpm: 30, acc: 95, at: '2026-11-01T10:00:00.000Z' };", passed);
    await page.goto(B + "/lessons/", { waitUntil: "load" });
    f = await folds();
    chk(f.filter((x) => x.open).map((x) => x.key).join() === f[2].key && f[0].count === "Passed", "with the first two stages passed, the third stage alone is open, and the first reads Passed", JSON.stringify(f.map((x) => [x.key, x.open, x.count]).slice(0, 4)));
    await page.focus(`[data-stage-fold="${f[3].key}"] > summary`);
    await page.keyboard.press("Enter");
    f = await folds();
    const named = await page.evaluate((k) => { const s = document.querySelector(`[data-stage-fold="${k}"] > summary`); return { focus: document.activeElement === s, tabbable: s.tabIndex >= 0 }; }, f[3].key);
    chk(f[3].open && named.focus && named.tabbable, "a stage's row is reached by Tab and opened with Enter", JSON.stringify(named));
    await page.waitForFunction(() => document.querySelector("[data-lc][data-lc-ready]"), null, { timeout: 15000 }).catch(() => {});
    await page.fill("[data-lc-q]", "lesson");
    await page.waitForTimeout(400);
    f = await folds();
    const hiddenOrOpen = await page.evaluate(() => [...document.querySelectorAll("[data-lc-groups] > .lessons-stage")].every((d) => d.hidden || d.open));
    chk(hiddenOrOpen, "while a search is on, every stage that holds a match is open");
    await page.fill("[data-lc-q]", "");
    await page.waitForTimeout(400);
    f = await folds();
    chk(f.filter((x) => x.open).map((x) => x.key).join() === [f[2].key, f[3].key].join(), "clearing it leaves open only the stages that were open before", f.filter((x) => x.open).map((x) => x.key).join());
    await setProfile("p.lessonBests = {};");
  }

  console.log("\nK. lesson trends use the course numbers");
  await setProfile("p.lessonResults = [{ lessonId: 10, at: '2026-10-15T10:00:00.000Z', wpm: 30, acc: 95, errors: 1, durMs: 60000, passed: true, sessionId: 's10' }];");
  await page.goto(B + "/stats/", { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#lesson-trends-svg text").length > 0, null, { timeout: 10000 }).catch(() => {});
  const titles = await page.$$eval("#lesson-trends-svg text", (ts) => ts.map((t) => t.textContent.trim()));
  chk(titles.includes("Lesson 175") && !titles.includes("Lesson 10"), "lesson id 10's panel is titled Lesson 175", titles.filter((t) => /^Lesson/.test(t)).join(","));

  console.log("\nL. the Course on a layout in another script (browser)");
  for (const lay of ["arabic", "russian"]) {
    await setProfile("p.settings.layout = a;", lay);
    await page.goto(B + "/lessons/", { waitUntil: "load" });
    await page.waitForFunction(() => !document.getElementById("course-latin").hidden, null, { timeout: 10000 }).catch(() => {});
    const lp = await page.evaluate(() => {
      const box = document.getElementById("course-latin");
      const view = document.querySelector('[data-learn-view="course"]');
      const shown = (el) => !!el && el.getClientRects().length > 0;
      return {
        line: box.querySelector("p").textContent.trim(), shown: shown(box),
        buttons: [...view.querySelectorAll("a.btn, button")].filter(shown).map((b) => [b.textContent.trim(), b.getAttribute("href")]),
        lessons: [...view.querySelectorAll(".lesson-row")].filter(shown).length,
      };
    });
    chk(lp.shown && lp.line === Letters.COURSE_LATIN && lp.buttons.length === 1 && lp.buttons[0][0] === "Start training" && lp.buttons[0][1] === "/practice/?mode=letters" && lp.lessons === 0, `${lay}: the Course says its lessons are for Latin keyboards, with Start training its one button and no lessons shown`, JSON.stringify(lp));
    await page.goto(B + `/practice/?lesson=${order[0]}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 }).catch(() => {});
    await page.waitForFunction(() => document.querySelector("#tt-caption .tt-lesson-latin"), null, { timeout: 10000 }).catch(() => {});
    const pc = await page.evaluate(() => {
      const c = document.querySelector("#tt-caption .tt-lesson-latin");
      return c && { text: c.textContent.trim(), links: [...c.querySelectorAll("a")].map((a) => [a.textContent.trim(), a.getAttribute("href"), a.className]), keys: !!document.querySelector("#tt-caption .tt-lesson-keys") };
    });
    chk(!!pc && pc.text === `${Letters.COURSE_LATIN} Start training` && pc.links.length === 1 && pc.links[0][1] === "/practice/?mode=letters" && /btn--primary/.test(pc.links[0][2]) && !pc.keys, `${lay}: a lesson opened there says the same, with Start training`, JSON.stringify(pc));
  }
  await setProfile("p.settings.layout = 'qwerty';");
  await page.goto(B + "/lessons/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => ({ hidden: document.getElementById("course-latin").hidden, cards: document.querySelectorAll(".lesson-row").length }));
  chk(back.hidden && back.cards > 400, "on QWERTY the Course lists its lessons and says nothing of it", JSON.stringify(back));

  chk(errors.length === 0, "no page errors", errors.join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
