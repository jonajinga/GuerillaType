/* Sharing a result: the link, the landing page, and the line the
   fragment must never cross.

   The promise being guarded here is one sentence: **the server sees
   numbers and public ids, and nothing else.** Everything a person
   typed that is not already published on guerillatype.com, and the
   keystroke replay of how they typed it, live after the "#" in the
   URL, which no browser ever puts on the wire. A single fetch built
   from location.href would break that promise silently, and the page
   would look perfect.

   What must hold:

     A. codec.js round-trips a keystroke log, in Node, against the same
        file the browser loads: plain ASCII, non-ASCII, and a log full
        of backspaces and pauses. Then the budget ladder: a 20 KB log
        gives up timing precision first, then the replay, then the
        text, in that order and no other.
     B. result-link.build() for four runs. A words run has no `src` and
        carries its text in the fragment. A quote run has src=q:<id>
        and carries no text at all, because the landing page can look
        it up. A text of your own read by chapter has no `src`, no id
        and no title anywhere in the link. A challenge carries ok=1.
     C. /r/ opened with a fixture query and a fragment containing
        SECRET-ZEBRA: every request the page makes is inspected, and
        none of them carries the secret, the encoded replay, or a "#"
        at all. The numbers and the text render. The page says noindex,
        and nothing about what the link carries or who receives it
        (release 41a, part 2: the privacy page keeps those facts).
     D. A query the validator refuses (wpm=9999) shows the plain
        "not a result I can show" state, and throws nothing.
     E. lib/og/r-meta.js in Node: a fixture query names the right
        pre-rendered card and a title with the wpm in it; a malformed
        query falls back to the default card.
     K. The numbers shown are the keystrokes' own, and a codename is
        stated as the typist's only for a run the account service keeps
        under it (release 612c).
     F. The real results card, after a real run typed at 70 ms/key:
        data-share-short-url is the query-only link, data-share-url
        adds the fragment, and Copy link puts the fragment-bearing one
        on the clipboard.

   Usage:
     npm run build && npm run share-page
*/
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { pressShare } from "./lib/test-bar.mjs";


/* The pure halves, imported rather than reimplemented: if the gate
   carried its own idea of the wire format or the band thresholds it
   would agree with itself and nothing else.

   Dynamic, and guarded, for one reason. A verifier's first move is to
   revert src/ and lib/ and run this file again, and at that point
   neither of these modules exists. A bare static import would answer
   with a Node stack trace about ERR_MODULE_NOT_FOUND; what a verifier
   should see is a FAIL with a count, naming what is missing. */
let codec, rMeta, canonicalQuery, resultCardPath, DEFAULT_IMAGE;
try {
  codec = await import("../src/assets/js/share/codec.js");
  const meta = await import("../lib/og/r-meta.js");
  ({ rMeta, canonicalQuery, resultCardPath, DEFAULT_IMAGE } = meta);
} catch (e) {
  console.log(`  FAIL  src/assets/js/share/codec.js and lib/og/r-meta.js are missing — ${e && e.message ? e.message : e}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  console.log("\n0 passed, 1 failed");
  process.exit(1);
}

/* Port from the task id, not from habit. 8080 is never ours, and
   8765 belongs to whatever the older gates expect to find there. */
const TASK = "share-result";
const PORT = Number(process.env.PORT) || 9495;
const ROOT = resolve("_site");
const SECRET = "SECRET-ZEBRA";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  process.exit(1);
});

// =============================================================== A
console.log("\nA. the codec: a keystroke log survives the round trip");

const M = codec;
const ASCII_LOG = "the quick brown fox jumps".split("").map((c, i) => [c, i === 0 ? 0 : 60 + (i % 7) * 5]);
const UNICODE_LOG = [
  ["é", 0], ["t", 72], ["é", 66], ["中", 91],
  ["文", 58], ["😀", 140], [" ", 61], ["a", 70],
];
const MESSY_LOG = [
  ["h", 0], ["e", 80], ["l", 62], ["l", 300],
  [M.MARK_BACKSPACE, 210], [M.MARK_BACKSPACE, 95],
  ["l", 140], ["o", 70], [M.MARK_WORD_BACKSPACE, 380],
  ["h", 250], ["i", 71], [M.MARK_PAUSE, 4200], ["!", 900],
  [M.MARK_END, 120],
];

for (const [name, log] of [["ASCII", ASCII_LOG], ["non-ASCII", UNICODE_LOG], ["backspaces + pauses", MESSY_LOG]]) {
  const bytes = M.encodeLog(log, { quantum: 1 });
  let back = null, err = null;
  try { back = M.decodeLog(bytes); } catch (e) { err = e; }
  chk(!!back && JSON.stringify(back.entries) === JSON.stringify(log),
    `A. ${name}: decodeLog(encodeLog(log)) is the log`,
    err ? String(err.message) : `${bytes.length} bytes, ${log.length} entries`);
  const packed = await M.packLog(log, { quantum: 1 });
  const un = await M.unpackLog({ [packed.key]: packed.value });
  chk(!!un && JSON.stringify(un.entries) === JSON.stringify(log),
    `A. ${name}: base64url + deflate round trip`, `${packed.key}=${packed.bytes} chars`);
  chk(/^[A-Za-z0-9_-]*$/.test(packed.value),
    `A. ${name}: the encoding is base64url (no +, /, = or %)`, packed.value.slice(0, 24));
}

/* Every quantum, not only 1 ms.
   A verifier mutated `entries.push([ch, q * quantum])` to
   `entries.push([ch, q])` in decodeLog and the whole gate still passed
   137/0, because every round trip above runs at quantum 1 where the
   multiply is invisible. Deltas here are chosen so the quantisation
   bites: the expected value is the difference of the times since the
   start, each ROUNDED to the quantum (release 612c: gap by gap, the
   roundings added up), computed here rather than read back from the
   decoder. */
{
  const TIMED = [
    ["a", 0], ["b", 61], ["c", 74], ["d", 130], ["e", 7], ["f", 3],
    [M.MARK_BACKSPACE, 255], ["g", 1001], [M.MARK_PAUSE, 4203],
    ["h", 999], ["é", 66], [M.MARK_END, 45],
  ];
  for (const q of M.QUANTA) {
    let since = 0;
    const want = TIMED.map(([ch, d]) => { const from = Math.round(since / q) * q; since += d; return [ch, Math.round(since / q) * q - from]; });
    const back = M.decodeLog(M.encodeLog(TIMED, { quantum: q }));
    chk(back.quantum === q, `A. quantum ${q}: the header says so`, String(back.quantum));
    chk(JSON.stringify(back.entries) === JSON.stringify(want),
      `A. quantum ${q}: deltas come back rounded to the quantum, not divided by it`,
      `${JSON.stringify(back.entries.slice(1, 4))} want ${JSON.stringify(want.slice(1, 4))}`);
    const packed = await M.packLog(TIMED, { quantum: q });
    const un = await M.unpackLog({ [packed.key]: packed.value });
    chk(!!un && JSON.stringify(un.entries) === JSON.stringify(want),
      `A. quantum ${q}: and survive the compressor too`, `${packed.key}=${packed.bytes} chars`);
  }
  /* A quantum the format does not define must be refused outright
     rather than quietly read as something else. */
  const bad = M.encodeLog(TIMED, { quantum: 1 });
  bad[1] = 3;
  let threw = false;
  try { M.decodeLog(bad); } catch { threw = true; }
  chk(threw, "A. a quantum byte that is not 1, 2, 4 or 8 is refused");
}

/* The uncompressed fallback has to decode too -- it is what Safari
   before 16.4 produces, and nobody has one of those to hand. */
{
  const raw = M.encodeLog(MESSY_LOG, { quantum: 1 });
  const un = await M.unpackLog({ ru: M.toBase64Url(raw) });
  chk(!!un && JSON.stringify(un.entries) === JSON.stringify(MESSY_LOG),
    "A. the `ru` (uncompressed) form decodes to the same log");
}

/* Rubbish in the replay parameter is "no replay", never a crash: a
   link truncated by a chat app is the normal way this happens. */
chk((await M.unpackLog({ r: "!!!!not base64!!!!" })) === null, "A. a corrupt `r` decodes to null, not an exception");
chk((await M.unpackLog({})) === null, "A. no replay parameter at all decodes to null");

/* The ladder. A deliberately incompressible log, because a synthetic
   one made of repeated keys deflates to nothing and would let a broken
   ladder pass. */
const rnd = mulberry32(20260916);
const BIG_LOG = [];
while (M.encodeLog(BIG_LOG, { quantum: 1 }).length < 20480) {
  BIG_LOG.push([String.fromCharCode(32 + Math.floor(rnd() * 95)), Math.floor(30 + rnd() * 500)]);
}
const bigBytes = M.encodeLog(BIG_LOG, { quantum: 1 }).length;
chk(bigBytes >= 20480, "A. the ladder fixture really is a 20 KB log", `${bigBytes} bytes, ${BIG_LOG.length} keys`);
const LADDER_TEXT = "x".repeat(500);

const sizes = {};
for (const q of M.QUANTA) sizes[q] = (await M.packLog(BIG_LOG, { quantum: q })).bytes;
chk(sizes[8] < sizes[1], "A. a coarser quantum really is smaller", `1ms ${sizes[1]} -> 8ms ${sizes[8]} chars`);

const rung = async (budget) => M.buildFragment({ keylog: BIG_LOG, text: LADDER_TEXT, prefs: 3, budget });
const roomy = await rung(sizes[1] + 2000);
chk(roomy.dropped.length === 0 && roomy.quantum === 1,
  "A. ladder 0: room for everything -> nothing dropped, 1 ms precision",
  `${roomy.fragment.length} chars, dropped ${JSON.stringify(roomy.dropped)}`);
const coarse = await rung(sizes[8] + 900);
chk(JSON.stringify(coarse.dropped) === '["precision"]' && coarse.quantum > 1,
  "A. ladder 1: precision goes first, the replay stays",
  `q=${coarse.quantum}, dropped ${JSON.stringify(coarse.dropped)}`);
chk(coarse.fragment.includes("&r=") || coarse.fragment.includes("&ru="),
  "A. ladder 1: the replay is still in the fragment");
const noReplay = await rung(1200);
chk(JSON.stringify(noReplay.dropped) === '["precision","replay"]',
  "A. ladder 2: then the replay goes, the text stays",
  JSON.stringify(noReplay.dropped));
chk(noReplay.fragment.includes("t=") && !/[?&]ru?=/.test(noReplay.fragment),
  "A. ladder 2: the text survives the replay being dropped", noReplay.fragment.slice(0, 60));
const nothing = await rung(60);
chk(JSON.stringify(nothing.dropped) === '["precision","replay","text"]',
  "A. ladder 3: the text goes last of all", JSON.stringify(nothing.dropped));
chk(!nothing.fragment.includes("t="), "A. ladder 3: and it really is gone", nothing.fragment);
for (const r of [roomy, coarse, noReplay, nothing]) {
  if (r.fragment.length > 60 && r === nothing) chk(false, "A. the last rung fits in any budget");
}
chk(nothing.fragment.length <= 60, "A. the last rung fits the smallest budget offered", `${nothing.fragment.length} chars`);

/* 8 KB is the number the plan names. Whatever the ladder does, the
   default budget must produce something that fits it. */
const dflt = await M.buildFragment({ keylog: BIG_LOG, text: LADDER_TEXT, prefs: 3 });
chk(dflt.fragment.length <= 8192, "A. the default budget is 8 KB and is honoured", `${dflt.fragment.length} chars`);

/* The preference mask: five booleans, and the same five back. */
{
  const prefs = { stopOnError: true, spaceSkipsWords: false, forgiveErrors: true, ignoreCapitalization: false, skipPunctuation: true };
  const mask = M.prefsMask(prefs);
  const back = M.prefsFromMask(mask);
  chk(mask === 1 + 4 + 16 && back.stopOnError && back.forgiveErrors && back.skipPunctuation
    && !back.spaceSkipsWords && !back.ignoreCapitalization,
    "A. the preference bitmask round-trips", `mask=${mask}`);
  /* The two settings added after the first five sit above them, so a
     mask minted before they existed (anything under 32) still decodes
     to the same five answers and reads the new two as off. */
  const old = M.prefsFromMask(21);
  chk(old.stopOnError && old.forgiveErrors && old.skipPunctuation && old.lazyMode === false && old.strictSpace === false,
    "A. a five-setting mask from an old link decodes unchanged, with the new settings off", JSON.stringify(old));
  const wide = M.prefsMask({ stopOnError: "letter", lazyMode: true, strictSpace: true });
  chk(wide === 1 + 32 + 64 && M.prefsMask({ stopOnError: "word" }) === 0 && M.prefsMask({ stopOnError: "off" }) === 0,
    "A. lazy mode and strict space travel; stop on error is the bit only for \"letter\"", `mask=${wide}`);
}

// =============================================================== E
// Run before the browser starts: it needs nothing but Node.
console.log("\nE. lib/og/r-meta.js: what a scraper is told");
{
  const good = "v=1&wpm=62&raw=70&acc=96&con=88&dur=30&n=180&err=7&mode=time&lang=en-1k&lay=qwerty&d=2026-09-16";
  const meta = rMeta(good, { origin: "https://guerillatype.com" });
  chk(meta.ok === true, "E. a good query validates");
  /* Release 218: the build's card names the run's mode, never a
     number; the words carry the number. */
  chk(meta.image === `https://guerillatype.com${resultCardPath("time")}`
    && meta.image.endsWith("/og/run/time.png"),
    "E. og:image is the pre-rendered card for the run's mode", meta.image);
  chk(!/\d/.test(meta.alt) && /Time/.test(meta.alt), "E. and its alt names the mode and no number, as the card does", meta.alt);
  chk(meta.title.includes("62") && /wpm/i.test(meta.title), "E. the title carries the wpm", meta.title);
  /* Release 98: a run that names its sharer says who, in the words a
     preview shows; one that does not names nobody. */
  const named = rMeta(good + "&by=BrassKestrel482", { origin: "https://guerillatype.com" });
  chk(named.title === "62.00 wpm at 96% accuracy, a 30-second test, shared under the name BrassKestrel482 on GuerillaType" && /shared under the name BrassKestrel482, which has not been checked/.test(named.description) && !/typed by/.test(named.title + named.description) && named.alt === meta.alt,
    "E. a run that names its sharer says whose name it was shared under, and that nobody checked it (releases 98 and 612c); the alt describes the card, which names only the mode (release 218)", named.title);
  const ranked = rMeta(good + "&by=BrassKestrel482&rk=17", { origin: "https://guerillatype.com" });
  chk(ranked.title === named.title && ranked.description === named.description, "E. a rank in the address is left out of the words", ranked.title);
  chk(!/shared under/.test(meta.title) && !/shared under/.test(meta.description), "E. and one that does not names nobody", meta.title);
  chk(meta.description.includes("96%"), "E. the description carries the accuracy", meta.description.slice(0, 70));
  chk(meta.url === `https://guerillatype.com/r/?${canonicalQuery(good)}`, "E. og:url is the canonical /r/ link", meta.url);

  const over = rMeta("v=1&wpm=260&acc=100&mode=words", { origin: "https://x.test" });
  chk(over.image.endsWith("/og/run/words.png") && over.title.startsWith("260.00 wpm"), "E. a words run of 260 wpm shares the words card, its speed in the title", over.image);
  const none = rMeta("v=1&wpm=62&acc=96", { origin: "https://x.test" });
  chk(none.image.endsWith("/og/run.png"), "E. a run with no mode shares the card for any run", none.image);

  for (const bad of ["v=1&wpm=9999", "v=1", "wpm=62", "v=1&wpm=62&src=q:../../x", "v=1&wpm=62&lang=BUY-NOW", ""]) {
    const m = rMeta(bad, { origin: "https://x.test" });
    chk(m.ok === false && m.image === `https://x.test${DEFAULT_IMAGE}`,
      `E. a malformed query falls back to the default card: ${JSON.stringify(bad).slice(0, 34)}`, m.image);
  }
  chk(rMeta("v=1&wpm=62&fbclid=abc&utm_source=x", { origin: "https://x.test" }).query === "v=1&wpm=62",
    "E. tracking parameters are dropped from the canonical query");
  const dyn = rMeta("v=1&wpm=62&acc=96", { origin: "https://x.test", dynamic: true });
  chk(dyn.image.startsWith("https://x.test/og/result.png?v=1&wpm=62"),
    "E. with OG_DYNAMIC the card is the on-demand renderer", dyn.image);
}

