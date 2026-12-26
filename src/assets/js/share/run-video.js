/* A short video of a run, made in this browser (plans/app.md,
   decision 27): a few seconds of the typing, then the result.

   For the places that show no link preview. It is drawn from the link
   itself, the same way /r/ reads it (share/run-link.js), so the video
   of a run is the run the link replays and nothing else: the keystroke
   log goes through the real engine, headless (share/replay.js
   HeadlessRun), and each frame paints what that engine's surface shows,
   correct letters, wrong ones and the cursor.

   How: a canvas, its captureStream(), and MediaRecorder, in real time.
   The typing plays at the speed it was typed for up to 20 seconds; a
   longer run is sped up just enough to fit in 20 (the owner's choice of
   1 November 2026: a 15-second test plays true, a 60-second one at three
   times), with the speed printed on the frame ("3× speed") so nobody
   takes it for the typist's own pace. Then the result holds for under
   three seconds. The cap keeps
   the wait for a video, which takes as long to record as it lasts, and
   the file (about 7 MB at most) within what messaging apps take. Nothing here makes a request: the text
   and the log are already in hand, the mark is the header's own image,
   and the fonts are the page's. share.js offers the button only where
   MediaRecorder and a format it can record in exist, and says why not
   everywhere else (videoSupport). */

import { readRunLink, runMsFor, testFromLink, testLabel } from "./run-link.js";
import { numbersFromLog } from "./run-facts.js";
import { HeadlessRun, reachedText } from "./replay.js";
import { videoSupport } from "./share.js";
import { dirForList } from "../engine/text-direction.js";
import { wholeAccuracy } from "../util/number-look.js";
import { speedFigure } from "../util/speed-figure.js";
import { FPS, INTRO_MS, TYPING_MS_MAX, RESULT_MS, videoTiming, wrapLines as wrap } from "./video-common.js";

export { FPS, INTRO_MS, TYPING_MS_MAX, RESULT_MS, videoTiming };
const PAD = 56;
export const SIZE = 720;

/* Black and white, with color only where it means something: red for a
   wrong letter, as on the typing surface. */
const INK = "#111111";
const PAPER = "#ffffff";
const FAINT = "#9a9a9a";
const RULE = "#e3e3e3";
const BAD = "#B3261E";

function cssVar(name, fallback) {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  } catch { return fallback; }
}

async function loadMark() {
  /* The header's own mark, already on the page and in the cache. */
  const src = "/assets/img/brand-mark-96.png";
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  try { await img.decode(); return img; } catch { return null; }
}

function fit(ctx, text, maxW, font, sizes) {
  for (const s of sizes) {
    ctx.font = font.replace("{s}", s);
    if (ctx.measureText(text).width <= maxW) return s;
  }
  return sizes[sizes.length - 1];
}

/* url -> { blob, type, ext, ms }. Throws when the browser cannot record
   or the link carries no replay; share.js says which in plain words. */
