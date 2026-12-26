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
        in use, their own character in what it wears, their flag, and two
        friends whose pictures the browser already holds, for this account
        alone. Somebody new sees none of it and loads none of it. A child's
        place has no friends and no flag on the pole. The service is asked for nothing.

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
  const L = campLight({ hour: 22, month: 12, weather: "snow", dark: false, fire: 1, date: new Date(2026, 11, 24, 22) }), a = campScene(p, L, { fire: 1, weather: "snow", dark: false, guest: "owl", feast: "lights", face: "calm" }, { mid: 0, W: 1480, wide: 1480 });
  chk(Object.keys(a.camp).length > 5 && !/undefined|NaN|\[object/.test(a.back + Object.values(a.camp).join("") + a.air), "the scene is drawn with every number in place");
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
  chk(painted.length === 26 && painted.every(([k, n]) => n > 2 || ["near", "canopy", "blades1", "blades2", "sheen"].includes(k)), "the camp's planes are painted, the nearest trees where there is room for them, and the leaves in their season", painted);
  await end();
  const home = await open("/", {}); await home.p.waitForTimeout(800);
  chk(home.asked.length === 0 && (await home.p.evaluate(() => getComputedStyle(document.querySelector(".site-footer")).display)) === "none", "the home page, with a test up, shows no footer and asks for nothing", home.asked);
  await home.done();
}

console.log("\nD. at every width");
/* On an ordinary page, and on the welcome, whose <main> has no side room and no most width. */
for (const url of ["/privacy/", "/welcome/"]) await Promise.all([320, 390, 768, 1024, 1280, 1440, 1920].map(async (w) => {
  for (const [theme, now, weather] of [["light", "2026-07-10T12:00", "rain"], ["dark", "2026-12-24T22:00", "snow"], ["dracula", "2026-10-08T18:00", "fog"]]) {
    const { p, done: end } = await open(url, { w, theme, now, weather });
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
    chk(r.out.length === 0, `${url} ${w} px, ${theme}, ${weather} at ${now.slice(11)}: whole, plain, and still as it comes (${r.h} px)`, r.out);
    await end();
  }
}));

{
  /* The oak, bare and in leaf, ends below the top of the sky, and is not cut off there (December 25, 2026). */
  const tops = [];
  for (const w of [360, 430, 760, 768, 1440]) for (const now of ["2026-01-15T13:00", "2026-07-10T13:00"]) {
    const x = await open("/privacy/", { w, now, weather: "clear" }); await down(x.p); await x.p.waitForTimeout(300);
    tops.push([w, now.slice(5, 7), await x.p.evaluate(() => {
      const top = document.querySelector(".site-footer").getBoundingClientRect().top;
      return Math.round(Math.min(...["yard", "canopy"].map((k) => {
        const cv = document.querySelector(`.site-footer [data-plane="${k}"] canvas`); if (!cv) return Infinity;
        const { data } = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height), i = data.findIndex((v, n) => n % 4 === 3 && v > 40), box = cv.getBoundingClientRect();
        return box.top + (Math.floor(i / 4 / cv.width) / cv.height) * box.height - top;
      })));
    })]); await x.done();
  }
  chk(tops.every(([, , t]) => t > 2 && t < 400), "the oak's crown ends inside the scene at five widths, bare and in leaf", tops);
  console.log("        px below the top:", tops.map((t) => t.join(" ")).join(", "));
}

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

