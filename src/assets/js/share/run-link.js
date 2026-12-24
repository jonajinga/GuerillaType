/* A shared run, read back out of its link.

   Three things need the same answer from the same address: the /r/ page
   (pages/share-boot.js), the video of a run (share/run-video.js), and
   "Type this test" with the sharer's ghost (share/ghost.js). The answer
   is the validated numbers from the query, and from the fragment the
   text, the seven settings and the keystroke log.

   The fragment is read here and handed back in memory. Nothing in this
   file puts any of it in a request: the one fetch it makes is for the
   public piece a `src` names, from /data/, which says only which public
   file to read. */

import { validate } from "../og/validate.js";
import { resolveSrc } from "../og/resolve.js";
import { unpackLog, prefsFromMask, MARK_END } from "./codec.js";
import { poemToLines, parableParts, asTypedString, quoteToTarget } from "../engine/piece-target.js";
import { MODES } from "../og/labels.js";
import { dataUrl } from "../engine/data-url.js";
import { isShared } from "../engine/poem-id.js";
import { poemBefore } from "../engine/poem-before.js";

/* The kinds whose resolved `text` really is the string the engine was
   typing against. A lesson, a challenge and a drill resolve to a
   title and a blurb -- useful on a preview card, and nothing like the
   words that were typed -- so a replay is not offered for those
   rather than played against the wrong target. */
export const REPLAYABLE_KINDS = new Set(["quote", "idiom", "parable", "poem", "book", "song", "rhyme", "twister", "selftalk", "fact"]);

/* The string the ENGINE typed for this piece, to the character, which
   is not the string painted above it. A poem was typed as its non-blank
   lines joined by single spaces, and a parable as its body and then its
   moral; engine/piece-target.js holds both rules for the practice page
   and this one. Painting the poem's raw lines here (newlines, blank
   stanza lines and all) made a perfect run read as a hundred errors. */
export function targetFromPiece(piece) {
  if (!piece || !REPLAYABLE_KINDS.has(piece.kind)) return "";
  if (piece.kind === "poem") return asTypedString(poemToLines((piece.lines || []).join("\n")));
  if (piece.kind === "parable") return asTypedString(parableParts(piece.text, piece.moral));
  if (piece.kind === "quote") return asTypedString(quoteToTarget(piece.text));
  return piece.text || "";
}

/* How long the run lasted, for reading it back. `dur` in the query is
   whole seconds, round(ms / 1000), so on its own it can be up to half
   a second longer than the run was, and every rate over it comes out
   low: a 7.5 s run shared as dur=8 drew a chart ending at 65 wpm under
   a 69 wpm headline. The log knows better. Its deltas add up to when
   the last thing happened, and that is the end of every run that was
   not ended by the clock: the last key of a finished text, or the Esc
   marker. A run the clock ended keeps going after its last key, to the
   bell, and only the query knows when that was; a timed test (time,
   tape) always is one unless the log says it was stopped, and a custom
   test with a time limit shows itself by running well past its log. */
export function runMsFor(model, entries) {
  const dur = (Number(model && model.dur) || 0) * 1000;
  let logEnd = 0;
  let stopped = false;
  for (const e of entries || []) {
    if (!Array.isArray(e)) continue;
    logEnd += Math.max(0, Number(e[1]) || 0);
    if (e[0] === MARK_END) { stopped = true; break; }
  }
  if (stopped) return logEnd;
  const mode = model && model.mode;
  if (mode === "time" || mode === "tape") return Math.max(dur, logEnd);
  return dur - logEnd > 500 ? dur : logEnd;
}

/* Public content only, by id, from the JSON the site already ships.
   Never from the query: the id selects a file, the file supplies the
   words. */
export function fetchJson(name) {
  /* A version of a Wikipedia article (lib/og/resolve.js, "wk"): through
     the site's relay, cleaned here, as the reader gets it. */
  const w = /^wikipedia:([a-z]{2,3}):(\d+):(\d+)$/.exec(String(name));
  if (w) return import("../wikipedia/client.js").then((c) => c.loadRevision(w[1], Number(w[3]), null)).catch(() => null);
  return fetch(dataUrl(`/data/${name}.json`), { cache: "default" }).then((r) => (r.ok ? r.json() : null));
}

