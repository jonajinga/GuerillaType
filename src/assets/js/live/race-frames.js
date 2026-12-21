/* The frames of a race's video (release 484, L5; plans/duels-and-live-races.md,
   A7, "A race as a video"), worked out and drawn from the replay's own
   timeline (live/replay-plan.js), so the video and the replay can never
   disagree: the same positions, the same place list at the same clock, and
   the same list at the end, the result's.

   Pure of the page. Nothing here touches the document, the network or the
   recorder: `planOf` and `frameAt` are arithmetic on the timelines, and
   `drawFrame` paints on any canvas-like context it is given, so a test in
   Node can read what was drawn. live/race-video.js owns the canvas and the
   recorder (share/run-video.js recordCanvas).

   The picture. Black and white, as the run's video is, with red only for a
   mistake. Each racer is a numbered disc, never a color alone: the same
   number sits on the racer's cursor in the text and on the racer's row in
   the list. The text is drawn left to right, faint, and inked as far as the
   leader has typed; a cursor is a bar with its disc above it, heavier and
   red when the last key was a mistake. A racer whose cursor the replay
   leaves out has no cursor and no row until the result, as in the replay.
   Pictures are not drawn: the video names each racer by codename and number. */

import { positionAt, standings, totalOf, clockLine } from "./replay-plan.js";
import { videoTiming, wrapLines, INTRO_MS } from "../share/video-common.js";
import { speedFigure } from "../util/speed-figure.js";

/* The three sizes the share sheet offers (Wide, Square, Story), as pixels
   of video. A video is smaller than the card: the run's is 720 across. */
export const SIZES = Object.freeze({
  wide: { w: 1280, h: 720 },
  square: { w: 720, h: 720 },
  story: { w: 720, h: 1280 },
});
export const SIZE_IDS = Object.freeze(["wide", "square", "story"]);

/* What a row reads when its person is left out by name. */
export const ANON = "A racer";

const INK = "#111111";
const PAPER = "#ffffff";
const FAINT = "#9a9a9a";
const RULE = "#e3e3e3";
const BAD = "#B3261E";
const FADE_MS = 300;

/* Who is named. `racers` are the replay's: { n, handle, pic, rank, you,
   place, wpm, length, tl }. The sharer's own row reads "A racer", with no
   picture, when they chose Share without my name; everyone else is as the
   replay was given them (the service has already made a person who turned
   off Show my codename on others' result cards read "A racer"). */
export function videoRacers(racers, { unnamed = false } = {}) {
  return racers.map((r) => (r.you && unnamed ? { ...r, handle: ANON, pic: null, rank: null } : r));
}

/* The whole video: the racers, the text, the shared clock and the timing
   (the run's video's own: real time up to 20 seconds, then sped up). */
export function planOf({ racers, text, unnamed = false }) {
  const list = videoRacers(racers, { unnamed });
  const total = Math.max(1, totalOf(list));
  return { racers: list, text, total, timing: videoTiming(total), length: Array.from(text).length };
}

/* What is on screen `v` ms into the video: the race's clock, each cursor,
   and the place list, all from the replay's own functions. */
export function frameAt(plan, v) {
  const { timing, total, racers } = plan;
  let phase = "intro", t = 0, fade = 0;
  if (v >= INTRO_MS + timing.typingMs) {
    phase = "result";
    t = total;
    fade = Math.max(0, Math.min(1, (v - INTRO_MS - timing.typingMs) / FADE_MS));
  } else if (v >= INTRO_MS) {
    phase = "race";
    t = Math.min(total, (v - INTRO_MS) * timing.speed);
  }
  const over = t >= total;
  const cursors = [];
  for (const r of racers) {
    if (!r.tl) continue;
    const p = positionAt(r.tl, t);
    cursors.push({ n: r.n, chars: over ? r.length : p.chars, wrong: !over && p.wrong });
  }
  const rows = standings(racers, t, total);
  return {
    phase, t, over, fade, cursors, rows,
    lead: cursors.reduce((m, c) => Math.max(m, c.chars), 0),
    clock: clockLine(t, total),
    label: timing.label,
  };
}

/* Where everything goes, for a size, a text, the width of one letter and
   the number of racers. */