// =============================================================== G
/* The Functions bundle. This section is here because a verifier ran
   `wrangler pages dev _site` and found that the WHOLE Functions build
   failed -- /r/ included -- with `Could not resolve "fs"` from
   harfbuzzjs under satori. The cause was an `import("satori")` in
   functions/og/[[path]].js, behind a flag check that never runs.
   esbuild resolves a dynamic import statically; the guard bought
   nothing.
 
   Reading the file does not show this. Neither does node --check. So
   the rule is mechanical and so is the check: walk every file under
   functions/ and everything it reaches, and refuse anything outside a
   short allowlist. Cheap, offline, and it fires long before
   anybody gets as far as a preview deploy. */
console.log("\nG. nothing under functions/ may reach a bundler it cannot survive");
{
  const { readdir, readFile: rf } = await import("node:fs/promises");
  const { dirname, join: j, relative, resolve: r } = await import("node:path");
  const REPO = r(".");
  /* u-meta.js is the public profile's (functions/u/[[handle]].js): pure,
     no imports of its own, held to the same rule as the other three.
     short-run.js and s-meta.js are the short links' (functions/s/):
     pure, importing only validate, labels and r-meta. The share codec
     is the one file from src/ on the list: it has no imports at all,
     and the Function that keeps a run decodes its keystroke log with
     exactly the code the browser encoded it with. The layout registry
     is the second: data with no imports, which u-meta.js reads to name
     the layout a public level is on ("Level 13 on QWERTY (US)"). */
  const ALLOW = [
    "lib/og/validate.js",
    "lib/og/labels.js",
    "lib/og/r-meta.js",
    "lib/og/u-meta.js",
    "lib/og/short-run.js",
    "lib/og/s-meta.js",
    /* The previews of an open duel's and a friend invite's links
       (functions/d/ and functions/f/): importing only s-meta and r-meta,
       checked by scripts/check-short-links.mjs. */
    "lib/og/link-meta.js",
    /* The rank insignia (plans/guerrilla-theme.md): r-meta, u-meta and
       picture.js read a rank's name and patch from it. Plain ESM with no
       imports, written by scripts/rank-art.mjs; scripts/check-ranks.mjs
       checks it. */
    "lib/og/rank-art.js",
    /* The picture (release 38): validate.js reads a run link's pic with
       its parsePicture. Plain ESM with no imports and nothing of the
       browser, held to the same rule; scripts/check-pictures.mjs checks
       its drawings. */
    "lib/og/picture.js",
    /* A picture at an address of its own (functions/u/, /u/<handle>/
       picture.svg; plans/avatar-engine.md, 2.6): u-picture.js draws it
       with outfit-core.js, which lays worn things on a head by the one
       order of layers, the heads' anchors, and a flag's place. Each is
       plain ESM with no Node built-ins and nothing of the browser, and
       none holds a worn thing's drawing: those are read from the site's
       own assets. scripts/check-picture-address.mjs runs the Function and
       holds its bundle under 40 KiB compressed. */
    "lib/og/u-picture.js",
    /* A head as a picture file for a link's preview: u-meta.js works out
       its address with it. Plain ESM, importing picture.js and u-picture.js. */
    "lib/og/head-picture.js",
    /* The one call that draws a person (look.js, the light file: the round
       picture alone), and the coats' furs, which are data in body.js, a
       module with no imports. */
    "lib/og/look.js",
    "lib/og/body.js",
    "lib/og/outfit-core.js",
    "lib/og/layers.js", "lib/og/dye.js",
    "lib/og/depot-anchors.js",
    "lib/og/flags.js",
    /* The characters beside the gorilla (plans/boards.md, "Characters"):
       picture.js draws them. Plain ESM with no imports, written by
       scripts/character-art.mjs; scripts/check-pictures.mjs checks it. */
    "lib/og/characters.js",
    /* The one rounding of a speed shown (release 257): r-meta, u-meta
       and link-meta write a speed to two places with it. Plain ESM with
       no imports; scripts/check-speed-units holds it to its twin in
       src/assets/js/util/. */
    "lib/og/speed-figure.js",
    /* The themed word lists' names on a link preview's chip: labels.js
       reads them. Plain ESM with no imports, written by
       scripts/wordlists/build-themes.mjs. */
    "lib/og/theme-labels.js",
    "src/assets/js/share/codec.js",
    "src/assets/js/engine/layout-registry.js",
    /* The Wikipedia relay (functions/wikipedia-api/): no imports of its
       own, checked by scripts/check-wikipedia.mjs. */
    "lib/wikipedia/api.js",
    /* People online (functions/api/online.js, release 6): Umami's count,
       checked by scripts/check-online.mjs. */
    "lib/online/count.js",
    /* The search for agents (functions/.well-known/search.js, the owner,
       December 16, 2026): the site search's own matching, which imports
       only the encyclopedia's slug, both plain ESM with nothing of the
       browser; checked by scripts/check-agent-search.mjs. */
    "lib/agent-search.js",
    "lib/agent-search-keys.js",
    "src/assets/js/search-core.js",
    "src/assets/js/eb1911/slug.js",
    /* A shared poem's page (functions/poem/): the rules of its id, and
       its words as HTML. The second imports the first, which imports
       nothing; checked by scripts/check-poems.mjs. */
    "src/assets/js/engine/poem-id.js",
    "src/assets/js/engine/poem-page.js",
  ].map((p) => r(REPO, p));

  const walk = async (dir) => {
    let out = [];
    let entries = [];
    try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
    for (const e of entries) {
      const full = j(dir, e.name);
      if (e.isDirectory()) out = out.concat(await walk(full));
      else if (/\.(js|mjs)$/.test(e.name)) out.push(full);
    }
    return out;
  };
  const roots = await walk(r(REPO, "functions"));
  chk(roots.length > 0, "G. there are Functions to check", roots.map((f) => relative(REPO, f)).join(", "));

  /* Comments first. The first version of this check read them, and
     `import("satori")` written inside a comment EXPLAINING why satori
     must never be imported failed the gate. esbuild does not read
     comments and neither should this. Quotes and template literals are
     tracked so that a "//" inside a string survives. */
  const stripComments = (src) => {
    let out = "", i = 0, q = null;
    while (i < src.length) {
      const c = src[i], n = src[i + 1];
      if (q) {
        if (c === "\\") { out += c + (n || ""); i += 2; continue; }
        if (c === q) q = null;
        out += c; i++; continue;
      }
      if (c === '"' || c === "'" || c === "`") { q = c; out += c; i++; continue; }
      if (c === "/" && n === "*") {
        const end = src.indexOf("*/", i + 2);
        i = end === -1 ? src.length : end + 2;
        out += " ";
        continue;
      }
      if (c === "/" && n === "/") {
        const end = src.indexOf("\n", i);
        i = end === -1 ? src.length : end;
        out += " ";
        continue;
      }
      out += c; i++;
    }
    return out;
  };

  /* Static imports, re-exports, dynamic imports and require(), because
     any of the four is a specifier esbuild will try to resolve. */
  const SPECS = [
    /\bimport\s+[^;]*?\bfrom\s*["']([^"']+)["']/g,
    /\bexport\s+[^;]*?\bfrom\s*["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
    /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g,
    /\bimport\s+["']([^"']+)["']/g,
  ];
  const seen = new Set();
  const bad = [];
  const queue = roots.slice();
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    let src = "";
    try { src = stripComments(await rf(file, "utf8")); } catch { continue; }
    for (const re of SPECS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(src))) {
        const spec = m[1];
        const where = relative(REPO, file);
        if (spec.startsWith("node:")) { bad.push(`${where} -> ${spec} (node builtin)`); continue; }
        if (!spec.startsWith(".") && !spec.startsWith("/")) {
          bad.push(`${where} -> ${spec} (bare specifier: esbuild will resolve it)`);
          continue;
        }
        const target = r(dirname(file), spec);
        if (!ALLOW.includes(target)) {
          bad.push(`${where} -> ${spec} (not on the allowlist)`);
          continue;
        }
        queue.push(target);
      }
    }
  }
  chk(bad.length === 0,
    "G. every import under functions/ is lib/og/{validate,labels,theme-labels,r-meta,u-meta,short-run,s-meta,link-meta,picture,characters,rank-art,speed-figure}.js, the share codec, the layout registry, the Wikipedia relay, the people-online count, the search for agents or a shared poem's page, and nothing else",
    bad.length ? bad.join(" | ") : `${seen.size} files walked, all clean`);

  /* Named rather than counted: satori and resvg are the two that
     actually broke the build, and a future reader should see them
     spelled out. */
  const bundled = [...seen].map((f) => relative(REPO, f)).join(" ");
  let joined = "";
  for (const f of seen) { try { joined += stripComments(await rf(f, "utf8")); } catch {} }
  chk(!/["']satori["']|@resvg|yoga-wasm|harfbuzz/.test(joined),
    "G. satori, resvg, yoga and harfbuzz appear nowhere in the bundle", bundled);
  chk(/lib\/og\/dynamic-card\.js/.test(await rf(r(REPO, "functions/og/[[path]].js"), "utf8")),
    "G. and the renderer that used to live there says where it went");
}

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8",
};
try {
  await stat(join(ROOT, "r", "index.html"));
} catch {
  chk(false, "the /r/ page is in _site — run `npm run build` first");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      if (!extname(file)) file += ".html";
    }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((ok, no) => {
  server.on("error", no);
  server.listen(PORT, "127.0.0.1", ok);
}).catch((e) => {
  console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
  console.log("\nRUN ABORTED — refusing to share a port with something else.");
  process.exit(1);
});
const B = `http://127.0.0.1:${PORT}`;

