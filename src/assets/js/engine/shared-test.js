/* Shared test links (release 45; TODO.md, item 45; plans/boards.md,
   release 45).

   Share this test, under Share on the results card's More menu, sends a
   link to the test as it is set up, not to the run: the mode, the
   length, the word list, punctuation and numbers, and the modifiers,
   the same address the test bar writes (practice-boot.js, addressFor),
   with shared=1 after it. Opening it sets that test up for the visitor,
   says so in one line above the text with Pin beside it, and stores
   nothing: an address's test is for that visit only, and the visitor's
   own test, word list, extras and modifiers stay as they were.

   Never the rules. A link must not switch on somebody's assists (the
   owner's decision of 1 November 2026, kept in addressFor), so the
   practice settings a run's link carries for its replay (share/codec.js,
   PREF_BITS) are not part of a test's link: each typist plays it under
   their own.

   Only a timed test, a word test and a quote test of a length (or
   today's quote) can be shared: those are the same test for whoever
   opens them. Letters practice (release 191, the owner's answer F11 of
   November 24, 2026) is shared too: its link carries the mode and the
   word list, so it opens letters practice, which then goes at the
   pace of whoever types it. Zen and adaptive practice follow the
   person who types them, and a quote from your favorites is yours. A test of
   your own text or one of your word lists is refused, with a plain
   message: its words are yours and are never put in a link this way,
   whether named by the list (lang=own-...), by a modifier that mixes it
   in (mods=mixed_..._own-...), or as a text of your own (custom=,
   book=custom:...). A link that names one anyway, made by hand, opens
   the visitor's usual test and says why.

   Pure, for the page and for scripts/check-shared-test.mjs. The early
   script in partials/practice/typing-shell.njk reads a link by the same
   rules before the first paint; change both. */

import { isMix, mixLists } from "./list-mix.js";
import { cleanAddress, kindOfUrl } from "./pins.js";

export const SHARED_PARAM = "shared";

/* What a test's link carries, in this order. */
export const SETUP_PARAMS = Object.freeze(["mode", "duration", "words", "quote", "lang", "punctuation", "numbers", "mods"]);
export const SHARE_MODES = Object.freeze(["time", "words", "quote", "letters"]);
export const SHARE_QUOTES = Object.freeze(["short", "medium", "long", "very-long", "any", "daily"]);

export const REFUSED_MESSAGE = "A test of your own text or word list cannot be shared this way. To share the run, use Share.";

const BASE = "https://shared.invalid";
const SLUG = /^[\p{Ll}\p{Lo}\p{M}0-9-]{1,80}$/u;
const VALID = {
  mode: (v) => SHARE_MODES.includes(v),
  duration: (v) => /^[1-9]\d{0,4}$/.test(v),
  words: (v) => /^[1-9]\d{0,4}$/.test(v),
  quote: (v) => SHARE_QUOTES.includes(v),
  lang: (v) => SLUG.test(v) || isMix(v),
  punctuation: (v) => v === "0" || v === "1",
  numbers: (v) => v === "0" || v === "1",
  mods: (v) => /^[A-Za-z0-9_.-]{1,300}$/.test(v),
};

const own = (v) => typeof v === "string" && /^own-/i.test(v);

/* Does an address name a person's own words: one of their texts, or one
   of their word lists, on its own or mixed in by a modifier? */
export function namesOwnWords(q) {
  if (!q || typeof q.get !== "function") return false;
  if (q.has("custom") || /^custom:/i.test(q.get("book") || "")) return true;
  if (q.get("mode") === "custom") return true;
  if (mixLists(q.get("lang")).some(own)) return true;
  return (q.get("mods") || "").split(/[._]/).some(own);
}

function parse(address) {
  try {
    const u = new URL(String(address || ""), BASE);
    return u.origin === BASE ? u : null;
  } catch { return null; }
}

/* The address of what the page is typing (the one Pin keeps,
   practice-boot.js pinTarget) -> the address of its test link:
   { ok: true, address: "/practice/?mode=...&shared=1" }, or
   { ok: false, why: "own" } for a test of your own words, or
   { ok: false, why: "none" } for anything that is not a test anyone
   could take the same way. */
