/* /r/ -- the page a shared run lands on.

   Read the address carefully, because the two halves of it are not
   the same kind of thing:

     ?query    numbers, and at most a public id. The browser sent this
               to Cloudflare, and functions/r/index.js used it to build
               the preview card a scraper sees. Validated here again,
               with the same lib/og/validate.js the Function used, so
               a hand-edited link cannot put anything on this page that
               the card renderer would have refused.

     #fragment the text that was typed, when it is not public, and the
               keystroke replay. Browsers do not put a fragment on the
               wire -- not in the request line, not in Referer -- so
               this half has never left the reader's device and must
               not be helped to. Nothing here puts it in a fetch, an
               analytics call or an intent URL.

   Where the figures come from (release 612c). The keystrokes are the
   run itself, so with them in the link the speed, the accuracy and the
   counts are worked out from them (share/run-facts.js), and agree with
   the replay below. A codename is stated as the typist's when the
   account service keeps that run under it; otherwise the page says it
   was shared under that name and that the name has not been checked.

   An invalid query is a plain sentence, not a crash and not an empty
   card: a link that got cut in half by a chat app is the normal way
   this page is reached in error.

   A short link (/s/<code>, functions/s/[code].js) arrives here as the
   long link it stands for, with its code added to the fragment as `s`.
   Share this hands on the short link. Nothing on this page ever asks
   for a short link of its own.

   The page says nothing about what the link carries or where the run
   is kept (release 41a, part 2; the owner, 15 November 2026): whoever
   opens it has nothing to do about it, and the privacy page keeps
   those facts.
*/

import { mixLists, mixWhole } from "../engine/list-mix.js";
import { loadLinks, linkText } from "../util/work-links.js";
import { validate } from "../og/validate.js";
import { MODES, LANGS, LAYOUTS, KIND_EYEBROW, durationLabel } from "../og/labels.js";
import { resolveSrc } from "../og/resolve.js";
import { rMeta, canonicalQuery, resultCardPath } from "../og/r-meta.js";
import { unpackLog, prefsFromMask } from "../share/codec.js";
import { openShareSheet, setLocalCard } from "../share/share.js";
import { mountReplay, reachedText } from "../share/replay.js";
import { mountRunDetail } from "../stats/run-detail.js";
import { runChoices, keepRunChoices } from "../util/chart-choices.js";
import { moralCredit } from "../engine/moral-credit.js";
import { goneQuoteIds, GONE_MESSAGE } from "../engine/gone-quotes.js";
import { GONE_BOOK, goneBook } from "../engine/gone-books.js";
/* targetFromPiece and runMsFor moved to share/run-link.js, which the
   video and the ghost read links with as well; exported from here too,
   for anything that imported them from this file. */
import { targetFromPiece, runMsFor, fetchJson, testFromLink } from "../share/run-link.js";
import { CODE_RE, SHORT_PATH, WORD_STREAM_MODES } from "../og/short-run.js";
import { noteForCode } from "../engine/modifiers.js";
import { speedUnit, speedValue, fillUnitLabels } from "../util/speed-unit.js";
import { parsePicture } from "../og/picture.js";
import { shownAccuracy, wholeAccuracy } from "../util/number-look.js";
import { speedFigure } from "../util/speed-figure.js";
import { keptRunOf, numbersFromLog, readingOf, vouchedRun } from "../share/run-facts.js";

/* The sharer's picture (release 38; since release 41b also with no handle
   beside it), kept only when it is one of the site's own. */
const RUN_PIC_RAW = new URLSearchParams(location.search).get("pic");
const RUN_PIC = parsePicture(RUN_PIC_RAW) ? RUN_PIC_RAW : "";
export { targetFromPiece, runMsFor };

const $ = (sel) => document.querySelector(sel);
const byRole = (name) => document.querySelector(`[data-r="${name}"]`);

const cardEl = $("#tt-shared");
const invalidEl = $("#tt-invalid");

/* Everything below assumes the /r/ markup. On any other page this
   module is a no-op rather than a console full of nulls. */
if (cardEl && invalidEl) { wireMoreMenu(); boot(); }

/* More (plans/quiet.md, section 7, stream G): Share this and Your own
   stats, in the results card's menu. It works as the card's More does
   on the practice page: Enter, Space or a press opens it on its first
   row, the arrows, Home and End move, Escape closes it and returns to
   the button, Tab or a press outside closes it, and a choice closes it. */
