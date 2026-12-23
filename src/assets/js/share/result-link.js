/* The link a finished run turns into.

   One run produces three URLs and the difference between them is the
   privacy rule of this whole feature, so it is worth stating plainly:

     shortUrl   /r/?v=1&wpm=..&acc=..&src=q:q-emerson-friend
                Numbers, and at most a PUBLIC id. This is what goes to
                X, Bluesky, Threads, Facebook, LinkedIn, Reddit,
                Mastodon and WhatsApp -- the places a crawler reads.
     fullUrl    shortUrl + "#v=1&t=<the text>&r=<the replay>&o=<prefs>"
                Everything after the "#" is never sent to any server by
                any browser. Copy link, the native share sheet, email
                and Telegram carry this, because those go to a person.
     imageUrl   /og/run/<mode>.png, the card the build
                pre-rendered. Free plan: no image is drawn per request.

   What may appear in the query is fixed by lib/og/validate.js and
   nothing else: v wpm raw acc con dur n err w mode lang lay pb ok d src by pic.
   A value that is not in the label maps, or an id that is not
   [a-z0-9-], is left out rather than sent -- so a query this file
   builds always survives validate(). `src` names public content only;
   a text of your own has no public id and never gets one, and its
   title never leaves the device at all.

   Deliberately NOT here: any custom-text id, any custom-text title,
   any analytics. share.js decides what analytics see. */

import { parsePicture } from "../og/picture.js";
import { shownAccuracy } from "../util/number-look.js";
import { speedFigure } from "../util/speed-figure.js";
import { resultImagePath, setLocalCard, setRunCard, setRunAlso } from "./share.js";
export { setRunCard, setRunAlso };
import { buildFragment, prefsMask } from "./codec.js";
/* The label maps, from the same file the server-side card renderer
   reads. lib/og is passthrough-copied to /assets/js/og/, so this is
   the file, not a copy of it: a mode id added in one place cannot go
   missing in the other. */
import { MODES, LANGS, LAYOUTS } from "../og/labels.js";
import { mixLists } from "../engine/list-mix.js";
import { isCustomBookSlug, isWikiBookSlug, isSongBookSlug, isEbBookSlug, rhymeKindOf, shortKindOf } from "../engine/book-structure.js";
/* Which runs may have a short link: one rule, shared with the Pages
   Function that keeps them (functions/s/index.js). */
import { splitRunLink } from "../og/short-run.js";
/* Whose run it is, and the picture it carries (share/share-handle.js). */
import { shareHandle, sharePicture, HANDLE_RE } from "./share-handle.js";

/* Must stay identical to ID in lib/og/validate.js. Lowercase, digits,
   hyphen: no dots, so "q:../../x" cannot survive; no slashes, so an id
   can never become a second path segment. */
const ID_RE = /^[a-z0-9-]{1,80}$/;

/* The modes whose text really is a stream from the chosen word list.
   Everywhere else the language chip would describe a setting that had
   nothing to do with what was on screen.

   Exported since share/session-link.js needs the same answer for a
   different question: which past runs have a target worth keeping on
   this device, because no public id can ever name it. */
export const WORD_STREAM = new Set(["time", "words", "zen", "adaptive", "letters", "tape", "game"]);

/* `src` prefixes, mirroring KINDS in lib/og/labels.js from the other
   direction: kind -> prefix. */
const PREFIX = {
  quote: "q", idiom: "id", poem: "po", parable: "pa",
  book: "bk", lesson: "ls", challenge: "ch", drill: "dr",
};

const okId = (v) => ID_RE.test(String(v == null ? "" : v));

/* A run's exact speed: the unrounded value the practice page keeps
   beside the record's tenth (_wpmExact, _rawExact), or the tenth. */
const exactOf = (r, k) => {
  const x = r[k === "wpm" ? "_wpmExact" : "_rawExact"];
  return Number.isFinite(x) ? x : Number(r[k]) || 0;
};
/* A speed for the link: in [0, hi], to two places, with no zeros after
   the point ("39.47", "39.5", "40"), as lib/og/validate.js reads it. */