export function geometry({ sizeId, text, adv, count }) {
  const size = SIZES[sizeId] || SIZES.wide;
  const { w, h } = size;
  const pad = sizeId === "wide" ? 48 : 56;
  const fs = sizeId === "square" ? 26 : 30;
  const lh = Math.round(fs * 1.6);
  let textBox, listBox;
  if (sizeId === "wide" || !SIZES[sizeId]) {
    textBox = { x: pad, y: 150, w: 700, h: h - 150 - 110 };
    listBox = { x: 800, y: 170, w: w - pad - 800, h: h - 170 - 110 };
  } else if (sizeId === "square") {
    textBox = { x: pad, y: 140, w: w - pad * 2, h: 4 * lh };
    listBox = { x: pad, y: 140 + 4 * lh + 56, w: w - pad * 2, h: h - (140 + 4 * lh + 56) - 96 };
  } else {
    textBox = { x: pad, y: 150, w: w - pad * 2, h: 8 * lh };
    listBox = { x: pad, y: 150 + 8 * lh + 64, w: w - pad * 2, h: h - (150 + 8 * lh + 64) - 120 };
  }
  const perLine = Math.max(8, Math.floor(textBox.w / adv));
  const chars = Array.from(text);
  const lines = wrapLines(chars.join(""), perLine);
  const show = Math.max(1, Math.min(lines.length, Math.floor(textBox.h / lh)));
  const rowH = Math.max(34, Math.min(64, Math.floor(listBox.h / Math.max(1, count))));
  return { sizeId: SIZES[sizeId] ? sizeId : "wide", w, h, pad, fs, lh, adv, perLine, lines, show, textBox, listBox, rowH };
}

/* The first line on show, so the leader's line is the second. */
export function firstLine(geo, lead) {
  return Math.max(0, Math.min(lineOf(geo, lead) - 1, geo.lines.length - geo.show));
}
function lineOf(geo, i) {
  for (let k = 0; k < geo.lines.length; k++) if (i < geo.lines[k][1]) return k;
  return geo.lines.length - 1;
}

/* Each cursor's place in the frame: its line and column in the text, the
   pixel its bar stands at, and a slot (0, 1, 2...) among cursors on the
   same letter, so their discs sit side by side and none hides another.
   `visible` is false for a cursor outside the lines on show; its row still
   says how far it has come. */
export function cursorMarks(geo, frame) {
  const first = firstLine(geo, frame.lead);
  const seen = new Map();
  return frame.cursors.map((c) => {
    const line = lineOf(geo, c.chars);
    const col = c.chars - geo.lines[line][0];
    const visible = line >= first && line < first + geo.show;
    const key = `${line}:${col}`;
    const slot = seen.get(key) || 0;
    seen.set(key, slot + 1);
    return {
      n: c.n, chars: c.chars, wrong: c.wrong, line, col, slot, visible,
      x: geo.textBox.x + col * geo.adv,
      y: geo.textBox.y + (line - first) * geo.lh + geo.fs,
    };
  });
}

/* A name that fits its width: the largest size that holds it on one line,
   and when none does, two lines broken between letters. Nothing is cut. */
export function nameLines(ctx, name, maxW, sizes, font) {
  for (const s of sizes) {
    ctx.font = font.replace("{s}", s);
    if (ctx.measureText(name).width <= maxW) return { size: s, lines: [name] };
  }
  const s = sizes[sizes.length - 1];
  ctx.font = font.replace("{s}", s);
  const chars = Array.from(name);
  let cut = chars.length;
  while (cut > 1 && ctx.measureText(chars.slice(0, cut).join("")).width > maxW) cut--;
  const a = chars.slice(0, cut).join(""), b = chars.slice(cut).join("");
  return { size: s, lines: b ? [a, b] : [a] };
}

/* Paint one frame. `ctx` is a 2D context (or anything with the same
   calls); `style` has { sans, mono, mark } where mark is the header's own
   image, or null. */
