#!/usr/bin/env node
/* check-class-lesson: a class's lesson on the big screen
   (pages/class-lesson.js, viz/lesson-scenes.js, social/class-pieces.js,
   src/classes-class.njk; plans/classes.md, "The lesson").

   Always (node):
     A. The pieces: they follow the course from its first lesson, with no
        lesson left out before Capital letters; each line uses only keys
        taught by then, and every new key; the work is kept and done.
     B. The drawings: every key of every piece, on every keyboard offered,
        lights the key that types it and the finger the site's tables
        give; the bridge only grows, and names nobody; its five colors are
        3 to 1 or better on its ground in both themes.
     C. The page: no name, no sound, nothing new sent.
   Browser (BASE_URL, a build with accounts; the service is answered by
   the gate itself):
     D. A lesson from Start to End, at 1280 and at 390 px.

   Usage: node scripts/check-class-lesson.mjs
          BASE_URL=http://localhost:8885 node scripts/check-class-lesson.mjs */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { courseOrder } from "../src/assets/js/engine/course.js";
import lessons from "../src/_data/lessons.js";
import { keyCellFor } from "../src/assets/js/engine/layouts.js";
import { handTarget } from "../src/assets/js/viz/hand-guide.js";
import { PIECES, pieceName } from "../src/assets/js/social/class-pieces.js";
import * as C from "../src/assets/js/social/classes.js";
import { PLANKS, bridgeScene, fingerWords, gorillaAt, handsScene, planksFor } from "../src/assets/js/viz/lesson-scenes.js";
import { KEY, STEPS, keysOn, layoutsFor, nextPiece, tally, tallyFrom, taughtBefore } from "../src/assets/js/pages/class-lesson.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };

console.log("\n## A. The pieces");
{
  const order = courseOrder(lessons.map((l) => l.id)), all = PIECES.flatMap((p) => p.ids);
  chk(J(all) === J(order.slice(0, all.length)) && order[all.length] === 15, "they are the course's own lessons in its own order, up to Capital letters", J(all));
  const bad = [];
  PIECES.forEach((p, i) => {
    const known = new Set(` ${taughtBefore(i + 1)}${p.keys}`);
    for (const c of p.line) if (!known.has(c)) bad.push(`${p.keys}: ${c} is not taught yet`);
    for (const c of p.keys) if (!p.line.includes(c)) bad.push(`${p.keys}: ${c} is not in its line`);
    if (p.line.length > 34) bad.push(`${p.keys}: the line is long`);
  });
  chk(!bad.length, "each line is made of the keys taught by then, with every new key", bad.join("; "));
  chk(new Set(PIECES.map((p) => p.keys).join("").replace(";", "")).size === 26, "together they teach every letter");
  chk(pieceName(PIECES[1]) === "D and K" && C.workText({ kind: "piece", piece: 2 }) === "Keys: D and K", "a piece is named for its keys");
  chk(J(C.checkWork({ kind: "piece", piece: 2 })) === J({ kind: "piece", piece: 2 }) && [{ kind: "piece", piece: 0 }, { kind: "piece", piece: PIECES.length + 1 }, { kind: "piece", piece: "2" }, { kind: "piece", piece: 2, pupil: "x" }, { kind: "piece" }].every((w) => C.checkWork(w) === null),
    "it is kept as work, for the whole class, and nothing else is");
  const w = { kind: "piece", piece: 2 }, some = { lessonBests: { 84: {}, 85: {} } }, done = { lessonBests: Object.fromEntries(PIECES[1].ids.map((i) => [i, {}])) };
  chk(!C.workDone(w, null, some) && C.workDone(w, null, done) && C.workHref(w, some) === "/practice/?lesson=86", "it is done when its lessons are passed, and Start it goes to the first that is not");
  const cls = (work, dones) => ({ work: work && { id: "w1", work }, pupils: dones.map((d, i) => ({ id: `p${i}`, name: "x", summary: { done: d ? "w1" : null, mins: 0 } })) });
  chk(nextPiece(cls(null, [])) === 1 && nextPiece(cls(w, [1, 0])) === 2 && nextPiece(cls(w, [1, 1])) === 3 && nextPiece(cls({ kind: "piece", piece: PIECES.length }, [1])) === PIECES.length && nextPiece(cls({ kind: "training" }, [1])) === 1,
    "the sheet offers the keys set now until everyone has done them, and then the next");
}

