#!/usr/bin/env node
/* The footer: a camp at the foot of every page (plans/footer.md; the owner's
   choice of December 23, 2026). It covers assets/js/foot/camp.js,
   foot/light.js, foot/scene.js, foot/log.js, lib/foot-camp.js, and
   partials/foot.css. The links themselves are check-menu-coverage's, and
   the release number's are check-changelog's.

     A. The light, at every half hour of every month, in every weather, in
        light and dark, on ordinary and on colored pages: every word on a
        sign, a group's name, the page you are on, and the closing line
        stand 4.5 to 1 or better. The moon is full and new on days that are
        known. The seasons turn over in the south.
     B. The lines: each is one of the site's own quotes, can be typed with
        plain keys, and comes once. The gorilla's paths are the mark's.
     C. Nothing is loaded until the footer is near, and never on the home
        page while a test shows.
     D. At five widths, light and dark, by day and by night, in rain, snow
        and fog: no word is cut, no target is under 44 px, no sign covers
        another, nothing runs wide, and the picture moves nothing when it
        comes. On a phone each group starts closed and opens.
     E. The log takes no letter until it is pressed. Typed, it lights the
        fire, gives the author and the speed, and leaves Stats as it was.
        Escape leaves it. The fire is laid, lit, or high by the day's runs
        and the goal.
     F. With motion off, by the switch or the device, nothing moves. It
        stops out of view, and a device that falls behind has it still.
     G. Without scripts every link shows, and there is no log. On paper
        there is no footer. In forced colors the picture goes.
     H. A child's place shows no link it may not have (with accounts).
     I. What is a person's own (foot/mine.js, foot/mates.js): the keyboard
        in use, the medal and the beret they wear, their flag, and two
        friends whose pictures the browser already holds, for this account
        alone. Somebody new sees none of it and loads none of it. A child's
        place has no friends, flag, or beret there. The service is asked for nothing.

   Usage: npm run build, serve _site, then
     BASE_URL=http://127.0.0.1:8765 npm run footer
   Without BASE_URL only A and B run. */
import { readFileSync } from "node:fs";
import { campLight, inSouth, seasonOf, weatherOf } from "../src/assets/js/foot/light.js";
import { campScene, GUESTS, feastOf, guestOf } from "../src/assets/js/foot/scene.js";
import { footLines, footParts, footLineSets, LINES_EACH } from "../lib/foot-camp.js";