function wireMoreMenu() {
  const menu = $("#tt-shared-menu");
  const btn = $("#tt-shared-more");
  if (!menu || !btn) return;
  const items = () => [...menu.querySelectorAll(".more-menu__item")].filter((el) => !el.hidden && el.getClientRects().length > 0);
  const close = (returnFocus) => {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (returnFocus) btn.focus({ preventScroll: true });
  };
  const open = (last) => {
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    const list = items();
    const to = last ? list[list.length - 1] : list[0];
    if (to) to.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => { if (menu.hidden) open(false); else close(false); });
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (menu.hidden) open(e.key === "ArrowUp"); }
  });
  menu.addEventListener("keydown", (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    let j = null;
    if (e.key === "ArrowDown") j = (i + 1) % list.length;
    else if (e.key === "ArrowUp") j = (i - 1 + list.length) % list.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = list.length - 1;
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); return; }
    else if (e.key === "Tab") { close(false); return; }
    if (j == null) return;
    e.preventDefault();
    list[j].focus({ preventScroll: true });
  });
  menu.addEventListener("click", (e) => { if (e.target.closest(".more-menu__item")) close(false); });
  document.addEventListener("click", (e) => {
    if (!e.target.closest || e.target.closest("#tt-shared-menu, #tt-shared-more")) return;
    close(false);
  });
}

function showInvalid() {
  cardEl.hidden = true;
  invalidEl.hidden = false;
}

/* The practice URL that re-runs the same thing. Mirrors srcFor() in
   share/result-link.js from the other direction; a text of the
   sharer's own has no public URL, so it opens custom mode empty. */
export function tryUrl(model) {
  const src = model && model.src;
  if (!src) {
    const mode = model && model.mode;
    if (!mode || mode === "custom" || mode === "book") return "/practice/?mode=custom";
    if (mode === "time") return `/practice/?mode=time${model.dur ? `&duration=${Math.round(model.dur)}` : ""}`;
    return `/practice/?mode=${encodeURIComponent(mode)}`;
  }
  const id = encodeURIComponent(src.id);
  switch (src.prefix) {
    case "q": return `/practice/?mode=quote&quote=id&qid=${id}`;
    case "id": return `/practice/?mode=idiom&iid=${id}`;
    case "po": return `/practice/?mode=poem&pid=${id}`;
    case "pa": return `/practice/?mode=parable&pid=${id}`;
    case "ls": return `/practice/?lesson=${id}`;
    case "ch": return `/practice/?challenge=${id}`;
    case "dr": return `/practice/?drill=${id}`;
    case "wk": {
      const m = /^([a-z]{2,3})-(\d+)-(\d+)$/.exec(src.id || "");
      if (!m) return "/wikipedia/";
      const [, a, b] = src.parts;
      return `/practice/?book=${encodeURIComponent(`wiki:${m[1]}:${m[2]}`)}&ch=${encodeURIComponent(a || "0")}&page=${encodeURIComponent(b || "0")}`;
    }
    case "sg": {
      const [id, a, b] = src.parts;
      return `/practice/?book=${encodeURIComponent(`song:${id}`)}&ch=${encodeURIComponent(a || "0")}&page=${encodeURIComponent(b || "0")}`;
    }
    case "st": return `/practice/?book=${encodeURIComponent(`selftalk:${id}`)}`;
    case "ft": return `/practice/?book=${encodeURIComponent(`fact:${id}`)}`;
    case "rh":
    case "tw": {
      const [id, a, b] = src.parts;
      return `/practice/?book=${encodeURIComponent(`${src.prefix === "rh" ? "rhyme" : "twister"}:${id}`)}&ch=${encodeURIComponent(a || "0")}&page=${encodeURIComponent(b || "0")}`;
    }
    case "bk": {
      const [slug, a, b] = src.parts;
      if (a === "p") return `/practice/?book=${encodeURIComponent(slug)}&p=${encodeURIComponent(b || "")}`;
      return `/practice/?book=${encodeURIComponent(slug)}&ch=${encodeURIComponent(a || "0")}&page=${encodeURIComponent(b || "0")}`;
    }
    default: return "/practice/";
  }
}


function setText(role, value) {
  const el = byRole(role);
  if (el) el.textContent = value;
}

