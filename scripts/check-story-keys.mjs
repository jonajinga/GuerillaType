#!/usr/bin/env node
/* A story typed with the keys learned so far (plans/stories-and-courses.md,
   P3; art/stories/, a story with a `lesson`).

     A. Its words use only keys the course has taught by the end of its
        lesson, and it has no capital, since Shift comes later.
     B. The lessons page offers it once, right after that lesson, and
        never on a layout whose home row differs. Which layouts those are
        is worked out here again, by typing, and held to the build's list.
     C. Nothing waits on it: it is in no count and no number of the
        course, and the search, the filters and the sort leave it out and
        put it back where it was.
     D. It is typed from the row to the end, by its keys alone, with a
        check on the row afterward.

   A is node only; the rest needs a served build.
   Run: BASE_URL=http://127.0.0.1:8765 npm run story-keys */
import { STORIES } from "../art/stories/index.mjs";
import lessons from "../src/_data/lessons.js";
import courseData from "../src/_data/course.js";
import { courseOrder } from "../src/assets/js/engine/course.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
import { LAYOUT_LIST, layoutRows } from "../src/assets/js/engine/layouts.js";
import { courseTypes } from "../src/assets/js/engine/letters.js";
import { linesOf, countWords } from "../src/assets/js/story/shape.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${label}${!ok && detail ? `\n     ${detail}` : ""}`); if (ok) pass++; else fail++; };

const byId = new Map(lessons.map((l) => [l.id, l]));
const order = courseOrder(lessons.map((l) => l.id));
const taughtBy = (id) => {
  const out = new Set();
  for (const one of order) {
    const l = byId.get(one);
    for (const c of l.keys || (l.source === "literal" ? `${l.text}${l.teaches || ""}` : "")) if (!/\s/.test(c)) out.add(l.keys ? c : keyFor(c, true));
    if (one === id) break;
  }
  return out;
};
const placed = STORIES.map((s) => s.story).filter((s) => s.lesson);

console.log("\nA. only the keys taught by its lesson");
chk(placed.length > 0, "a story is bound to a lesson");
for (const s of placed) {
  chk(byId.has(s.lesson) && order.includes(s.lesson), `${s.title}: its lesson is in the course`, String(s.lesson));
  const text = linesOf(s).join(" "), taught = taughtBy(s.lesson);
  const early = [...new Set(text.replace(/ /g, ""))].filter((c) => !taught.has(c));
  chk(!early.length, `${s.title}: every key is taught by "${byId.get(s.lesson).title}"`, early.join(" "));
  chk(!/[A-Z]/.test(text), `${s.title}: no capital`);
}

/* A home row, by what its ten keys type without Shift. */
const ROW = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon"];
const types = (id) => { const at = new Map(layoutRows(id).flat().map((k) => [k.code, String(k.ch || "").toLowerCase()])); return ROW.map((c) => at.get(c) || "").join(""); };
const off = LAYOUT_LIST.map((l) => l.id).filter((id) => courseTypes(id) && types(id) !== "asdfghjkl;");
console.log("\nB. where it is offered");
chk(off.join() === courseData.offHome.join() && ["dvorak", "colemak", "azerty", "qwertz"].every((id) => off.includes(id)) && !off.includes("qwerty") && !off.includes("qwerty-uk"), "the build knows the layouts whose home row differs", `${off.join()} | ${courseData.offHome.join()}`);