console.log("\n## B. The drawings");
{
  const boards = layoutsFor(), bad = [];
  for (const l of boards) for (const p of PIECES) {
    if (!keysOn(p, l.id).length) bad.push(`${l.id}: none of ${p.keys}`);
    for (const k of keysOn(p, l.id)) {
      const t = handTarget(k, l.id), svg = handsScene(k, l.id, "");
      const lit = [...svg.matchAll(/<g class="is-on">[\s\S]*?<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
      if (t.code !== keyCellFor(k, l.id).code || lit.length !== 1 || lit[0] !== k.toUpperCase()) bad.push(`${l.id} ${k}: lights ${lit}`);
      if ((svg.match(/ls-finger is-on/g) || []).length !== 1) bad.push(`${l.id} ${k}: not one finger lit`);
      if (!svg.includes(fingerWords(k, l.id).toLowerCase())) bad.push(`${l.id} ${k}: its words`);
      if (/NaN|undefined/.test(svg)) bad.push(`${l.id} ${k}: a broken number`);
    }
  }
  chk(boards.length > 40 && !bad.length, `every key of every piece, on ${boards.length} keyboards, lights its own key and finger`, bad.slice(0, 6).join("; "));
  chk(fingerWords("d", "qwerty") === "Left middle finger" && fingerWords("d", "dvorak") === "Right index finger" && fingerWords(";", "qwertz") === "Right middle finger, with Shift held", "the finger is the keyboard's own", [fingerWords("d", "dvorak"), fingerWords(";", "qwertz")].join());
  chk(planksFor({ pupils: 0 }) === 0 && planksFor({ mins: 0, done: 0, pupils: 30 }) === 0 && planksFor({ mins: 1, done: 0, pupils: 30 }) === 1 && planksFor({ mins: 9999, done: 0, pupils: 30 }) === PLANKS / 2 && planksFor({ mins: 240, done: 30, pupils: 30 }) === PLANKS,
    "the first minute lays a key, and minutes and finished work make the whole bridge");
  let grows = true;
  for (let m = 0; m < 300; m += 7) if (planksFor({ mins: m + 7, done: 3, pupils: 30 }) < planksFor({ mins: m, done: 3, pupils: 30 })) grows = false;
  const at = [0, 1, 13, PLANKS].map(gorillaAt);
  chk(grows && at.every((g, i) => g.x > 0 && g.x < 1 && g.y > 0 && g.y < 1 && (!i || g.x > at[i - 1].x)), "it only grows, and the gorilla goes along it");
  chk((bridgeScene(5, "fj").match(/class="lb-key"/g) || []).length === PLANKS && (bridgeScene(5, "fj").match(/ hidden /g) || []).length === PLANKS - 5, "the keys laid are the ones shown");
  {
    const at = (o) => Object.entries(o).map(([id, mins]) => ({ id, summary: mins == null ? null : { mins } }));
    let t = tallyFrom(at({ a: 10, d: 40 }));
    const sums = [{ a: 12, b: null, d: 40 }, { a: 12, c: 3, d: 41 }, { a: 12, c: 3, d: 41 }, { a: 2, c: 0, d: 1 }, { a: 5 }].map((o) => (t = tally(t, at(o))).sum);
    chk(J(sums) === J([2, 6, 6, 9, 12]), "minutes count from the start, a late pupil's from none; a Monday, or a pupil taken out, takes nothing away", J(sums));
  }
  const css = read("src/assets/css/partials/pages/class-lesson.css");
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const tok = Object.fromEntries([...css.matchAll(/--(lb-\w+):light-dark\((#\w{6}),(#\w{6})\)/g)].map((m) => [m[1], [m[2], m[3]]]));
  const low = Object.keys(tok).filter((k) => k !== "lb-ground").flatMap((k) => [0, 1].map((i) => [k, i, ratio(tok[k][i], tok["lb-ground"][i])])).filter((x) => x[2] < 3);
  chk(Object.keys(tok).length === 6 && !low.length, "the stage has one ground and five colors, each 3 to 1 or better on it in both themes", J(low));
}

console.log("\n## C. The page");
{
  const js = read("src/assets/js/pages/class-lesson.js"), page = read("src/classes-class.njk"), scenes = read("src/assets/js/viz/lesson-scenes.js");
  chk(!/new Audio|AudioContext|sound/i.test((js + scenes).replace(/\/\*[\s\S]*?\*\//g, "")), "no sound");
  chk(!/fetch\(|apiFetch|sendBeacon|net\//.test(js + scenes) && /setWork\(\{ kind: "piece", piece: n \}\)/.test(js), "it asks the service for nothing of its own but to set the work");
  chk((js.match(/\.name\b/g) || []).length === 2 && /head\(d\.pupils\[i\]\.name\)/.test(js) && /new Option\(l\.name/.test(js), "a pupil's name is used for the picture alone, and not written");
  chk(/<a href="\/contact\/\?about=problem">tell me<\/a>/.test(page) && !/@/.test(page.replace(/\{[%#{][\s\S]*?[%#}]\}/g, "")), "a teacher can say what went wrong, through the contact form");
  chk(/how far the lesson on the big screen has come/.test(read("src/privacy.md")), "the privacy page says what the tab keeps");
  chk(/follow\(\(\) => \(lesson && lesson\.quiet\(\)/.test(read("src/assets/js/pages/classes-page.js")), "the class is not read while the lesson has no use for it");
}

if (B) {
  console.log("\n## D. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const SITE = join(ROOT, "_site");
  const html = existsSync(join(SITE, "classes/class/index.html"));
  const res = await fetch(`${B}/classes/class/`);
  if (!res.ok) chk(!html, "a build without accounts has no class page");
  else {
    const tag = ((await res.text()).match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [""])[0];
    const API = ((tag.match(/\bcontent=["']?([^"'\s>]+)/i) || [])[1] || "").replace(/\/$/, "");
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const ME = { id: "u-1", handle: "QuietOtter123" };
    const browser = await chromium.launch();
    for (const [w, h] of [[1280, 720], [390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
      const p = await ctx.newPage(), errors = [], asked = [];
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      let work = null, pupils = [{ id: "pa", name: "Amber Otter", summary: { v: 1, lessons: 1, wpm: 9, acc: 90, mins: 10, done: null, keys: [] } }];
      await p.route(`${API}/**`, async (r) => {
        const q = r.request(), u = new URL(q.url());
        const send = (status, body) => r.fulfill({ status, headers: cors, contentType: "application/json", body: J(body) });
        if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        if (u.pathname === "/auth/me") return send(200, { user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname.startsWith("/classes")) asked.push(`${q.method()} ${u.pathname}`);
        if (u.pathname === "/classes/c1/work") { work = { id: "w".repeat(16), at: new Date().toISOString(), work: q.postDataJSON().work }; return send(200, { work }); }
        if (u.pathname === "/classes/c1") return send(200, { id: "c1", name: "Quiet Otters", code: "QTR-4827", work, pupils, max: 40 });
        return send(404, { error: "not_found", message: "No such endpoint." });
      });
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), J({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
      await p.goto(`${B}/classes/class/?id=c1`, { waitUntil: "load" });
      await p.waitForSelector("#class-view:not([hidden])", { timeout: 15000 });
      const title = () => p.evaluate(() => document.getElementById("lesson-title").textContent.trim());
      const step = () => p.evaluate(() => document.getElementById("class-lesson").dataset.at);
      const clean = () => p.evaluate(() => {
        const d = document.getElementById("class-lesson"), t = d.innerText, box = (e) => e.getBoundingClientRect();
        const cut = [...d.querySelectorAll("p,h2,button")].filter((e) => e.offsetParent && !e.classList.contains("visually-hidden") && (box(e).right > innerWidth + 1 || box(e).left < -1)).map((e) => e.id || e.className);
        return { named: /Amber|Brisk/.test(t), wide: d.scrollWidth - d.clientWidth, tall: d.scrollHeight - d.clientHeight, cut };
      });
      const fits = async (what) => { const c = await clean(); chk(!c.named && c.wide <= 0 && !c.cut.length && (w < 1000 || c.tall <= 1), `${w} px, ${what}: nothing cut, and no name`, J(c)); };

      await p.click("#lesson-open");
      await p.waitForSelector("#lesson-sheet[open]", { timeout: 10000 });
      await p.selectOption("#lesson-piece", { label: "D and K" });
      chk(/^Start sets these keys as the class's work\.$/.test(await p.textContent("#lesson-note")), "the sheet says that Start sets the work", await p.textContent("#lesson-note"));
      await p.click("#lesson-start");
      await p.waitForSelector("#class-lesson[open]", { timeout: 10000 });
      chk(work && J(work.work) === J({ kind: "piece", piece: 2 }), "Start sets D and K as the work", J(work));
      chk((await step()) === "join" && (await p.innerText("#class-lesson .class-lesson__code")) === "QTR-4827" && (await p.locator("#lesson-heads .disc").count()) === 1, "step 1: the code, and a head for the pupil who is in");
      await fits("step 1");
      pupils = [...pupils, { id: "pb", name: "Brisk Heron", summary: null }];
      await p.waitForFunction(() => document.querySelectorAll("#lesson-heads .disc").length === 2, null, { timeout: 15000 }).catch(() => {});
      chk((await p.locator("#lesson-heads .disc").count()) === 2 && /^2 pupils in the class$/.test(await p.innerText("#lesson-here")), "a pupil who joins shows within seconds");

      await p.click("#lesson-next");
      chk((await title()) === "D Left middle finger" && /Step 2 of 5\. D\. Left middle finger\./.test(await p.textContent("#lesson-said")), "step 2: D, by its finger, and said aloud to a screen reader", await title());
      await fits("step 2");
      await p.keyboard.press("d");
      chk(await p.evaluate(() => document.querySelector(".ls-hands").classList.contains("is-pressed")), "the key itself answers");
      await p.keyboard.press("PageDown");
      chk((await title()) === "K Right middle finger", "a presenter's remote goes on to K", await title());
      await p.keyboard.press("ArrowRight");
      const n = asked.length;
      chk((await step()) === "line" && (await title()) === "Type together", "step 3: a line typed together");
      await fits("step 3");
      await p.keyboard.type("dk xkd", { delay: 20 });
      chk((await p.textContent("#lesson-type .is-typed")) === "dk kd", "the line follows the right keys, and a wrong one changes nothing", await p.textContent("#lesson-type .is-typed"));
      await p.click("#lesson-next");
      chk((await step()) === "bridge" && (await p.locator(".lb-key:not([hidden])").count()) === 0, "step 4: the bridge, before anyone has typed");
      await fits("step 4");
      chk(asked.length === n, "nothing was asked of the service while the class was taught", J(asked.slice(n)));
      pupils = [{ ...pupils[0], summary: { ...pupils[0].summary, mins: 18, done: work.id } }, pupils[1]];
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
      await p.waitForFunction(() => document.querySelectorAll(".lb-key:not([hidden])").length > 0, null, { timeout: 40000 }).catch(() => {});
      chk((await p.locator(".lb-key:not([hidden])").count()) === planksFor({ mins: 8, done: 1, pupils: 2 }) && (await p.innerText("#lesson-typed")) === "8 minutes typed by the class.", "it grows by what the class has typed since the start", await p.innerText("#lesson-typed"));

      /* Closed by mistake: the same tab goes on. */
      await p.keyboard.press("Escape");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector("#class-view:not([hidden])", { timeout: 15000 });
      await p.click("#lesson-open");
      await p.waitForSelector("#lesson-resume:not([hidden])", { timeout: 10000 });
      await p.click("#lesson-resume");
      chk((await step()) === "bridge" && (await p.locator(".lb-key:not([hidden])").count()) > 0, "closed by mistake and opened again, the lesson goes on where it was");
      await p.click("#lesson-next");
      chk((await title()) === "Hands off the keys" && (await p.innerText("#lesson-learned")) === "Today: D and K." && (await p.innerText("#lesson-total")) === "The class typed 8 minutes.", "step 5: hands off, what was learned, and what the class typed");
      await fits("step 5");
      await p.click("#lesson-next");
      chk(!(await p.$("#class-lesson[open]")) && (await p.evaluate((k) => sessionStorage.getItem(k), KEY)) === null, "End closes it, and the tab forgets it");
      chk(asked.filter((a) => a.startsWith("PUT")).length === 1 && asked.every((a) => /^(GET \/classes\/c1|PUT \/classes\/c1\/work)$/.test(a)), "one thing was set, and nothing else sent", J([...new Set(asked)]));
      chk(!errors.length, "no page errors", errors.join(" | "));
      await ctx.close();
    }
    /* The shapes of many projectors, with a full room, and at 200 percent. */
    for (const [w, h, what] of [[1024, 768, "1024x768"], [1280, 720, "1280x720"], [640, 360, "1280x720 at 200 percent"]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
      const p = await ctx.newPage(), pupils = Array.from({ length: 35 }, (_, i) => ({ id: `p${i}`, name: `Amber ${i}`, summary: null }));
      let work = null;
      await p.route(`${API}/**`, async (r) => {
        const q = r.request(), u = new URL(q.url()), send = (body, status = 200) => r.fulfill({ status, headers: cors, contentType: "application/json", body: J(body) });
        if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        if (u.pathname === "/auth/me") return send({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/classes/c1/work") { work = { id: "w".repeat(16), at: new Date().toISOString(), work: q.postDataJSON().work }; return send({ work }); }
        if (u.pathname === "/classes/c1") return send({ id: "c1", name: "Quiet Otters", code: "QTR-4827", work, pupils, max: 40 });
        return send({ error: "not_found", message: "No such endpoint." }, 404);
      });
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), J({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
      await p.goto(`${B}/classes/class/?id=c1`, { waitUntil: "load" });
      await p.waitForSelector("#class-view:not([hidden])", { timeout: 15000 });
      await p.click("#lesson-open");
      await p.waitForSelector("#lesson-sheet[open]", { timeout: 10000 });
      await p.click("#lesson-start");
      await p.waitForSelector("#class-lesson[open]", { timeout: 10000 });
      const bad = [];
      for (let i = 0; i < 6; i++) {
        const c = await p.evaluate(() => {
          const d = document.getElementById("class-lesson"), n = document.getElementById("lesson-next").getBoundingClientRect(), box = (e) => e.getBoundingClientRect();
          const out = [...d.querySelectorAll("p,h2,button,.disc,.ls-hands")].filter((e) => e.offsetParent !== null && !e.classList.contains("visually-hidden") && e.textContent.trim() && (box(e).right > innerWidth + 1 || box(e).left < -1)).map((e) => e.id || e.className);
          return { at: d.dataset.at, tall: d.scrollHeight - d.clientHeight, wide: d.scrollWidth - d.clientWidth, out, next: n.top >= 0 && n.bottom <= innerHeight };
        });
        /* At 200 percent a step may scroll, but never sideways, and Next is in view. */
        if (c.wide > 0 || c.out.length || !c.next || (w > 700 && c.tall > 1)) bad.push(c);
        if (i < 5) await p.click("#lesson-next");
      }
      chk(!bad.length, `${what}, 35 pupils: every step fits, with Next in view`, J(bad));
      await ctx.close();
    }
    await browser.close();
  }
} else console.log("\n(BASE_URL not set: the browser checks D are skipped)");
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