/* A poem from the shared files (engine/poem-store.js), in the form
   resolveSrc gives one. A run of one part names the part after the id. */
async function sharedPiece(id) {
  const { poemById, partOf, splitPart } = await import("../engine/poem-store.js");
  const [whole, n] = splitPart(id), p = partOf(await poemById(whole), n);
  return p ? { kind: "poem", title: p.title, author: p.author, year: p.year || null, source: p.source, lines: p.text.split("\n") } : null;
}

/* The public piece a run names, as it was on the day of the run: a poem
   made whole since then keeps the words that were typed
   (engine/poem-before.js). */
export async function pieceOfRun(model, get = fetchJson) {
  const piece = model.src && model.src.kind === "poem" && isShared(model.src.id) ? await sharedPiece(model.src.id) : await resolveSrc(model.src, get);
  if (!piece || piece.kind !== "poem" || !model.date) return piece;
  const was = poemBefore(await get("poetry-before").catch(() => null), model.src.id, model.date);
  return was ? { ...piece, title: was.title, year: was.year || piece.year, source: was.source || piece.source, lines: was.text.split("\n") } : piece;
}

/* The fragment of an address, as parameters. Empty when there is none. */
export function fragmentOf(url) {
  const s = String(url || "");
  const i = s.indexOf("#");
  try { return new URLSearchParams(i < 0 ? "" : s.slice(i + 1)); } catch { return new URLSearchParams(); }
}

/* url -> { model, params, frag, fragText, prefs, mask, log, piece, target }
   or null when the query does not validate. `target` is the string the
   engine typed: the fragment's text, or the public piece's, or "" when
   neither can be had. */
export async function readRunLink(url, opts = {}) {
  let u;
  try { u = new URL(String(url), typeof location !== "undefined" ? location.href : "https://x.invalid/"); } catch { return null; }
  const params = u.searchParams;
  const model = validate(params);
  if (!model) return null;
  const frag = fragmentOf(u.href);
  const fragText = frag.get("t") || "";
  const mask = Number(frag.get("o")) || 0;
  const prefs = prefsFromMask(mask);
  const log = await unpackLog({ r: frag.get("r"), ru: frag.get("ru") });
  let piece = null;
  let target = fragText;
  if (!target && model.src && opts.resolve !== false) {
    try { piece = await pieceOfRun(model, opts.fetchJson || fetchJson); } catch { piece = null; }
    target = targetFromPiece(piece);
  }
  return { model, params, frag, fragText, prefs, mask, log, piece, target };
}

/* The modes a viewer can type again, given the text. A lesson, a drill,
   a challenge and a game travel by id and their words are not in the
   link, so they are not here. */
export const TYPEABLE = new Set(["time", "tape", "words", "zen", "adaptive", "letters", "quote", "idiom", "poem", "parable", "book", "custom", "wikipedia", "song", "rhyme", "twister", "selftalk", "fact"]);
export const TIMED = new Set(["time", "tape"]);
export const STANDARD_SECONDS = [15, 30, 60, 120];

/* The test the link describes: mode, length and text. Null when there
   is nothing a viewer can type. */
export function testFromLink({ model, target, entries }) {
  if (!model || !target) return null;
  const mode = model.mode && TYPEABLE.has(model.mode) ? model.mode : (model.mode ? null : "custom");
  if (!mode) return null;
  const words = target.split(/\s+/).filter(Boolean).length;
  let seconds = 0;
  if (TIMED.has(mode)) {
    /* A timed test that ran to its bell carries its length as `dur`. One
       the sharer stopped early carries how long they typed, so the
       length is the standard one it was cut short of. */
    const dur = Math.round(Number(model.dur) || 0);
    const stopped = Array.isArray(entries) && entries.some((e) => e && e[0] === MARK_END);
    seconds = stopped ? (STANDARD_SECONDS.find((s) => s >= dur) || Math.max(dur, 15)) : Math.max(5, dur || 30);
  }
  return { mode, words, seconds, target };
}

/* "30 seconds", "25 words", "Quote": the test in a few words. */
export function testLabel(t) {
  if (!t) return "";
  if (TIMED.has(t.mode)) return `${t.seconds} seconds`;
  if (t.mode === "words") return `${t.words} words`;
  return MODES[t.mode] || "Text";
}

export default readRunLink;