export function sharedTestAddress(address) {
  const u = parse(address);
  if (!u) return { ok: false, why: "none" };
  const q = u.searchParams;
  if (namesOwnWords(q)) return { ok: false, why: "own" };
  if (u.pathname !== "/practice/" && u.pathname !== "/") return { ok: false, why: "none" };
  const plain = cleanAddress(u.pathname + u.search);
  if (!plain || kindOfUrl(plain) !== "test") return { ok: false, why: "none" };
  const mode = q.get("mode");
  if (!VALID.mode(mode || "")) return { ok: false, why: "none" };
  if (mode === "quote" && !VALID.quote(q.get("quote") || "medium")) return { ok: false, why: "none" };
  if ((q.get("tag") || q.get("collection") || q.get("qid"))) return { ok: false, why: "none" };
  const out = new URLSearchParams();
  for (const k of SETUP_PARAMS) {
    const v = q.get(k);
    if (v == null || v === "") continue;
    if (k === "duration" && mode !== "time") continue;
    if (k === "words" && mode !== "words") continue;
    if (k === "quote" && mode !== "quote") continue;
    if ((k === "lang" || k === "punctuation" || k === "numbers") && mode === "quote") continue;
    /* Letters practice has a word list and nothing else of a test's
       setup: no punctuation, numbers or modifiers (engine/letters.js). */
    if ((k === "punctuation" || k === "numbers" || k === "mods") && mode === "letters") continue;
    if (!VALID[k](v)) continue;
    out.set(k, v);
  }
  out.set(SHARED_PARAM, "1");
  return { ok: true, address: "/practice/?" + out.toString() };
}

/* An address as it arrives (location.search, or a whole address) ->
   what the page does with it:
     null                  not a test link;
     { refused: true }     a link that names someone's own words;
     { setup: { ... } }    the test it sets up, by the names above. */
export function readSharedTest(search) {
  const s = String(search || "");
  const q = new URLSearchParams(s.includes("?") ? s.slice(s.indexOf("?") + 1).split("#")[0] : s.replace(/^\?/, ""));
  if (q.get(SHARED_PARAM) !== "1") return null;
  if (namesOwnWords(q)) return { refused: true };
  const r = sharedTestAddress("/practice/?" + q.toString());
  if (!r.ok) return null;
  const back = new URLSearchParams(r.address.split("?")[1]);
  const setup = {};
  for (const k of SETUP_PARAMS) if (back.has(k)) setup[k] = back.get(k);
  return { setup };
}

/* The setup a page address describes, by the same names: what the
   test bar shows, for comparing a link with what it opened. */
export function setupOf(address) {
  const u = parse(address);
  if (!u) return {};
  const r = sharedTestAddress(u.pathname + u.search);
  if (!r.ok) return {};
  const back = new URLSearchParams(r.address.split("?")[1]);
  const out = {};
  for (const k of SETUP_PARAMS) if (back.has(k)) out[k] = back.get(k);
  return out;
}

/* The words a person sends with the link: the test's name and nothing
   they typed. */
