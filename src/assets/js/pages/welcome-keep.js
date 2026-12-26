/* The welcome's lines, kept as runs (src/welcome.njk; plans/home-page.md,
   W6). The page's inline script writes a finished line to localStorage at
   its last key, and asks for this file; collect() takes each line out of
   there and keeps it. A page closed first leaves its line there, for the
   next visit to the welcome.

   A line is typed again, key by key and on its own clock, through the test's
   own engine, and what the engine says of it is what is kept
   (story/save-run.js): a word test of its many words, typed as practice, so
   that it sets no best, and marked "line", so that no average, rank, mission,
   or achievement is worked out from it (engine/run-counts.js, isLine). It is
   typed under the standard rules, whatever a person has chosen for tests. */

import { TypingEngine } from "../engine/typing-engine.js";
import { runLinesUp } from "../engine/word-line.js";
import { runTagsOf } from "../engine/social.js";
import { getActive, getProfiles, noteRun } from "../profiles.js";
import { saveRun } from "../story/save-run.js";

/* [{ id, at, who, text, keys: [[key, ms since the first], ...] }]; a key is a
   character, "\b" for Backspace, or "\b\b" for a word taken back. The key
   belongs to the room it was written in (room.js), so it moves with a
   child's place. */
export const KEY = "gt:welcome-lines";

/* The line typed again. -> { result, presses }, the engine's own. */
export function typeAgain({ text, keys }) {
  const div = () => document.createElement("div"), presses = [];
  let clock = 1000, result = null;
  const engine = new TypingEngine({
    host: div(), textEl: div(), inputEl: div(), capture: false, autoScroll: false, now: () => clock,
    mode: "words", words: text.split(" ").length, lineUp: runLinesUp(),
    adaptive: { onChar: (...press) => presses.push(press) },
    onFinish: (r) => { result = r; },
  });
  engine.start(text);
  for (const [key, at] of keys) {
    clock = 1000 + at;
    if (key[0] === "\b") engine.onBackspace(key.length > 1);
    else engine.onChar(key);
  }
  engine.destroy();
  return { result, presses };
}

const read = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch { return []; } };
/* The first line, once it is out of storage: whoever took it keeps it, so no
   other tab does. A page that may not write there (room.js, fence) takes
   nothing. */
function take() {
  const [line, ...rest] = read();
  if (!line) return null;
  try { if (rest.length) localStorage.setItem(KEY, JSON.stringify(rest)); else localStorage.removeItem(KEY); } catch { return null; }
  return read().length === rest.length ? line : null;
}

/* A line of a profile that is gone is nobody's. One typed before anything
   was stored names none, and is the open one's. */
const ownerOf = (who) => (who ? getProfiles().find((p) => p.id === who) : getActive());

function keep(line) {
  const profile = ownerOf(line.who), at = new Date(line.at);
  if (!profile || !(at.getTime() > 0) || (profile.preferences || {}).saveResults === false) return;
  if ((profile.sessions || []).some((s) => s && s.id === line.id)) return;
  const { result, presses } = typeAgain(line);
  if (!result || result.failed) return;
  noteRun("runsStarted");
  const id = saveRun({
    result, presses, mode: "words", run: { wpm: result.wpm, acc: result.accuracy, slips: result.errors, ms: result.ms },
    test: { context: "practice", practiceKind: "line", tags: runTagsOf(profile), prefs: {}, opts: { id: line.id, at, profileId: profile.id, offer: false } },
  });
  /* Its keys, for its replay in Stats, on this device alone. */
  if (id) import("../share/session-link.js").then((m) => m.saveRunReplay({ id, state: { mode: "words" }, result, prefs: {} })).catch(() => {});
}

/* `extra`: a line the browser had no room to write down. */
export async function collect(extra) {
  const all = () => {
    for (let line = extra || take(); line; line = take()) {
      try { keep(line); } catch (err) { console.warn("[welcome] a line was not kept", err); }
    }
  };
  /* One tab at a time, where the browser can say so. */
  if (navigator.locks) await navigator.locks.request(KEY, all); else all();
}
