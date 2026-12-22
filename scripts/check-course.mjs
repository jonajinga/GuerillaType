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
     C. The course follows its stages' ranges in the order they are
        listed: it opens on the F key drill (id 81), and after the Right
        hand (id 9) comes Shift (id 15), not lesson 10.
     D. One pass rule, set for each stage (release 247: 95% accuracy
        everywhere, the speed rising stage by stage): no other comparison
        against it in the scripts, and every sentence that states it
        reads it from engine/course.js.
     E. The menu's Next lesson starts at the first lesson of the course.
   In a browser (BASE_URL and a built _site; skipped, and said so,
   without them):
     F. The practice page names the open lesson, its keys and its rule.
     G. Passing the Right hand offers Next lesson to Shift (id 15), first
        and on Enter, with Repeat after it; a lesson not passed is offered
        again first; a fifth lesson leads with Review; the
        card says which half of the rule a run missed.
     H. With auto-advance on, passing it opens id 15, and the strip says
        so; after every fifth lesson a review comes first.
     I. The menu's Next lesson follows the course: the first lesson not
        yet passed, in teaching order, worked out in the browser and
        stored nowhere (decision 43 of 31 October); gone once every
        lesson is passed. In the Learn panel, the phone menu and the
        Learn tab's sheet alike.
     J. The lessons page opens on its title and one line for beginners,
        linking the guide; the guide states the rule. The folded stages
        are the course (release 247): no path above them, each row with
        its progress and a dot for the stage you are in, ?stage= opening
        its fold, and a lesson missed on an earlier day offered first as
        a review.
     K. Lesson trends label lesson id 10 by its course number, and a
        retired lesson's results by the title it had.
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
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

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
chk(cards.every((l, i) => l.displayNum === i + 1), `and the cards read 1 to ${cards.length} in page order`);
const N10 = byId.get(10).n;
chk(N10 === course.courseNumber(10, order) && N10 !== 10, `lesson id 10 (numbers in sentences) is Lesson ${N10}, not Lesson 10`, N10);

console.log("\nC. the course follows the stages' ranges in their listed order");
chk(order[0] === 81 && course.courseNumber(81, order) === 1, "the course opens on the F key drill, id 81, Lesson 1", order[0]);
chk(course.nextInCourse(9, order) === 15, "after the Right hand (id 9) comes Shift (id 15)", course.nextInCourse(9, order));
chk(course.nextInCourse(order[order.length - 1], order) === null, "and the last lesson has no next");
chk(JSON.stringify(course.COURSE_STAGES.map((st) => st.num)) === JSON.stringify(course.COURSE_STAGES.map((_, i) => i + 1)) && course.STAGES.every((st, i) => st.index === i), "each stage keeps its place in STAGES and is numbered by its place in the course");