const accounts = readFileSync(new URL("../_site/index.html", import.meta.url), "utf8").includes("gt:room");
console.log("\nF. what moves, and when");
{
  /* A device that has kept up already: what moves is checked here, and not how busy this machine is. */
  const quick = () => { if (!sessionStorage.getItem("gt:foot-still")) sessionStorage.setItem("gt:foot-still", "0"); };
  const moving = (p) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest(".site-footer")).length);
  const on = await open("/privacy/", { weather: "rain", init: quick }); await down(on.p); await on.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still"));
  chk((await moving(on.p)) > 3, "in view it moves", await moving(on.p));
  /* The fire is drawn in a worker, so its pictures are compared (foot/fire.js). */
  const flames = (p) => p.evaluate(async () => { const at = () => { const s = document.createElement("canvas"); s.width = 60; s.height = 80; const c = s.getContext("2d"); c.drawImage(document.querySelector(".foot-flames"), 0, 0, 60, 80); return [...c.getImageData(0, 0, 60, 80).data].join(); }; const a = at(); await new Promise((f) => setTimeout(f, 400)); return [a === at() ? "still" : "burns", /[1-9]/.test(a)]; });
  const lit = () => { if (!sessionStorage.getItem("gt:foot-still")) sessionStorage.setItem("gt:foot-still", "0"); const d = new Date(); sessionStorage.setItem("gt:foot-fed", `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`); };
  {
    const f = await open("/privacy/", { init: lit }); await down(f.p); await f.p.evaluate(() => sessionStorage.removeItem("gt:foot-still"));
    if (await f.p.evaluate(() => document.querySelector(".site-footer").hasAttribute("data-still"))) { await f.p.reload({ waitUntil: "load" }); await down(f.p); }
    const burns = async (p) => { let r = []; for (let k = 0; k < 8 && r[0] !== "burns"; k++) r = await flames(p); return r; }, one = await burns(f.p); chk(one.join() === "burns,true", "the fire burns", one);
    /* The camp is as large as the room between its signs, so another width draws the fire anew. */
    const sized = []; for (const width of [1290, 1700, 1440]) { await f.p.setViewportSize({ width, height: 900 }); await f.p.waitForTimeout(700); await f.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still")); sized.push((await burns(f.p)).join()); }
    chk(sized.every((s) => s === "burns,true"), "and burns on when the window changes its width", sized);
    await f.p.evaluate(() => document.body.setAttribute("data-running", "")); await f.p.waitForTimeout(200);
    chk((await flames(f.p)).join() === "still,true", "and rests while a run is on", await flames(f.p)); await f.done();
    const q = await open("/privacy/", { init: lit, reducedMotion: "reduce" }); await down(q.p); await q.p.waitForTimeout(300);
    chk((await flames(q.p)).join() === "still,true", "with less motion asked for, it is one still flame", await flames(q.p)); await q.done();
    /* A window made narrower draws the camp smaller, and so its fire anew: once it was put out twice, and never lit again. */
    const z = await open("/privacy/", { init: lit }); await down(z.p); const before = errors.length, size = () => z.p.evaluate(() => document.querySelector(".site-footer").style.getPropertyValue("--cz")), wide = await size();
    await z.p.evaluate(() => { window.__fire = document.querySelector(".foot-flames"); });
    await z.p.setViewportSize({ width: 1290, height: 900 }); await down(z.p); await z.p.waitForFunction(() => document.querySelector(".foot-flames") !== window.__fire, null, { timeout: 8000 }).catch(() => {});
    const small = await size(), anew = await z.p.evaluate(() => document.querySelector(".foot-flames") !== window.__fire);
    await z.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still")); await z.p.evaluate(() => document.body.setAttribute("data-running", "")); await z.p.waitForTimeout(200); await z.p.evaluate(() => document.body.removeAttribute("data-running")); await z.p.waitForTimeout(200);
    const lives = await burns(z.p); chk(wide !== small && anew && lives.join() === "burns,true" && errors.length === before, "in a window made narrower the fire is drawn anew, and burns on", { wide, small, anew, lives, errors: errors.slice(before) }); await z.done();
    const n = await open("/privacy/", { init: () => { delete window.Worker; } }); await n.p.evaluate(lit); await n.p.reload({ waitUntil: "load" }); await down(n.p); await n.p.waitForTimeout(300);
    const two = await burns(n.p); chk(two.join() === "burns,true", "and without a worker it burns all the same", two); await n.done();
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
  {
    /* A run just above the foot: nothing of it is drawn, and it is whole again when it is reached. More than a
       screen away it is not drawn at rest either, so this starts and ends 40 px short of it. */
    const near = () => on.p.evaluate(() => scrollTo(0, scrollY + document.querySelector(".site-footer").getBoundingClientRect().top - innerHeight - 40));
    const at = () => on.p.evaluate(() => [document.documentElement.scrollHeight, [...document.querySelectorAll(".site-footer :is(.foot-art,.foot-camp)")].filter((e) => getComputedStyle(e).display !== "none").length]);
    await near(); await on.p.waitForTimeout(300); const rest = await at(); await on.p.evaluate(() => document.body.setAttribute("data-running", "")); await on.p.waitForTimeout(100); const run = await at();
    await down(on.p); await on.p.waitForTimeout(300); const met = await at(); await on.p.evaluate(() => { document.body.removeAttribute("data-running"); }); await near(); await on.p.waitForTimeout(300); const back = await at();
    chk(rest[1] === 2 && run[1] === 0 && met[1] === 2 && back[1] === 2 && run[0] === rest[0], "during a run, below the screen, it is not drawn; it is there when reached, and the page keeps its height", [rest, run, met, back]);
  }
  await on.done();
  const slow = await open("/privacy/", { weather: "clear", init: () => { const r = window.requestAnimationFrame.bind(window); let t = 0; window.requestAnimationFrame = (f) => r(() => f(t += 40)); } });
  await down(slow.p); await slow.p.waitForSelector(".site-footer[data-still]", { timeout: 8000 }).catch(() => {});
  chk(await slow.p.evaluate(() => document.querySelector(".site-footer").hasAttribute("data-still") && !!document.querySelector(".him")) && (await moving(slow.p)) === 0, "a device that drops frames has the same scene, still", await moving(slow.p));
  await slow.done();
  /* Well out of view it is not drawn at all, so that no page carries its layers while somebody types (December 24, 2026). */
  for (const w of [390, 1440]) {
    const x = await open("/about/", { w, init: lit, now: "2026-07-29T22:30", weather: "clear" }), cdp = await x.p.context().newCDPSession(x.p); let layers = [];
    cdp.on("LayerTree.layerTreeDidChange", (e) => { if (e.layers) layers = e.layers; }); await cdp.send("DOM.enable"); await cdp.send("LayerTree.enable"); await x.p.waitForTimeout(600); const before = layers.length;
    await down(x.p); await x.p.waitForTimeout(700); const seen = layers.length; await x.p.evaluate(() => scrollTo(0, 0)); await x.p.waitForTimeout(900); const gone = layers.length, runs = await moving(x.p);
    await x.p.evaluate(() => scrollTo(0, 1e6)); await x.p.waitForTimeout(700); const back = await x.p.evaluate(() => !!document.querySelector(".foot-him").getClientRects().length);
    chk(seen > before + 20 && gone <= before + 4 && runs === 0 && back && (await moving(x.p)) > 3, `${w} px: scrolled away the camp keeps no layers and no loop, and it is there again on the way back`, { before, seen, gone, runs, back });
    /* Just below the window: there and ready, but gone while a run is on. */
    const by = await x.p.evaluate(async () => { const f = document.querySelector(".site-footer"), here = () => !!document.querySelector(".foot-him").getClientRects().length, rest = () => new Promise((go) => setTimeout(go, 300)); scrollTo(0, scrollY + f.getBoundingClientRect().top - innerHeight - 40); await rest(); const at = here(); document.body.setAttribute("data-running", ""); await rest(); const run = here(); document.body.removeAttribute("data-running"); await rest(); return [at, run, here()]; });
    chk(by.join() === "true,false,true", `${w} px: a little below the window it is ready, and not drawn while a run is on`, by); await x.done();
  }
  /* A phone with a slow processor sees it move: the scene asks nothing of the page's thread, and the test of
     the device's pace must not be the load it finds (the live camp stood still for that, December 24, 2026).
     In both builds: release-check runs this gate alone in each. */
  {
    /* Judged in earnest. Other gates may be loading this machine, so it has three tries; the old test failed every one. */
    let x, cdp, went = false;
    for (let k = 0; k < 3 && !went; k++) {
      if (x) await x.done();
      x = await open("/privacy/", { w: 390, weather: "clear", now: "2026-07-29T22:30" }); cdp = await x.p.context().newCDPSession(x.p);
      await down(x.p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await x.p.waitForFunction(() => sessionStorage.getItem("gt:foot-still") !== null, null, { timeout: 20000 }).catch(() => {});
      went = (await x.p.evaluate(() => sessionStorage.getItem("gt:foot-still"))) === "0" && (await moving(x.p)) > 3;
    }
    chk(went, "a phone slowed four times sees it move", await moving(x.p));
    await cdp.send("Performance.enable"); const read = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
    /* The quietest of three looks: what else the machine does in one of them is not the camp's. */
    let share = 100; for (let k = 0; k < 3; k++) { const a = await read(); await x.p.waitForTimeout(2000); const b = await read(); share = Math.min(share, Math.round((100 * (b.TaskDuration - a.TaskDuration)) / (b.Timestamp - a.Timestamp))); }
    chk(share < 15, `and the page's thread is busy ${share}% of the time with it, under 15`); await x.done();
  }
  /* The fire's light: a change of a tenth or more, counted each time it turns, at most twice in any second. */
  {
    const x = await open("/privacy/", { now: "2026-07-29T22:30", init: () => { sessionStorage.setItem("gt:foot-still", "0"); sessionStorage.setItem("gt:foot-fed", "2026-7-29"); } }); await down(x.p); await x.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still"));
    const seen = await x.p.evaluate(() => new Promise((done) => {
      const s = document.createElement("canvas"); s.width = s.height = 1; const c = s.getContext("2d", { willReadFrequently: true }), out = [], t0 = performance.now();
      const look = () => { c.clearRect(0, 0, 1, 1); c.drawImage(document.querySelector(".foot-glow"), 60, 50, 16, 12, 0, 0, 1, 1); out.push([performance.now() - t0, c.getImageData(0, 0, 1, 1).data[3] / 255]); if (performance.now() - t0 < 6000) setTimeout(look, 25); else done(out); }; look();
    }));
    let from = seen[0][1], way = 0; const turns = []; for (const [t, v] of seen) { const d = v - from; if (way * d > 0) { from = v; continue; } if (Math.abs(d) >= 0.1) { way = Math.sign(d); from = v; turns.push(t); } }
    const most = Math.max(0, ...turns.map((t) => turns.filter((u) => u >= t && u < t + 1000).length)), vals = seen.map(([, v]) => v);
    chk(seen.length > 60 && Math.max(...vals) > 0.2 && most <= 2, `the fire's light changes by a tenth at most twice in a second (${most} seen)`, [Math.min(...vals), Math.max(...vals)]); await x.done();
  }
  /* The flag waves in every season and weather, as cloth: outward from the pole, more at its free edge, and by the day's wind. */
  {
    const x = await open("/about/", { now: "2026-01-14T12:00", weather: "clear", init: quick }); await down(x.p);
    if (accounts) {
      await x.p.evaluate(async () => { const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`); m.updateActive((p) => { p.preferences = { ...p.preferences, outfit: ["flag-cc-fr"] }; p.depot = { ...(p.depot || {}), bought: { "flag-cc-fr": { at: "2026-01-01T00:00:00.000Z" } } }; return p; }); });
      await x.p.waitForSelector(".own-flag", { timeout: 9000 }).catch(() => {});
      const bad = [], high = {};
      for (const day of ["2026-01-14T12:00", "2026-04-20T22:30", "2026-07-29T19:30", "2026-10-14T06:30"]) for (const wx of ["clear", "cloud", "rain", "snow", "fog", "wind"]) {
        const r = await x.p.evaluate(async ([day, wx]) => {
          const f = document.querySelector(".site-footer"), root = document.documentElement; f.dataset.footNow = day; f.dataset.footWeather = wx; f.removeAttribute("data-still"); root.setAttribute("data-theme", root.getAttribute("data-theme") === "dark" ? "light" : "dark");
          await new Promise((go) => setTimeout(go, 60)); const w = [...document.querySelectorAll(".own-flag .wv")], an = w.map((e) => e.getAnimations()[0]), long = an[0] && an[0].effect.getTiming().duration;
          if (w.length < 10 || an.some((a) => !a || a.playState !== "running")) return { n: w.length, runs: false };
          const lift = w.map(() => 0), when = w.map(() => 0); for (let k = 0; k < 24; k++) { for (const a of an) { a.pause(); a.currentTime = long * 3 + (long * k) / 24; } w.forEach((e, i) => { const y = new DOMMatrix(getComputedStyle(e).transform).f; if (y > lift[i]) { lift[i] = y; when[i] = k; } }); } for (const a of an) a.play();
          return { n: w.length, runs: true, long, lift, when };
        }, [day, wx]);
        const grows = r.runs && r.lift.every((v, i) => !i || v >= r.lift[i - 1] - 0.05) && r.lift.at(-1) > 2, travels = r.runs && r.when.slice(2).every((v, i, l) => !i || (v - l[i - 1] + 24) % 24 <= 5);
        if (!grows || !travels) bad.push([day, wx, r]); else high[wx] = [r.lift.at(-1), r.long];
      }
      chk(!bad.length, "the flag waves in 24 seasons and weathers, outward from the pole and most at its free edge", bad.slice(0, 2));
      chk(high.wind && high.fog && high.wind[0] > 2 * high.fog[0] && high.wind[1] < high.clear[1] && high.clear[1] < high.fog[1], "higher and quicker on a windy day, and low and slow in fog", high);
    }
    /* He breathes and blinks, and nothing beats with anything else. */
    await x.p.evaluate(() => document.querySelector(".site-footer").removeAttribute("data-still"));
    const him = await x.p.evaluate(async () => {
      const at = () => new DOMMatrix(getComputedStyle(document.querySelector(".breath")).transform).d, seen = []; let shut = 0, was = false; const t0 = performance.now(), gaps = [];
      while (performance.now() - t0 < 19000) { seen.push(at()); const now = [...document.querySelectorAll(".him .eye")].some((e) => /0\.06/.test(e.style.transform)); if (now && !was) { shut++; gaps.push(Math.round(performance.now() - t0)); } was = now; await new Promise((go) => setTimeout(go, 30)); }
      return { low: Math.min(...seen), high: Math.max(...seen), shut, gaps };
    });
    chk(him.high - him.low > 0.008 && him.high < 1.03, "he breathes, by less than three hundredths of his height", him);
    chk(him.shut >= 2, "and he blinks, at uneven times", him.gaps);
    const beats = await x.p.evaluate(() => { const by = {}; for (const a of document.getAnimations()) { const t = a.effect.target; if (!a.animationName || a.timeline !== document.timeline || !t.closest(".site-footer") || t.closest(".own-flag")) continue; const d = a.effect.getTiming().duration; (by[d] ||= new Set()).add(t.className.baseVal ?? (t.className || t.parentNode.className)); } return Object.entries(by).map(([d, s]) => [Number(d), [...s].map((v) => v.replace(/ ?\b[ab]\b/, ""))]).filter(([, s]) => new Set(s).size > 1); });
    chk(!beats.length, "and no two things keep the same time", beats); await x.done();
    const still = await open("/about/", { reducedMotion: "reduce" }); await down(still.p); const eye = await still.p.evaluate(async () => { for (let i = 0; i < 90; i++) { if ([...document.querySelectorAll(".him .eye")].some((e) => e.style.transform)) return true; await new Promise((go) => setTimeout(go, 100)); } return false; });
    chk(!eye, "with less motion asked for, he does not blink"); await still.done();
  }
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

console.log("\nI. what is a person's own");
{
  const give = async (x, prefs, mates) => { await x.p.evaluate(async ([prefs, mates]) => {
    const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`);
    m.updateActive((p) => { p.preferences = { ...p.preferences, ...prefs }; p.depot = { ...(p.depot || {}), bought: { "flag-cc-fr": { at: "2026-10-01T00:00:00.000Z" } } }; return p; });
    if (mates) { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { handle: "TestHeron1" } })); sessionStorage.setItem("gt:foot-mates", JSON.stringify({ me: mates, pics: ["m:head:grin:teal:chimpanzee", "m:head:calm:red"] })); }
  }, [prefs, mates]); x.asked.length = 0; await x.p.reload({ waitUntil: "load" }); await down(x.p); await x.p.waitForFunction(() => document.querySelector(".foot-camp .board svg"), null, { timeout: 8000 }).catch(() => {}); };
  const has = (p) => p.evaluate(() => { const c = document.querySelector(".foot-camp"), n = (s) => c.querySelectorAll(s).length; return { board: n(".board svg"), medal: n(".medal"), flag: n(".own-flag"), him: n(".foot-him.own"), gear: [...c.querySelectorAll(".him [data-gear]")].map((e) => e.dataset.gear).sort().join(), eyes: n(".him .eye"), ends: n(".end1 path") > 0 && n(".end2 path") > 0, mates: n(".mate") }; });
  const none = await open("/about/", {}); await down(none.p);
  const bare = await has(none.p);
  chk(!bare.board && !bare.medal && !bare.flag && !bare.him && bare.eyes > 0 && !bare.mates && !none.asked.some((u) => /mine\.js/.test(u)), "somebody new has a whole camp, and nothing more is loaded for them", bare);
  /* A person who never chose a picture is the character their profile's
     id draws (release 977, util/default-picture.js), and that character
     sits at the fire: the camp asks by the picture shown, not only by one
     chosen. A profile is opened until its id draws the kind wanted. */
  {
    const seeded = await open("/about/", {}), wrong = [];
    for (const [want, fur] of [["chimpanzee", "var(--ink)"], ["orangutan", "#B0521F"]]) {
      const pic = await seeded.p.evaluate(async (want) => {
        const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`), D = await import(`/assets/js/util/default-picture.js?v=${window.__cssVersion}`);
        m.saveProfiles(m.getProfiles());
        for (let i = 0; i < 300; i++) { const id = D.defaultPicture(m.getActive().id); if (id.endsWith(":" + want)) return id; m.addProfile(`Seed ${want} ${i}`); }
        return "";
      }, want);
      seeded.asked.length = 0;
      await seeded.p.reload({ waitUntil: "load" }); await down(seeded.p);
      await seeded.p.waitForSelector(".foot-him.own", { timeout: 8000 }).catch(() => {});
      const at = await has(seeded.p), skin = await seeded.p.evaluate(() => { const b = document.querySelector('.foot-him.own [data-part="body"]'); return b ? b.getAttribute("fill") : ""; });
      const chosen = await seeded.p.evaluate(async () => (await import(`/assets/js/profiles.js?v=${window.__cssVersion}`)).getActive().preferences.picture);
      if (!(pic && at.him === 1 && skin === fur && at.eyes > 0 && at.ends && chosen === undefined && seeded.asked.some((u) => /mine\.js/.test(u)))) wrong.push([want, pic, at, skin, chosen]);
    }
    chk(!wrong.length, "a person who never chose sits there as the character their profile draws: a chimpanzee, and an orangutan in its own fur, with nothing written to the profile", wrong);
    /* The gorilla with the original face is the scene's own, in the profile's bandana: nothing more is loaded for it. */
    const plain = await seeded.p.evaluate(async () => {
      const m = await import(`/assets/js/profiles.js?v=${window.__cssVersion}`), D = await import(`/assets/js/util/default-picture.js?v=${window.__cssVersion}`);
      for (let i = 0; i < 600; i++) { const id = D.defaultPicture(m.getActive().id); if (/^m:head:original:[a-z]+$/.test(id)) return id; m.addProfile(`Seed plain ${i}`); }
      return "";
    });
    seeded.asked.length = 0;
    await seeded.p.reload({ waitUntil: "load" }); await down(seeded.p); await seeded.p.waitForTimeout(600);
    const still = await has(seeded.p);
    chk(!!plain && !still.him && still.eyes > 0 && !seeded.asked.some((u) => /mine\.js/.test(u)), "one whose profile draws the gorilla with the original face has the scene's own gorilla, and nothing more is loaded", [plain, still, seeded.asked]);
    await seeded.p.context().close();
  }
  await give(none, { outfit: ["head-beret-owner", "neck-medal-star", "flag-cc-fr"], quarters: { places: { keyboard: "keyboard-form-75" } } }, "");
  const own = await has(none.p);
  /* The flag flies on the pole with accounts, and on him without. */
  chk(own.board === 1 && own.flag === (accounts ? 1 : 0) && own.gear === `${accounts ? "" : "flag-cc-fr,"}head-beret-owner,neck-medal-star` && !own.medal && own.mates === 0, "their keyboard is on the crate, and the gorilla wears what their picture wears, each thing in one place", own);
  chk(own.eyes > 0 && own.ends, "his eyes can blink, and the bandana's two ends can move", own);
  /* Every character, by its own drawing, in a patterned bandana and a frame, which stays on the round picture. */
  const who = [];
  for (const [id, w, fur] of [["m:head:grin:teal:orangutan", "orangutan", "#B0521F"], ["m:head:calm:red:orangutan-pads", "pads", "#B0521F"], ["m:head:proud:own:chimpanzee", "chimpanzee", "var(--ink)"], ["m:head:original:pink:female", "female", "var(--ink)"], ["m:head:original:gold:female-tuft", "tuft", "var(--ink)"], ["m:whole:sleepy:blue", "gorilla", "var(--ink)"]]) {
    await give(none, { picture: id, outfit: ["band-hearts", "head-cap", "frame-gold"] }, "");
    const at = await has(none.p), skin = await none.p.evaluate(() => [document.querySelector('.foot-him [data-part="body"]').getAttribute("fill"), [...document.querySelectorAll('.foot-him [clip-path],.foot-him [fill^="url("]')].flatMap((e) => [e.getAttribute("clip-path"), e.getAttribute("fill")]).filter((v) => /^url/.test(v || "")).every((v) => document.getElementById(v.slice(5, -1)))]);
    if (!(at.him === 1 && at.gear === "head-cap" && at.eyes > 0 && at.ends && skin[0] === fur && skin[1])) who.push([w, at, skin]);
  }
  chk(!who.length, "every character sits there in its own fur, with a hat, a patterned bandana, and no frame", who);
  /* Somebody who has made a body stands there in it: every build and stance, on one spot, no taller than the
     cap, with what the picture wears, the bandana's ends at its knot, and the coat's fur for this theme. */
  const stood = [];
  for (const [id, body, worn] of [["m:head:grin:teal", "b1:oak:kkkkk:moss:-:-:ready", "head-cap"], ["m:head:grin:teal:chimpanzee", "b1:cedar:uuuuu:chestnut:-:-:proud", "neck-medal-star"], ["m:head:calm:red:orangutan", "b1:boulder:ukkau:ink:-:-:typing", "head-straw"], ["m:head:original:pink:female", "b1:sapling:aaaaa:sand:-:-:relaxed", "band-hearts"], ["m:head:proud:gold", "b2:ridge:kuuuk:slate:-:shaggy:-:ready", "back-rucksack"]]) {
    await give(none, { picture: id, body, outfit: [worn] }, "");
    const at = await has(none.p), m = await none.p.evaluate(() => {
      const him = document.querySelector(".foot-him"), box = him.getBoundingClientRect(), z = box.width / him.offsetWidth, face = him.querySelector(".face"), r = [...face.querySelectorAll(":scope > path, [data-part='head'] path[data-part]")].map((e) => e.getBoundingClientRect()).filter((e) => e.width);
      const end = him.querySelector('.end1 [data-part="tail-upper"]').getBoundingClientRect(), [kx, ky] = getComputedStyle(him.querySelector(".end1")).transformOrigin.split(" ").map(parseFloat), band = face.querySelector('[data-part="band"]').getBoundingClientRect();
      return { feet: (Math.max(...r.map((e) => e.bottom)) - box.top) / z, high: (box.top - Math.min(...r.map((e) => e.top))) / z, gap: Math.hypot(end.right - box.left - kx * z, (end.top + end.bottom) / 2 - box.top - ky * z) / z, tied: end.right - band.left, whole: [...him.querySelectorAll("[clip-path],[mask],[filter]")].every((e) => ["clip-path", "mask", "filter"].every((k) => !e.getAttribute(k) || document.getElementById(e.getAttribute(k).slice(5, -1)))) };
    });
    if (!(at.him === 1 && at.eyes > 0 && at.ends && (worn.startsWith("band-") || at.gear === worn) && m.feet > 176 && m.feet < 192 && m.high < 125 && m.gap < 16 && m.whole)) stood.push([body, at, m]);
  }
  chk(!stood.length, "somebody who has made a body stands there in it, on the ground, with what the picture wears", stood);
  {
    const fur = () => none.p.evaluate(() => document.querySelector(".foot-him .face").innerHTML), day = await fur(), was = await none.p.evaluate(() => document.documentElement.dataset.theme || "");
    await none.p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await none.p.waitForTimeout(700); const night = await fur();
    chk(night !== day, "their coat is the fur for a dark theme when the theme is dark"); await none.p.evaluate((t) => { document.documentElement.dataset.theme = t; }, was); await none.p.waitForTimeout(700);
    /* A filter within him would be worked out again at every step of a breath, and a slow phone would fall behind. */
    chk(await none.p.evaluate(() => document.querySelectorAll(".foot-him .rim").length > 0 && ![...document.querySelectorAll(".foot-him g[filter]")].length), "the rim round what a body wears is drawn, and is no filter");
  }
  const looks = () => none.p.evaluate(() => document.querySelector(".him .face").innerHTML);
  /* A coat is drawn again a moment after the theme changes: his face at rest is the one that holds. */
  let rested = await looks(); for (let k = 0; k < 12; k++) { await none.p.waitForTimeout(400); const now = await looks(); if (now === rested) break; rested = now; }
  const turns = (same) => none.p.waitForFunction(([was, same]) => (document.querySelector(".him .face").innerHTML === was) === same, [rested, same], { timeout: 6000 }).then(() => true, () => false);
  await none.p.evaluate(() => document.querySelector(".foot-log").scrollIntoView({ block: "center" })); await none.p.click(".foot-log");
  await none.p.keyboard.type(await none.p.evaluate(() => [...document.querySelectorAll(".foot-log__line i")].map((e) => e.textContent).join("").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')));
  const winks = await turns(false), again = await turns(true);
  chk(winks && again, "it winks when the line is typed, and has its own face again after", [winks, again]);
  await give(none, { picture: "", body: "", outfit: ["head-cap"] }, ""); const no = await has(none.p);
  chk(!no.him && no.eyes > 0 && !no.gear, "somebody who chose no picture has the plain gorilla", no);
  await give(none, { picture: "m:head:grin:teal", outfit: ["head-beret-owner"] }, "");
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
    chk(k.board === 1 && k.him === 1 && /head-beret-owner,neck-medal-star$/.test(k.gear) && !k.mates && !k.flag, "a child's place has their keyboard and their own character in what it wears, and no friends and no flag on the pole", k);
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
    chk(seen.length > 8 && !seen.some((h) => away.includes(h.split("#")[0])), "no sign leads where a child may not go", seen);
    const all = (await import("../src/_data/navigation.js")).default.directory.flatMap((g) => g.items.map((i) => i.href)), left = all.filter((h) => !away.includes(h.split("#")[0]));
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