/* The figures: a run's numbers, from the keystrokes when the link holds
   them, else as the address gives them. While the keystrokes are being
   read, `null` holds their places empty, so no number is shown and then
   changed. */
function paintNumbers(model) {
  /* In the reader's own unit (util/speed-unit.js): wpm for a new
     visitor, whatever the sharer used. The link and its preview image
     stay in wpm. */
  const unit = speedUnit();
  fillUnitLabels(cardEl, unit);
  const head = cardEl.querySelector(".results__head"), grid = cardEl.querySelector(".results__grid");
  for (const el of [head, grid]) if (el) { if (model) el.removeAttribute("aria-busy"); else el.setAttribute("aria-busy", "true"); }
  if (!model) { for (const role of ["wpm", "wpm2", "raw", "acc", "con"]) setText(role, "\u00A0"); return; }
  const wpm = speedValue(model.wpm, unit);
  setText("wpm", wpm);
  setText("wpm2", wpm);
  /* "n/a" rather than a dash. A link is allowed to carry the wpm and
     nothing else (validate.js requires only that), and an empty metric
     cell under a label reads as a number that failed to load. */
  setText("raw", model.raw == null ? "n/a" : speedValue(model.raw, unit));
  setText("acc", model.acc == null ? "n/a" : `${wholeAccuracy(model.acc)}%`);
  setText("con", model.con == null ? "n/a" : `${Math.round(model.con)}%`);

  /* The keystrokes, when the link counts them. Nothing about what the
     link holds (release 41a, part 2). */
  const sub = $("#tt-shared-sub");
  if (sub) {
    const n = model.n == null ? null : Math.round(model.n);
    const e = model.err == null ? null : Math.round(model.err);
    /* The sentence for a screen reader and the tooltip; the figure, with
       the other three, for the eye (plans/small-details.md, number 9). */
    const said = n == null ? "" : `${n} keystrokes${e == null ? "" : `, ${e} of them wrong`}.`;
    sub.textContent = said;
    const box = sub.closest(".results__metric");
    box.hidden = n == null;
    if (said) box.dataset.tip = said; else delete box.dataset.tip;
    setText("err", e == null ? String(n) : String(e));
    setText("err-label", e == null ? "keys" : e === 1 ? "mistake" : "mistakes");
  }
}

