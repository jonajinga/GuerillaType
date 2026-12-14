/* What the video of a run (share/run-video.js) and the video of a race
   (live/race-video.js) share, pure so a test in Node can read it: how long
   each part lasts, and how a text is wrapped into lines. Typing plays in
   real time up to 20 seconds; a longer one is sped up just enough to fit,
   and the speed is printed on the frame. */

export const FPS = 30;
export const INTRO_MS = 500;
export const TYPING_MS_MAX = 20000;
export const RESULT_MS = 2600;

/* How long each part lasts, for a run of `runMs` of typing: real time up
   to TYPING_MS_MAX, and only as much faster as a longer run needs. */
export function videoTiming(runMs) {
  const ms = Math.max(1, Number(runMs) || 0);
  const speed = Math.max(1, ms / TYPING_MS_MAX);
  const typingMs = ms / speed;
  /* Said on the frame whenever the typing is faster than it was typed,
     to one decimal place: "1.5× speed", "3× speed". */
  const shown = Math.round(speed * 10) / 10;
  const label = speed > 1 ? `${shown}× speed` : null;
  return { speed, typingMs, totalMs: INTRO_MS + typingMs + RESULT_MS, label };
}

/* Lines of the text, wrapped at spaces to `perLine` characters, as
   [start, end) indices into the text. */
export function wrapLines(text, perLine) {
  const lines = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    let end = Math.min(n, i + perLine);
    if (end < n) {
      const sp = text.lastIndexOf(" ", end);
      if (sp > i) end = sp + 1;
    }
    lines.push([i, end]);
    i = end;
  }
  if (!lines.length) lines.push([0, 0]);
  return lines;
}
