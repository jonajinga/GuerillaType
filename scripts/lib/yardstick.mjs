/* The machine's own pace, for the gates that time frames and keys.
 *
 * A container's processor may run at two speeds: on December 24, 2026 the same
 * files gave one gate 31 ms in one hour and 49 in another, with nothing else
 * running. A limit in milliseconds then judges the machine and not the site.
 * So a gate reads the yardstick before and after what it times: a fixed piece
 * of drawing and a fixed piece of plain script, which belong to no page of ours
 * and so never change with one.
 *
 *   figures within the limits                    PASS, at any pace
 *   poor figures, and the machine at its pace    FAIL
 *   poor figures, and the machine below it       NOT JUDGED: never a pass. The
 *                                                gate ends with OWED (75), and
 *                                                release-check lists it at the
 *                                                end as owed.
 *
 * NEVER change WORK: SET was read with it. If it must change, read SET again in
 * a quick spell, on a machine where the gates pass.
 *
 *   import { yardstick, judge, OWED } from "./lib/yardstick.mjs";
 *   const rod = await yardstick(browser);        one page, kept open
 *   const before = await rod.read();             about a second
 *   ... time something, with the processor slowed RATE times ...
 *   const after = await rod.read();
 *   const verdict = judge(ok, before, after);    "pass", "fail", "not judged"
 *   say(before, after)                           both figures, in a sentence
 *   const timed = judging(chk);                  a gate's own chk, for a timing:
 *   timed(ok, name, extra, [before, after])      PASS, FAIL, or NOT JUDGED
 *   leave(failed, timed.owed)                    the gate's end, and its last word
 */

/* What a gate exits with when nothing failed and something was not judged. */
export const OWED = 75;
/* How many times the gates slow the processor, and the yardstick with them. */
export const RATE = 4;
/* The middle reading at the pace the limits were set on, in ms (December 24, 2026). */
export const SET = { draw: 7.8, script: 6.8 };
/* How far below that pace a machine may be and still be judged. */
export const SLACK = 1.3;

/* Runs in the page. Paths, gradients, and pictures between points, as a stage
   has them; then sums, objects, and strings, as a game's rules have them. */
function WORK() {
  const W = 780, H = 880, cv = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = cv.getContext("2d", { alpha: false }); document.body.append(cv);
  const pic = Object.assign(document.createElement("canvas"), { width: 160, height: 160 }), q = pic.getContext("2d"); q.fillStyle = "rgba(90,140,220,.6)"; q.beginPath(); q.arc(80, 80, 76, 0, 7); q.fill();
  const draw = (n) => {
    g.setTransform(1, 0, 0, 1, 0, 0); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#1b2358"); sky.addColorStop(1, "#e08a5c"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) g.drawImage(pic, ((i * 83 + n * 1.7) % W) + 0.37, ((i * 131) % H) + 0.61);
    for (let i = 0; i < 40; i++) { const x = (i * 97 + n * 3) % W, y = (i * 61) % H; g.fillStyle = `rgba(${(i * 37) % 255},120,90,.8)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34.5, y + 12.2); g.quadraticCurveTo(x + 40, y + 50, x + 8.4, y + 44.1); g.closePath(); g.fill(); }
    for (let i = 0; i < 5; i++) { const x = (i * 171 + n) % W, y = (i * 143) % H, r = g.createRadialGradient(x, y, 0, x, y, 70); r.addColorStop(0, "rgba(255,220,150,.5)"); r.addColorStop(1, "rgba(255,220,150,0)"); g.globalCompositeOperation = "lighter"; g.fillStyle = r; g.fillRect(x - 70, y - 70, 140, 140); g.globalCompositeOperation = "source-over"; }
    return g.getImageData(0, 0, 1, 1).data[0]; // the browser draws no later than this
  };
  const script = (n) => { let sum = n; const list = []; for (let i = 0; i < 20000; i++) { sum = (sum * 1103515245 + 12345) % 2147483648; list.push({ id: i, v: sum / 2147483648, t: "k" + (sum & 63) }); } const by = new Map(); for (const o of list) by.set(o.t, (by.get(o.t) || 0) + Math.sqrt(o.v)); return [...by].sort((a, b) => b[1] - a[1])[0][1] + list.filter((o) => o.v > 0.5).map((o) => o.t).join("").length; };
  const time = (f, times) => { const out = []; for (let i = 0; i < times; i++) { const t = performance.now(); window.__kept = f(i); out.push(performance.now() - t); } out.sort((a, b) => a - b); return out[out.length >> 1]; };
  window.__rod = async () => { const d = [], s = []; for (let i = 0; i < 5; i++) { await new Promise((r) => requestAnimationFrame(() => setTimeout(r))); d.push(time(draw, 9)); s.push(time(script, 9)); } const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1]; return { draw: mid(d), script: mid(s) }; };
}

/* slow: for proving the yardstick itself; GT_SLOW=2 halves the pace of the rod
   and of whatever a gate times with rate(). It can only make figures worse. */
const SLOW = Math.max(1, Number(process.env.GT_SLOW) || 1);
export const rate = () => RATE * SLOW;

export async function yardstick(browser) {
  if (SLOW > 1) console.log(`GT_SLOW=${SLOW}: the processor is slowed ${SLOW} times more, to prove the yardstick`);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 440 } }), p = await ctx.newPage();
  await p.setContent("<!doctype html><title>Yardstick</title>"); await p.evaluate(WORK);
  const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: rate() });
  await p.evaluate(() => window.__rod()); // the first is slow for reasons of its own
  return { async read() { await p.bringToFront(); return p.evaluate(() => window.__rod()); }, close: () => ctx.close() };
}

/* How many times slower than the pace the limits were set on: of the two kinds
   of work the slower one, and of its readings the quickest. A machine must be
   slow on both sides of a timing to excuse it: one reading may stumble, and a
   true loss put into a stage was once excused by such a one. If the pace changes
   in the middle, that one figure fails, and the second run settles it. */
export const slower = (...reads) => (reads.length ? Math.max(...["draw", "script"].map((k) => Math.min(...reads.map((r) => r[k] / SET[k])))) : NaN);
export function judge(ok, ...reads) {
  if (ok) return "pass";
  const k = slower(...reads);
  return Number.isFinite(k) && k > SLACK ? "not judged" : "fail"; // a reading that is no number excuses nothing
}
const pair = (reads, k) => reads.map((r) => r[k].toFixed(1)).join(" and ");
export const say = (...reads) => `the machine: drawing ${pair(reads, "draw")} ms, where the limits were set at ${SET.draw}; script ${pair(reads, "script")}, set at ${SET.script}`;
export function judging(chk) {
  const timed = (ok, name, extra, reads) => {
    const verdict = judge(ok, ...reads);
    if (verdict === "not judged") { timed.owed++; console.log(`  NOT JUDGED  ${name}  ${extra}; ${say(...reads)}`); } else chk(verdict === "pass", name, verdict === "pass" ? extra : `${extra}; ${say(...reads)}`);
  };
  timed.owed = 0; return timed;
}
export function leave(failed, owed) {
  if (owed) console.log(`${owed} not judged: run this again on a quicker machine, or later`);
  process.exit(failed ? 1 : owed ? OWED : 0);
}
