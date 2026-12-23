#!/usr/bin/env node
/* A phone as a pad for the computer beside it (keyboards/pad-link.js,
   pad-desk.js, pages/pad-page.js): two pages of one browser, joined through a
   stand-in for the account service's room (its own rules are tested in
   workers/api/test/pad.test.ts). The pad is off in both builds, so the phone's
   page is put together here from its own script and styles.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-phone-pad.mjs */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { cleanMessage } from "../src/assets/js/keyboards/pad-link.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

console.log("\nWhat may be said");
chk(JSON.stringify([{ t: "do", job: "mute" }, { t: "turn", what: "volume", v: 2 }, { t: "now", volume: 0.314, x: 1, said: "a".repeat(400) }].map(cleanMessage).map((m) => ({ ...m, said: m.said && m.said.length }))) === '[{"t":"do","job":"mute"},{"t":"turn","what":"volume","v":1},{"t":"now","volume":0.31,"said":120}]', "a job, a turn, and how things stand");
chk([null, "x", {}, { t: "do", job: "constructor" }, { t: "do" }, { t: "turn", what: "theme", v: 1 }, { t: "turn", what: "volume", v: "1" }, { t: "turn", what: "volume", v: NaN }, { t: "eval", v: "1" }].every((m) => cleanMessage(m) === null), "and nothing else");
const w = readFileSync(new URL("../workers/api/wrangler.jsonc", import.meta.url), "utf8"); chk(/"PAD_ON":\s*"0"/.test(w) && /"tag": "pad-v1", "new_sqlite_classes": \["PadRoom"\]/.test(w), "the account service ships it off");

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [], out = [];
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } }); await pageModules(ctx);
/* The room, as the service keeps it: between two pages of one browser. */
await ctx.addInitScript(() => {
  window.__room = (side) => {
    const ch = new BroadcastChannel("pad-room"), ws = new EventTarget(); Object.assign(ws, { readyState: 1, sent: [], send(d) { ws.sent.push(d); ch.postMessage({ from: side, d }); }, close(code = 1000) { if (ws.readyState === 3) return; ws.readyState = 3; ch.postMessage({ from: side, bye: 1 }); ws.dispatchEvent(new CloseEvent("close", { code })); } });
    const give = (m) => ws.dispatchEvent(new MessageEvent("message", { data: typeof m === "string" ? m : JSON.stringify(m) })); let there = false;
    ch.onmessage = (e) => { if (e.data.from === side) return; if (e.data.hi || e.data.yes) { if (e.data.hi) ch.postMessage({ from: side, yes: 1 }); if (!there) { there = true; give({ t: "room", there: true }); } } else if (e.data.bye) { there = false; give({ t: "room", there: false }); } else give(e.data.d); };
    setTimeout(() => { give({ t: "room", there: false }); ch.postMessage({ from: side, hi: 1 }); }, 20); window.__ws = ws; return ws;
  };
});
const open = async (path) => { const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message)); p.on("request", (r) => { if (/\/me\/pad/.test(r.url())) out.push(r.url()); }); await p.goto(`${BASE}${path}`, { waitUntil: "load" }); return p; };
const phoneOn = (p) => p.evaluate(async () => { const m = await import(__mod("/assets/js/pages/pad-page.js")); document.querySelector("main").innerHTML = '<div class="pad" id="pp"><p class="pad__line" data-pad-line></p><button class="btn" data-pad-again hidden>Join again</button><div class="pad__knob" data-pad-knob></div><div class="pad__turns" data-pad-turns></div><div class="pad__keys" data-pad-keys></div></div>'; window.__pad = m.mountPad(document.getElementById("pp"), window.__room); });
const prefs = (p) => p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {});
const line = (p) => p.textContent("[data-pad-line]");
for (const straight of [true, false]) {
  console.log(straight ? "\nSpeaking to each other" : "\nThrough the room, where the network refuses the other way");
  const desk = await open("/keyboard/"), phone = await open("/keyboard/");
  if (!straight) for (const p of [desk, phone]) await p.evaluate(() => { window.RTCPeerConnection = undefined; });
  await phoneOn(phone); chk(/^(Joining|Waiting)/.test(await line(phone)), "the phone waits for the computer", await line(phone));
  await desk.evaluate(async () => { const m = await import(__mod("/assets/js/keyboards/pad-desk.js")); window.__states = []; m.watchPad((s) => window.__states.push(s)); window.__desk = m.openPad(window.__room); });
  await phone.waitForFunction(() => /^Joined/.test(document.querySelector("[data-pad-line]").textContent), null, { timeout: 8000 });
  const direct = await desk.waitForFunction(() => window.__desk.direct(), null, { timeout: straight ? 8000 : 700 }).then(() => true, () => false);
  chk(direct === straight, straight ? "the two are joined directly" : "the room carries it");
  const n0 = await phone.evaluate(() => window.__ws.sent.length);
  await phone.focus("[data-pad-knob] [role=slider]"); await phone.keyboard.press("End"); await desk.waitForTimeout(600);
  chk((await prefs(desk)).soundVolume === 1, "the phone's knob turns the computer's volume", String((await prefs(desk)).soundVolume));
  await phone.click('.pad__key:has-text("Sound on or off")'); await phone.waitForFunction(() => /^Sound o/.test(document.querySelector("[data-pad-line]").textContent), null, { timeout: 5000 });
  chk(typeof (await prefs(desk)).soundMuted === "boolean", "its key does the job there, and the phone says what was done", await line(phone));
  const n1 = await phone.evaluate(() => window.__ws.sent.length); chk(straight ? n1 === n0 : n1 > n0, straight ? "and the room hears none of it" : "and only through the room", `${n0} ${n1}`);
  if (straight) chk(await phone.evaluate(() => document.documentElement.scrollWidth <= 391 && [...document.querySelectorAll("#pp button:not([hidden])")].every((b) => b.getBoundingClientRect().height >= 44 && b.scrollWidth <= b.clientWidth + 1)), "it fits a phone, and no word is cut");
  await desk.evaluate(async () => { (await import(__mod("/assets/js/keyboards/pad-desk.js"))).closePad(); }); await phone.waitForFunction(() => /^Waiting/.test(document.querySelector("[data-pad-line]").textContent), null, { timeout: 5000 });
  chk(await phone.evaluate(() => [...document.querySelectorAll(".pad__keys button")].every((b) => b.disabled)), "when the computer stops, the phone waits, and its keys rest");
  await desk.close(); await phone.close();
}
console.log("\nHeld");
{ const p = await open("/keyboard/"); chk(await p.evaluate(() => document.querySelector("[data-workbench]").dataset.phonePad === undefined && !document.getElementById("wb-phone")) && (await p.request.get(`${BASE}/pad/`)).status() === 404 && !out.length, "neither build shows it, and nothing asks for it"); }
chk(!errors.length, "no errors", errors.join(" "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