console.log("\nD. one pass rule, stated as it is applied");
{
  const speeds = course.COURSE_STAGES.map((st) => st.pass[1]);
  chk(course.STAGES.every((st) => st.pass[0] === course.PASS_ACC) && course.PASS_ACC === 95, "every stage asks 95% accuracy", course.STAGES.map((st) => st.pass[0]).join(","));
  chk(speeds.every((v, i) => i === 0 || v >= speeds[i - 1]) && speeds[0] === course.PASS_WPM_FIRST && Math.max(...speeds) === course.PASS_WPM_LAST, "the speed asked never falls from one stage to the next", speeds.join(","));
  const first = course.passRule(81).wpm;
  chk(course.lessonPassed(first, 95, 81) && !course.lessonPassed(first - 0.1, 99, 81) && !course.lessonPassed(80, 94.9, 81), "lessonPassed() holds at the edges of a lesson's own rule");
  chk(JSON.stringify(course.missedRule(80, 84, 81)) === '["acc"]' && JSON.stringify(course.missedRule(5, 99, 81)) === '["wpm"]' && course.missedRule(5, 50, 81).join() === "acc,wpm", "missedRule() names the half a run missed, accuracy first");
  chk(lessons.every((l) => l.pass && l.pass.acc === course.passRule(l.id).acc && l.pass.wpm === course.passRule(l.id).wpm), "each lesson's record carries its own rule, for the caption drawn before the scripts run");
}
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
     which took over from the blog post of that name (31 October 2026).
     Since release 247 it reads both numbers from engine/course.js
     (src/_data/course.js), so it cannot state another. */
  {
    const f = "src/guide.md";
    const src = pageSource(f);
    const said = src.match(/\{\{ course\.passAcc \}\}% accuracy/g) || [];
    const fixed = src.match(/\d+% accuracy (?:at|and) \d+ wpm/g) || [];
    chk(said.length >= 2 && fixed.length === 0 && /\{\{ course\.passWpm \}\} wpm/.test(src), `${f} states the rule from the course's numbers, and none of its own`, fixed.join(" | ") || `${said.length} statements`);
  }
  const prose = course.STAGES.find((s) => /prose/i.test(s.label));
  chk(!/95/.test(prose.desc || ""), "no stage promises a different rule", prose.desc);
  const navJs = readFileSync(resolve(ROOT, "src/assets/js/nav.js"), "utf8");
  chk(!/unlock/i.test(navJs.slice(navJs.indexOf("Next lesson"), navJs.indexOf("The stored profile"))), "the menu's Next lesson says nothing about unlocking");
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
  const N9 = byId.get(9).n, R9 = course.passRule(9);
  chk(new RegExp(`^Lesson ${N9}: `).test(head), "the title gives the lesson's number in the course", head);
  chk(new RegExp(`^Lesson ${N9}: Right hand$`).test(head), "and its title", head);
  chk(/Keys: y u i o p j k l h n m/.test(cap), "the caption gives its keys", cap);
  chk(new RegExp(`Pass at ${R9.wpm} wpm and ${R9.acc}% accuracy\\.`).test(cap), "and its stage's pass rule", cap);

  console.log("\nG. passing the Right hand offers Shift next");
  await passLesson();
  const card = await page.evaluate(() => ({
    next: [...document.querySelectorAll("#tt-results a")].filter((a) => /Next lesson/.test(a.textContent)).map((a) => a.getAttribute("href")),
    note: ((document.getElementById("tt-lesson-advice") || {}).textContent || "").trim(),
  }));
  chk(card.next.length === 1 && card.next[0] === "/practice/?lesson=15", "Next lesson goes to id 15", JSON.stringify(card.next));
  const actions = () => page.evaluate(() => [...document.querySelectorAll("#tt-results .results__actions .results__btn")].map((b) => ({ label: b.getAttribute("aria-label") || b.textContent.trim(), enter: b.getAttribute("aria-keyshortcuts") === "Enter" })));
  {
    const a = await actions();
    const labels = a.map((b) => b.label);
    chk(labels[0] === "Next lesson" && a[0].enter && a.filter((b) => b.enter).length === 1, "Next lesson is the first button and has Enter", JSON.stringify(a));
    chk(labels.filter((l) => l === "Repeat").length === 1 && labels.indexOf("Repeat") > 0, "Repeat stands after it", labels.join(", "));
    chk(labels.filter((l) => l === "New words").length === 1 && labels.indexOf("New words") > labels.indexOf("Repeat"), "New words, for a lesson that draws its text, comes after Repeat", labels.join(", "));
  }
  chk(/^Lesson passed\. You are ready for the next one\.$/.test(card.note), "and the card says it was passed", card.note);
  {
    /* A run that misses: the card names the half, accuracy first. */
    await page.goto(B + "/practice/?lesson=9", { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    await page.click(".tt-stage").catch(() => {});
    const text = await surfaceText();
    await page.keyboard.type(text.split("").map((c, i) => (i % 6 === 3 && c !== " " ? "q" : c)).join(""), { delay: 70 });
    await page.waitForTimeout(1500);
    const miss = await page.evaluate(() => ((document.getElementById("tt-lesson-advice") || {}).textContent || "").trim());
    chk(new RegExp(`^Accuracy was [\\d.]+%\\. Slow down until it reaches ${R9.acc}%\\.$`).test(miss), "a run under the accuracy says so and asks to slow down", miss);
    const a = await actions();
    chk(["Repeat", "New words"].includes(a[0].label) && a[0].enter && a.some((b) => b.label === "Repeat") && a.some((b) => b.label === "Next lesson"), "a lesson not passed is offered again first, and Next lesson is still there", JSON.stringify(a));
    /* Enter on a pass opens the next lesson; a lesson that sets its text
       has no New words; every fifth lesson's first button is Review. */
    const f1 = order[0];
    await page.goto(B + `/practice/?lesson=${f1}`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    await passLesson();
    const first = (await actions()).map((b) => b.label);
    chk(first[0] === "Next lesson" && first.includes("Repeat"), `Lesson 1, passed: ${first.join(", ")}`);
    await page.keyboard.press("Enter");
    await page.waitForURL(new RegExp(`[?&]lesson=${order[1]}\\b`), { timeout: 10000 }).catch(() => {});
    chk(new RegExp(`[?&]lesson=${order[1]}\\b`).test(page.url()), "Enter opens Lesson 2", page.url());
    const fifth = order[course.REVIEW_EVERY - 1];
    await page.goto(B + `/practice/?lesson=${fifth}`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    await passLesson();
    const fa = await actions();
    chk(fa[0].label === "Review" && fa[0].enter && !fa.some((b) => b.label === "Next lesson"), `Lesson ${course.REVIEW_EVERY}, passed: Review first`, JSON.stringify(fa));
    await page.keyboard.press("Enter");
    await page.waitForURL(/[?&]review=/, { timeout: 10000 }).catch(() => {});
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    await passLesson();
    const ra = await actions();
    chk(ra[0].label === "Next lesson" && ra[0].enter, "a finished review: Next lesson first", JSON.stringify(ra));
  }

  console.log("\nH. auto-advance follows the course");
  await setProfile("p.preferences.autoAdvance = Object.assign({}, p.preferences.autoAdvance, { lesson: true });");
  await page.goto(B + "/practice/?lesson=9", { waitUntil: "load" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  await passLesson();
  await page.waitForTimeout(800);
  chk(/[?&]lesson=15\b/.test(page.url()), "passing the Right hand opens id 15 in place", page.url());
  const strip = ((await page.textContent("#tt-last-run").catch(() => "")) || "").replace(/\s+/g, " ");
  chk(new RegExp(`Lesson ${byId.get(9).n} passed`).test(strip), "the strip says it was passed", strip.slice(0, 80));
  const head2 = await page.evaluate(() => ((document.getElementById("tt-lesson-header") || {}).textContent || "").replace(/\s+/g, " ").trim());
  chk(new RegExp(`^Lesson ${byId.get(15).n}: `).test(head2), "and the title now reads the next lesson's number", head2.slice(0, 60));
  {
    /* Every REVIEW_EVERY lessons a review comes first (release 247). */
    const at = order[course.REVIEW_EVERY - 1];
    await page.goto(B + `/practice/?lesson=${at}`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    await passLesson();
    await page.waitForTimeout(800);
    chk(new RegExp(`[?&]review=${at}\\b`).test(page.url()), `after Lesson ${course.REVIEW_EVERY}, a review opens before Lesson ${course.REVIEW_EVERY + 1}`, page.url());
    const rcap = await page.evaluate(() => ((document.getElementById("tt-caption") || {}).textContent || "").replace(/\s+/g, " ").trim());
    chk(/^Review: the keys taught so far/.test(rcap), "and its caption says what it is", rcap);
    const taught = new Set("fjd".split(""));
    const rtext = (await surfaceText()).replace(/\s/g, "");
    chk(rtext.length > 0 && [...rtext].every((c) => taught.has(c)), "it holds only keys taught so far (f, j and d)", rtext.slice(0, 40));
  }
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
  chk(none.length === 1 && none.every((h) => h === `/practice/?lesson=${order[0]}`), "with nothing passed, the Learn panel offers Lesson 1", JSON.stringify(none));
  /* Start lessons until a lesson is passed (the owner's look-round of
     15 November 2026). */
  const startLabel = await page.evaluate(() => document.querySelector("#section-panel-learn [data-next-lesson]").textContent.trim());
  chk(startLabel === "Start lessons", "and calls it Start lessons", startLabel);
  await page.goto(B + "/menu/learn/", { waitUntil: "load" });
  await page.waitForTimeout(1000);
  const page1 = await nextHrefs();
  chk(page1.length >= 1 && page1.every((h) => h === `/practice/?lesson=${order[0]}`), "and so does the Learn page", JSON.stringify(page1));
  await setProfile("p.lessonBests = {}; for (const id of a) p.lessonBests[id] = { wpm: 40, acc: 97, at: '2026-10-15T00:00:00.000Z' };", order.slice(0, 9));
  const storedBefore = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.waitForFunction((h) => [...document.querySelectorAll("[data-next-lesson]")].every((a) => a.getAttribute("href") !== h), `/practice/?lesson=${order[0]}`, { timeout: 8000 }).catch(() => {});
  const nine = await nextHrefs();
  chk(nine.length === 1 && nine.every((h) => h === `/practice/?lesson=${order[9]}`), `with Lessons 1 to 9 passed, Next lesson is Lesson 10, id ${order[9]}`, JSON.stringify(nine));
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
      stages: box ? [...box.querySelectorAll(".lessons-about__item")].filter((i) => i.querySelector("dt").textContent.trim() !== "Training").map((i) => [i.querySelector("dt").textContent.trim(), i.querySelector("dd").textContent.trim()]) : [],
      card10: ((document.querySelector('.lesson-row[data-lesson="10"] .lesson-row__num .visually-hidden') || {}).textContent || "").trim(),
      shown10: ((document.querySelector('.lesson-row[data-lesson="10"] .lesson-row__num [aria-hidden]') || {}).textContent || "").trim(),
      reading: box ? [...box.querySelectorAll(".info-sheet__lede a")].map((a) => a.getAttribute("href")) : [],
    };
  });
  /* Since 31 October 2026 the page opens on its title and one line for
     beginners; the rule and "nothing is locked" are told in the guide. */
  const guideText = (await (await page.request.get(B + GUIDE_ALL)).text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  chk(new RegExp(`A lesson counts as passed at ${course.PASS_ACC}% accuracy, at a speed that starts at ${course.PASS_WPM_FIRST} wpm on the home row and rises stage by stage to ${course.PASS_WPM_LAST} wpm in the last; .*Nothing is locked`).test(guideText), "the guide states the rule and that nothing is locked");
  chk(lp.under.length === 0 && lp.info.length === 1 && lp.info[0][0] === await guideHrefAt("lessons", B) && lp.info[0][1] === "lessons-about", "the title has no line under it, and one i button, to the guide's Lessons", JSON.stringify({ under: lp.under, info: lp.info }));
  chk(lp.hint.length === 1 && /^New to touch typing\? Start with the guide\.$/.test(lp.hint[0]), "the i box opens with one line for beginners", JSON.stringify(lp.hint));
  {
    const want = course.COURSE_STAGES.filter((st) => st.desc).map((st) => [st.label, st.desc]);
    /* The build sets the site's prose apostrophes curly. */
    const plain = (x) => JSON.stringify(x).replace(/\u2019/g, "'");
    chk(await page.evaluate(() => [...document.querySelectorAll(".lessons-about__item dt")].some((d) => d.textContent.trim() === "Training")), "and a Training line after them, for the unlock rule and the map");
    chk(plain(lp.stages) === plain(want), `and a line for each stage with a description, led by its name, in order (${want.length})`, `${lp.stages.length} lines`);
  }
  chk(lp.card10 === `Lesson ${N10}` && lp.shown10 === String(N10), `lesson id 10's card shows ${N10}, said Lesson ${N10}`, `${lp.shown10} / ${lp.card10}`);
  /* The reading was three blog posts until the blog was removed
     (31 October 2026); it is now three sections of the guide. Each
     anchor must be in the guide's HTML as built, not added by its
     table-of-contents script, so the link lands with scripts off too. */
  const READING = ["where-to-start", "posture-and-the-keyboard", "accuracy-before-speed"];
  chk(lp.reading.length === 1 && lp.reading[0] === await guideHrefAt("where-to-start", B), "it links the guide's section for beginners", lp.reading.join(" "));
  const guideHtml = await (await page.request.get(B + GUIDE_ALL)).text();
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
    const STAGES = course.COURSE_STAGES;
    let f = await folds();
    /* Release 247 (the owner, November 30, 2026): the folds are the
       course. No path of stages above them; each row a dot. */
    const shape = await page.evaluate(() => ({
      path: document.querySelectorAll(".course-path, .course-path__stage").length,
      title: ((document.getElementById("every-lesson") || {}).textContent || "").trim(),
      dots: [...document.querySelectorAll("[data-lc-groups] > .lessons-stage")].every((d) => d.querySelector(":scope > summary .lc-fold__dot")),
    }));
    chk(shape.path === 0 && shape.title === "The course" && shape.dots, "no stage path above the list; the list is The course, each stage's row with its dot", JSON.stringify(shape));
    chk(f.length === STAGES.length && f.every((x, i) => x.tag === "DETAILS" && x.name === STAGES[i].label && x.count === `${x.rows} ${x.rows === 1 ? "lesson" : "lessons"}`),
      `each of the ${STAGES.length} stages is a fold, its name and its count of lessons on its row`, JSON.stringify(f.slice(0, 2).map(({ ids, ...x }) => x)));
    chk(f.filter((x) => x.open).map((x) => x.key).join() === f[0].key, "with no progress, the first stage alone is open", f.filter((x) => x.open).map((x) => x.key).join());
    const passed = [...f[0].ids, ...f[1].ids];
    await setProfile("p.lessonBests = {}; for (const id of a) p.lessonBests[id] = { wpm: 30, acc: 95, at: '2026-11-01T10:00:00.000Z' };", passed);
    await page.goto(B + "/lessons/", { waitUntil: "load" });
    f = await folds();
    chk(f.filter((x) => x.open).map((x) => x.key).join() === f[2].key && f[0].count === "Passed", "with the first two stages passed, the third stage alone is open, and the first reads Passed", JSON.stringify(f.map((x) => [x.key, x.open, x.count]).slice(0, 4)));
    {
      const st = await page.evaluate(() => [...document.querySelectorAll("[data-lc-groups] > .lessons-stage")].map((d) => d.getAttribute("data-state")));
      chk(st[0] === "done" && st[1] === "done" && st[2] === "next" && st[3] === "todo", "and the dots mark two stages done and the third as the one you are in", st.slice(0, 4).join(","));
      await page.goto(B + `/lessons/?stage=${f[5].key}`, { waitUntil: "load" });
      const asked = await page.evaluate((k) => document.querySelector(`[data-stage-fold="${k}"]`).open, f[5].key);
      chk(asked, "an address with ?stage= opens that stage's fold", f[5].key);
      /* A lesson missed yesterday comes back first, as a review. */
      const miss = f[4].ids[0];
      await setProfile("p.lessonResults = [{ lessonId: Number(a), at: new Date(Date.now() - 2 * 86400000).toISOString(), wpm: 10, acc: 80, errors: 9, durMs: 60000, passed: false, sessionId: 'rv1' }];", miss);
      await page.goto(B + "/lessons/", { waitUntil: "load" });
      const rv = await page.evaluate(() => ({ label: document.getElementById("next-lesson-label").textContent.trim(), go: document.getElementById("next-lesson-go").getAttribute("href") }));
      chk(rv.label === "Review" && rv.go === `/practice/?lesson=${miss}`, "a lesson missed on an earlier day is offered first, as a review", JSON.stringify(rv));
      await setProfile("p.lessonResults = [];");
      await page.goto(B + "/lessons/", { waitUntil: "load" });
      f = await folds();
    }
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
  await page.waitForFunction(() => document.querySelectorAll("#lesson-trends-list .lesson-row .glist__label").length > 0, null, { timeout: 10000 }).catch(() => {});
  const titles = await page.$$eval("#lesson-trends-list .lesson-row .glist__label", (ts) => ts.map((t) => t.firstChild.textContent.trim()));
  chk(titles.includes(`Lesson ${N10}`) && !titles.includes("Lesson 10"), `lesson id 10's row is titled Lesson ${N10}`, titles.filter((t) => /^Lesson/.test(t)).join(","));
  await setProfile("p.lessonResults = [{ lessonId: 45, at: '2026-10-15T10:00:00.000Z', wpm: 30, acc: 95, errors: 1, durMs: 60000, passed: true, sessionId: 's45' }];");
  await page.goto(B + "/stats/", { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#lesson-trends-list .lesson-row .glist__label").length > 0, null, { timeout: 10000 }).catch(() => {});
  const gone = await page.$$eval("#lesson-trends-list .lesson-row .glist__label", (ts) => ts.map((t) => t.firstChild.textContent.trim()));
  chk(gone.some((t) => t.startsWith("JavaScript: declarations (retired)")), "a retired lesson's results keep the title it had", gone.slice(0, 4).join(","));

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
  for (const [lay, says] of [["dvorak", true], ["colemak", true], ["azerty", true], ["qwerty-uk", false]]) {
    await setProfile("p.settings.layout = a;", lay);
    await page.goto(B + "/lessons/", { waitUntil: "load" });
    const q = await page.evaluate(() => {
      const el = document.getElementById("course-qwerty");
      const r = el.getBoundingClientRect();
      const hero = document.getElementById("next-lesson").getBoundingClientRect();
      const link = el.querySelector("a");
      return { shown: r.height > 0, line: el.textContent.trim(), above: r.bottom <= hero.top, href: link.getAttribute("href"), lessons: document.querySelectorAll(".lesson-row").length };
    });
    chk(q.shown === says && q.lessons > 400 && (!says || (q.line === "The course follows QWERTY. Training suits your layout." && q.above && q.href === "/lessons/?view=training")), says ? `${lay}: a line over the next lesson says the course follows QWERTY and links Training` : `${lay}: its letters are where QWERTY has them, so nothing is said`, JSON.stringify(q));
  }
  await setProfile("p.settings.layout = 'qwerty';");
  await page.goto(B + "/lessons/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => ({ hidden: document.getElementById("course-latin").hidden && document.getElementById("course-qwerty").hidden, cards: document.querySelectorAll(".lesson-row").length }));
  chk(back.hidden && back.cards > 400, "on QWERTY the Course lists its lessons and says nothing of it", JSON.stringify(back));

  chk(errors.length === 0, "no page errors", errors.join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