export async function makeRunVideo({ url, onProgress } = {}) {
  const support = videoSupport();
  if (!support.ok) throw new Error(`video: ${support.reason}`);
  const run = await readRunLink(url);
  if (!run || !run.log || !run.log.entries.length || !run.target) throw new Error("video: no replay");
  const entries = run.log.entries;
  const runMs = Math.max(1, runMsFor(run.model, entries));
  const { speed, typingMs, totalMs, label: speedLabel } = videoTiming(runMs);
  const test = testFromLink({ model: run.model, target: run.target, entries });
  const label = [run.model.modeLabel, test ? testLabel(test) : null].filter((x, i, a) => x && a.indexOf(x) === i).join(" · ");

  const sans = cssVar("--font-sans", "system-ui, sans-serif");
  const mono = cssVar("--font-mono", "ui-monospace, monospace");
  try {
    await Promise.all([
      document.fonts.load(`600 40px ${sans}`), document.fonts.load(`400 34px ${mono}`),
    ]);
  } catch {}
  const mark = await loadMark();

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  /* Only the text the typist reached, as every replay shows it
     (replay.js reachedText). */
  const shown = reachedText({ entries, text: run.target, prefs: run.prefs, model: run.model });
  const head = new HeadlessRun({ entries, text: shown, prefs: run.prefs, model: run.model });
  const full = new HeadlessRun({ entries, text: shown, prefs: run.prefs, model: run.model });
  const final = full.runToEnd() || {};
  full.destroy();
  /* The speed and accuracy of the keys the video plays (release 612c),
     as the shared run page shows them, never the address's own, rounded
     once to two places, as every speed on the site is (release 257); the
     video stays in wpm. */
  const facts = numbersFromLog({ model: run.model, entries, target: shown, prefs: run.prefs });
  const finalWpm = Number(facts ? facts.wpm : final.wpm || 0) || 0;
  const finalText = speedFigure(finalWpm);
  const finalAcc = Number(wholeAccuracy(facts ? facts.acc : final.accuracy || 0));

  /* The text block: monospace, wrapped to the width, four lines on show,
     scrolled so the cursor's line is the second. */
  const FS = 34;
  ctx.font = `400 ${FS}px ${mono}`;
  const adv = ctx.measureText("M").width || FS * 0.6;
  const perLine = Math.max(8, Math.floor((SIZE - PAD * 2) / adv));
  const lines = wrap(shown, perLine);
  const rtl = dirForList(run.model && run.model.lang) === "rtl";
  const LH = Math.round(FS * 1.6);
  const SHOW = Math.min(4, lines.length);
  /* The block sits in the middle of the frame, between the header and
     the progress line. */
  const textTop = Math.round(140 + (440 - SHOW * LH) / 2);

  const lineOf = (i) => {
    for (let k = 0; k < lines.length; k++) if (i < lines[k][1]) return k;
    return lines.length - 1;
  };

  function drawHeader(wpm) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, SIZE, SIZE);
    if (mark) {
      const h = 56, w = Math.round(h * (mark.naturalWidth / mark.naturalHeight || 1));
      ctx.drawImage(mark, PAD, 44, w, h);
    }
    ctx.fillStyle = INK;
    ctx.font = `600 30px ${sans}`;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillText("GuerillaType", PAD + 70, 84);
    if (wpm != null) {
      ctx.textAlign = "right";
      ctx.font = `600 44px ${sans}`;
      ctx.fillText(String(wpm), SIZE - PAD - 58, 88);
      ctx.font = `400 24px ${sans}`;
      ctx.fillStyle = FAINT;
      ctx.fillText("wpm", SIZE - PAD, 88);
      ctx.textAlign = "left";
    }
  }

  /* A line written right to left (an Arabic, Hebrew, Persian, or Urdu
     list). Its letters join, so it is drawn whole, from the right edge,
     never a letter at a time: first faint, then the part typed in ink
     (clipped to the width of the typed letters), a wrong letter in red
     with a line under it, and the cursor at the left edge of the typed
     part. */
  function drawLineRtl(a, b, y, cur, k) {
    const right = SIZE - PAD;
    const line = shown.slice(a, b);
    const edge = (n) => right - ctx.measureText(line.slice(0, n)).width;
    ctx.save();
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.fillStyle = FAINT;
    ctx.fillText(line, right, y);
    const typed = Math.max(0, Math.min(b, cur) - a);
    const clipDraw = (x0, x1, color) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y - FS - 8, x1 - x0, FS + 24);
      ctx.clip();
      ctx.fillStyle = PAPER;
      ctx.fillRect(x0, y - FS - 8, x1 - x0, FS + 24);
      ctx.fillStyle = color;
      ctx.fillText(line, right, y);
      ctx.restore();
    };
    if (typed) clipDraw(edge(typed), right, INK);
    for (let i = a; i < a + typed; i++) {
      const c = head.charAt(i);
      if (!c || c.state !== "incorrect") continue;
      const x0 = edge(i - a + 1), x1 = edge(i - a);
      clipDraw(x0, x1, BAD);
      ctx.fillStyle = BAD;
      ctx.fillRect(x0, y + 6, Math.max(2, x1 - x0 - 2), 3);
    }
    if (cur >= a && (cur < b || (k === lines.length - 1 && cur === b))) {
      ctx.fillStyle = INK;
      ctx.fillRect(edge(cur - a) - 2, y - FS + 2, 3, FS + 6);
    }
    ctx.restore();
  }

  function drawTyping(runT) {
    head.advanceTo(runT);
    const e = head.engine;
    const t = Math.min(runT, runMs);
    const wpm = e && e.running && t > 0 ? (e.correctChars / 5) / (t / 60000) : 0;
    drawHeader(speedFigure(wpm));
    const cur = Math.min(head.cursor, shown.length);
    const curLine = lineOf(cur);
    const first = Math.max(0, Math.min(curLine - 1, lines.length - SHOW));
    ctx.font = `400 ${FS}px ${mono}`;
    ctx.textBaseline = "alphabetic";
    for (let k = first; k < Math.min(lines.length, first + SHOW); k++) {
      const [a, b] = lines[k];
      const y = textTop + (k - first) * LH + FS;
      if (rtl) { drawLineRtl(a, b, y, cur, k); continue; }
      for (let i = a; i < b; i++) {
        const c = head.charAt(i);
        if (!c) continue;
        const x = PAD + (i - a) * adv;
        if (c.state === "incorrect") {
          ctx.fillStyle = BAD;
          const g = c.ch === " " ? "_" : c.ch;
          ctx.fillText(g, x, y);
          ctx.fillRect(x, y + 6, adv - 2, 3);
        } else {
          ctx.fillStyle = c.state === "correct" ? INK : FAINT;
          if (c.ch !== " ") ctx.fillText(c.ch, x, y);
        }
      }
      if (cur >= a && (cur < b || (k === lines.length - 1 && cur === b))) {
        const x = PAD + (cur - a) * adv;
        ctx.fillStyle = INK;
        ctx.fillRect(x - 1, y - FS + 2, 3, FS + 6);
      }
    }
    /* How far through the run, and what kind of test it was. */
    const barY = SIZE - 112;
    ctx.fillStyle = RULE;
    ctx.fillRect(PAD, barY, SIZE - PAD * 2, 4);
    ctx.fillStyle = INK;
    ctx.fillRect(PAD, barY, (SIZE - PAD * 2) * Math.min(1, t / runMs), 4);
    if (speedLabel) drawSpeed(barY - 18);
    drawFooter();
  }

  /* The playback speed, in a solid tag at the right end of the progress
     line, for as long as the typing plays faster than it was typed. */
  function drawSpeed(bottom) {
    ctx.font = `600 24px ${sans}`;
    ctx.textBaseline = "alphabetic";
    const w = Math.ceil(ctx.measureText(speedLabel).width) + 28;
    const h = 38;
    const x = SIZE - PAD - w, y = bottom - h;
    ctx.fillStyle = INK;
    if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); }
    else ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PAPER;
    ctx.textAlign = "center";
    ctx.fillText(speedLabel, x + w / 2, y + 27);
    ctx.textAlign = "left";
  }

  function drawFooter() {
    ctx.font = `400 22px ${sans}`;
    ctx.fillStyle = FAINT;
    ctx.textAlign = "left";
    ctx.fillText(label, PAD, SIZE - 64);
    ctx.textAlign = "right";
    ctx.fillText(typeof location !== "undefined" && location.host ? location.host : "guerillatype.com", SIZE - PAD, SIZE - 64);
    ctx.textAlign = "left";
  }

  function drawResult(k) {
    drawHeader(null);
    ctx.globalAlpha = Math.min(1, k);
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    const s = fit(ctx, finalText, SIZE - PAD * 2, `600 {s}px ${sans}`, [200, 170, 140]);
    ctx.font = `600 ${s}px ${sans}`;
    ctx.fillText(finalText, SIZE / 2, 380);
    ctx.font = `400 34px ${sans}`;
    ctx.fillStyle = FAINT;
    ctx.fillText("wpm", SIZE / 2, 430);
    ctx.fillStyle = INK;
    ctx.font = `600 36px ${sans}`;
    ctx.fillText(`${finalAcc}% accuracy`, SIZE / 2, 500);
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
    drawFooter();
  }

  function draw(v) {
    if (v < INTRO_MS) drawTyping(0);
    else if (v < INTRO_MS + typingMs) drawTyping((v - INTRO_MS) * speed);
    else {
      drawTyping(runMs);
      drawResult((v - INTRO_MS - typingMs) / 300);
    }
  }

  const out = await recordCanvas({ canvas, draw, totalMs, support, onProgress });
  head.destroy();
  return { ...out, ms: Math.round(totalMs), wpm: finalWpm, acc: finalAcc };
}

