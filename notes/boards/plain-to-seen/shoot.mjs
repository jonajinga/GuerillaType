/* Takes the pictures of Coach for the boards, from the built site: the page as
   it is, and the page as proposed, each from the same made-up history of
   scripts/lib/coach/histories.mjs.

     BASE_URL=http://127.0.0.1:8765 node notes/boards/plain-to-seen/shoot.mjs <folder> [--only=owner,new] */
process.env.TZ = "UTC";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
import { makeHistories, NOW } from "../../../scripts/lib/coach/histories.mjs";
import { dayNumber } from "../../../src/assets/js/engine/typed-instead.js";
import { coachHtml, drawing } from "./coach-model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), BASE = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), OUT = process.argv[2];
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
mkdirSync(OUT, { recursive: true });
const css = readFileSync(join(HERE, "pieces.css"), "utf8") + readFileSync(join(HERE, "coach-model.css"), "utf8");
const DAY = 86400000, H = Object.fromEntries(makeHistories().map((h) => [h.name, h.profile]));
const copy = (p) => structuredClone(p), back = (p, d) => { for (const s of p.sessions) s.at = new Date(Date.parse(s.at) - d * DAY).toISOString(); return p; };
const today = dayNumber(NOW);

/* A page like the one in the owner's picture: 76 wpm before mistakes and 71
   after, three weak keys, three mix-ups. */
function owner() {
  const p = back(copy(H["improver-mistakes"]), 1);
  for (const s of p.sessions) { s.wpm = Math.round((s.wpm + 17) * 100) / 100; s.raw = Math.round((s.raw + 15) * 100) / 100; s.acc = Math.round((s.acc - 0.4) * 10) / 10; }
  p.typedInstead = { g: { f: 5 }, y: { t: 8 }, e: { w: 6 } };
  p.typedInsteadDay = { g: { f: today }, y: { t: today - 9 }, e: { w: today - 4 } };
  p.coach = { aim: "auto", plan: null, log: [{ week: "2026-11-30", aim: "auto", sittings: { done: 3, of: 4 }, followed: true, measures: [{ id: "keys-acc", finding: "weak-keys", keys: ["b", "y"], before: 81, after: 86, better: true }], steps: ["drill-keys", "test-accuracy", "quote"] }] };
  return p;
}
function long() {
  const p = owner(), more = [];
  for (let k = 1; k < 8; k++) for (const s of p.sessions) more.push({ ...s, id: `${s.id}_${k}`, at: new Date(Date.parse(s.at) - k * 45 * DAY).toISOString() });
  p.sessions = [...p.sessions, ...more].slice(0, 1000);
  for (const s of p.sessions) { const [k1, w1, k2, w2] = s.eh, w = w1 + w2; s.eh = [k1, Math.round(w * 0.3), k2, w - Math.round(w * 0.3)]; s.mc = [900, 400, 2.6]; s.q4 = [76, 73, 70, 66].map((x) => x); }
  p.skill = copy(H["plateau-costs"].skill);
  return p;
}
function done() {
  const p = owner(), at = (m) => new Date(NOW - m * 60000).toISOString(), base = p.sessions[0];
  const run = (id, m, o) => ({ ...base, id, at: at(m), link: undefined, ...o });
  p.sessions.unshift(run("d1", 6, { mode: "quote", duration: null, end: 1 }), run("d2", 9, {}), run("d3", 12, {}), run("d4", 18, { mode: "drill", duration: null, ms: 180000, link: { drillId: "you-keys" } }));
  for (const k of [2, 3]) p.sessions.push(run(`e${k}`, k * 1440, { mode: "drill", duration: null, ms: 180000, link: { drillId: "you-keys" } }));
  return p;
}
const four = () => { const p = back(copy(H["new-9"]), 0); p.sessions = p.sessions.slice(0, 4); return p; };
const STATES = { owner: owner(), new: four(), none: back(copy(H["quarters-steady"]), 1), long: long(), done: done() };
/* One finding of each kind, for the sheet of drawings. */
const KINDS = ["mode-gap", "late-mistakes", "notice-late", "fades", "fatigue", "hesitation", "weak-pairs", "kind-swapped", "unsteady", "fast-flat", "rising", "slipping", "bursts-15", "few-days", "learner-37", "returning-34", "layout-colemak"];
for (const k of KINDS) STATES[`kind:${k}`] = copy(H[k]);