const linkSpeed = (n, hi) => speedFigure(Math.max(0, Math.min(hi, Number(n) || 0))).replace(/,/g, "").replace(/\.?0+$/, "");
function clampInt(n, lo, hi) {
  const v = Math.round(Number(n) || 0);
  return Math.max(lo, Math.min(hi, v));
}

/* yyyy-mm-dd in local time -- the day the person typing would call it,
   not UTC's idea of it. Matches DATE in lib/og/validate.js. */
export function todayStamp(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/* Is this a text of the reader's own?

   THE definition, not a copy of one. practice-boot.js's isOwnText()
   calls this, because it needs exactly the same answer before it lets
   analytics say anything about a run, and a privacy predicate with two
   implementations is a privacy predicate with two answers.

   Two URL shapes reach the same private import: ?mode=custom&custom=<id>
   (the word test, and the old address, which goes on to the reader),
   ?book=custom:<id>&ch=N&page=M, the reader -- and the second sets state.mode = "book", so neither
   test alone covers both. A test on one of your word lists is the
   third. */
export function isOwnText(state) {
  const s = state || {};
  return isCustomBookSlug(s.bookSlug) || s.mode === "custom"
    /* A test on one of your word lists (engine/own-lists.js): its words
       are yours, as a text of yours is. */
    || (WORD_STREAM.has(s.mode) && /^own-/.test(String(s.language || "")));
}

/* Which public thing was typed, as "<prefix>:<id>", or null when
   nothing public was. Null is the normal answer for random words, a
   timed test and anything of the reader's own. */
export function srcFor(ctx) {
  const { result = {}, state = {} } = ctx || {};
  const cm = state._customMeta || {};
  const kind = cm.kind || null;
  /* A part of a long poem is named by its spot, <id>--p<n> (engine/poem-id.js). */
  const sourceId = cm.spot || cm.sourceId || null;

  /* A text of your own read by chapter arrives as book=custom:<id>.
     The slug IS the private id, so it is checked first and never
     becomes a src. */
  if (isCustomBookSlug(state.bookSlug)) return null;

  /* A Wikipedia article: its language, number and the version typed,
     with the chapter and page, never its words (lib/og/resolve.js). A
     run that did not start at the top of its page has no page to name,
     and keeps its words in the fragment instead. */
  if (isWikiBookSlug(state.bookSlug)) {
    const [, lang, id] = String(state.bookSlug).split(":");
    const rev = state._wiki && state._wiki.rev;
    if (!rev || state.bookPage == null || state._resumeFrom) return null;
    const ch = state.bookCh != null ? state.bookCh : 0;
    return `wk:${lang}-${id}-${rev}:${ch}:${state.bookPage}`;
  }

  /* A song: its id with the chapter and page, never its words
     (lib/og/resolve.js, "sg"). A run that did not start at the top of
     its page keeps its words in the fragment instead. */
  if (isSongBookSlug(state.bookSlug)) {
    const id = String(state.bookSlug).slice(5);
    if (state.bookPage == null || state._resumeFrom || !okId(id)) return null;
    const ch = state.bookCh != null ? state.bookCh : 0;
    return `sg:${id}:${ch}:${state.bookPage}`;
  }

  /* An article of the 1911 encyclopedia, the same way ("eb"; release
     264). */
  if (isEbBookSlug(state.bookSlug)) {
    const id = String(state.bookSlug).slice(3);
    if (state.bookPage == null || state._resumeFrom || !okId(id)) return null;
    const ch = state.bookCh != null ? state.bookCh : 0;
    return `eb:${id}:${ch}:${state.bookPage}`;
  }

  /* A self-talk line or a fact: its id, never its words (lib/og/
     resolve.js, "st" and "ft"). A run that did not start at its start
     keeps its words in the fragment instead. */
  if (shortKindOf(state.bookSlug)) {
    const kind = shortKindOf(state.bookSlug);
    const id = String(state.bookSlug).slice(kind.length + 1);
    if (state._resumeFrom || !okId(id)) return null;
    return `${kind === "fact" ? "ft" : "st"}:${id}`;
  }

  /* A rhyme or a tongue twister, the same way ("rh", "tw"). */
  const rk = rhymeKindOf(state.bookSlug);
  if (rk) {
    const id = String(state.bookSlug).slice(rk.length + 1);
    if (state.bookPage == null || state._resumeFrom || !okId(id)) return null;
    const ch = state.bookCh != null ? state.bookCh : 0;
    return `${rk === "rhyme" ? "rh" : "tw"}:${id}:${ch}:${state.bookPage}`;
  }

  if (state.bookSlug) {
    const slug = String(state.bookSlug);
    if (!okId(slug)) return null;
    if (state.bookPage != null) {
      const ch = state.bookCh != null ? state.bookCh : 0;
      if (!okId(String(ch)) || !okId(String(state.bookPage))) return null;
      return `bk:${slug}:${ch}:${state.bookPage}`;
    }
    if (state.bookParaId && okId(state.bookParaId)) return `bk:${slug}:p:${state.bookParaId}`;
    const ch = state.bookCh != null ? state.bookCh : 0;
    return okId(String(ch)) ? `bk:${slug}:${ch}:0` : null;
  }
  if (result._challenge && okId(result._challenge.id)) return `ch:${result._challenge.id}`;
  if (state.lessonId != null && okId(String(state.lessonId))) return `ls:${state.lessonId}`;
  if (state.drillId && okId(state.drillId)) return `dr:${state.drillId}`;
  if (kind && PREFIX[kind] && sourceId && okId(sourceId)) return `${PREFIX[kind]}:${sourceId}`;
  return null;
}

/* The mode id the card should name. A poem or an idiom runs through
   custom mode internally; "Custom" would be a lie on the card and
   "Poem" is what was on screen. Anything not in the label map is left
   out entirely -- validate.js would reject it and a card with a blank
   chip helps nobody. */
export function modeFor(ctx) {
  const { result = {}, state = {} } = ctx || {};
  if (isCustomBookSlug(state.bookSlug)) return "custom";
  if (isWikiBookSlug(state.bookSlug)) return "wikipedia";
  if (isSongBookSlug(state.bookSlug)) return "song";
  if (isEbBookSlug(state.bookSlug)) return "encyclopedia";
  if (shortKindOf(state.bookSlug)) return shortKindOf(state.bookSlug);
  if (rhymeKindOf(state.bookSlug)) return rhymeKindOf(state.bookSlug);
  const cm = state._customMeta || {};
  const candidates = [cm.kind, state.mode, result.mode];
  for (const m of candidates) {
    if (m && Object.prototype.hasOwnProperty.call(MODES, m)) return m;
  }
  return null;
}

/* result + state -> the query string, already in the order the /r/
   page and the card renderer read it. Pure and synchronous: the
   fragment is the part that needs a compressor. */
export function buildQuery(ctx) {
  const { result = {}, state = {} } = ctx || {};
  const meta = result._meta || {};
  const p = new URLSearchParams();
  p.set("v", "1");
  /* The speeds to two places, rounded once from the run's exact speed
     (release 257): "wpm=39.47". A link from before holds whole numbers,
     which the page shows as they are, "39.00". */
  p.set("wpm", linkSpeed(exactOf(result, "wpm"), 400));
  p.set("raw", linkSpeed(exactOf(result, "raw"), 600));
  /* Accuracy as the card shows it, rounded down, so 96.6% is 96 in both. */
  p.set("acc", String(clampInt(shownAccuracy(result.accuracy, false), 0, 100)));
  /* Left out for a run with no consistency (fewer than two finished
     words); the shared page then says so rather than showing 0%. */
  if (result.consistency != null && Number.isFinite(Number(result.consistency))) p.set("con", String(clampInt(result.consistency, 0, 100)));
  /* A timed test has no upper limit since release 516, so the length is
     kept to a week of seconds, where it was held to an hour. */
  p.set("dur", String(clampInt((result.ms || 0) / 1000, 0, 604800)));
  p.set("n", String(clampInt(result.chars, 0, 1000000)));
  p.set("err", String(clampInt(result.errors, 0, 1000000)));

  /* A words test's length: the words in its text, which is what the
     practice page counts as its length too. */
  const mode = modeFor(ctx);
  if (mode === "words") {
    const t = result.target;
    const words = state.words || (t ? String(Array.isArray(t) ? t.join(" ") : t).split(/\s+/).filter(Boolean).length : 0);
    if (words > 0) p.set("w", String(clampInt(words, 1, 10000)));
  }
  if (mode) p.set("mode", mode);

  const lang = result.lang || state.language;
  if (mode && WORD_STREAM.has(mode) && lang && mixLists(lang).every((id) => Object.prototype.hasOwnProperty.call(LANGS, id))) {
    p.set("lang", lang);
  }
  const lay = result.layout || state.layout;
  if (lay && Object.prototype.hasOwnProperty.call(LAYOUTS, lay)) p.set("lay", lay);

  /* 2 beats 1: a lifetime best is the one worth the badge. */
  /* One badge now, "New personal best" for the run's setup (meta.newBest,
     engine/session-recorder.js), written as 2. A run stored before keeps
     the flags it was given, so its link comes out as it always did. */
  if (meta.newBest || meta.newOverallBest) p.set("pb", "2");
  else if (meta.newModeBest) p.set("pb", "1");

  if (result._challenge) p.set("ok", result._challenge.passed ? "1" : "0");
  /* `at` is the day a PAST run happened, for a link built from the
     stored record of one (share/session-link.js). Absent -- which is
     every caller that shares a run as it finishes -- means today. An
     unparseable date falls back to today rather than writing
     "NaN-NaN-NaN", which validate.js would refuse and which would
     take the whole link down with it. */
  const atRaw = (ctx || {}).at;
  const at = atRaw == null ? null : new Date(atRaw);
  p.set("d", todayStamp(at && !Number.isNaN(at.getTime()) ? at : undefined));

  const src = srcFor(ctx);
  if (src) p.set("src", src);

  /* Your handle, when you are signed in and Share without my name is
     off, and your picture, unless you chose No picture, with the handle or without
     it (release 41b; share/share-handle.js). `ctx.by` and `ctx.pic` let
     a gate say who and which without a session; absent, this browser's
     own answer is used. Last, as in CANONICAL_KEYS, so a link without
     them is byte for byte what it was. A picture with no handle beside
     it is not in the canonical query, so a short link leaves it out. */
  const by = Object.prototype.hasOwnProperty.call(ctx || {}, "by") ? ctx.by
    : shareHandle((ctx && ctx.profile && ctx.profile.id) || null);
  if (by && HANDLE_RE.test(String(by))) p.set("by", String(by));
  const pic = Object.prototype.hasOwnProperty.call(ctx || {}, "pic") ? ctx.pic : sharePicture();
  if (typeof pic === "string" && parsePicture(pic)) p.set("pic", pic);
  return p;
}

/* The one-line summary the share sheet shows and the intents carry.
   Numbers and a mode name: never a title, never a sentence that was
   typed. */
export function shareText(ctx) {
  const { result = {}, state = {} } = ctx || {};
  const wpm = speedFigure(Math.max(0, Math.min(400, exactOf(result, "wpm"))));
  const acc = clampInt(shownAccuracy(result.accuracy, false), 0, 100);
  const own = isOwnText(state);
  const mode = modeFor(ctx);
  /* The run's setup in the results card's own words, "10 words · English
     1k", when the card handed them over (release 100); else the kind. */
  const setup = typeof ctx.setup === "string" && ctx.setup.trim() ? ctx.setup.trim().replace(/\s*·\s*flagged$/, "") : "";
  const label = setup ? setup
    : own ? "custom text"
    : state.mode === "time" ? `${state.duration || 30}s test`
    : state.mode === "words" ? `${state.words || 25}-word test`
    : state.lessonId != null ? `lesson ${state.lessonId}`
    : isWikiBookSlug(state.bookSlug) ? "Wikipedia article"
    : isSongBookSlug(state.bookSlug) ? "song"
    : isEbBookSlug(state.bookSlug) ? "encyclopedia article"
    : shortKindOf(state.bookSlug) === "selftalk" ? "self-talk line"
    : shortKindOf(state.bookSlug) === "fact" ? "fact"
    : rhymeKindOf(state.bookSlug) === "rhyme" ? "rhyme"
    : rhymeKindOf(state.bookSlug) === "twister" ? "tongue twister"
    : state.bookSlug ? "book page"
    : mode ? MODES[mode].toLowerCase()
    : "typing test";
  return {
    title: `${wpm} wpm on GuerillaType`,
    text: `${wpm} wpm · ${acc}% accuracy · ${label} · GuerillaType`,
    kindMode: own ? "custom" : (mode || ""),
  };
}

/* The text the /r/ page should show, when it cannot look it up.
   Returns "" whenever `src` is set -- a public piece is fetched from
   /data/ on the landing page rather than carried around. */
function fragmentText(ctx, src) {
  if (src) return "";
  const { result = {} } = ctx || {};
  const t = result.target;
  const s = Array.isArray(t) ? t.join(" ") : String(t || "");
  return s;
}

/* build({result, state, profile}) -> {shortUrl, fullUrl, imageUrl, dropped}
   plus the query, the src and the sheet's title/text, because every
   caller needs those too and computing them twice invites two answers.

   `origin` is injectable only so the gate can build a link without a
   browser; in the app it is always location.origin. */
export async function build(ctx) {
  const c = ctx || {};
  const { result = {}, state = {}, profile = null } = c;
  const origin = c.origin || (typeof location !== "undefined" ? location.origin : "");
  const query = buildQuery(c);
  const src = query.get("src") || null;

  const prefs = c.prefs
    || (profile && profile.preferences)
    || {
      stopOnError: state.freedom === false,
      spaceSkipsWords: !!state.spaceSkipsWords,
      forgiveErrors: !!state.forgiveErrors,
      ignoreCapitalization: !!state.ignoreCapitalization,
      skipPunctuation: !!state.skipPunctuation,
      lazyMode: !!state.lazyMode,
      strictSpace: !!state.strictSpace,
    };

  const frag = await buildFragment({
    keylog: Array.isArray(result.keylog) ? result.keylog : [],
    text: fragmentText(c, src),
    prefs: prefsMask(prefs),
    mods: typeof result.mods === "string" ? result.mods : "",
    budget: c.budget,
  });

  const qs = query.toString();
  const shortUrl = `${origin}/r/?${qs}`;
  const fullUrl = frag.fragment ? `${shortUrl}#${frag.fragment}` : shortUrl;
  const imageUrl = origin + resultImagePath(query.get("mode"));
  const { title, text, kindMode } = shareText(c);

  return {
    shortUrl, fullUrl, imageUrl,
    dropped: frag.dropped,
    query: qs, src,
    fragment: frag.fragment,
    quantum: frag.quantum,
    title, text, mode: kindMode,
  };
}

/* The single call the results card makes.

   Two steps on purpose. The query-only link is written to the button
   synchronously, so a Share clicked in the first frame still shares
   something correct; the fragment (which needs a compressor and
   therefore a promise) upgrades data-share-url a moment later. The
   button is never without a link, and never has a wrong one. */
/* The passage that was typed, for the picture the browser draws. Never
   for a url: buildFragment() is the only thing that puts text in one,
   and it puts it after the "#".

   Exported because /stats/ draws the same card for the same kind of
   run, and 600 is a number the card's layout chose. Two copies of it
   would drift the first time that layout changed. */
export function excerptOf(result) {
  const t = (result && result.target) || "";
  return String(Array.isArray(t) ? t.join(" ") : t).slice(0, 600);
}

/* May this run's link be shortened (kept on this site, share/short-link.js)?

   Never for a text of your own with no public id: those words never
   leave the device, and the long link is the only thing that carries
   them. A poem, idiom or parable typed through custom mode is "own text"
   by isOwnText() and has a public id by srcFor(), and it is public: its
   link names the piece and carries none of its words. Past that, the
   link itself decides, by lib/og/short-run.js, which the Pages Function
   runs again on whatever it is sent. */
export function mayShorten(ctx, fullUrl, origin) {
  const c = ctx || {};
  if (isOwnText(c.state || {}) && !srcFor(c)) return false;
  const o = origin || (typeof location !== "undefined" ? location.origin : "");
  return !!splitRunLink(fullUrl, o);
}

export function wireResultShare(btn, ctx) {
  /* Cleared before anything can throw, so a share that fails to build
     cannot leave the PREVIOUS run's text sitting in the renderer. */
  setLocalCard(null);
  setRunCard(null);
  setRunAlso([]);
  if (!btn) return Promise.resolve(null);
  const c = ctx || {};
  const origin = c.origin || (typeof location !== "undefined" ? location.origin : "");
  let shortUrl = "";
  try {
    const query = buildQuery(c);
    shortUrl = `${origin}/r/?${query.toString()}`;
    const { title, text, kindMode } = shareText(c);
    btn.setAttribute("data-share", "");
    btn.setAttribute("data-share-kind", "result");
    btn.setAttribute("data-share-surface", "result");
    btn.setAttribute("data-share-mode", kindMode);
    btn.setAttribute("data-share-title", title);
    btn.setAttribute("data-share-text", text);
    btn.setAttribute("data-share-short-url", shortUrl);
    btn.setAttribute("data-share-url", shortUrl);
    btn.setAttribute("data-share-image", origin + resultImagePath(query.get("mode")));
    /* A run of your own: signed in, it names you, and the sheet offers
       Share without my name (release 41b, share.js). */
    btn.setAttribute("data-share-own", "1");
    /* A text of your own, with no public id: the one kind of result
       guerillatype.com can never draw a picture of, because it has
       never seen the words. `data-share-image` above stays the
       pre-rendered grid card -- that is what a crawler is given and it
       must not show the text -- but Download PNG renders the real card
       here instead, from this same query (share/local-card.js).

       The predicate is isOwnText() AND no src: a poem typed through
       custom mode is "own text" by the first test and has a public page
       by the second, so it keeps the server's card. The excerpt is
       handed over in process, never as an attribute: everything in this
       button's dataset is one careless template away from an intent
       url. */
    const ownPrivate = isOwnText(c.state) && !srcFor(c);
    if (ownPrivate) btn.setAttribute("data-share-private", "1");
    if (ownPrivate) setLocalCard({ text: excerptOf(c.result), stats: query.toString() });
    /* A short link is offered only once the whole link exists (below),
       and never for a text of your own. Cleared here so a button reused
       for the next run cannot carry the last run's answer. */
    btn.removeAttribute("data-share-shorten");
    btn.removeAttribute("data-share-run");
  } catch (err) {
    /* A share button that cannot be built must not take the results
       card down with it. */
    console.warn("[share] result link", err);
    return Promise.resolve(null);
  }
  return build(c).then((link) => {
    if (!document.contains(btn)) return link;
    btn.setAttribute("data-share-url", link.fullUrl);
    btn.setAttribute("data-share-short-url", link.shortUrl);
    if (link.dropped && link.dropped.length) btn.setAttribute("data-share-dropped", link.dropped.join(","));
    /* May this run be kept on the site for a short link? Not a text of
       your own, ever; otherwise lib/og/short-run.js decides, from the
       link itself, the same rule the server applies. The run's id is
       the profile's own, for the stats page's Delete this link. */
    if (mayShorten(c, link.fullUrl)) {
      btn.setAttribute("data-share-shorten", "1");
      const id = c.result && c.result._sessionId;
      if (typeof id === "string" && id) btn.setAttribute("data-share-run", id);
    }
    return link;
  }).catch((err) => {
    console.warn("[share] result fragment", err);
    return null;
  });
}

export default { build, buildQuery, srcFor, modeFor, shareText, wireResultShare, todayStamp };