/* Records `canvas` for `totalMs` of real time, calling `draw(v)` with the
   time into the video (ms) for every frame, and returns { blob, type, ext }.
   The recorder, the choice of format, the progress and the "empty" failure
   are the run's video's own, shared by the video of a race
   (live/race-video.js). `signal` (an AbortSignal) stops it early: the
   recorder is stopped, nothing is kept, and the promise rejects with an
   AbortError. A timer, not animation frames, drives it: the recorder
   timestamps what it sees, and a frame still comes when the sheet is
   behind the system share menu. */
export async function recordCanvas({ canvas, draw, totalMs, support, onProgress, signal } = {}) {
  const sup = support || videoSupport();
  if (!sup.ok) throw new Error(`video: ${sup.reason}`);
  const aborted = () => { const e = new Error("video: cancelled"); e.name = "AbortError"; return e; };
  if (signal && signal.aborted) throw aborted();
  draw(0);
  const stream = canvas.captureStream(FPS);
  let rec;
  try {
    rec = new MediaRecorder(stream, { mimeType: sup.type, videoBitsPerSecond: 2_500_000 });
  } catch {
    rec = new MediaRecorder(stream);
  }
  const chunks = [];
  rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
  const stopped = new Promise((res) => { rec.onstop = res; });
  rec.start(250);

  /* Real time drives the frames: the recorder timestamps what it sees. */
  const t0 = performance.now();
  let cancelled = false;
  await new Promise((resolve) => {
    const step = () => {
      if (signal && signal.aborted) { cancelled = true; resolve(); return; }
      const v = performance.now() - t0;
      draw(Math.min(v, totalMs));
      if (typeof onProgress === "function") onProgress(Math.min(1, v / totalMs));
      if (v >= totalMs) { resolve(); return; }
      setTimeout(step, 1000 / FPS);
    };
    step();
  });
  try { rec.stop(); } catch {}
  await stopped;
  for (const tr of stream.getTracks()) { try { tr.stop(); } catch {} }
  if (cancelled) throw aborted();
  const type = (rec.mimeType || sup.type).split(";")[0] || "video/webm";
  const blob = new Blob(chunks, { type });
  if (!blob.size) throw new Error("video: empty");
  return { blob, type, ext: /mp4/.test(type) ? "mp4" : "webm" };
}

export default makeRunVideo;