/* Prove what is answering before believing anything it says. */
const probe = await fetch(B + "/r/").then((r) => r.text()).catch(() => "");
const isThisProject = /<title>[^<]*GuerillaType<\/title>/.test(probe) && /id=["']?tt-shared["'\s>]/.test(probe);
chk(isThisProject, `server on ${PORT} is this project's /r/ page`);
if (!isThisProject) {
  console.log("\nRUN ABORTED — refusing to test something that is not this build.");
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}

// ---------------------------------------------------------------- browser
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1366, height: 900 },
  serviceWorkers: "block",
  hasTouch: false,
});
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
await context.addInitScript(() => {
  window.__ttEvents = [];
  window.__ttErrors = [];
  window.addEventListener("error", (e) => window.__ttErrors.push(String(e.message || e)));
  window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
});
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 200)));

async function bail(msg) {
  chk(false, msg);
  console.log("\nRUN ABORTED — the counts below are partial.");
  await browser.close().catch(() => {});
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
const waitOr = async (fn, msg, timeout = 9000) => {
  try { await fn(timeout); return true; }
  catch { await bail(msg); return false; }
};

// =============================================================== B
console.log("\nB. result-link.build(): four runs, four links");
await page.goto(B + "/privacy/", { waitUntil: "domcontentloaded" });
await waitOr((t) => page.waitForFunction(() => !!window.ttOpenShareSheet, null, { timeout: t }),
  "B. share/share.js loads (the module result-link builds on)");

const CUSTOM_TITLE = "ZEBRAQUARTZ private notes";
const CUSTOM_ID = "c_zq7788";
const CUSTOM_BODY = "velvetmoose gallopingly through the pumpernickel orchard";

const FIXTURES = {
  words: {
    result: {
      wpm: 71.4, raw: 78.2, accuracy: 96.1, consistency: 84, ms: 21400,
      chars: 128, errors: 5, mode: "words", lang: "en-1k", layout: "qwerty",
      target: "the quick brown fox jumps over the lazy dog again",
      keylog: [["t", 0], ["h", 70], ["e", 66]],
      _meta: { newModeBest: true },
    },
    state: { mode: "words", words: 10, language: "en-1k", layout: "qwerty" },
  },
  quote: {
    result: {
      wpm: 84, raw: 90, accuracy: 99, consistency: 88, ms: 30100,
      chars: 210, errors: 2, mode: "custom", lang: "en-1k", layout: "qwerty",
      target: "The only way to have a friend is to be one.",
      keylog: [["T", 0], ["h", 80]],
      _meta: {},
    },
    state: { mode: "custom", language: "en-1k", layout: "qwerty", _customMeta: { kind: "quote", sourceId: "q-emerson-friend" } },
  },
  customBook: {
    result: {
      wpm: 55, raw: 60, accuracy: 93, consistency: 71, ms: 60000,
      chars: 400, errors: 20, mode: "book", lang: "en-1k", layout: "qwerty",
      target: CUSTOM_BODY,
      keylog: [["v", 0], ["e", 75]],
      _meta: {},
    },
    state: {
      mode: "book", language: "en-1k", layout: "qwerty",
      bookSlug: `custom:${CUSTOM_ID}`, bookCh: 2, bookPage: 3,
      _customTitle: CUSTOM_TITLE, _customMeta: { kind: "custom", title: CUSTOM_TITLE },
    },
  },
  challenge: {
    result: {
      wpm: 102, raw: 110, accuracy: 97, consistency: 90, ms: 45000,
      chars: 500, errors: 12, mode: "challenge", lang: "en-1k", layout: "qwerty",
      target: "one hundred words of challenge text",
      keylog: [["o", 0], ["n", 68]],
      _meta: { newOverallBest: true },
      _challenge: { id: "word-100", name: "100 words", passed: true, reasons: [] },
    },
    state: { mode: "challenge", language: "en-1k", layout: "qwerty" },
  },
  book: {
    result: {
      wpm: 66, raw: 72, accuracy: 95, consistency: 80, ms: 90000,
      chars: 700, errors: 25, mode: "book", lang: "en-1k", layout: "qwerty",
      target: "Marley was dead: to begin with.",
      keylog: [["M", 0], ["a", 70]],
      _meta: {},
    },
    state: { mode: "book", language: "en-1k", layout: "qwerty", bookSlug: "a-christmas-carol", bookCh: 0, bookPage: 1 },
  },
};

const built = await page.evaluate(async (fx) => {
  const m = await import("/assets/js/share/result-link.js");
  const out = {};
  for (const [name, ctx] of Object.entries(fx)) {
    out[name] = await m.build({ result: ctx.result, state: ctx.state, origin: "https://guerillatype.com" });
  }
  return out;
}, FIXTURES);

const qOf = (link) => new URLSearchParams(new URL(link.shortUrl).search);
const fragOf = (link) => new URLSearchParams((link.fullUrl.split("#")[1] || ""));

/* Every link this module builds must be a link the validator accepts;
   otherwise the card renderer silently draws the default. */
for (const [name, link] of Object.entries(built)) {
  const model = (await import("../lib/og/validate.js")).validate(new URLSearchParams(new URL(link.shortUrl).search));
  chk(!!model, `B. ${name}: the query survives lib/og/validate.js`, link.shortUrl.slice(0, 96));
  chk(!link.shortUrl.includes("#"), `B. ${name}: the short url has no fragment`);
  chk(link.fullUrl.startsWith(link.shortUrl), `B. ${name}: the full url is the short one plus a fragment`);
  chk(new URL(link.shortUrl).pathname === "/r/", `B. ${name}: it points at /r/`, new URL(link.shortUrl).pathname);
}

{
  const w = built.words;
  const q = qOf(w), f = fragOf(w);
  chk(!q.has("src"), "B. words: a random word run names no public source", q.get("src") || "(none)");
  chk(f.get("t") === FIXTURES.words.result.target, "B. words: the text is in the fragment, whole", (f.get("t") || "").slice(0, 40));
  chk(!w.shortUrl.includes(encodeURIComponent(FIXTURES.words.result.target.slice(0, 12))),
    "B. words: and not in the query");
  chk(q.get("wpm") === "71.4" && q.get("acc") === "96" && q.get("err") === "5" && q.get("n") === "128",
    "B. words: the numbers are the run's", q.toString().slice(0, 70));
  chk(q.get("mode") === "words" && q.get("lang") === "en-1k" && q.get("lay") === "qwerty",
    "B. words: mode, language and layout are label ids");
  chk(q.get("pb") === "1", "B. words: a new mode best is pb=1", q.get("pb"));
  chk(/^\d{4}-\d{2}-\d{2}$/.test(q.get("d") || ""), "B. words: the date is the shape validate.js wants", q.get("d"));
  chk(w.imageUrl === `https://guerillatype.com${resultCardPath("words")}`, "B. words: the image is the words card", w.imageUrl);
}
{
  const q = qOf(built.quote), f = fragOf(built.quote);
  chk(q.get("src") === "q:q-emerson-friend", "B. quote: named by its public id", q.get("src"));
  chk(!f.has("t"), "B. quote: and the text does NOT travel — the page looks it up", f.get("t") || "(absent)");
  chk(q.get("mode") === "quote", "B. quote: a quote typed through custom mode still says quote", q.get("mode"));
}
{
  const link = built.customBook;
  const q = qOf(link), f = fragOf(link);
  const hay = decodeURIComponent(link.fullUrl) + " " + link.fullUrl + " " + link.title + " " + link.text;
  /* Squashed: lowercase, with every character that is not a letter or
     a digit removed. "custom%3Ac_zq7788", "custom-c-zq7788" and
     "custom:c_zq7788" all collapse to the same string, so a link that
     "sanitised" the slug into something id-shaped still fails here.
     The share sheet's own gate learned this the hard way: its first
     version searched for "custom:" and passed against a live leak that
     was percent-encoded. */
  const squash = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");
  const squashed = squash(hay);
  chk(!q.has("src"), "B. custom book: a text of your own has no public source", q.get("src") || "(none)");
  chk(!squashed.includes(squash(CUSTOM_ID)) && !squashed.includes("zq7788"),
    "B. custom book: the private id appears nowhere in the link, in any shape");
  chk(!squashed.includes("customc") && !hay.includes("custom:"), "B. custom book: not even the custom: prefix");
  chk(!hay.includes("ZEBRAQUARTZ"), "B. custom book: the title never leaves the device");
  chk(f.get("t") === CUSTOM_BODY, "B. custom book: the body rides in the fragment", (f.get("t") || "").slice(0, 40));
  chk(!link.shortUrl.includes("velvetmoose") && !link.shortUrl.includes(encodeURIComponent("velvetmoose")),
    "B. custom book: and never in the query");
  chk(q.get("mode") === "custom", "B. custom book: the mode says custom, not book", q.get("mode"));
}
{
  const q = qOf(built.challenge);
  chk(q.get("ok") === "1", "B. challenge: a cleared challenge sets ok=1", q.get("ok"));
  chk(q.get("src") === "ch:word-100", "B. challenge: named by its public id", q.get("src"));
  chk(q.get("pb") === "2", "B. challenge: a lifetime best is pb=2", q.get("pb"));
  const missed = await page.evaluate(async (ctx) => {
    const m = await import("/assets/js/share/result-link.js");
    ctx.result._challenge.passed = false;
    return (await m.build({ result: ctx.result, state: ctx.state, origin: "https://x.test" })).shortUrl;
  }, FIXTURES.challenge);
  chk(new URLSearchParams(new URL(missed).search).get("ok") === "0",
    "B. challenge: a missed one sets ok=0, it is not simply absent", missed.slice(-40));
}
{
  const q = qOf(built.book);
  chk(q.get("src") === "bk:a-christmas-carol:0:1", "B. book: slug, chapter and page", q.get("src"));
  chk(!fragOf(built.book).has("t"), "B. book: a library book's text does not travel");
}

// =============================================================== C
console.log("\nC. /r/: the fragment never reaches the wire");
const rawHtmlEarly = await fetch(`${B}/r/`).then((r) => r.text());
const SHARE_Q = "v=1&wpm=62&raw=70&acc=96&con=88&dur=30&n=180&err=7&mode=words&lang=en-1k&lay=qwerty&d=2026-09-16";
/* The secret is the first word: the replay shows the words only as far
   as the log's cursor reached (share/replay.js reachedText), and this
   log reaches the second word. */
const SHARE_TEXT = `${SECRET} the quick brown fox jumps over it`;
const replay = await codec.packLog(MESSY_LOG, { quantum: 1 });
const SHARE_FRAG = `v=1&t=${encodeURIComponent(SHARE_TEXT)}&o=3&${replay.key}=${replay.value}`;

/* Every request the page makes, url and body, from the moment it
   starts loading. A fetch built from location.href is the mistake this
   is here to catch.

   A FRESH page, not the one section B used. Requests are reported per
   page and a previous document's late beacon (umami's POST fires well
   after load) would otherwise land in this list and be blamed on /r/.
   That cost half an hour once; the isolation is not decoration. */
const pageC = await context.newPage();
const seen = [];
const cErrors = [];
pageC.on("pageerror", (e) => cErrors.push(String(e).slice(0, 200)));
pageC.on("request", (req) => {
  let body = "";
  try { body = req.postData() || ""; } catch { body = ""; }
  seen.push({ url: req.url(), body, method: req.method(), headers: req.headers() });
});
await pageC.goto(`${B}/r/?${SHARE_Q}#${SHARE_FRAG}`, { waitUntil: "networkidle" });
await waitOr((t) => pageC.waitForSelector('#tt-shared:not([hidden])', { timeout: t }),
  "C. the card renders for a valid query");
await pageC.waitForTimeout(400);

chk(seen.length > 3, "C. the page really did make requests to inspect", `${seen.length} requests`);
const offenders = seen.filter((r) => {
  const hay = `${r.url} ${r.body} ${JSON.stringify(r.headers)}`;
  const dec = (() => { try { return decodeURIComponent(hay); } catch { return hay; } })();
  return dec.includes(SECRET) || hay.includes(SECRET)
    || hay.includes(replay.value.slice(0, 24)) || dec.includes(replay.value.slice(0, 24));
});
chk(offenders.length === 0, "C. no request carries the secret or the encoded replay",
  offenders.length ? offenders.slice(0, 2).map((o) => o.url.slice(0, 110)).join(" | ") : `${seen.length} requests clean`);
const hashy = seen.filter((r) => r.url.includes("#"));
chk(hashy.length === 0, "C. no request url contains a `#` at all",
  hashy.length ? hashy[0].url.slice(0, 110) : "");
const referrers = seen.filter((r) => String((r.headers || {}).referer || "").includes("#"));
chk(referrers.length === 0, "C. no Referer header carries a fragment either");
/* The leak this section was written to catch, and it was a real one:
   umami's tracker reports location.href verbatim, fragment and all, so
   simply loading it on this page POSTs the typed text and the replay
   to gateway.umami.is. /r/ therefore loads no third-party analytics at
   all. Asserted twice -- once against the built HTML, which holds with
   no network, and once against what the page actually did. */
/* Written as "either/or" on purpose, not as a flat "no umami here".
   Intercepting requests is not enough on its own -- a gate that stubs
   window.umami sees nothing and concludes the page is clean -- so this
   is the assertion that holds with no network at all. Today /r/ ships
   no tracker; if somebody decides later that it should have one, this
   still holds them to the two attributes that keep the query and the
   fragment out of the payload, rather than silently going quiet. */
const umamiTag = (rawHtmlEarly.match(/<script[^>]*umami[^>]*>/i) || [""])[0];
const noTracker = !/umami|cloudflareinsights/.test(rawHtmlEarly);
const guardedTracker = /data-exclude-hash=["']?true/i.test(umamiTag)
  && /data-exclude-search=["']?true/i.test(umamiTag);
chk(noTracker || guardedTracker,
  "C. /r/ either ships no tracker, or one that excludes the query and the hash",
  noTracker ? "no tracker at all" : umamiTag.slice(0, 120) || "(tag not found)");
const thirdParty = seen.filter((r) => !r.url.startsWith(B) && !r.url.startsWith("data:") && !r.url.startsWith("blob:"));
const analyticsHits = thirdParty.filter((r) => /umami|cloudflareinsights|analytics/i.test(r.url));
chk(analyticsHits.length === 0, "C. and sent nothing to an analytics endpoint",
  analyticsHits.map((r) => r.url.slice(0, 70)).join(" | "));

/* NO third-party SCRIPT, not just no tracker. Anything that executes
   in this document can read location.hash, and on this page that is
   somebody's typed text and the record of how they typed it. Whether a
   given script would bother is not the point: the promise in the
   footnote has no exception in it, so neither does this.

   Stylesheets and fonts from fonts.bunny.net are allowed and are meant
   to stay. A stylesheet cannot read a fragment and a Referer header
   never carries one. */
const offsiteScripts = seen.filter((r) => {
  if (r.url.startsWith(B) || r.url.startsWith("data:") || r.url.startsWith("blob:")) return false;
  return /\.m?js(\?|$)/i.test(r.url) || /instant\.page|\/script\.js|beacon/i.test(r.url);
});
chk(offsiteScripts.length === 0, "C. and executed no script from any host but this one",
  offsiteScripts.map((r) => r.url.slice(0, 80)).join(" | ") || `${thirdParty.length} third-party requests, none of them scripts`);
const scriptSrcs = [...rawHtmlEarly.matchAll(/<script[^>]*\ssrc=["']?([^"'\s>]+)/gi)].map((m) => m[1]);
const offsiteTags = scriptSrcs.filter((s) => /^(https?:)?\/\//.test(s));
chk(offsiteTags.length === 0, "C. and the built HTML names no off-site script at all",
  offsiteTags.join(" | ") || `${scriptSrcs.length} script tags, all same-origin`);

/* The link holds a replay, so the numbers are the replay's (release
   612c); section K holds them to it. */
await pageC.waitForSelector(".results__head:not([aria-busy])", { timeout: 9000 }).catch(() => {});
chk(/^\d+\.\d\d$/.test(await pageC.textContent('[data-r="wpm"]')), "C. the wpm renders, to two places");
{
  const bare = await context.newPage();
  await bare.goto(`${B}/r/?${SHARE_Q}`, { waitUntil: "load" });
  await bare.waitForFunction(() => !document.getElementById("tt-shared").hidden, null, { timeout: 10000 }).catch(() => {});
  const n = await bare.evaluate(() => ["wpm", "acc", "raw"].map((k) => document.querySelector(`[data-r="${k}"]`).textContent).join(" "));
  chk(n === "62.00 96% 70.00", "C. with no replay in the link, the wpm, accuracy and raw render from the query", n);
  await bare.close();
}
/* This link carries a replay, so the words show in the replay and the
   block of words at rest is hidden (the owner's decision of
   14 November 2026), kept in the page by its id. */
await pageC.waitForSelector("[data-replay-surface] .tt-char", { timeout: 9000 }).catch(() => {});
const shownText = await pageC.$$eval("[data-replay-surface] .tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("")).catch(() => "");
chk(shownText.includes(SECRET), "C. the typed text renders, read out of the fragment", shownText.slice(0, 50));
chk(await pageC.isVisible("[data-replay-surface]"), "C. and it is actually visible");
chk((await pageC.$('#tt-shared-text[data-r="text"]')) !== null && await pageC.isHidden('[data-r="text"]') && await pageC.isHidden('[data-r="text-label"]'),
  "C. with a replay, the words at rest are hidden and their block keeps its id");
const tryHref = await pageC.getAttribute("#tt-try", "href");
chk(tryHref === "/practice/?mode=words", "C. Try this yourself deep-links to the same kind of run", tryHref);
chk(cErrors.length === 0, "C. the page threw nothing", cErrors.join(" | "));

/* The page used to end with a note on what the address carries, and
   say "Their numbers ... are in the link" under the heading. The owner
   took both off (15 November 2026, release 41a, part 2): whoever opens
   a run has nothing to do about it, and the privacy page keeps the
   facts. The behaviour those sentences promised is asserted above. */
const runWords = await pageC.evaluate(() => document.getElementById("tt-shared").innerText.replace(/\s+/g, " "));
chk(!(await pageC.$('[data-r="footnote"]')) && !/in the (?:link|address)|never receive|after the #/i.test(runWords),
  "C. the page says nothing about what the link carries", runWords.slice(-160));

const robots = await pageC.getAttribute('meta[name="robots"]', "content");
chk(/noindex/.test(robots || ""), "C. the template carries noindex", robots || "(absent)");
chk(/name=["']?robots["']?[^>]*noindex|noindex[^>]*name=["']?robots/.test(rawHtmlEarly),
  "C. noindex is in the built HTML, not added by script");

/* The replay is decoded, and now that the D3 player exists it is
   mounted: the panel and its Play button come out of hiding because
   this link carried a replay. What the player then DOES is
   check-share-replay.mjs's job, not this file's. */
const replayState = await pageC.evaluate(() => {
  const r = window.__ttReplay;
  const root = document.getElementById("tt-replay-root");
  const btn = document.getElementById("tt-replay-play");
  return {
    has: !!r, keys: r ? (r.entries || []).length : -1,
    prefs: r ? r.prefs : null,
    rootHidden: !!(root && root.hidden), btnHidden: !!(btn && btn.hidden),
  };
});
chk(replayState.has && replayState.keys === MESSY_LOG.length,
  "C. window.__ttReplay holds the decoded log for the D3 player", `${replayState.keys} entries`);
chk(replayState.prefs && replayState.prefs.stopOnError === true && replayState.prefs.spaceSkipsWords === true,
  "C. and the preference mask that makes a replay exact", JSON.stringify(replayState.prefs));
chk(!replayState.rootHidden && !replayState.btnHidden,
  "C. the replay root and its Play button are showing, because the link carried one",
  `root hidden=${replayState.rootHidden} button hidden=${replayState.btnHidden}`);

/* The re-share row hands on the whole link, fragment included. */
await pageC.click("#tt-shared-more"); // Share this is in More (stream G of the quiet sweep)
await pageC.click("#tt-reshare");
await pageC.waitForTimeout(200);
const reshare = await pageC.evaluate(() => {
  const d = document.getElementById("share-sheet");
  const x = d && d.querySelector('[data-share-target="x"]');
  const tg = d && d.querySelector('[data-share-target="telegram"]');
  return { open: !!(d && d.open), x: x && x.getAttribute("href"), tg: tg && tg.getAttribute("href") };
});
chk(reshare.open, "C. the re-share row opens the share sheet");
chk(!!reshare.x && !reshare.x.includes(encodeURIComponent("#")) && !reshare.x.includes(SECRET),
  "C. a re-share to X carries the short link only", (reshare.x || "").slice(0, 90));
chk(!!reshare.tg && reshare.tg.includes(encodeURIComponent("#")),
  "C. a re-share to Telegram carries the whole link, fragment and all");
await pageC.keyboard.press("Escape");
await pageC.close();

// =============================================================== D
console.log("\nD. a link that is not a result");
for (const bad of ["v=1&wpm=9999", "v=1&wpm=62&src=q%3A..%2F..%2Fx", "v=2&wpm=62", ""]) {
  pageErrors.length = 0;
  await page.goto(`${B}/r/?${bad}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(200);
  const invalidVisible = await page.isVisible("#tt-invalid");
  const cardVisible = await page.isVisible("#tt-shared");
  chk(invalidVisible && !cardVisible,
    `D. ${JSON.stringify("?" + bad).slice(0, 40)} shows the plain not-a-result state`,
    `invalid=${invalidVisible} card=${cardVisible}`);
  chk(pageErrors.length === 0, "D. ...and throws nothing", pageErrors.join(" | "));
}
chk((await page.textContent("#tt-invalid h1")).trim() === "This link is not a result I can show",
  "D. it says so in plain words", await page.textContent("#tt-invalid h1"));

// =============================================================== F
console.log("\nF. the results card after a real run at 70 ms/key");
await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
await page.waitForSelector(".tt-char", { timeout: 9000 });
await page.click(".tt-stage").catch(() => {});
const surfaceText = await page.$$eval(".tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
/* 70 ms/key: the engine flags anything over 285 wpm as suspect and a
   robot-speed run tests a different code path. Two deliberate errors
   so accuracy lands below 100 and the band is not a constant. Each is
   on a letter: with both on spaces (a word of four letters, then one of
   six, one draw in twenty) the words run together and the test waits for
   more, as it should. */
const slips = [4, 11].map((n) => (surfaceText[n] === " " ? n + 1 : n));
let ix = 0;
for (const ch of surfaceText) {
  if (slips.includes(ix)) await page.keyboard.type(ch === "q" ? "z" : "q", { delay: 70 });
  else await page.keyboard.type(ch, { delay: 70 });
  ix++;
}
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
  "F. the run finished and the card is up");
await waitOr((t) => page.waitForFunction(() => {
  const b = document.getElementById("tt-share");
  return b && (b.getAttribute("data-share-url") || "").includes("#");
}, null, { timeout: t }), "F. the Share button gets a fragment-bearing url");

const card = await page.evaluate(() => {
  const b = document.getElementById("tt-share");
  const wpm = parseFloat(document.querySelector(".results__title-num").textContent);
  const acc = parseInt(Array.from(document.querySelectorAll(".results__metric"))
    .find((m) => /accuracy/.test(m.textContent)).querySelector(".results__value").textContent, 10);
  return { d: Object.assign({}, b.dataset), wpm, acc };
});
const shortU = card.d.shareShortUrl || "";
const fullU = card.d.shareUrl || "";
chk(new URL(shortU).pathname === "/r/" && !shortU.includes("#"),
  "F. data-share-short-url is the query-only /r/ link", shortU.slice(0, 100));
chk(fullU.startsWith(shortU + "#"), "F. data-share-url is that link plus the fragment", fullU.slice(0, 110));
const cardQ = new URLSearchParams(new URL(shortU).search);
chk(Number(cardQ.get("wpm")) === card.wpm && Number(cardQ.get("acc")) === card.acc,
  "F. the query carries the numbers the card shows", `${cardQ.get("wpm")}/${cardQ.get("acc")} vs ${card.wpm}/${card.acc}`);
chk(card.acc < 100, "F. the run really did land below 100 % (the band is not a constant)", `${card.acc}%`);
chk(/\/og\/run\/[a-z]+\.png$/.test(card.d.shareImage) && card.d.shareImage.endsWith(`/og/run/${cardQ.get("mode")}.png`),
  "F. the image is the pre-rendered card for the run's mode", card.d.shareImage);
const cardFrag = new URLSearchParams(fullU.split("#")[1] || "");
chk(cardFrag.get("t") === surfaceText, "F. what was on screen is in the fragment, whole",
  (cardFrag.get("t") || "").slice(0, 40));
chk(!!(cardFrag.get("r") || cardFrag.get("ru")), "F. the keystroke replay is there too",
  `${cardFrag.get("r") ? "r" : "ru"}=${(cardFrag.get("r") || cardFrag.get("ru") || "").length} chars`);
const cardLog = await codec.unpackLog({ r: cardFrag.get("r"), ru: cardFrag.get("ru") });
chk(!!cardLog && cardLog.entries.length >= surfaceText.length,
  "F. and it decodes to one entry per key actually pressed",
  cardLog ? `${cardLog.entries.length} entries for ${surfaceText.length} chars` : "did not decode");
chk(!shortU.includes(encodeURIComponent(surfaceText.slice(0, 10))),
  "F. the query carries none of the words that were typed");

/* A run is shared in one press (plans/app.md, decision 24): on a
   desktop, Share itself copies the whole link, and Copy link is one step
   further, under More ways to share. Both are read back. */
await page.evaluate(() => navigator.clipboard.writeText("__nothing__"));
const pressReqs = [];
const onPress = (r) => { let b = ""; try { b = r.postData() || ""; } catch {} pressReqs.push({ url: r.url(), method: r.method(), body: b }); };
page.on("request", onPress);
await pressShare(page);
await page.waitForTimeout(400);
/* The copy can land after those 400 ms on a busy machine: wait up to
   5 s more for the clipboard to change, still listening for requests. */
for (let i = 0; i < 50 && (await page.evaluate(() => navigator.clipboard.readText())) === "__nothing__"; i++) await page.waitForTimeout(100);
page.off("request", onPress);
const pressed = await page.evaluate(() => navigator.clipboard.readText());
/* This gate's server has no Functions, so no short link is made and
   the long link is copied (check-short-links.mjs holds short links). */
chk(pressed === fullU, "F. Share on a desktop copies the full url, fragment included", pressed.slice(0, 110));
{
  /* Short links (1 November 2026): the press may send a run of a public
     text to this site's own /s/ endpoint, and to nowhere else. It asks
     first, with a HEAD that carries nothing, whether the site keeps
     short links. This server keeps none (the live site keeps none until
     the owner binds the store), so the run is sent nowhere and no
     request carries a word of it. With a store, the POST and its exact
     body are check-short-links.mjs's. */
  const isS = (r) => new URL(r.url).origin === new URL(B).origin && /^\/s\/?$/.test(new URL(r.url).pathname);
  const asked = pressReqs.filter((r) => r.method === "HEAD" && isS(r));
  const sent = pressReqs.filter((r) => r.method === "POST" && /^\/s\/?$/.test(new URL(r.url).pathname));
  chk(asked.length === 1 && sent.length === 0, "F. the press asks this site's /s/ whether it keeps short links, and with none here sends the run nowhere", `${asked.length} HEADs, ${sent.length} POSTs`);
  const stray = pressReqs.filter((r) => r.body.includes(surfaceText.slice(0, 10)) || decodeURIComponent(r.url).includes(surfaceText.slice(0, 10)) || r.url.includes("#"));
  chk(stray.length === 0, "F. and no request carries the text or a #", stray.map((r) => r.url.slice(0, 80)).join(" | "));
}
await page.evaluate(() => navigator.clipboard.writeText("__nothing__"));
await page.click("#share-sheet [data-share-more]");
await page.click("#share-sheet [data-share-copy]");
await page.waitForTimeout(300);
const clip = await page.evaluate(() => navigator.clipboard.readText());
chk(clip === fullU, "F. Copy link puts the full url, fragment included, on the clipboard", clip.slice(0, 110));
/* Parsed, not string-matched: URLSearchParams writes a space as "+"
   and encodeURIComponent writes it as "%20", and an assertion that
   cannot tell those apart fails on a correct link. */
chk(clip.includes("#") && new URLSearchParams(clip.split("#")[1] || "").get("t") === surfaceText,
  "F. which means the person you send it to can see the text");
const socials = await page.$$eval("#share-sheet [data-share-target]", (els) => els.map((a) => ({
  id: a.dataset.shareTarget, href: a.getAttribute("href"),
})));
const shortOnly = ["x", "facebook", "linkedin", "reddit", "bluesky", "threads", "whatsapp"];
for (const id of shortOnly) {
  const a = socials.find((s) => s.id === id);
  chk(!!a && a.href.includes(encodeURIComponent(shortU)) && !a.href.includes(encodeURIComponent(fullU)),
    `F. ${id} gets the short link, never the fragment`, (a && a.href || "").slice(0, 80));
}
await page.keyboard.press("Escape");

/* The same log is filed in this browser, against the session id
   session-recorder minted. That is what makes "share a run from
   /stats/" possible later without the run having to be shared at the
   moment it ended. It is stored here and nowhere else. */
const stored = await page.evaluate(async () => {
  const s = await import("/assets/js/engine/replay-store.js");
  const rows = await s.list();
  if (!rows.length) return { rows: 0 };
  const one = await s.get(rows[0].id);
  return {
    rows: rows.length, id: rows[0].id,
    keys: one ? (one.keylog || []).length : -1,
    hasHash: !!(one && one.textHash),
    hashIsNotTheText: !!(one && one.textHash && one.textHash.length < 30),
    keep: s.KEEP,
  };
});
chk(stored.rows >= 1 && /^s_/.test(stored.id || ""),
  "F. the run's keystroke log is filed against its session id", JSON.stringify(stored));
chk(stored.keys >= surfaceText.length,
  "F. with one entry per key", `${stored.keys} entries for ${surfaceText.length} chars`);
chk(stored.hasHash && stored.hashIsNotTheText,
  "F. and a short hash of the target, not the target itself");
chk(stored.keep === 50, "F. the store keeps the newest 50 runs", String(stored.keep));

// =============================================================== H
/* Whose run it is (release 41b, the owner's rule of 15 November 2026,
   which replaced the rule of 14 November). Signed in, a shared run
   names its sharer by default: the link carries the handle as `by`,
   whatever the public page and whichever local profile typed it, and the
   picture as `pic`. Share without my name (tt:share-unnamed) leaves the
   handle out. Signed out, and in a build without accounts, the link
   carries the picture alone, if one was chosen, and no name. A link
   with neither is byte for byte what it always was. On /r/, a link that
   names a handle shows it with accounts on, linked to /u/<handle> only
   once the account service says that page is public; a picture with no
   handle shows alone, in both builds. */
console.log("\nH. a shared run names its sharer when signed in, and carries the picture");
{
  const { validate } = await import("../lib/og/validate.js");
  const base = "v=1&wpm=62&acc=96&d=2026-09-16";
  chk(validate(`${base}&by=AmberFox123`)?.by === "AmberFox123", "H. validate() reads a handle");
  chk(validate(base)?.by === null, "H. and a link without one is as it was");
  chk(validate(`${base}&by=a%20b`) === null && validate(`${base}&by=x`) === null, "H. a value that is not a handle is refused, like any other bad value");
}
const ACCOUNTS_ON = /<meta[^>]+name="?gt-api"?/.test(await fetch(`${B}/`).then((r) => r.text()));
const pageH = await context.newPage();
await pageH.goto(`${B}/practice/`, { waitUntil: "load" });
const ACCT = "acct-h-1", HANDLE = "AmberFox123", PIC = "m:head:grin:teal";
const byFor = await pageH.evaluate(async ({ fx, acct, handle, pic }) => {
  const m = await import("/assets/js/share/result-link.js");
  const one = async () => new URLSearchParams(new URL((await m.build({ result: fx.result, state: fx.state, origin: "https://guerillatype.com" })).shortUrl).search);
  const session = JSON.stringify({ user: { id: acct, handle }, expiresAt: null, lastVerifiedAt: new Date().toISOString() });
  const keep = { profiles: localStorage.getItem("tt:profiles"), active: localStorage.getItem("tt:active-profile") };
  const out = {};
  localStorage.removeItem("tt:session.v1"); localStorage.removeItem("tt:public-profile"); localStorage.removeItem("tt:share-unnamed");
  /* A profile that never chose a picture carries the default one, like
     a chosen picture (release 151, util/default-picture.js); p1 chose
     None, so it carries none. */
  localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p1", name: "One", preferences: {} }]));
  localStorage.setItem("tt:active-profile", JSON.stringify("p1"));
  { const q = await one(); out.defaultBy = q.get("by"); out.defaultPic = q.get("pic"); }
  localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p1", name: "One", preferences: { picture: "" } }, { id: "p2", name: "Two", preferences: { picture: pic } }]));
  out.plain = (await one()).toString();
  localStorage.setItem("tt:session.v1", session);
  const q1 = await one();
  out.signedIn = q1.get("by"); out.signedInPic = q1.get("pic"); out.signedInQuery = q1.toString();
  /* No public page, another local profile: still named, with that
     profile's picture. */
  localStorage.setItem("tt:public-profile", JSON.stringify({ account: acct, on: false, profileId: null }));
  localStorage.setItem("tt:active-profile", JSON.stringify("p2"));
  const q2 = await one();
  out.otherProfile = q2.get("by"); out.otherProfilePic = q2.get("pic"); out.namedQuery = q2.toString();
  localStorage.setItem("tt:share-unnamed", "1");
  const q3 = await one();
  out.unnamed = q3.get("by"); out.unnamedPic = q3.get("pic");
  localStorage.removeItem("tt:share-unnamed");
  localStorage.removeItem("tt:session.v1");
  const q4 = await one();
  out.signedOut = q4.get("by"); out.signedOutPic = q4.get("pic"); out.signedOutQuery = q4.toString();
  localStorage.removeItem("tt:public-profile");
  for (const [k, v] of [["tt:profiles", keep.profiles], ["tt:active-profile", keep.active]]) { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }
  return out;
}, { fx: FIXTURES.quote, acct: ACCT, handle: HANDLE, pic: PIC });
chk(byFor.defaultBy === null && /^m:head:[a-z]{2,16}:(?:red|orange|gold|green|teal|blue|purple|pink)(?::[a-z-]{2,24})?$/.test(byFor.defaultPic || ""), "H. signed out, a profile that never chose a picture: the link carries the default picture and no name (release 151)", String(byFor.defaultPic));
chk(!/(^|&)(by|pic)=/.test(byFor.plain), "H. signed out with None chosen: the link names nobody and carries no picture", byFor.plain.slice(-60));
chk(byFor.signedOut === null && byFor.signedOutPic === PIC, "H. signed out with a picture: the link carries the picture and no name", byFor.signedOutQuery.slice(-60));
chk(canonicalQuery(byFor.signedOutQuery) === byFor.plain, "H. and the canonical query, which a short link keeps, leaves that picture out");
if (ACCOUNTS_ON) {
  chk(byFor.signedIn === HANDLE && byFor.signedInPic === null, "H. signed in: the link carries the handle, with no public page and None chosen", byFor.signedInQuery.slice(-60));
  chk(byFor.otherProfile === HANDLE && byFor.otherProfilePic === PIC, "H. whichever local profile typed it, with that profile's picture", byFor.namedQuery.slice(-80));
  chk(canonicalQuery(byFor.namedQuery) === byFor.namedQuery, "H. and the query is still canonical, the handle and the picture last (a short link keeps them)", byFor.namedQuery.slice(-60));
  const hq = new URLSearchParams(byFor.namedQuery); hq.delete("by"); hq.delete("pic");
  chk(byFor.namedQuery === `${hq.toString()}&by=${HANDLE}&pic=${encodeURIComponent(PIC)}`, "H. without the handle and the picture it is the link it always was");
  chk(byFor.unnamed === null && byFor.unnamedPic === PIC, "H. Share without my name: the picture alone, no handle", `${byFor.unnamed} ${byFor.unnamedPic}`);
} else {
  chk(byFor.signedIn === null && byFor.otherProfile === null && byFor.unnamed === null, "H. accounts off: nothing names anybody, whatever is stored", `${byFor.signedIn} ${byFor.otherProfile}`);
  chk(byFor.otherProfilePic === PIC, "H. accounts off: the picture still goes, alone");
}
await pageH.close();

{
  const p = await context.newPage();
  /* The account service says the handle's page is public; it is asked
     without a cookie. */
  const asked = [];
  await p.route("**/u/" + HANDLE, (route) => {
    asked.push({ url: route.request().url(), cookie: route.request().headers().cookie || "" });
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ handle: HANDLE, summary: {}, badges: [], verified: {}, pic: null, since: "2026-01-01", updatedAt: "2026-01-01" }) });
  });
  await p.goto(`${B}/r/?${SHARE_Q}&by=${HANDLE}&pic=${encodeURIComponent(PIC)}`, { waitUntil: "load" });
  await p.waitForFunction(() => !document.getElementById("tt-shared").hidden, null, { timeout: 10000 }).catch(() => {});
  if (ACCOUNTS_ON) {
    await p.waitForSelector(`#tt-shared-by:not([hidden]) a[href="/u/${HANDLE}"]`, { timeout: 10000 }).catch(() => {});
    const seen = await p.evaluate(() => {
      const box = document.getElementById("tt-shared-by");
      const a = box && box.querySelector("[data-person-handle] a");
      return { shown: !!box && !box.hidden, href: a && a.getAttribute("href"), text: a && a.textContent, pic: !!box && !!box.querySelector('[data-person-disc][data-pic="mark"] svg'), lone: !document.getElementById("tt-shared-pic").hidden, sub: document.getElementById("tt-shared-sub").textContent, heading: document.getElementById("tt-shared-heading").textContent, unchecked: document.getElementById("tt-shared-unchecked").textContent };
    });
    chk(seen.heading === `Shared under the name ${HANDLE}` && seen.unchecked === "This name and these numbers have not been checked.", "H. the heading says whose name it was shared under, and a line that nothing was checked (release 612c)", `${seen.heading} / ${seen.unchecked}`);
    chk(seen.shown && seen.href === `/u/${HANDLE}` && seen.text === HANDLE, "H. /r/ shows the handle, linked to the public page once it is public", JSON.stringify(seen));
    chk(seen.pic && !seen.lone, "H. with the picture beside it, not alone", JSON.stringify(seen));
    chk(asked.length >= 1 && asked.every((a) => !a.cookie), "H. the public page is asked about without a cookie", JSON.stringify(asked));
    chk(!/in the link/.test(seen.sub), "H. the line under the heading says nothing about what the link holds (release 41a, part 2)", seen.sub);
    const q = await context.newPage();
    await q.goto(`${B}/r/?${SHARE_Q}&by=NobodyHere123`, { waitUntil: "load" });
    await q.waitForSelector("#tt-shared-by:not([hidden])", { timeout: 10000 }).catch(() => {});
    await q.waitForTimeout(800);
    const plainName = await q.evaluate(() => { const box = document.getElementById("tt-shared-by"); return { shown: !box.hidden, link: !!box.querySelector("[data-person-handle] a"), text: box.querySelector("[data-person-handle]").textContent }; });
    chk(plainName.shown && !plainName.link && plainName.text === "NobodyHere123", "H. a handle with no public page is shown as text", JSON.stringify(plainName));
    await q.close();
  } else {
    const has = await p.evaluate(() => !!document.getElementById("tt-shared-by"));
    chk(!has, "H. accounts off: /r/ has no place to name anybody");
    chk(await p.evaluate(() => document.getElementById("tt-shared-heading").textContent) === "Someone typed this", "H. accounts off: the heading names nobody");
    await p.waitForSelector('#tt-shared-pic:not([hidden])[data-pic="mark"]', { timeout: 10000 }).catch(() => {});
    chk(await p.evaluate(() => !document.getElementById("tt-shared-pic").hidden), "H. accounts off: the picture shows alone");
  }
  const lone = await context.newPage();
  await lone.goto(`${B}/r/?${SHARE_Q}&pic=${encodeURIComponent(PIC)}`, { waitUntil: "load" });
  await lone.waitForSelector('#tt-shared-pic:not([hidden])[data-pic="mark"]', { timeout: 10000 }).catch(() => {});
  const loneSeen = await lone.evaluate(() => ({ pic: !document.getElementById("tt-shared-pic").hidden, named: !!document.getElementById("tt-shared-by") && !document.getElementById("tt-shared-by").hidden, sub: document.getElementById("tt-shared-sub").textContent }));
  chk(loneSeen.pic && !loneSeen.named, "H. a picture with no handle shows alone, naming nobody", JSON.stringify(loneSeen));
  chk(!/in the link/.test(loneSeen.sub), "H. and the line under the heading says nothing about what the link holds", loneSeen.sub);
  const plain = await context.newPage();
  await plain.goto(`${B}/r/?${SHARE_Q}`, { waitUntil: "load" });
  await plain.waitForFunction(() => !document.getElementById("tt-shared").hidden, null, { timeout: 10000 }).catch(() => {});
  const named = await plain.evaluate(() => { const b = document.getElementById("tt-shared-by"); return { by: !!b && !b.hidden, pic: !document.getElementById("tt-shared-pic").hidden, sub: document.getElementById("tt-shared-sub").textContent }; });
  chk(!named.by && !named.pic, "H. a link without a handle or a picture names nobody on /r/", JSON.stringify(named));
  chk(await plain.evaluate(() => document.getElementById("tt-shared-heading").textContent) === "Someone typed this", "H. and its heading is Someone typed this");
  chk(!/in the link|nothing else about them/i.test(named.sub), "H. and the line under the heading says nothing about what the link holds", named.sub);
  await p.close(); await plain.close(); await lone.close();
}

// =============================================================== I
/* A run of a public text that stopped part-way (the owner's request of
   15 November 2026, release 41b): /r/ shows, compares and offers to Type
   this test only the text actually typed, cut at the word where the
   keystrokes end, as the replay cuts it. The quote fixture's log types
   "Th" of "The only way to have a friend is to be one." */
console.log("\nI. a run that stopped part-way offers only the text it typed");
{
  const pi = await context.newPage();
  await pi.goto(`${B}/practice/`, { waitUntil: "load" });
  const link = await pi.evaluate(async (fx) => {
    const m = await import("/assets/js/share/result-link.js");
    return (await m.build({ result: fx.result, state: fx.state, origin: location.origin, by: null, pic: "" })).fullUrl;
  }, FIXTURES.quote);
  await pi.goto(link, { waitUntil: "load" });
  await pi.waitForFunction(() => window.__ttReplay && window.__ttReplay.target, null, { timeout: 15000 }).catch(() => {});
  const r = await pi.evaluate(() => ({ target: window.__ttReplay.target, typed: window.__ttReplay.typed, ghost: window.__ttGhost && window.__ttGhost.available }));
  chk(r.target === "The only way to have a friend is to be one." && r.typed === "The", "I. the text is cut at the word where the keystrokes end", JSON.stringify(r));
  if (r.ghost) {
    await pi.click("#tt-type-this");
    await pi.waitForSelector("#tt-ghost-input", { timeout: 15000 }).catch(() => {});
    const t = await pi.evaluate(() => window.__ttGhost.state().test);
    chk(t && t.target === "The", "I. Type this test offers only that text", JSON.stringify(t));
  } else chk(false, "I. Type this test is offered for it");
  await pi.close();
}

// =============================================================== K
/* The numbers shown are the keystrokes' own, and a name is stated as the
   typist's only for a run the account service keeps under it (release
   612c; share/run-facts.js). */
console.log("\nK. the numbers come from the keystrokes, and a name is checked before it is stated");
{
  const TEXT = "the quick brown fox jumps over the lazy dog";
  /* 43 right keys, one wrong and taken back, 120 ms apart: 5,280 ms. */
  const keys = [];
  for (const [i, ch] of [...TEXT].entries()) {
    keys.push([ch, i ? 120 : 0]);
    if (i === 10) { keys[keys.length - 1][0] = "z"; keys.push([codec.MARK_BACKSPACE, 120], [ch, 120]); }
  }
  const ms = keys.reduce((n, e) => n + e[1], 0);
  const want = { wpm: ((43 / 5) / (ms / 60000)).toFixed(2), raw: ((44 / 5) / (ms / 60000)).toFixed(2), acc: "97%" };
  const frag = (await codec.buildFragment({ keylog: keys, text: TEXT, prefs: 0 })).fragment;
  const says = (wpm, acc, extra = "") => `v=1&wpm=${wpm}&raw=${wpm}&acc=${acc}&con=88&dur=5&n=44&err=1&mode=words&lang=en-1k&lay=qwerty&d=2026-12-22${extra}`;
  const open = async (q, f, proof, due = false) => {
    const p = await context.newPage();
    const asked = [];
    await p.route("**/lb/*/proof/**", (route) => {
      asked.push(route.request().url());
      return route.fulfill({ status: proof ? 200 : 404, contentType: "application/json", headers: { "Access-Control-Allow-Origin": route.request().headers().origin || new URL(B).origin, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(proof || { error: { code: "not_found", message: "No such proof." } }) });
    });
    await p.route("**/u/" + HANDLE, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ handle: HANDLE, summary: {}, badges: [], verified: {}, pic: null, rankNo: 3, since: "2026-01-01", updatedAt: "2026-01-01" }) }));
    await p.goto(`${B}/r/?${q}${f ? `#${f}` : ""}`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__ttReplay, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(700);
    if (due) await p.waitForFunction(() => /^(?!Someone ).* typed this$/.test(document.getElementById("tt-shared-heading").textContent), null, { timeout: 8000 }).catch(() => {});
    const seen = await p.evaluate(() => {
      const t = (k) => document.querySelector(`[data-r="${k}"]`).textContent;
      const line = document.getElementById("tt-shared-unchecked");
      const by = document.getElementById("tt-shared-by");
      return { wpm: t("wpm"), wpm2: t("wpm2"), raw: t("raw"), acc: t("acc"), sub: document.getElementById("tt-shared-sub").textContent, heading: document.getElementById("tt-shared-heading").textContent,
        unchecked: line && !line.hidden ? line.textContent : "", row: by && !by.hidden ? by.querySelector("[data-person-handle]").textContent.trim() : "", ranked: !!(by && by.querySelector("[data-person-handle] svg, [data-person-handle] [class*=rank]")), wide: document.documentElement.scrollWidth > document.documentElement.clientWidth };
    });
    return { p, asked, seen };
  };
  const shows = (x) => x.wpm === want.wpm && x.wpm2 === want.wpm && x.raw === want.raw && x.acc === want.acc && x.sub === "44 keystrokes, 1 of them wrong.";

  const other = await open(says("150.00", "100"), frag);
  chk(shows(other.seen), `K. an address with other numbers than its keystrokes shows the keystrokes' (${want.wpm} wpm, ${want.acc})`, JSON.stringify(other.seen));
  chk(other.seen.heading === "Someone typed this" && !other.seen.unchecked, "K. and a run that names nobody says nothing of a name", other.seen.heading);
  /* Share this hands on the keystrokes' numbers too. */
  await other.p.click("#tt-shared-more");
  await other.p.click("#tt-reshare");
  await other.p.waitForSelector("dialog[open], .share-sheet:not([hidden])", { timeout: 8000 }).catch(() => {});
  const sheet = await other.p.evaluate(() => [...document.querySelectorAll("dialog[open], .share-sheet")].map((d) => d.innerText + [...d.querySelectorAll("a, input, textarea")].map((e) => ` ${e.getAttribute("href") || ""} ${e.value || ""}`).join("")).join(" "));
  chk(!/150(?:\.00)?\b/.test(sheet) && sheet.length > 20, "K. Share this passes on the keystrokes' numbers, not the address's", (sheet.match(/.{0,40}150.{0,20}/) || [""])[0]);
  await other.p.close();

  const same = await open(says(want.wpm, "97"), frag);
  chk(shows(same.seen), "K. a link whose numbers are its keystrokes' shows the very same ones", JSON.stringify(same.seen));
  await same.p.close();
  const old = await open(says("98", "98", "&pb=1"), frag);
  chk(shows(old.seen), "K. an older link, with whole numbers, opens as before, with its keystrokes' numbers", JSON.stringify(old.seen));
  await old.p.close();

  if (ACCOUNTS_ON) {
    const kept = "&b=time-60&bp=all";
    const log = codec.toBase64Url(codec.encodeLog(keys, { quantum: 1 }));
    const proof = { board: "time-60", period: "all", handle: HANDLE, seed: 1, text: `${TEXT} and more words`, prefs: 0, log, wpm: Number(want.wpm), raw: Number(want.raw), acc: 97.73, consistency: 90, ms, at: "2026-12-22T00:00:00.000Z", layout: null };
    const named = says(want.wpm, "97", `&by=${HANDLE}&rk=17`);
    const NAME = `Shared under the name ${HANDLE}`, LINE = "This name has not been checked.";
    const un = (x) => x.heading === NAME && x.unchecked === LINE && !/Legend/.test(x.heading + x.row);

    const plain = await open(named, frag, proof);
    chk(un(plain.seen) && plain.asked.length === 0, "K. a run that names somebody says it was shared under that name, not checked, with no rank, and asks for no run", JSON.stringify(plain.seen));
    await plain.p.close();
    const good = await open(named, frag + kept, proof, true);
    chk(good.seen.heading === `${HANDLE} typed this` && !good.seen.unchecked && shows(good.seen) && good.asked.length === 1, "K. a run the account service keeps under that name: the page says who typed it", JSON.stringify([good.seen, good.asked]));
    chk(good.asked.every((u) => !u.includes("quick") && /\/lb\/time-60\/proof\/[A-Za-z0-9-]+\?period=all$/.test(u)), "K. and asks for it by codename, board and period alone", good.asked.join(" "));
    await good.p.close();
    const bent = keys.map((e, i) => (i === 20 ? [e[0], e[1] - 40] : e));
    const cases = [
      ["the service keeps no such run", frag + kept, null],
      ["its keys fell at other times", (await codec.buildFragment({ keylog: bent, text: TEXT, prefs: 0 })).fragment + kept, proof],
      ["it is on another text", frag + kept, { ...proof, text: "some other words" }],
      ["the answer names somebody else", frag + kept, { ...proof, handle: "SomeoneElse123" }],
      ["the link carries settings a board's run cannot have", (await codec.buildFragment({ keylog: keys, text: TEXT, prefs: 4 })).fragment + kept, proof],
    ];
    for (const [why, f, answer] of cases) {
      const c = await open(named, f, answer);
      chk(un(c.seen), `K. not stated as theirs when ${why}`, JSON.stringify(c.seen));
      await c.p.close();
    }
    const narrow = await open(named, frag, proof);
    await narrow.p.setViewportSize({ width: 390, height: 844 });
    chk(await narrow.p.evaluate(() => { const h = document.getElementById("tt-shared-heading"); return document.documentElement.scrollWidth <= 390 && h.scrollWidth <= h.clientWidth + 1; }), "K. at 390 px the heading wraps and nothing runs off the side");
    await narrow.p.close();
    const watch = readFileSync(new URL("../src/assets/js/pages/u-boot.js", import.meta.url), "utf8");
    chk(watch.includes("`b=${encodeURIComponent(proof.board)}&bp=${encodeURIComponent(proof.period)}`"), "K. Watch on a public page says which board keeps the run");
  } else {
    const off = await open(says(want.wpm, "97", `&by=${HANDLE}&rk=17`), `${frag}&b=time-60&bp=all`);
    chk(off.seen.heading === "Someone typed this" && !off.seen.unchecked && off.asked.length === 0, "K. accounts off: a name in the address is not shown, and nothing is asked", JSON.stringify(off.seen));
    await off.p.close();
  }
}

// =============================================================== J
/* A timed run raced as Type this test: the text holds only the words
   they typed, so the race ends when you reach its end, not at the clock
   (owner, December 19, 2026: a 60-second race went on with the text all
   typed). Nor does the clock stop whoever is behind: a race goes on to the
   end of the text, past the seconds the run was typed in (owner, December
   25, 2026: the entry finished, and the test stopped in mid-word). */
console.log("\nJ. a timed race against a past run ends at the end of its text");
{
  const pj = await context.newPage();
  await pj.goto(`${B}/practice/`, { waitUntil: "load" });
  const text = "the cat sat on the mat";
  const keylog = Array.from(text).map((c, i) => [c, i === 0 ? 0 : 120]);
  const linkOf = (duration) => pj.evaluate(async ({ text, keylog, duration }) => {
    const m = await import("/assets/js/share/result-link.js");
    const result = { wpm: 40, raw: 40, accuracy: 100, consistency: 80, ms: duration * 1000, chars: text.length, errors: 0, mode: "time", lang: "en-1k", layout: "qwerty", target: text, keylog, _meta: {} };
    const state = { mode: "time", duration, language: "en-1k", layout: "qwerty" };
    return (await m.build({ result, state, origin: location.origin, by: null, pic: "" })).fullUrl;
  }, { text, keylog, duration });
  const link = await linkOf(30), brief = await linkOf(5);
  await pj.goto(link, { waitUntil: "load" });
  await pj.waitForFunction(() => window.__ttGhost && window.__ttGhost.available, null, { timeout: 15000 }).catch(() => {});
  if (await pj.evaluate(() => !!(window.__ttGhost && window.__ttGhost.available))) {
    await pj.click("#tt-type-this");
    await pj.waitForSelector("#tt-ghost-input", { timeout: 15000 }).catch(() => {});
    const t = await pj.evaluate(() => window.__ttGhost.state().test);
    chk(t && t.mode === "words" && t.target === text, "J. Type this test is the timed run's own text", JSON.stringify(t));
    await pj.focus("#tt-ghost-input");
    await pj.keyboard.type(text, { delay: 25 });
    await pj.waitForFunction(() => window.__ttGhost.state().finished, null, { timeout: 4000 }).catch(() => {});
    const st = await pj.evaluate(() => window.__ttGhost.state());
    chk(st.finished && st.elapsed < 10000, "J. and the race ends when the text is typed, well before the clock", JSON.stringify({ finished: st.finished, elapsed: st.elapsed }));
    /* The slower of the two, against a run of five seconds. */
    await pj.goto("about:blank");
    await pj.goto(brief, { waitUntil: "load" });
    await pj.waitForFunction(() => window.__ttGhost && window.__ttGhost.available, null, { timeout: 15000 }).catch(() => {});
    await pj.click("#tt-type-this");
    await pj.waitForSelector("#tt-ghost-input", { timeout: 15000 }).catch(() => {});
    await pj.focus("#tt-ghost-input");
    await pj.keyboard.type(text.slice(0, 12), { delay: 60 });
    await pj.waitForTimeout(5500);
    const late = await pj.evaluate(() => window.__ttGhost.state());
    chk(!late.finished && late.elapsed > 5200, "J. the entry's five seconds are up, and you type on", JSON.stringify({ finished: late.finished, elapsed: late.elapsed }));
    await pj.keyboard.type(text.slice(12), { delay: 25 });
    await pj.waitForFunction(() => window.__ttGhost.state().finished, null, { timeout: 4000 }).catch(() => {});
    const end = await pj.evaluate(() => ({ st: window.__ttGhost.state(), head: (document.querySelector("#tt-ghost-heading") || {}).textContent }));
    chk(end.st.finished && end.head === "They were faster", "J. and the race ends when your text is typed, with who was faster", JSON.stringify({ finished: end.st.finished, head: end.head }));
    /* On a phone the two cards keep to the page, whatever the figures. */
    for (const width of [320, 375, 390]) {
      await pj.setViewportSize({ width, height: 844 });
      const over = await pj.evaluate(() => {
        for (const e of document.querySelectorAll("[data-ghost-wpm]")) e.textContent = "188.88";
        return [...document.querySelectorAll(".ghost-vs__side")].map((e) => ({ over: e.scrollWidth - e.clientWidth, right: Math.round(e.getBoundingClientRect().right), page: innerWidth }));
      });
      chk(over.length === 2 && over.every((e) => e.over <= 0 && e.right <= e.page), `J. both cards of the end hold a speed of three figures at ${width}`, JSON.stringify(over));
    }
  } else chk(false, "J. Type this test is offered for a timed run");
  await pj.close();
}

// ---------------------------------------------------------------- done
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