export function drawFrame(ctx, geo, frame, plan, style) {
  const { sans, mono, mark } = style;
  const { w, h, pad } = geo;
  ctx.globalAlpha = 1;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  /* The header: the mark, the name, and the race's clock. */
  if (mark) {
    const mh = 56, mw = Math.round(mh * (mark.naturalWidth / mark.naturalHeight || 1));
    ctx.drawImage(mark, pad, 44, mw, mh);
  }
  ctx.fillStyle = INK;
  ctx.font = `600 30px ${sans}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText("GuerillaType", pad + 70, 84);
  ctx.textAlign = "right";
  ctx.font = `600 30px ${sans}`;
  ctx.fillText(frame.clock, w - pad, 84);
  ctx.textAlign = "left";

  /* The text, inked as far as the leader. */
  const tb = geo.textBox;
  const chars = Array.from(plan.text);
  const first = firstLine(geo, frame.lead);
  ctx.font = `400 ${geo.fs}px ${mono}`;
  for (let k = first; k < Math.min(geo.lines.length, first + geo.show); k++) {
    const [a, b] = geo.lines[k];
    const y = tb.y + (k - first) * geo.lh + geo.fs;
    const done = Math.max(a, Math.min(b, frame.lead));
    if (done > a) { ctx.fillStyle = INK; ctx.fillText(chars.slice(a, done).join(""), tb.x, y); }
    if (done < b) { ctx.fillStyle = FAINT; ctx.fillText(chars.slice(done, b).join(""), tb.x + (done - a) * geo.adv, y); }
  }
  /* The cursors: a bar and, above it, the racer's numbered disc. */
  const marks = cursorMarks(geo, frame);
  for (const m of marks) {
    if (!m.visible) continue;
    ctx.fillStyle = m.wrong ? BAD : INK;
    const bw = m.wrong ? 5 : 3;
    ctx.fillRect(m.x - 1, m.y - geo.fs + 2, bw, geo.fs + 6);
    disc(ctx, m.x + 11 + m.slot * 24, m.y - geo.fs - 12, 11, m.n, sans);
  }

  /* The place list. */
  const lb = geo.listBox;
  ctx.textAlign = "left";
  ctx.font = `600 24px ${sans}`;
  ctx.fillStyle = FAINT;
  ctx.fillText("Places", lb.x, lb.y - 16);
  /* The result, said once the clock has run out: over the list's title,
     on a line or two of its own, never cut. */
  if (frame.over && frame.fade > 0 && frame.rows[0]) {
    const top = frame.rows[0];
    const said = frame.rows.length > 1 ? `${top.handle} won at ${speedFigure(top.wpm)} wpm` : `${top.handle}: ${speedFigure(top.wpm)} wpm`;
    const fit = nameLines(ctx, said, lb.w, [28, 24, 20, 18], `600 {s}px ${sans}`);
    const gap = fit.size + 4;
    const first = lb.y - 16 - (fit.lines.length - 1) * gap;
    ctx.globalAlpha = frame.fade;
    ctx.fillStyle = PAPER;
    ctx.fillRect(lb.x, first - fit.size - 2, lb.w, (fit.lines.length - 1) * gap + fit.size + 14);
    ctx.fillStyle = INK;
    ctx.font = `600 ${fit.size}px ${sans}`;
    fit.lines.forEach((ln, i) => ctx.fillText(ln, lb.x, first + i * gap));
    ctx.globalAlpha = 1;
  }
  const rows = frame.rows;
  rows.forEach((row, i) => {
    const y = lb.y + i * geo.rowH;
    ctx.fillStyle = RULE;
    ctx.fillRect(lb.x, y, lb.w, 1);
    const mid = y + Math.round(geo.rowH / 2);
    const fs = Math.max(16, Math.min(28, Math.round(geo.rowH * 0.5)));
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = `600 ${fs}px ${sans}`;
    ctx.fillText(String(row.place), lb.x + 4, mid);
    disc(ctx, lb.x + 56, mid, Math.min(14, fs / 2 + 2), row.n, sans);
    const right = `${speedFigure(row.wpm)} wpm`;
    ctx.font = `400 ${Math.max(16, fs - 4)}px ${sans}`;
    const rw = Math.ceil(ctx.measureText(right).width);
    ctx.textAlign = "right";
    ctx.fillStyle = FAINT;
    ctx.fillText(right, lb.x + lb.w - 4, mid);
    ctx.textAlign = "left";
    const nameX = lb.x + 84;
    const fit = nameLines(ctx, row.handle, Math.max(40, lb.x + lb.w - 4 - rw - 12 - nameX), [fs, fs - 4, fs - 8, 16], `600 {s}px ${sans}`);
    ctx.font = `600 ${fit.size}px ${sans}`;
    ctx.fillStyle = INK;
    const step = fit.size + 2;
    fit.lines.forEach((ln, j) => ctx.fillText(ln, nameX, mid + (j - (fit.lines.length - 1) / 2) * step));
    /* How far through the text, under the row. */
    const frac = row.final ? 1 : Math.min(1, row.i / Math.max(1, plan.length));
    ctx.fillStyle = RULE;
    ctx.fillRect(nameX, y + geo.rowH - 8, lb.w - 84 - 4, 3);
    ctx.fillStyle = INK;
    ctx.fillRect(nameX, y + geo.rowH - 8, Math.round((lb.w - 84 - 4) * frac), 3);
  });
  ctx.textBaseline = "alphabetic";

  /* The footer: what it is, the speed when sped up, and the site. */
  ctx.font = `400 22px ${sans}`;
  ctx.fillStyle = FAINT;
  ctx.textAlign = "left";
  ctx.fillText("Live race", pad, h - 64);
  ctx.textAlign = "right";
  ctx.fillText(typeof location !== "undefined" && location.host ? location.host : "guerillatype.com", w - pad, h - 64);
  if (frame.label) {
    ctx.font = `600 24px ${sans}`;
    const tw = Math.ceil(ctx.measureText(frame.label).width) + 28;
    const tx = Math.round((w - tw) / 2), ty = h - 64 - 26;
    ctx.fillStyle = INK;
    ctx.fillRect(tx, ty, tw, 38);
    ctx.fillStyle = PAPER;
    ctx.textAlign = "center";
    ctx.fillText(frame.label, tx + tw / 2, ty + 27);
  }
  ctx.textAlign = "left";
}

/* A racer's disc: ink, with the number in paper. */
function disc(ctx, x, y, r, n, sans) {
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.font = `600 ${Math.round(r * 1.2)}px ${sans}`;
  ctx.textAlign = "center";
  const base = ctx.textBaseline;
  ctx.textBaseline = "middle";
  ctx.fillText(String(n), x, y + 1);
  ctx.textBaseline = base;
  ctx.textAlign = "left";
}