let pass = 0, fail = 0;
const chk = (ok, n, d = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || d === "" ? "" : `  ${String(typeof d === "string" ? d : JSON.stringify(d)).slice(0, 500)}`}`); ok ? pass++ : fail++; };
const B = (process.env.BASE_URL || "").replace(/\/$/, "");

console.log("A. the light");
{
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  let low = 99, n = 0; const bad = [];
  for (let month = 1; month < 13; month++) for (let hour = 0; hour < 24; hour += .5) for (const weather of ["clear", "cloud", "rain", "snow", "fog", "wind"]) for (const [dark, page] of [[false, "#ffffff"], [true, "#111111"], [false, "#fdf6e3"], [true, "#282a36"]]) {
    const v = campLight({ hour, month, weather, dark, page, fire: 2, date: new Date(2026, month - 1, 15, 12) }).vars; n++;
    for (const [w, a, b] of [["a sign's words", v.word, v.plank], ["a group's name", v["word-h"], v["plank-h"]], ["the page you are on", v["here-w"], v.here], ["the closing line", v.say, v["land-2"]]]) { const c = con(a, b); low = Math.min(low, c); if (c < 4.5) bad.push(`${w} ${c.toFixed(2)}, month ${month}, ${hour} h, ${weather}, ${page}`); }
  }
  chk(bad.length === 0, `every word reads at 4.5 to 1 or better in ${n} lights (the lowest is ${low.toFixed(2)})`, bad.slice(0, 5));
  const age = (d) => campLight({ hour: 22, month: 1, weather: "clear", date: new Date(d) }).age;
  /* A full moon and a new one of 2026, from the almanac: January 3 and August 12. */
  chk(Math.abs(age("2026-01-03T10:03Z") - .5) < .04 && (age("2026-08-12T17:37Z") < .04 || age("2026-08-12T17:37Z") > .96), "the moon is full on January 3, 2026, and new on August 12", [age("2026-01-03T10:03Z"), age("2026-08-12T17:37Z")]);
  chk(inSouth("Australia/Sydney") && inSouth("America/Sao_Paulo") && inSouth("Pacific/Auckland") && !inSouth("America/New_York") && !inSouth("Europe/Berlin") && !inSouth("") && seasonOf(1) === "winter" && seasonOf(1, true) === "summer", "January is winter in the north and summer in the south");
  const days = Array.from({ length: 366 }, (_, i) => new Date(2026, 0, 1 + i, 12)), snows = days.filter((d) => weatherOf(d, seasonOf(d.getMonth() + 1)) === "snow");
  chk(snows.length > 5 && snows.every((d) => [12, 1, 2].includes(d.getMonth() + 1)), "it snows only in winter", snows.length);
  const seen = new Set(days.flatMap((d) => [guestOf(d, true), guestOf(d, false)]));
  chk(seen.size === Object.keys(GUESTS).length, "every visitor comes at some time in the year", [...seen]);
  chk(feastOf(new Date(2026, 11, 31)) === "newyear" && feastOf(new Date(2026, 9, 29)) === "pumpkin" && feastOf(new Date(2026, 5, 23)) === "typewriter" && feastOf(new Date(2026, 11, 24)) === "lights" && feastOf(new Date(2026, 3, 4)) === "", "the camp keeps the new year, late December, Halloween, and June 23");
}

console.log("\nB. the lines and the gorilla");
{
  const lines = footLines(), ids = JSON.parse(readFileSync(new URL("../src/data/foot-lines.json", import.meta.url), "utf8"));
  chk(lines.length >= 200 && new Set(ids).size === ids.length && new Set(lines.map((l) => l[0])).size === lines.length, `${lines.length} lines, each once`);
  chk(footLineSets().sets * LINES_EACH >= lines.length, "and every one is in a set");
  const mark = readFileSync(new URL("../src/assets/img/mark/mark.svg", import.meta.url), "utf8"), p = footParts();
  chk([p.body, p.ear, p.boardMark, ...p.band.map((b) => b[1])].every((d) => mark.includes(d)) && p.keys.length === 10, "his head, body, bandana, and board are the mark's own paths");
  const L = campLight({ hour: 22, month: 12, weather: "snow", dark: false, fire: 1, date: new Date(2026, 11, 24, 22) }), a = campScene(p, L, { fire: 1, weather: "snow", dark: false, guest: "owl", feast: "lights", face: "calm" });
  chk(!/undefined|NaN/.test(a.back + a.camp + a.air), "the scene is drawn with every number in place");
}

if (!B) { console.log("\nNo BASE_URL: the parts that open the site were left out."); done(); }
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const open = async (url, { w = 1440, h = w < 700 ? 844 : 900, theme = "light", now = "", weather = "", js = true, init = null, ...more } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700, serviceWorkers: "block", javaScriptEnabled: js, ...more });
  const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(`${url} ${w}: ${e.message}`));
  const asked = []; p.on("request", (r) => { if (/\/assets\/(js\/)?foot\/|\/friends\b/.test(r.url())) asked.push(r.url()); });
  await p.addInitScript(([t, now, weather]) => { try { localStorage.setItem("tt:theme", t); } catch {} new MutationObserver((_, m) => { const f = document.querySelector(".site-footer"); if (f) { if (now) f.dataset.footNow = now; if (weather) f.dataset.footWeather = weather; m.disconnect(); } }).observe(document, { childList: true, subtree: true }); }, [theme, now, weather]);
  if (init) await p.addInitScript(init);
  await p.goto(B + url, { waitUntil: "load" });
  return { p, asked, done: () => ctx.close() };
};
const down = async (p) => { await p.evaluate(() => document.querySelector(".site-footer").scrollIntoView({ block: "end" })); await p.waitForSelector(".site-footer[data-camp]", { timeout: 8000 }); await p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)))); };
const fire = (p) => p.evaluate(() => { const f = document.querySelector(".foot-flames"); return f ? Number(f.dataset.fire) : 0; });

console.log("\nC. nothing until it is near");
{
  const { p, asked, done: end } = await open("/privacy/", {});
  await p.waitForTimeout(600);
  chk(asked.length === 0, "a long page asks for nothing of the camp at its top", asked);
  await down(p);
  chk(asked.some((u) => /camp\.js/.test(u)) && asked.filter((u) => /\.json/.test(u)).length === 2, "at its foot it asks for the scripts, the drawing, and one set of lines", asked);
  const painted = await p.evaluate(() => [...document.querySelectorAll(".site-footer [data-plane]")].map((e) => {
    const cv = e.querySelector("canvas"); if (!cv) return [e.dataset.plane, 0];
    const s = document.createElement("canvas"); s.width = s.height = 24; const c = s.getContext("2d"); c.drawImage(cv, 0, 0, 24, 24);
    return [e.dataset.plane, c.getImageData(0, 0, 24, 24).data.filter((v, i) => i % 4 === 3 && v > 8).length];
  }));
  chk(painted.length === 16 && painted.every(([k, n]) => n > 2 || k === "near" || k === "canopy"), "the camp's planes are painted, the nearest trees where there is room for them, and the leaves in their season", painted);
  await end();
  const home = await open("/", {}); await home.p.waitForTimeout(800);
  chk(home.asked.length === 0 && (await home.p.evaluate(() => getComputedStyle(document.querySelector(".site-footer")).display)) === "none", "the home page, with a test up, shows no footer and asks for nothing", home.asked);
  await home.done();
}

console.log("\nD. at every width");
await Promise.all([320, 390, 768, 1024, 1280, 1440, 1920].map(async (w) => {
  for (const [theme, now, weather] of [["light", "2026-07-10T12:00", "rain"], ["dark", "2026-12-24T22:00", "snow"], ["dracula", "2026-10-08T18:00", "fog"]]) {
    const { p, done: end } = await open("/privacy/", { w, theme, now, weather });
    const r = await p.evaluate(async () => {
      const foot = document.querySelector(".site-footer"), before = foot.offsetHeight, out = [];
      foot.scrollIntoView({ block: "end" });
      for (let i = 0; i < 160 && !foot.hasAttribute("data-camp"); i++) await new Promise((f) => setTimeout(f, 50));
      const two = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); await two();
      if (!foot.querySelector(".him")) out.push("no gorilla");
      if (foot.offsetHeight !== before) out.push(`it grew from ${before} to ${foot.offsetHeight} px as the picture and the line came`);
      if (document.documentElement.scrollWidth > innerWidth) out.push("the page runs wide");
      const see = () => {
        const t = [];
        for (const e of foot.querySelectorAll("a,button,p,.site-footer__name,.foot-log,.foot-log span")) {
          if (!e.getClientRects().length || getComputedStyle(e).visibility === "hidden") continue;
          const c = e.getBoundingClientRect(), what = e.textContent.trim().slice(0, 20);
          if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`cut: ${what}`);
          if (c.left < -1 || c.right > innerWidth + 1) out.push(`past the edge: ${what}`);
          if (e.matches("a,button,.foot-log")) { t.push([what, c]); if (c.height < 43.9) out.push(`small: ${what} ${c.height}`); }
        }
        for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const [x, a] = t[i], [y, d] = t[j]; if (a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1) out.push(`${x} covers ${y}`); }
      };
      const shut = [...foot.querySelectorAll(".site-footer__toggle")].filter((e) => e.getClientRects().length);
      if ((innerWidth < 768) !== (shut.length === 5)) out.push(`${shut.length} rows to open`);
      if (shut.some((e) => e.getAttribute("aria-expanded") !== "false")) out.push("a group starts open");
      see();
      if (shut.length) { shut.forEach((e) => e.click()); await two(); if ([...foot.querySelectorAll(".site-footer__links a")].some((a) => !a.getClientRects().length)) out.push("a link stays hidden"); see(); }
      return { out: [...new Set(out)], h: before };
    });
    chk(r.out.length === 0, `${w} px, ${theme}, ${weather} at ${now.slice(11)}: whole, plain, and still as it comes (${r.h} px)`, r.out);
    await end();
  }
}));

console.log("\nE. the log and the fire");
{
  const { p, done: end } = await open("/privacy/", { now: "2026-10-08T19:00" }); await down(p);
  const shut = await fire(p), stats = await p.evaluate(() => localStorage.getItem("tt:profiles"));
  await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.type("quick");
  chk(!(await p.evaluate(() => document.querySelector(".foot-log").hasAttribute("data-on"))), "it takes no letter before it is pressed");
  await p.keyboard.press("Escape");
  await p.evaluate(() => scrollTo(0, 1e6)); await p.focus(".foot-log"); await p.keyboard.press("Enter");
  const want = (await p.evaluate(() => [...document.querySelectorAll(".foot-log__line i")].map((i) => i.textContent).join(""))).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  await p.keyboard.type(want[0] + "~"); const slip = await p.evaluate(() => [document.querySelectorAll(".foot-log__line .ok").length, document.querySelectorAll(".foot-log__line .no").length, getComputedStyle(document.querySelector(".foot-log__line .no")).textDecorationLine]);
  chk(slip[0] === 1 && slip[1] === 1 && slip[2] === "line-through", "a wrong letter is struck through, not told by color alone", slip);
  await p.keyboard.press("Escape");
  chk(await p.evaluate(() => !document.querySelector(".foot-log input") && document.activeElement === document.querySelector(".foot-log")), "Escape leaves the line, and the log keeps its place for the keys");
  await p.keyboard.press("Enter"); await p.keyboard.type(want, { delay: 8 }); await p.waitForTimeout(200);
  const said = await p.textContent(".foot-log__cue");
  chk(/^.+ · [\d.,]+ wpm · 100%$/.test(said), "typed, it gives the author, the speed, and the accuracy", said);
  chk(shut === 0 && (await fire(p)) === 1, "and lights the fire that was laid", [shut, await fire(p)]);
  chk((await p.evaluate(() => localStorage.getItem("tt:profiles"))) === stats, "Stats are as they were");
  await end();
  /* The day's own runs, written as the recorder writes them (profile.daily). */
  const typed = async (day, prefs) => {
    const x = await open("/privacy/", {}); await x.p.evaluate(async ([day, prefs]) => {
      const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`), f = await import(`/assets/js/util/format.js?v=${window.__cssVersion}`);
      m.updateActive((p) => { p.daily = { ...(p.daily || {}), [f.todayIso()]: day }; p.preferences = { ...p.preferences, ...prefs }; return p; });
    }, [day, prefs]);
    await x.p.reload({ waitUntil: "load" }); await down(x.p); const r = [await fire(x.p), await x.p.textContent(".foot-log__cue")]; await x.done(); return r;
  };
  const lit = await typed({ timeMs: 60000, chars: 300, sessions: 1 }, {}), high = await typed({ timeMs: 700000, chars: 3000, sessions: 9 }, {}), short = await typed({ timeMs: 700000, chars: 3000, sessions: 9 }, { dailyGoal: "minutes", dailyGoalMinutes: 60 }), met = await typed({ timeMs: 60000, chars: 300, sessions: 1 }, { dailyGoal: "runs", dailyGoalRuns: 1 });
  chk(lit[0] === 1 && /^Type this to feed the fire\.$/.test(lit[1]), "a run today lights it", lit);
  chk(high[0] === 2 && /^The fire is high\./.test(high[1]), "ten minutes make it high where no goal is set", high);
  chk(short[0] === 1 && met[0] === 2, "a goal that is set decides it", [short, met]);
}

