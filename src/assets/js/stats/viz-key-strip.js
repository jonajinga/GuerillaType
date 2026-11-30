/* "All keys" mastery strip. Each letter A-Z gets a tile coloured by
   mastery (samples + accuracy + speed). Its tooltip (on hover, focus,
   or a tap on a touch screen) gives the key's status, average speed,
   samples, error rate and last error. Data comes from
   stats/key-numbers.js, the lifetime sums every key chart on the page
   reads.

   A tile is a key on the keyboard, so its numbers are both cases of
   its letter added together (stats/key-numbers.js, letterKeys): every
   z and every Z. Its tooltip gives each case on its own line when both
   were typed, so the capital in Slowest keys can be found here too.

   There is no "top speed": a key's fastest presses are not kept, only
   their sum. It used to be shown as 1.2 times the average, a number
   nobody had typed, and went on 1 November 2026. */

import { speedUnit, speedText } from "../util/speed-unit.js";
import { letterKeys } from "./key-numbers.js";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");

/* Mastery thresholds. A key is "mastered" once it has enough samples
   AND error rate is under 5% AND avg speed is above the global p50. */
const MIN_SAMPLES_LEARNING = 10;
const MIN_SAMPLES_MASTERED = 60;
const ERR_THRESHOLD = 0.05;

/* A key's average speed in the person's unit (util/speed-unit.js):
   to a tenth in wpm, as it always was. */
function keySpeed(wpm) {
  const u = speedUnit();
  return u === "wpm" ? `${wpm.toFixed(1)} wpm` : speedText(wpm, u);
}

export function renderKeyStrip(host, keys) {
  if (!host) return;
  const source = letterKeys(keys);

  // Compute per-letter aggregates.
  const stats = ALPHABET.map((ch) => {
    const e = source[ch] || {};
    const n = e.n || 0;
    const errors = e.errors || 0;
    /* Over the timed presses (key-numbers.js, pressTiming). */
    const avgMs = (e.timedN > 0 && e.timedMs > 0) ? e.timedMs / e.timedN : 0;
    const wpm = avgMs > 0 ? (60000 / avgMs) / 5 * 1 : 0;
    return {
      ch, n, errors,
      errRate: n > 0 ? errors / n : 0,
      avgMs,
      wpm,
      lastSeen: e.lastSeen || null,
      lastError: e.lastError || null,
      cases: e.cases || null,
    };
  });

  // Median wpm across letters that have data — used to color tiles.
  const tracked = stats.filter((s) => s.n >= MIN_SAMPLES_LEARNING);
  const med = tracked.length ? median(tracked.map((s) => s.wpm)) : 0;

  function status(s) {
    if (s.n < MIN_SAMPLES_LEARNING) return "untyped";
    if (s.n >= MIN_SAMPLES_MASTERED && s.errRate < ERR_THRESHOLD && s.wpm >= med) return "mastered";
    return "learning";
  }

  function escapeAttr(s) { return String(s).replace(/[<>&"]/g, (c) => ({"<":"&lt;",">":"&gt;","&":"&amp;","\"":"&quot;"}[c])); }
  function escapeHtml(s) { return escapeAttr(s); }

  /* One case's line: "z: 44.0 wpm, 300 samples". */
  function caseLine(label, k) {
    const n = k ? k.n : 0;
    const speed = k && k.timedMs > 0 && k.timedN > 0 ? keySpeed(12000 / (k.timedMs / k.timedN)) : "none yet";
    return `${label}: ${speed}, ${n.toLocaleString()} ${n === 1 ? "sample" : "samples"}`;
  }

  // Build the tile row.
  const tiles = stats.map((s) => {
    const st = status(s);
    const tip = `
      <strong>${s.ch.toUpperCase()}</strong> · ${st}<br>
      Average speed: ${s.wpm > 0 ? keySpeed(s.wpm) : "none yet"}<br>
      Samples: ${s.n.toLocaleString()}<br>
      Error rate: ${(s.errRate * 100).toFixed(1)}%<br>
      ${s.cases ? `${escapeHtml(caseLine(s.ch, s.cases.lower))}<br>${escapeHtml(caseLine(`${s.ch.toUpperCase()} with Shift`, s.cases.upper))}<br>` : ""}
      ${s.lastError ? "Last error: " + relativeTime(s.lastError) : "No errors yet"}
    `.trim();
    /* data-tip-touch: the tile's only job is its tooltip, so a tap on a
       touch screen opens it (tooltips.js). */
    return `<button type="button" class="key-strip__tile" data-status="${st}" data-tip="${escapeAttr(tip)}" data-tip-touch aria-label="${s.ch.toUpperCase()}, ${st}">${s.ch.toUpperCase()}</button>`;
  }).join("");

  const masteredCount = stats.filter((s) => status(s) === "mastered").length;
  const learningCount = stats.filter((s) => status(s) === "learning").length;
  const untyped = stats.filter((s) => status(s) === "untyped").length;

  host.innerHTML = `
    <div class="key-strip">
      <p class="key-strip__legend">
        <span class="key-strip__legend-item"><span class="key-strip__swatch" data-status="mastered"></span>Mastered (${masteredCount})</span>
        <span class="key-strip__legend-item"><span class="key-strip__swatch" data-status="learning"></span>Learning (${learningCount})</span>
        <span class="key-strip__legend-item"><span class="key-strip__swatch" data-status="untyped"></span>Untyped (${untyped})</span>
      </p>
      <div class="key-strip__row">${tiles}</div>
    </div>
  `;
}

function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function relativeTime(ms) {
  const d = Date.now() - ms;
  if (d < 60_000) return "just now";
  if (d < 3_600_000) return `${Math.round(d / 60_000)}m ago`;
  if (d < 86_400_000) return `${Math.round(d / 3_600_000)}h ago`;
  return `${Math.round(d / 86_400_000)}d ago`;
}