if (!B) console.log("\n(BASE_URL not set: the browser half was skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const browser = await chromium.launch();
  const rows = (p, id) => p.evaluate((n) => {
    const all = [...document.querySelectorAll("[data-story-row]")], el = document.querySelector(`[data-story-row="${n}"]`);
    const seen = !!el && !el.hidden && !el.closest("[hidden]");
    return { all: all.length, seen, laid: !!el && el.getClientRects().length > 0, before: el && el.previousElementSibling && el.previousElementSibling.dataset.lesson, after: el && el.nextElementSibling && el.nextElementSibling.dataset.lesson, count: (document.querySelector("[data-lc-count]") || {}).textContent, done: !!el && !el.querySelector("[data-story-done]").hidden, wide: document.documentElement.scrollWidth <= innerWidth };
  }, id);
  const page = async (ctx = {}, layout = "") => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: "block", ...ctx });
    const p = await c.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !(/ERR_CONNECTION_REFUSED/.test(m.text()) && /\/totals\/run$/.test(m.location().url || ""))) errors.push(m.text()); });
    await p.goto(`${B}/lessons/`, { waitUntil: "load" });
    /* A search typed before the list's controls are up is not read. */
    const ready = () => p.waitForSelector("[data-lc][data-lc-ready]", { state: "attached" });
    await ready();
    if (layout) {
      await p.evaluate(async (id) => { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => { x.settings = { ...(x.settings || {}), layout: id }; return x; }); }, layout);
      await p.reload({ waitUntil: "load" });
      await ready();
    }
    return { p, errors, close: () => c.close() };
  };
  const s = placed[0], id = s.lesson, next = String(order[order.indexOf(id) + 1]);
  const right = (r) => r.all === placed.length && r.seen && r.laid && r.before === String(id) && r.after === next;

  const results = await Promise.all([
    (async () => {
      const out = [];
      const { p, errors, close } = await page();
      const first = await rows(p, id);
      out.push([right(first), `B. it stands between its lesson and the next`, JSON.stringify(first)]);
      out.push([first.wide && !first.done, "B. the page is no wider for it, and it is not marked as finished", JSON.stringify(first)]);
      const lessonRows = await p.evaluate(() => ({ n: document.querySelectorAll("[data-lc-results] .lesson-row").length, line: document.getElementById("next-lesson-line").textContent }));
      out.push([lessonRows.n === lessons.length && lessonRows.line.includes(lessons.length.toLocaleString("en-US")), "C. the course's count is its lessons alone", JSON.stringify(lessonRows)]);
      await p.fill("[data-lc-q]", "salad");
      out.push([!(await readUntil(() => rows(p, id), (r) => !r.seen)).seen, "C. a search leaves it out"]);
      await p.fill("[data-lc-q]", "");
      out.push([right(await readUntil(() => rows(p, id), right)), "C. clearing the search puts it back"]);
      const sort = async (v) => p.evaluate((x) => { const e = document.querySelector("[data-lc-sort]"); e.value = x || e.options[0].value; e.dispatchEvent(new Event("change", { bubbles: true })); }, v);
      await sort("difficulty");
      const sorted = await readUntil(() => rows(p, id), (r) => !r.laid);
      await sort("");
      const back = await readUntil(() => rows(p, id), right);
      out.push([!sorted.laid && right(back), "C. another sort leaves it out, and course order puts it back after its lesson", JSON.stringify({ sorted, back })]);

      await p.locator(`[data-story-row="${id}"] a`).focus();
      await p.keyboard.press("Enter");
      await p.waitForSelector("#story[data-ready]");
      const start = await p.evaluate(() => ({ s: new URLSearchParams(location.search).get("s"), by: document.getElementById("story-by").textContent, title: document.getElementById("story-title").textContent }));
      out.push([start.s === s.id && start.title === s.title && start.by === `${s.after ? `After ${s.after}. ` : ""}${countWords(s)} words.`, "D. the row opens the story, which says what is true of it", JSON.stringify(start)]);
      await p.click("#story-go");
      await p.keyboard.type(linesOf(s).join(" "), { delay: 70 });      // a speed a person could type, so that it counts
      await p.waitForSelector("#story[data-state=end]", { timeout: 8000 }).catch(() => {});
      out.push([await p.evaluate(() => document.getElementById("story").dataset.state) === "end", "D. its own keys type it to the end"]);
      const me = () => p.evaluate(() => { const x = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return { lessons: Object.keys(x.lessonBests || {}).length + (x.lessonResults || []).length, runs: (x.sessions || []).map((r) => r.mode) }; });
      const kept = await readUntil(me, (v) => v.runs.length > 0);
      await p.goto(`${B}/lessons/`, { waitUntil: "load" });
      const done = await rows(p, id);
      out.push([done.done && right(done), "D. the row then says that it is finished", JSON.stringify(done)]);
      out.push([!kept.lessons && JSON.stringify(kept.runs) === `["story"]`, "D. no lesson is passed by it, and it is one run, a story's", JSON.stringify(kept)]);
      out.push([!errors.length, "no error on the way", errors.join(" | ")]);
      await close();
      return out;
    })(),
    ...["dvorak", "azerty", "qwertz"].map(async (layout) => {
      const { p, close } = await page({}, layout);
      const r = await rows(p, id);
      await p.fill("[data-lc-q]", "row");
      await p.fill("[data-lc-q]", "");
      await p.waitForTimeout(400);
      const later = await rows(p, id);
      await close();
      return [[!r.seen && !later.seen, `B. ${layout}: it is not offered, and clearing a search does not bring it`, JSON.stringify({ r, later })]];
    }),
    (async () => {
      const { p, close } = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, "qwerty-uk");
      const r = await rows(p, id);
      const box = await p.locator(`[data-story-row="${id}"]`).boundingBox();
      await close();
      return [[right(r) && r.wide && box.height >= 44, "B. a phone, on the British layout: it is there, and a finger's height", JSON.stringify({ r, box })]];
    })(),
  ]);
  await browser.close();
  for (const [ok, label, detail] of results.flat()) chk(ok, label, detail);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