console.log("\nF. what moves, and when");
{
  const moving = (p) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest(".site-footer")).length);
  const on = await open("/privacy/", { weather: "rain" }); await down(on.p); await on.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still"));
  chk((await moving(on.p)) > 3, "in view it moves", await moving(on.p));
  /* The fire is drawn in a worker, so its pictures are compared (foot/fire.js). */
  const flames = (p) => p.evaluate(async () => { const at = () => { const s = document.createElement("canvas"); s.width = 60; s.height = 80; const c = s.getContext("2d"); c.drawImage(document.querySelector(".foot-flames"), 0, 0, 60, 80); return [...c.getImageData(0, 0, 60, 80).data].join(); }; const a = at(); await new Promise((f) => setTimeout(f, 400)); return [a === at() ? "still" : "burns", /[1-9]/.test(a)]; });
  const lit = () => { const d = new Date(); sessionStorage.setItem("gt:foot-fed", `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`); };
  {
    const f = await open("/privacy/", { init: lit }); await down(f.p); await f.p.evaluate(() => sessionStorage.removeItem("gt:foot-still"));
    if (await f.p.evaluate(() => document.querySelector(".site-footer").hasAttribute("data-still"))) { await f.p.reload({ waitUntil: "load" }); await down(f.p); }
    chk((await flames(f.p)).join() === "burns,true", "the fire burns", await flames(f.p));
    await f.p.evaluate(() => document.body.setAttribute("data-running", "")); await f.p.waitForTimeout(200);
    chk((await flames(f.p)).join() === "still,true", "and rests while a run is on", await flames(f.p)); await f.done();
    const q = await open("/privacy/", { init: lit, reducedMotion: "reduce" }); await down(q.p); await q.p.waitForTimeout(300);
    chk((await flames(q.p)).join() === "still,true", "with less motion asked for, it is one still flame", await flames(q.p)); await q.done();
    const n = await open("/privacy/", { init: () => { delete window.Worker; } }); await n.p.evaluate(lit); await n.p.reload({ waitUntil: "load" }); await down(n.p); await n.p.waitForTimeout(300);
    chk((await flames(n.p)).join() === "burns,true", "and without a worker it burns all the same", await flames(n.p)); await n.done();
  }
  /* Behind a game, and behind a phone's keyboard, the foot can count as in view (December 24, 2026). */
  for (const [what, set, unset] of [["a run is on", () => document.body.setAttribute("data-running", ""), () => document.body.removeAttribute("data-running")], ["a game covers the page", () => document.documentElement.classList.add("gx-lock"), () => document.documentElement.classList.remove("gx-lock")]]) {
    await on.p.evaluate(set); await on.p.waitForTimeout(200); const held = await moving(on.p);
    /* This machine draws without a graphics chip, and may be judged slow. */
    await on.p.evaluate(unset); await on.p.waitForTimeout(400); await on.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still")); const after = await moving(on.p);
    chk(held === 0 && after > 3, `while ${what} it rests, and it moves again after`, [held, after]);
  }
  {
    const seen = () => on.p.evaluate(() => { const f = document.querySelector(".site-footer"); return [document.documentElement.scrollHeight, [...f.querySelectorAll(".foot-art,.foot-camp")].filter((e) => getComputedStyle(e).display !== "none").length]; });
    const open_ = await seen(); await on.p.evaluate(() => document.documentElement.classList.add("gx-lock")); const under = await seen(); await on.p.evaluate(() => document.documentElement.classList.remove("gx-lock")); const back = await seen();
    chk(open_[1] > 0 && under[1] === 0 && under[0] === open_[0] && back.join() === open_.join(), "under a game its picture is not drawn, and the page keeps its height", [open_, under, back]);
  }
  await on.p.evaluate(() => scrollTo(0, 0)); await on.p.setViewportSize({ width: 1440, height: 300 }); await on.p.waitForTimeout(300);
  chk(await on.p.evaluate(() => { const f = document.querySelector(".site-footer"); return f.hasAttribute("data-away") && !f.getAnimations({ subtree: true }).some((a) => !(a.timeline instanceof (window.ViewTimeline || function () {}))); }), "out of view it stops");
  await on.done();
  const slow = await open("/privacy/", { weather: "clear", init: () => { const r = window.requestAnimationFrame.bind(window); let t = 0; window.requestAnimationFrame = (f) => r(() => f(t += 40)); } });
  await down(slow.p); await slow.p.waitForSelector(".site-footer[data-still]", { timeout: 8000 }).catch(() => {});
  chk(await slow.p.evaluate(() => document.querySelector(".site-footer").hasAttribute("data-still") && !!document.querySelector(".him")) && (await moving(slow.p)) === 0, "a device that drops frames has the same scene, still", await moving(slow.p));
  await slow.done();
  for (const [name, opts] of [["the device asks for less motion", { reducedMotion: "reduce" }], ["the Motion switch is off", null]]) {
    const x = await open("/privacy/", { weather: "snow", ...opts });
    if (!opts) { await x.p.evaluate(async () => { const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`); m.updateActive((p) => { p.preferences = { ...p.preferences, motion: false }; return p; }); }); await x.p.reload({ waitUntil: "load" }); }
    await down(x.p);
    chk((await moving(x.p)) === 0 && !!(await x.p.$(".him")), `where ${name}, nothing moves`, await moving(x.p)); await x.done();
  }
}

console.log("\nG. without scripts, on paper, and in forced colors");
{
  const bare = await open("/privacy/", { w: 390, js: false });
  const b = await bare.p.evaluate(() => { const v = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).length; return { links: v(".site-footer__links a"), all: document.querySelectorAll(".site-footer__links a").length, log: v(".foot-log"), rows: v(".site-footer__toggle"), names: v(".site-footer__name") }; });
  chk(b.links === b.all && b.all > 15 && b.log === 0 && b.rows === 0 && b.names === 5, "without scripts every link shows under its group's name, and there is no log", b); await bare.done();
  const paper = await open("/privacy/", {}); await paper.p.emulateMedia({ media: "print" });
  chk((await paper.p.evaluate(() => getComputedStyle(document.querySelector(".site-footer")).display)) === "none", "on paper there is no footer"); await paper.done();
  const forced = await open("/privacy/", { forcedColors: "active" }); await down(forced.p);
  chk(await forced.p.evaluate(() => [".foot-art", ".foot-camp"].every((s) => getComputedStyle(document.querySelector(s)).display === "none") && getComputedStyle(document.querySelector(".site-footer__links a")).borderTopStyle === "solid"), "in forced colors the picture goes and each sign has an edge"); await forced.done();
}

const accounts = readFileSync(new URL("../_site/index.html", import.meta.url), "utf8").includes("gt:room");
console.log("\nI. what is a person's own");
{
  const give = async (x, prefs, mates) => { await x.p.evaluate(async ([prefs, mates]) => {
    const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`);
    m.updateActive((p) => { p.preferences = { ...p.preferences, ...prefs }; p.depot = { ...(p.depot || {}), bought: { "flag-cc-fr": { at: "2026-10-01T00:00:00.000Z" } } }; return p; });
    if (mates) { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { handle: "TestHeron1" } })); sessionStorage.setItem("gt:foot-mates", JSON.stringify({ me: mates, pics: ["m:head:grin:teal:chimpanzee", "m:head:calm:red"] })); }
  }, [prefs, mates]); x.asked.length = 0; await x.p.reload({ waitUntil: "load" }); await down(x.p); await x.p.waitForFunction(() => document.querySelector(".foot-camp .board svg"), null, { timeout: 8000 }).catch(() => {}); };
  const has = (p) => p.evaluate(() => { const c = document.querySelector(".foot-camp"), n = (s) => c.querySelectorAll(s).length; return { board: n(".board svg"), medal: n(".medal"), flag: n(".own-flag"), beret: /#b8282e/.test(c.querySelector(".him").innerHTML), mates: n(".mate") }; });
  const none = await open("/about/", {}); await down(none.p);
  const bare = await has(none.p);
  chk(!bare.board && !bare.medal && !bare.flag && !bare.beret && !bare.mates && !none.asked.some((u) => /mine\.js/.test(u)), "somebody new has a whole camp, and nothing more is loaded for them", bare);
  await give(none, { outfit: ["head-beret-owner", "neck-medal-star", "flag-cc-fr"], quarters: { places: { keyboard: "keyboard-form-75" } } }, "");
  const own = await has(none.p);
  chk(own.board === 1 && own.medal === 1 && own.flag === (accounts ? 1 : 0) && own.beret && own.mates === 0, "their keyboard is on the crate, and he wears their beret, by their medal and, with accounts, under their flag", own);
  await give(none, {}, "SomebodyElse2"); chk((await has(none.p)).mates === 0, "friends kept for another account do not show", await has(none.p));
  await give(none, {}, "TestHeron1"); const sat = await has(none.p);
  chk(sat.mates === (accounts ? 2 : 0), accounts ? "two friends who show their pictures sit at the fire" : "without accounts nobody else sits at the fire", sat);
  chk(!none.asked.some((u) => /\/friends/.test(u)), "and the camp asks the account service for nothing", none.asked);
  await give(none, { quarters: { places: {} }, keyboard: { active: "b1", builds: [{ id: "b1", name: "Mine", settings: {}, parts: [] }] } }, "");
  chk((await has(none.p)).board === 1, "somebody who built a keyboard of their own has it on the crate", await has(none.p));
  await none.done();
  const kid = await open("/about/", { init: () => { localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Kid" }] })); localStorage.setItem("tt:session.v1", JSON.stringify({ user: { handle: "TestHeron1" } })); sessionStorage.setItem("gt:foot-mates", JSON.stringify({ me: "TestHeron1", pics: ["m:head:calm:red"] })); } });
  if (await kid.p.$("html[data-child]")) {
    await give(kid, { outfit: ["head-beret-owner", "neck-medal-star", "flag-cc-fr"], quarters: { places: { keyboard: "keyboard-form-75" } } }, "TestHeron1");
    const k = await has(kid.p);
    chk(k.board === 1 && k.medal === 1 && !k.mates && !k.flag && !k.beret, "a child's place has a keyboard and a medal, and no friends, flag, or beret", k);
  } else if (accounts) chk(false, "a child's place opens About");
  await kid.done();
}

if (accounts) {
  console.log("\nH. a child's place");
  const x = await open("/privacy/", { init: () => localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Kid" }] })) });
  await x.p.waitForTimeout(600);
  if (/\/privacy\//.test(x.p.url())) {
    const seen = await x.p.$$eval(".site-footer__links a", (els) => els.filter((e) => e.getClientRects().length && e.getBoundingClientRect().height).map((e) => e.getAttribute("href")));
    const away = (await import("../src/_data/childAway.js")).default.away.map((a) => `/${a.replace(/\$$/, "")}/`);
    chk(seen.length > 8 && !seen.some((h) => away.includes(h)), "no sign leads where a child may not go", seen);
    const all = (await import("../src/_data/navigation.js")).default.directory.flatMap((g) => g.items.map((i) => i.href)), left = all.filter((h) => !away.includes(h));
    chk(JSON.stringify(seen) === JSON.stringify(left) && !seen.includes("/support/"), "every other sign is there, and none for giving", left.filter((h) => !seen.includes(h)));
    const names = await x.p.$$eval(".site-footer__name", (els) => els.map((e) => [e.innerText.trim(), Math.round(e.getBoundingClientRect().height)]));
    chk(names.length === 5 && names[1][0] === "Play" && names.every(([, h]) => h > 30 && h < 60), "and the second group is Play there", names);
  } else chk(false, "a child's place opens Privacy", x.p.url());
  await x.done();
}
chk(errors.length === 0, "no page throws an error", errors);
await browser.close();
done();
function done() { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