const browser = await chromium.launch();
async function open(state, w, theme, dsf = 2) {
  const phone = w === 390;
  const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: dsf, hasTouch: phone, isMobile: phone, reducedMotion: "reduce", serviceWorkers: "block", timezoneId: "UTC" });
  await ctx.addInitScript(({ off, theme }) => { localStorage.setItem("tt:theme", theme); const R = Date, now = () => R.now() + off; window.Date = new Proxy(R, { construct: (t, a) => new t(...(a.length ? a : [now()])), apply: () => new R(now()).toString(), get: (t, k) => (k === "now" ? now : t[k]) }); }, { off: NOW - Date.now(), theme });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(state, w, String(e).slice(0, 160)));
  await page.goto(`${BASE}/privacy/`, { waitUntil: "load" });
  await page.evaluate(async (p) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { const { id, name, createdAt, ...rest } = p; return Object.assign(x, rest); }); }, STATES[state]);
  await page.goto(`${BASE}/coach/`, { waitUntil: "load" });
  await page.waitForFunction(() => window.gtCoach);
  await page.waitForTimeout(400);
  return { ctx, page };
}
const read = (page) => page.evaluate(async () => {
  const { r, view, now } = window.gtCoach;
  const P = await import("/assets/js/engine/coach/plan.js"), C = await import("/assets/js/engine/coach/index.js"), W = await import("/assets/js/engine/coach/words.js"), S = await import("/assets/js/engine/coach/summary.js"), F = await import("/assets/js/util/format.js");
  const res = r || C.coach(view, { now });
  const have = view.sessions.filter(S.qualifies).length;
  if (!res.enough) return { enough: false, have };
  const c = P.advance(view, res, { now }).coach, pr = P.progress(c.plan, view, { now }), lw = P.lastWeek(c, { now });
  const m = lw && lw.measures[0], days = new Set(view.sessions.map((s) => F.localDayIso(new Date(s.at))));
  const speeds = Object.entries((view.skill || {}).days || {}).sort().map(([, t]) => Object.values(t)[0][1]);
  return {
    enough: true, have, findings: res.findings, plan: c.plan, counts: pr.today.steps, sit: pr.sittings, next: pr.today.next, aim: W.AIM_LABELS[c.aim],
    last: m ? { keys: m.keys, from: `${m.before}%`, to: `${m.after}%`, words: W.lastWeekWords(lw).title, done: lw.sittings.done, of: lw.sittings.of } : null,
    quarters: (() => { const q = view.sessions.filter((s) => Array.isArray(s.q4) && !s.sp).slice(0, 30).map((s) => s.q4); return [0, 1, 2, 3].map((i) => q.reduce((a, x) => a + x[i], 0) / (q.length || 1)); })(),
    splits: (() => { const q = view.sessions.filter((s) => Array.isArray(s.sp)).slice(0, 3).map((s) => s.sp); return q.length ? q[0].map((_, i) => q.reduce((a, x) => a + x[i][0], 0) / q.length) : []; })(),
    days14: Array.from({ length: 14 }, (_, i) => days.has(F.localDayIso(new Date(now - (13 - i) * 864e5)))), speeds,
  };
});
const ctxOf = (d) => ({ ...d, trend: d.speeds, weeks: () => d.speeds });
const put = (page, html) => page.evaluate(({ html, css }) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  const root = document.querySelector(".coach-page"); root.classList.add("is-model");
  for (const e of [...root.children]) if (!e.matches(".page-title, .ap-title, header")) e.remove();
  root.insertAdjacentHTML("beforeend", html);
}, { html, css });
/* The page from its top to the end of the Coach's own part. */
async function shot(page, name, full = true) {
  const h = await page.evaluate(() => Math.ceil(document.querySelector(".coach-page").getBoundingClientRect().bottom + scrollY + 32));
  await page.evaluate(() => { for (const e of document.querySelectorAll("[data-tab-bar], .tab-bar")) e.style.display = "none"; });
  await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 82, fullPage: true, clip: { x: 0, y: 0, width: page.viewportSize().width, height: Math.max(h, 500) } });
}
const words = (page) => page.evaluate(() => { const r = document.querySelector(".coach-page"); const vis = [...r.querySelectorAll("a[href], button, summary, select")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 2); const c = r.cloneNode(true); let n = 0; const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { const t = tw.currentNode, p = t.parentElement; if (!p.checkVisibility() || p.closest(".visually-hidden, .sr-only, option, svg")) continue; n += (t.data.match(/[\p{L}\p{N}][^\s]*/gu) || []).length; } return { words: n, controls: vis.length, heavy: r.querySelectorAll(".btn--primary, .btn--block").length && [...r.querySelectorAll(".btn--primary")].filter((e) => e.checkVisibility()).length, height: Math.round(r.getBoundingClientRect().height), small: vis.filter((e) => { const b = (e.closest("label") || e).getBoundingClientRect(); return b.height < 43.5; }).map((e) => e.className) }; });