/* "30 seconds", "2 minutes", "1 min 30 s"; "September 16, 2026". */
function durationWords(s) {
  if (s < 60) return `${s} ${s === 1 ? "second" : "seconds"}`;
  if (s % 60) return durationLabel(s);
  return `${s / 60} ${s === 60 ? "minute" : "minutes"}`;
}
function dayWords(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/* What the run was: its mode, length, list and layout, then its date,
   and its marks. */
function paintAbout(model) {
  const meta = [];
  if (model.modeLabel) meta.push(model.modeLabel);
  if (model.mode === "words" && model.w) meta.push(`${model.w} words`);
  if (model.dur) meta.push(durationWords(model.dur));
  if (model.langLists) meta.push(mixWhole(model.lang, (id) => model.langLists[mixLists(model.lang).indexOf(id)]));
  else if (model.langLabel) meta.push(model.langLabel);
  if (model.layLabel && model.lay !== "qwerty") meta.push(model.layLabel);
  setText("meta", meta.join(" · "));
  setText("day", model.date ? dayWords(model.date) : "");

  const pb = byRole("pb");
  if (pb && model.pb) {
    /* The results card's words, in sentence case like the rest of the
       look. One badge (the owner's decision of 1 November 2026): an
       older link may say 1, which meant a best for its kind and length. */
    pb.textContent = "New personal best";
    pb.hidden = false;
  }
  const ok = byRole("ok");
  if (ok && model.ok !== null) {
    ok.textContent = model.ok ? "✓ Challenge cleared" : "✗ Challenge missed";
    ok.classList.toggle("results__challenge--pass", !!model.ok);
    ok.classList.toggle("results__challenge--fail", !model.ok);
    ok.hidden = false;
  }
}

/* The address with a run's own numbers in it, for Share this: the same
   link, but for the figures its keystrokes give another value. */
export function withNumbers(params, facts) {
  const q = new URLSearchParams(params);
  const put = (k, v) => { if (q.has(k) && Number(q.get(k)) !== v) q.set(k, String(v)); };
  put("wpm", Math.min(400, Number(speedFigure(facts.wpm).replace(/,/g, ""))));
  put("raw", Math.min(600, Number(speedFigure(facts.raw).replace(/,/g, ""))));
  put("acc", Number(shownAccuracy(facts.acc, false)));
  put("n", facts.n);
  put("err", facts.err);
  return q;
}

/* The words on screen. Three possible sources, in this order:
     1. the fragment's `t` -- what they typed, carried by the link
     2. the public piece named by `src`, fetched from /data/
     3. nothing at all, and the block stays hidden

   Returns the string the replay player should type against, which is
   NOT what is painted here: the panel shows a title and a byline round
   the words, and the engine only ever saw the words. */
async function paintText(model, fragText) {
  const box = byRole("text");
  const label = byRole("text-label");
  if (!box) return "";

  if (fragText) {
    box.textContent = fragText;
    /* Words in Arabic, Hebrew, Persian or Urdu run right to left. */
    box.setAttribute("dir", "auto");
    box.hidden = false;
    if (label) { label.textContent = "What they typed"; label.hidden = false; }
    return fragText;
  }
  if (!model.src) return "";
  let piece = null;
  try { piece = await resolveSrc(model.src, fetchJson); } catch { piece = null; }
  /* A quote taken off the site since the run was shared
     (engine/gone-quotes.js): a plain sentence where the words were. */
  if (!piece && model.src.kind === "quote" && (await goneQuoteIds()).has(model.src.id)) {
    box.textContent = GONE_MESSAGE;
    box.hidden = false;
    if (label) { label.textContent = `What they typed: ${(KIND_EYEBROW.quote || "Quote").toLowerCase()}`; label.hidden = false; }
    return "";
  }
  /* The same for a page of a book withdrawn from the library
     (engine/gone-books.js). */
  if (!piece && model.src.prefix === "bk" && goneBook(model.src.parts[0])) {
    box.textContent = GONE_BOOK;
    box.hidden = false;
    if (label) { label.textContent = "What they typed: a page of a book"; label.hidden = false; }
    return "";
  }
  if (!piece) return "";

  const bits = [];
  if (piece.title) bits.push(piece.title);
  const body = piece.lines ? piece.lines.join("\n") : (piece.text || "");
  if (body) bits.push(body);
  if (piece.moral) bits.push(piece.moral);
  if (piece.meaning) bits.push(piece.meaning);
  const by = [piece.author, piece.year, piece.source].filter(Boolean).join(" · ");
  if (by) bits.push(by);
  const moralBy = moralCredit(piece);
  if (moralBy) bits.push(moralBy);
  if (!bits.length) return "";

  box.textContent = bits.join("\n\n");
  box.style.whiteSpace = "pre-wrap";
  box.hidden = false;
  /* The byline's author, and a poem's work, as links to their pages
     here once /data/links.json is here (util/work-links.js): the words
     stay as they were, only the names in them become links. */
  if (by && piece.author) {
    const at = bits.indexOf(by);
    loadLinks().then((L) => {
      const html = L ? linkText(L, by, { names: [piece.author], works: piece.kind === "poem" && piece.source ? [[piece.source, piece.author, ""]] : [] }) : "";
      if (!html || !html.includes("<a ") || box.textContent !== bits.join("\n\n")) return;
      const line = document.createElement("span");
      line.innerHTML = html;
      box.replaceChildren(document.createTextNode(bits.slice(0, at).concat("").join("\n\n")), line, document.createTextNode(bits.slice(at + 1).length ? `\n\n${bits.slice(at + 1).join("\n\n")}` : ""));
    }).catch(() => {});
  }
  /* A Wikipedia article goes with its credit, wherever it is shown. */
  if (piece.kind === "wikipedia" && piece.article) {
    try {
      const { creditHtml } = await import("../wikipedia/credit.js");
      const note = document.createElement("p");
      note.className = "tt-shared-wiki-credit";
      note.dataset.wikiCredit = "";
      note.innerHTML = creditHtml(piece.article).line;
      box.after(note);
    } catch { /* the text shows without it only if the module failed */ }
  }
  if (label) {
    label.textContent = KIND_EYEBROW[piece.kind]
      ? `What they typed: ${KIND_EYEBROW[piece.kind].toLowerCase()}`
      : "What they typed";
    label.hidden = false;
  }
  return targetFromPiece(piece);
}

async function boot() {
  const params = new URLSearchParams(location.search);
  const model = validate(params);
  if (!model) { showInvalid(); return; }

  /* The fragment, read once and never passed on. URLSearchParams on
     location.hash: the values are already percent-decoded for us. */
  let frag = null;
  try { frag = new URLSearchParams(location.hash.replace(/^#/, "")); } catch { frag = null; }
  const fragText = (frag && frag.get("t")) || "";
  const prefs = prefsFromMask(frag && frag.get("o"));
  /* The run's test modifiers (engine/modifiers.js), when it had any:
     named beside its setup, and carried into "Type this test" and Try
     it, so the viewer types under them too. */
  const modsCode = frag && /^[A-Za-z0-9._-]{1,400}$/.test(frag.get("m") || "") ? frag.get("m") : "";

  cardEl.hidden = false;
  invalidEl.hidden = true;
  const carriesLog = !!(frag && (frag.get("r") || frag.get("ru")) && (fragText || model.src));
  paintNumbers(carriesLog ? null : model);
  paintAbout(model);
  /* Whose run it is, when the link names somebody and this build shows
     handles (release 41b). Until the account service says it keeps this
     run under that name, the page says only that it was shared under it
     (release 612c); "Someone typed this" stays for a run that names
     nobody. */
  const byShown = !!(model.by && document.getElementById("tt-shared-by"));
  const sayUnchecked = (alsoNumbers) => {
    const line = $("#tt-shared-unchecked");
    if (!line) return;
    line.textContent = alsoNumbers ? "This name and these numbers have not been checked." : "This name has not been checked.";
    line.hidden = false;
  };
  if (byShown) {
    const h = $("#tt-shared-heading");
    if (h) h.textContent = `Shared under the name ${model.by}`;
    sayUnchecked(!carriesLog);
  }
  if (modsCode) {
    const meta = byRole("meta");
    const note = noteForCode(modsCode);
    if (meta && note) meta.textContent = [meta.textContent, note].filter(Boolean).join(" · ");
  }
  /* Started here, awaited at the bottom. The card must not wait on a
     fetch of /data/, and the player must not be built before the text
     it replays against is known. */
  const textReady = paintText(model, fragText)
    .catch((err) => { console.warn("[share] text", err); return ""; });

  const tryLink = $("#tt-try");
  if (tryLink) {
    const href = tryUrl(model);
    tryLink.setAttribute("href", modsCode ? `${href}${href.includes("?") ? "&" : "?"}mods=${encodeURIComponent(modsCode)}` : href);
  }

  /* Re-sharing a shared link. The short URL is this page's query, the
     full one is this page's address exactly as it stands -- fragment
     included, because that is where the text and the replay live and
     a reshare that dropped them would hand on an emptier link than the
     one that arrived. */
  let meta = null, canon = "", short = "", runUrl = location.href;
  const setAddress = (q) => {
    meta = rMeta(q, { origin: location.origin });
    canon = canonicalQuery(q) || q.toString();
    short = `${location.origin}/r/?${canon}`;
    runUrl = q === params || q.toString() === params.toString() ? location.href : `${location.origin}/r/?${q.toString()}${location.hash}`;
  };
  setAddress(params);
  /* Opened from a short link (functions/s/[code].js adds its code to
     the fragment as `s`): the run is kept on this site, so Share this
     hands on the short link rather than the long one. A long link
     shared again stays long: nothing on this page ever asks for a
     short link. */
  const shortCode = frag && CODE_RE.test(frag.get("s") || "") ? frag.get("s") : "";
  const shortLink = shortCode ? `${location.origin}${SHORT_PATH}${shortCode}` : "";
  const reshare = $("#tt-reshare");
  if (reshare) {
    reshare.addEventListener("click", () => {
      /* A text that arrived in the fragment is on THIS device and
         nowhere else -- exactly the situation the practice page is in
         after a run of your own, and the same answer: Download PNG
         draws the card here, from the query above, so the picture can
         include the words. `imageUrl` stays the pre-rendered grid card
         either way, because that is what a scraper is handed.

         A result whose text is public came from /data/ and is not in
         the fragment, so fragText is empty and nothing changes for it.
         Nothing here puts the text in a request: share/local-card.js
         fetches only static assets, asserted by
         scripts/check-share-local-png.mjs section C. */
      setLocalCard(fragText ? { text: fragText.slice(0, 600), stats: canon } : null);
      openShareSheet({
        title: meta.title,
        text: `${meta.title} · GuerillaType`,
        shortUrl: short,
        fullUrl: shortLink || runUrl,
        runUrl,
        sharedShort: !!shortLink,
        imageUrl: location.origin + resultCardPath(model.mode),
        kind: "result",
        mode: model.mode || "",
        surface: "share-landing",
        private: !!fragText,
        /* Share this is in More, which is closed by now: focus goes
           back to More. */
        opener: $("#tt-shared-more") || reshare,
      });
    });
  }

  /* The replay. Decoding here rather than in the player keeps the "is
     there a replay in this link at all" question in one place, and it
     is what decides whether the Play button is ever shown: no `r` or
     `ru` in the fragment, or nothing to type against, and the page
     stays exactly as it was without a replay panel promising a run it
     cannot show. */
  const log = frag ? await unpackLog({ r: frag.get("r"), ru: frag.get("ru") }) : null;
  const root = $("#tt-replay-root");
  const playButton = $("#tt-replay-play");
  const replayText = await textReady;
  /* The text actually typed (the owner's request of 15 November 2026,
     release 41b): a run of a book page, or any other text that is not a
     stream of words, that stopped part-way is shown, compared and offered
     to Type this test only as far as the word where its keystrokes end,
     cut as the replay cuts it (share/replay.js reachedText), so the
     sharer's run is the same run in it. The replay itself is handed the
     whole text and cuts it the same way, so its share of the whole still
     reads as the typist saw it. A words or timed test keeps its text:
     its length is the test's. The link preview is untouched. */
  /* The run's numbers, from its own keystrokes (release 612c). The
     address's are shown only for a link with nothing to work them out
     from. */
  let facts = null;
  try { facts = numbersFromLog({ model, entries: log ? log.entries : null, target: replayText, prefs }); } catch (err) { console.warn("[share] numbers", err); }
  if (facts) setAddress(withNumbers(params, facts));
  if (carriesLog) paintNumbers(facts ? { ...model, ...facts } : model);
  if (byShown && carriesLog && !facts) sayUnchecked(true);

  let typedText = replayText;
  if (log && log.entries && replayText && !WORD_STREAM_MODES.has(model.mode)) {
    try { typedText = reachedText({ entries: log.entries, text: replayText, prefs, model }) || replayText; } catch { typedText = replayText; }
  }

  let player = null;
  try {
    player = mountReplay({
      root,
      button: playButton,
      entries: log ? log.entries : null,
      text: replayText,
      prefs,
      model,
      /* Deliberately a no-op. This page loads no analytics (r.njk,
         noThirdPartyScripts), so there is nothing to report to and nothing
         here may become a network call. */
      onEvent: () => {},
    });
  } catch (err) {
    console.warn("[share] replay", err);
    player = null;
  }
  if (!player && root) root.hidden = true;
  /* With a replay, the words at rest go (the owner's decision of
     14 November 2026): the replay just below shows the same words, cut
     where the typist stopped (replay.js reachedText). The block stays
     in the page, hidden, so its id still answers; a link with no
     replay keeps it. */
  if (player) {
    for (const el of [byRole("text"), byRole("text-label")]) if (el) el.hidden = true;
  }

  /* The per-second chart, the character counts and the word strip,
     read off the same log the player replays, against the same text
     and under the same seven settings. Drawn at once rather than
     after the replay has played, because most people never press
     Play. The length is the log's own unless the clock ended the run
     (runMsFor above). The case-folding locale is the word list's, as
     the engine had it: the query names a list only for the word-stream
     modes, which are exactly the modes the engine folded by it. */
  try {
    if (log && log.entries && replayText) {
      mountRunDetail($("#tt-run-detail"), {
        keylog: log.entries,
        target: typedText,
        /* Read exactly as the numbers above are. */
        ...readingOf(model, log.entries, prefs),
        choices: runChoices(),
        onChoice: keepRunChoices,
      });
    }
  } catch (err) {
    console.warn("[share] run detail", err);
  }

  /* "Type this test": offered whenever the words are here, which is
     every link whose text travelled or names a public piece. The module
     (the typing engine, the recorder) is imported on the press, so a
     visitor who only looks costs nothing. Their run is the ghost when
     the link carries it. */
  const typeBtn = $("#tt-type-this");
  const ghostRoot = $("#tt-ghost");
  const body = $("#tt-shared-body");
  const actions = $("#tt-shared-actions");
  let ghost = null;
  /* `name`: the typist's handle, once the account service has vouched for
     the run (below), so the race's comparison names them (release 41b);
     until then they are "they". */
  const ghostRun = { model, entries: log ? log.entries : [], target: typedText, prefs, mods: modsCode, name: "" };
  const canType = !!(typeBtn && ghostRoot && typedText
    && testFromLink({ model, target: typedText, entries: ghostRun.entries }));
  /* The blocks under the test step aside while it is in use. By style
     as well as by attribute: the actions row is a flex box, and a class
     that sets display wins over [hidden]. */
  const stepAside = (on) => {
    for (const el of [body, actions]) {
      if (!el) continue;
      el.hidden = on;
      el.style.display = on ? "none" : "";
    }
    if (player && on) player.pause();
  };
  if (canType) {
    typeBtn.hidden = false;
    if (tryLink) tryLink.hidden = true;
    typeBtn.addEventListener("click", async () => {
      try {
        const m = await import("../share/ghost.js");
        if (!ghost || ghost.destroyed) {
          ghost = m.mountGhost({ root: ghostRoot, run: ghostRun, onDone: () => { stepAside(false); try { typeBtn.focus(); } catch {} } });
        }
        if (!ghost) return;
        stepAside(true);
        ghost.start();
      } catch (err) {
        console.warn("[share] type this test", err);
      }
    });
    /* Race, from a board's entry (release 37; plans/boards.md, Q4):
       the address asks for the race to start at once. */
    if (params.get("race") === "1") typeBtn.click();
  }
  window.__ttGhost = {
    available: canType,
    open: () => { if (typeBtn && !typeBtn.hidden) typeBtn.click(); return canType; },
    get ghost() { return ghost; },
    state: () => (ghost ? ghost.state() : { ready: false, available: canType }),
  };

  /* Whose run it is, with their picture and Follow, when the link names
     a handle (builds with accounts only; social/run-by.js). Otherwise the
     picture alone, when the link carries one (release 41b), in both
     builds: a run shared signed out, or without a name. */
  if (byShown) {
    /* Does the account service keep this very run under this name? Asked
       only of a link that says where it is kept (Watch on a public
       page), and never for one typed under settings a board's run cannot
       have. */
    const vouched = modsCode ? Promise.resolve(null) : vouchedRun({ by: model.by, kept: keptRunOf(frag), log, target: replayText, mask: Number(frag && frag.get("o")) || 0 });
    vouched.then((v) => {
      if (!v) return;
      const h = $("#tt-shared-heading");
      if (h) h.textContent = `${model.by} typed this`;
      const line = $("#tt-shared-unchecked");
      if (line) line.hidden = true;
      ghostRun.name = model.by;
      paintNumbers({ ...model, ...(facts || {}), ...v });
    }).catch(() => {});
    import("../social/run-by.js").then((m) => m.mountRunBy(model.by, RUN_PIC, model, vouched.then((v) => !!v, () => false))).catch(() => {});
  }
  else if (RUN_PIC) {
    const disc = $("#tt-shared-pic");
    if (disc) import("../social/person.js").then((m) => { m.fillDisc(disc, "", RUN_PIC); disc.hidden = false; }).catch(() => {});
  }

  /* The namespace the /r/ gate drives, and the shape D2 reserved.
     Every method is safe to call when there is no player: a link with
     no replay answers "no" rather than throwing. */
  window.__ttReplay = {
    version: 1,
    ready: !!player,
    entries: log ? log.entries : null,
    quantum: log ? log.quantum : null,
    prefs,
    text: fragText || null,
    target: replayText || null,
    typed: typedText || null,
    model,
    root,
    playButton,
    player,
    play: (speed) => (player ? player.play(speed) : false),
    pause: () => (player ? player.pause() : false),
    seek: (k) => (player ? player.seek(k) : -1),
    restart: () => (player ? player.restart() : false),
    setSpeed: (s) => (player ? player.setSpeed(s) : 1),
    state: () => (player ? player.state() : {
      ready: false, playing: false, index: 0,
      total: log ? log.entries.length : 0, finished: false,
    }),
  };
}

export default boot;
