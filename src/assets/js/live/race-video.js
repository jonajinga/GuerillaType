/* A race's replay as a video, made in this browser (release 484, L5;
   plans/duels-and-live-races.md, A7 and question 18). Nothing is sent
   anywhere: the replay already holds every racer's timeline, and this draws
   them.

   The frames come from live/race-frames.js, which reads the replay's own
   plan (live/replay-plan.js), so the video and the replay cannot disagree.
   The recorder, the choice of format, the progress, the failure and the
   timing are the run's video's own (share/run-video.js recordCanvas,
   share/video-common.js): real time up to 20 seconds, a longer race sped up
   just enough to fit with its speed on the frame, then the result held for
   under three seconds. The canvas is one of the three sizes of the share
   sheet. The request that loads this file is the only one made. */

import { recordCanvas } from "../share/run-video.js";
import { videoSupport } from "../share/share.js";
import { planOf, frameAt, geometry, drawFrame, SIZES } from "./race-frames.js";

function cssVar(name, fallback) {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  } catch { return fallback; }
}

async function loadMark() {
  const img = new Image();
  img.decoding = "async";
  img.src = "/assets/img/brand-mark-96.png";
  try { await img.decode(); return img; } catch { return null; }
}

/* { racers, text, sizeId, unnamed, onProgress, signal } ->
   { blob, type, ext, ms, size }. Throws when the browser cannot record
   (share.js says which in plain words), when there is no race to draw, or
   with an AbortError when `signal` is aborted. */
export async function makeRaceVideo({ racers, text, sizeId = "wide", unnamed = false, onProgress, signal } = {}) {
  const support = videoSupport();
  if (!support.ok) throw new Error(`video: ${support.reason}`);
  const plan = planOf({ racers: racers || [], text: text || "", unnamed });
  if (!plan.text || !plan.racers.some((r) => r.tl)) throw new Error("video: no replay");
  const size = SIZES[sizeId] ? sizeId : "wide";
  const sans = cssVar("--font-sans", "system-ui, sans-serif");
  const mono = cssVar("--font-mono", "ui-monospace, monospace");
  try {
    await Promise.all([document.fonts.load(`600 40px ${sans}`), document.fonts.load(`400 34px ${mono}`)]);
  } catch {}
  const mark = await loadMark();
  const canvas = document.createElement("canvas");
  canvas.width = SIZES[size].w;
  canvas.height = SIZES[size].h;
  const ctx = canvas.getContext("2d");
  const geo0 = geometry({ sizeId: size, text: plan.text, adv: 1, count: plan.racers.length });
  ctx.font = `400 ${geo0.fs}px ${mono}`;
  const adv = ctx.measureText("M").width || geo0.fs * 0.6;
  const geo = geometry({ sizeId: size, text: plan.text, adv, count: plan.racers.length });
  const style = { sans, mono, mark };
  const out = await recordCanvas({
    canvas, support, onProgress, signal, totalMs: plan.timing.totalMs,
    draw: (v) => drawFrame(ctx, geo, frameAt(plan, v), plan, style),
  });
  return { ...out, ms: Math.round(plan.timing.totalMs), size };
}

export default makeRaceVideo;