const jobs = [];
const V = [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]];
const add = (state, sizes, what) => { if (!only.length || only.includes(state)) for (const [w, t] of sizes) jobs.push({ state, w, t, what }); };
add("owner", V, ["before", "before-open", "a", "a-open", "b", "b-open"]);
for (const s of ["new", "none", "long", "done"]) add(s, V, ["before", "a", "b"]);
const sizes = {};
async function work() {
  for (let j; (j = jobs.shift());) for (const what of j.what) {
    const { ctx, page } = await open(j.state, j.w, j.t), name = `${j.state}-${what}-${j.w}-${j.t}`;
    try {
      if (what.startsWith("before")) { if (what.endsWith("open")) await page.evaluate(() => document.querySelectorAll(".coach-finding").forEach((d) => { d.open = true; })); }
      else await put(page, coachHtml(ctxOf(await read(page)), { dir: what[0], open: what.endsWith("open") }));
      await page.waitForTimeout(150);
      sizes[name] = await words(page);
      await shot(page, name);
    } catch (e) { console.log(name, String(e).slice(0, 300)); }
    await ctx.close();
  }
}
await Promise.all([1, 2, 3, 4, 5].map(work));
if (!only.length || only.includes("kinds")) {
  const cards = [];
  for (const k of ["owner", ...KINDS.map((x) => `kind:${x}`)]) {
    const { ctx, page } = await open(k, 390, "light", 1);
    const d = ctxOf(await read(page));
    for (const f of d.findings) if (!cards.some((c) => c.id === f.id)) cards.push({ id: f.id, title: f.title, sub: f.sub, html: drawing(f, d).small });
    await ctx.close();
  }
  writeFileSync(join(OUT, "kinds.json"), JSON.stringify(cards, null, 1));
  for (const t of ["light", "dark"]) {
    const { ctx, page } = await open("owner", 1440, t, 2);
    await put(page, `<div class="cm" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:16px">${cards.map((c) => `<div class="cm-card"><div style="display:grid;gap:14px;padding:18px"><span class="cm-card__title">${c.title}</span><span>${c.html}</span></div></div>`).join("")}</div>`);
    await page.evaluate(() => { document.querySelector(".coach-page").style.maxWidth = "1240px"; });
    await shot(page, `kinds-1440-${t}`);
    await ctx.close();
  }
  console.log(cards.length, "kinds:", cards.map((c) => c.id).join());
}
await browser.close();
writeFileSync(join(OUT, `sizes${only.length ? "-" + only.join("-") : ""}.json`), JSON.stringify(sizes, null, 1));
console.log(Object.entries(sizes).map(([k, v]) => `${k}: ${v.words} words, ${v.controls} controls, ${v.heavy} black, ${v.height} px${v.small.length ? `, small ${v.small}` : ""}`).join("\n"));