export function shareTextFor(label) {
  const name = String(label || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim();
  return name ? `A typing test to try: ${name}.` : "A typing test to try.";
}

/* ---- Share this setup (release 228) ----

   The link Share makes since release 228: the practice page with the
   whole setup in one short parameter, ?setup=, its parts joined by "/"
   so the link stays short and can be read:

     /practice/?setup=words/25/en-1k          a word test, 25 words
     /practice/?setup=time/60/en-10k/pn       punctuation and numbers on
     /practice/?setup=time/30/en-1k/-/mirror  none of them, a modifier
     /practice/?setup=quote/long              a long quote
     /practice/?setup=letters/en-1k           letters practice

   time and words: the length, the word list, then "p", "n", "pn" or
   "-" (punctuation and numbers on; none: the default when it is left
   out), then the modifiers as the bar writes them (engine/modifiers.js,
   encodeMods). quote: the length, then the modifiers. letters: the word
   list. A part left out at the end is "none": a link sets the test up
   as it was, so the sender's extras and modifiers come with it and the
   visitor's own are not mixed in. It is the same setup a pin keeps and
   a release 45 link carried, read by the same rules (sharedTestAddress),
   and never anything about the person: no name, no run, no rules.

   The head's early script (partials/practice/early-data.njk) reads the
   code before the first paint and puts the release 45 address in its
   place, with shared=1, so everything after it reads a test link as it
   always did; a code it cannot read is dropped there, and the page says
   so. expandSetup below is the same reading, for the gate; change both. */

export const SETUP_PARAM = "setup";
const EXTRAS = { "-": [0, 0], p: [1, 0], n: [0, 1], pn: [1, 1] };
const LENGTH = /^[1-9]\d{0,4}$/;

/* The address of what the page is typing -> its ?setup= link:
   { ok: true, address: "/practice/?setup=..." }, or the refusals of
   sharedTestAddress. */
export function setupLinkFor(address) {
  const r = sharedTestAddress(address);
  if (!r.ok) return r;
  const q = new URLSearchParams(r.address.split("?")[1]);
  const mode = q.get("mode");
  const parts = [mode];
  if (mode === "time" || mode === "words") {
    const n = q.get(mode === "time" ? "duration" : "words");
    if (!n) return { ok: false, why: "none" };
    parts.push(n, q.get("lang") || "");
    const p = q.get("punctuation") === "1", nm = q.get("numbers") === "1";
    parts.push(p && nm ? "pn" : p ? "p" : nm ? "n" : "-");
    parts.push(q.get("mods") || "");
  } else if (mode === "quote") {
    parts.push(q.get("quote") || "medium", q.get("mods") || "");
  } else if (mode === "letters") {
    parts.push(q.get("lang") || "");
  }
  /* What is left out at the end is "none". */
  while (parts.length > 1 && (parts[parts.length - 1] === "" || parts[parts.length - 1] === "-")) parts.pop();
  if (parts.includes("")) return { ok: false, why: "none" };
  return { ok: true, address: `/practice/?${SETUP_PARAM}=` + parts.map((s) => encodeURIComponent(s)).join("/") };
}

/* A ?setup= code -> the release 45 address it stands for
   ("/practice/?mode=...&shared=1"), or null when it cannot be read. */
export function expandSetup(code) {
  if (typeof code !== "string" || !code || code.length > 400) return null;
  const parts = code.split("/");
  const mode = parts[0];
  const q = new URLSearchParams();
  q.set("mode", mode);
  const mods = (v) => {
    if (v == null || v === "") { q.set("mods", "none"); return true; }
    if (!VALID.mods(v)) return false;
    q.set("mods", v);
    return true;
  };
  if (mode === "time" || mode === "words") {
    if (parts.length < 2 || parts.length > 5 || !LENGTH.test(parts[1])) return null;
    q.set(mode === "time" ? "duration" : "words", parts[1]);
    if (parts[2] != null && parts[2] !== "") { if (!VALID.lang(parts[2])) return null; q.set("lang", parts[2]); }
    const x = EXTRAS[parts[3] == null || parts[3] === "" ? "-" : parts[3]];
    if (!x) return null;
    q.set("punctuation", String(x[0]));
    q.set("numbers", String(x[1]));
    if (!mods(parts[4])) return null;
  } else if (mode === "quote") {
    if (parts.length > 3 || (parts[1] != null && !VALID.quote(parts[1]))) return null;
    q.set("quote", parts[1] || "medium");
    if (!mods(parts[2])) return null;
  } else if (mode === "letters") {
    if (parts.length > 2) return null;
    if (parts[1] != null && parts[1] !== "") { if (!VALID.lang(parts[1])) return null; q.set("lang", parts[1]); }
  } else return null;
  q.set(SHARED_PARAM, "1");
  return "/practice/?" + q.toString();
}
