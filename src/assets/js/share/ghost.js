/* "Type this test", on /r/: the same test the sharer typed, with their
   run as a ghost cursor (plans/app.md, 6b and decision 25).

   What the viewer types against is exactly what the sharer typed
   against: the words came in the link (or, for a quote, a poem, a
   parable, an idiom or a book page, from the public file its id names),
   so the punctuation and numbers are the sharer's too, and the mode and
   length come from the link's numbers. The viewer's own settings decide
   how their keys are judged, as they do on the practice page: it is the
   viewer's run.

   The ghost is the sharer's keystroke log played through the real
   engine, headless, on the viewer's clock (share/replay.js HeadlessRun,
   the same options and the same delivery the replay player uses). It
   starts with the viewer's first key, stops while the viewer pauses,
   and is drawn as a second, fainter cursor at the character the
   sharer's cursor was on at that moment, mistakes and backspaces
   included. Nothing about it is recorded.

   A finished run is the viewer's own. It is saved to the viewer's
   profile the way the home page saves its sprint (recordSession, then
   the keystrokes to this device's replay store), with the viewer's
   numbers, the viewer's keys and the viewer's settings. Nothing of the
   sharer's goes in: not their numbers, not their log, not their date.
   It sets no personal best: the text came in a link, and a link can
   carry any text (the owner's decision of 1 November 2026).

   This page loads no third-party script (r.njk sets noThirdPartyScripts)
   and this file adds none. It makes no request of its own; the text is
   already here. The one exception is pressed on purpose: "Tell
   <handle>" at the end, in a build with accounts (_mountTell). */

import { tapKeys } from "../keyboards/touch-choice.js";
import { unmountVirtualKeyboard, highlightNextKey } from "../engine/virtual-keyboard.js";
import { readLog } from "../engine/active-time.js";
import { FLAG_WPM } from "../engine/limits.js";
import { reportService, reportTime, preloadTotals, markRunPoints } from "../service-report.js";
import { TypingEngine, isMobileLike } from "../engine/typing-engine.js";
import { loadReference } from "../engine/skill-ref.js";
import { listLanguage, trackId } from "../engine/skill.js";
import { localeForList } from "../engine/case-fold.js";
import { AdaptiveModel } from "../engine/adaptive.js";
import { recordSession } from "../engine/session-recorder.js";
import { noteModelLoaded } from "../engine/model-seen.js";
import { charStats, netWpm } from "../engine/metrics.js";
import { errorKinds } from "../engine/error-kinds.js";
import { textHash } from "../engine/replay-store.js";
import { getActive, testConfig, physicalKeyboardOn, NO_ROOM_MESSAGE } from "../profiles.js";
import { attachTestReader, readAloudLevel } from "../a11y/test-reader.js";
import { prefsMask } from "./codec.js";
import { speedUnit, speedValue, speedNumber } from "../util/speed-unit.js";
import { lookTokens, readableAccent, highlightOf } from "../util/text-look.js";
import { reducedMotion } from "../util/motion.js";
import { setSoundPrefs, soundPrefsOf, playKey, playMistake } from "../engine/sounds.js";
import { HeadlessRun, reachTimes } from "./replay.js";
import { runLinesUp } from "../engine/word-line.js";
import { saveRunReplay } from "./session-link.js";
import { wireResultShare } from "./result-link.js";
import { testFromLink, testLabel, TIMED } from "./run-link.js";
import { ruleWord, scopeRules, failRulesApply, ruleGroupNoun, wordCount } from "../engine/test-rules.js";
import { cursorLook, applyCursorLook, rendererCursor } from "../util/cursor-look.js";
import { decodeMods, encodeMods, modsNote, layoutFor } from "../engine/modifiers.js";
import { createEmulator } from "../engine/layout-emulation.js";
import { LAYOUT_LIST, fingerForKey } from "../engine/layouts.js";
import { paintView, startMemory, stopMemory, needsWordMarks } from "../pages/practice-mods.js";
import { wholeAccuracy } from "../util/number-look.js";
/* The shape every generated handle has (share/share-handle.js). */
const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

/* Which public piece a `src` names, as the practice page's state names
   it, so the viewer's run is filed against the same quote or book page
   and its own share link names it the same way. */
function stateForSrc(src) {
  if (!src) return {};
  const kind = { q: "quote", id: "idiom", po: "poem", pa: "parable" }[src.prefix];
  if (kind) return { _customMeta: { kind, sourceId: src.id } };
  if (src.prefix === "bk") {
    const [slug, a, b] = src.parts || [];
    if (a === "p") return { bookSlug: slug, bookCh: 0, bookParaId: b };
    return { bookSlug: slug, bookCh: Number(a) || 0, bookPage: Number(b) || 0 };
  }
  return {};
}

const CSS = `
.ghost-run{margin:var(--space-5) 0 0}
.ghost-run[hidden]{display:none}
.ghost-run__head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--space-2) var(--space-4)}
.ghost-run__title{margin:0;font-size:var(--fs-500)}
.ghost-run__title:focus{outline:none}
.ghost-run__test{margin:0;color:var(--fg-2);font-size:var(--fs-200)}
.ghost-run__bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-3);margin-top:var(--space-3)}
.ghost-run__them{display:flex;align-items:baseline;gap:.4rem;color:var(--fg-2);font-size:var(--fs-200)}
.ghost-run__them strong{font-size:var(--fs-400);color:var(--fg-1);font-variant-numeric:tabular-nums}
.ghost-run__key{display:inline-block;width:2px;height:1em;vertical-align:-.15em;background:color-mix(in oklab, var(--fg-0) 35%, transparent)}
.ghost-run__key--you{background:var(--fg-0)}
.ghost-run .tt-stage{margin:var(--space-3) 0 0;padding:var(--space-4);background:var(--bg-1);border-radius:var(--radius);min-height:6em}
.ghost-run__hint{max-width:none;margin:var(--space-2) 0 0;font-size:var(--fs-200);color:var(--fg-2)}
.ghost-run__actions{display:flex;flex-wrap:wrap;gap:var(--space-2);margin-top:var(--space-3)}
.tt-ghost-caret{position:absolute;left:0;top:0;width:2px;height:var(--tt-gh, 1.2em);margin-top:var(--tt-gt, 0em);background:color-mix(in oklab, var(--fg-0) 35%, transparent);pointer-events:none;z-index:0;opacity:0;will-change:transform;border-radius:1px}
.tt-ghost-caret[data-on="true"]{opacity:1}
.tt-ghost-caret[data-wrong="true"]{background:color-mix(in oklab, var(--bad) 55%, transparent)}
.ghost-vs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-3);margin-top:var(--space-4)}
.ghost-vs__side{padding:var(--space-4);background:var(--bg-1);border-radius:var(--radius)}
.ghost-vs__who{margin:0;font-size:var(--fs-200);font-weight:600;color:var(--fg-2)}
.ghost-vs__wpm{margin:var(--space-1) 0 0;font-size:min(var(--fs-800), 7vw);font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
.ghost-vs__wpm small{font-size:var(--fs-300);font-weight:400;color:var(--fg-2);margin-left:.3rem}
.ghost-vs__row{margin:var(--space-2) 0 0;color:var(--fg-1);font-size:var(--fs-200);font-variant-numeric:tabular-nums}
.ghost-vs__side--ahead .ghost-vs__who::after{content:" · faster";color:var(--fg-0)}
.ghost-where{margin-top:var(--space-4)}
.ghost-where__title{margin:0;font-size:var(--fs-300)}
.ghost-where__sum{max-width:none;margin:var(--space-1) 0 var(--space-2);color:var(--fg-1);font-size:var(--fs-200)}
.ghost-where__words{display:flex;flex-wrap:wrap;gap:.35rem;margin:0;padding:0;list-style:none;font-family:var(--font-mono);font-size:var(--fs-200)}
.ghost-where__word{padding:.15rem .4rem;border-radius:var(--radius-sm);background:var(--bg-1);color:var(--fg-2)}
.ghost-where__word--you{background:var(--fg-0);color:var(--bg-0)}
.ghost-where__word--them{background:transparent;color:var(--fg-0);box-shadow:inset 0 0 0 1.5px var(--fg-1)}
.ghost-where__legend{display:flex;flex-wrap:wrap;gap:var(--space-3);margin:var(--space-2) 0 0;color:var(--fg-2);font-size:var(--fs-200)}
.ghost-where__swatch{display:inline-block;width:.9em;height:.9em;border-radius:3px;vertical-align:-.1em;margin-right:.3rem}
.ghost-run__note{max-width:none;margin:var(--space-3) 0 0;color:var(--fg-2);font-size:var(--fs-200)}
@media (max-width:330px){.ghost-vs{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.ghost-run .tt-caret{animation:none}}
`;

function injectStyle(doc) {
  if (doc.getElementById("tt-ghost-style")) return;
  const el = doc.createElement("style");
  el.id = "tt-ghost-style";
  el.textContent = CSS;
  doc.head.appendChild(el);
}

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const secs = (ms) => {
  const s = Math.max(0, Number(ms) || 0) / 1000;
  return s < 9.95 ? `${Math.round(s * 10) / 10}s` : `${Math.round(s)}s`;
};

/* Where each typist was faster, word by word: for every word both of
   them finished, the time from reaching its first letter to reaching
   the space after it, read off each run's own log through the engine
   (replay.js reachTimes). */
export function fasterWhere(text, youReach, themReach) {
  const words = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    while (i < n && text[i] === " ") i++;
    if (i >= n) break;
    const s = i;
    while (i < n && text[i] !== " ") i++;
    words.push([s, i]);
  }
  let you = 0, them = 0;
  const out = words.map(([s, e]) => {
    const w = text.slice(s, e);
    const end = Math.min(n, e + (e < n ? 1 : 0));
    const yt = youReach[end] - youReach[s];
    const tt = themReach[end] - themReach[s];
    if (!Number.isFinite(yt) || !Number.isFinite(tt)) return { w, who: "", you: yt, them: tt };
    const who = yt < tt ? "you" : tt < yt ? "them" : "tie";
    if (who === "you") you++;
    else if (who === "them") them++;
    return { w, who, you: yt, them: tt };
  });
  return { words: out, you, them };
}

export class GhostTest {
  /* opts:
       root    the empty section on /r/ (#tt-ghost)
       run     { model, entries, target, prefs } from share/run-link.js,
               and `name`, the typist's handle when the page shows it
               (release 41b): the comparison names them where it can
       onDone  called when the viewer leaves the test */
  constructor(opts = {}) {
    this.root = opts.root;
    this.run = opts.run || {};
    /* Speeds show in the reader's own unit (util/speed-unit.js). */
    this.unit = speedUnit();
    this.onDone = typeof opts.onDone === "function" ? opts.onDone : () => {};
    this.test = testFromLink({ model: this.run.model, target: this.run.target, entries: this.run.entries });
    /* Who typed it, where the run names them; "they" otherwise. */
    this.name = typeof this.run.name === "string" && HANDLE_RE.test(this.run.name) ? this.run.name : "";
    this.sharerPrefs = this.run.prefs || {};
    /* The sharer's test modifiers, from the link (engine/modifiers.js):
       the words they changed are already the text; the view and the
       layout are drawn and read here as the practice page does. */
    this.mods = this.run.mods ? decodeMods(this.run.mods) : null;
    this.cycle = null;
    this.engine = null;
    this.ghost = null;
    this.reader = null;
    this.raf = null;
    this.result = null;
    this.saved = null;
    this.compare = null;
    this.destroyed = false;
    /* A race left with the page reports the typing it had. */
    this._hide = () => this._reportLeft();
    if (typeof addEventListener === "function") addEventListener("pagehide", this._hide);
    this.doc = (this.root && this.root.ownerDocument) || document;
    injectStyle(this.doc);
    /* A link can carry the text without the replay (a run too long for
       the link's budget, or a past run whose keystrokes this browser no
       longer kept). The test is still the same test; there is just no
       cursor to race, and the side-by-side uses the shared numbers. */
    this.hasGhost = Array.isArray(this.run.entries) && this.run.entries.length > 0;
    /* A race is over the text, never against the clock. A timed run's text
       is the words its typist had time for, so their cursor comes to the
       end of it at the bell; the same bell would stop whoever is behind
       in the middle of a word (the owner, December 25, 2026). */
    if (this.hasGhost && this.test && TIMED.has(this.test.mode)) this.test = { ...this.test, mode: "words", seconds: 0 };
    /* The sharer's whole run, once, for the side-by-side at the end. */
    if (this.hasGhost) {
      const full = new HeadlessRun({ entries: this.run.entries, text: this.test ? this.test.target : "", prefs: this.sharerPrefs, model: this.run.model });
      this.sharerResult = full.runToEnd();
      full.destroy();
    }
    if (!this.sharerResult) {
      const m = this.run.model || {};
      this.sharerResult = { wpm: Number(m.wpm) || 0, accuracy: m.acc == null ? 0 : Number(m.acc), ms: (Number(m.dur) || 0) * 1000 };
    }
    this._frame = () => this._tick();
  }

  // ------------------------------------------------------------ markup
  start() {
    if (this.destroyed || !this.test) return false;
    /* A race begun again counts the typing it had (release 311). */
    this._reportLeft();
    this._teardownRun();
    this.result = null; this.saved = null; this.compare = null; this.ghostAtEnd = null;
    const label = testLabel(this.test);
    this.root.hidden = false;
    this.root.innerHTML = `
      <div class="ghost-run__head">
        <h2 class="ghost-run__title" id="tt-ghost-heading" tabindex="-1">Type this test</h2>
        <p class="ghost-run__test">${esc(label)}${this.mods ? `, ${esc(modsNote(this.mods))}` : ""}, the same text ${esc(this.name || "they")} typed</p>
      </div>
      <div class="ghost-run__bar">
        <div class="live-stats" data-ghost-live aria-live="off" aria-label="Your live stats">
          <div class="live-stats__metric"><span class="live-stats__value tabular" data-live="wpm">0</span><span class="live-stats__label">${this.unit}</span></div>
          <div class="live-stats__metric"><span class="live-stats__value tabular"><span data-live="acc">100</span><span class="live-stats__suffix">%</span></span><span class="live-stats__label">accuracy</span></div>
          <div class="live-stats__metric"><span class="live-stats__value tabular" data-live="time">0</span><span class="live-stats__label" data-live-label="time">seconds left</span></div>
        </div>
        ${this.hasGhost ? `<p class="ghost-run__them" data-ghost-them><span class="ghost-run__key" aria-hidden="true"></span>${this.name ? `${esc(this.name)}'s cursor` : "Their cursor"} <strong data-ghost-them-wpm>0</strong> ${this.unit}</p>` : ""}
      </div>
      <div class="tt-stage" data-ghost-stage data-mode="${esc(this.test.mode)}" data-state="idle" data-focused="false">
        <input class="tt-input" id="tt-ghost-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
               inputmode="text" enterkeyhint="done" aria-label="Typing input" aria-autocomplete="none"
               data-form-type="other" data-1p-ignore="" data-lpignore="true" data-bwignore="true">
        <p class="tt-restart-prompt" role="status"></p>
        <p class="tt-focus-prompt"><span class="tt-focus-prompt__click">Click or press a key to start</span><span class="tt-focus-prompt__tap">Tap here to start typing</span></p>
        <div class="tt-text tt-text--full" data-ghost-surface aria-live="off"></div>
        <p class="tt-stage__hint" data-ghost-hint aria-live="polite"></p>
      </div>
      <p class="ghost-run__hint">${this.hasGhost
        ? "The faint cursor is theirs. It starts with your first key and moves as theirs did, mistakes and all. Esc ends the test."
        : "Their link carries the text but not the replay, so there is no cursor of theirs to race. Esc ends the test."}</p>
      <div class="ghost-run__actions">
        <button type="button" class="btn" data-ghost-restart>Start over</button>
        <button type="button" class="btn" data-ghost-leave>Back to their run</button>
      </div>
    `;
    this.stage = this.root.querySelector("[data-ghost-stage]");
    this.surface = this.root.querySelector("[data-ghost-surface]");
    this.input = this.root.querySelector("#tt-ghost-input");
    this.liveEl = this.root.querySelector("[data-ghost-live]");
    this.hintEl = this.root.querySelector("[data-ghost-hint]");
    this.themWpmEl = this.root.querySelector("[data-ghost-them-wpm]");
    this.root.querySelector("[data-ghost-restart]").addEventListener("click", () => this.start());
    this.root.querySelector("[data-ghost-leave]").addEventListener("click", () => this.leave());
    preloadTotals();
    this._buildEngine();
    this.root.scrollIntoView({ block: "start", behavior: "auto" });
    return true;
  }

  _buildEngine() {
    const profile = getActive() || {};
    const prefs = profile.preferences || {};
    const settings = profile.settings || {};
    /* Type this test is practice (engine/test-rules.js): difficulty and
       the minimums apply to it only when the viewer has added it. */
    const tc = testConfig(profile);
    const cfg = scopeRules(tc, "shared", tc.failRulesAlso);
    this.failRulesOn = failRulesApply("shared", tc.failRulesAlso);
    const layout = settings.layout || "qwerty";
    this.layout = layout;
    this.model = new AdaptiveModel(profile, { layout });
    noteModelLoaded(this.model);
    this.profileId = profile && profile.id;
    /* The settings that change what a key MEANS, as this engine runs
       them: the viewer's, read the way the practice page reads them. */
    this.viewerPrefs = {
      stopOnError: cfg.stopOnError === "letter" || settings.freedom === false ? "letter" : cfg.stopOnError === "word" ? "word" : "off",
      /* Not in a link's mask, but the comparison replays the viewer's
         own run, so it needs every setting that run was typed with. */
      deleteOnError: cfg.deleteOnError,
      forgiveErrors: !!prefs.forgiveErrors,
      ignoreCapitalization: !!prefs.ignoreCapitalization,
      skipPunctuation: !!prefs.skipPunctuation,
      lazyMode: cfg.lazyMode,
      strictSpace: cfg.strictSpace,
    };
    /* The viewer's rule level, kept with the run (engine/test-rules.js). */
    this.viewerRule = ruleWord({ ...this.viewerPrefs, difficulty: cfg.difficulty, oppositeShift: cfg.oppositeShift });
    /* Stop on error, Letter, outranks the two assists that would carry
       the cursor past a wrong letter, as on the practice page
       (practice-boot.js, runConfig). */
    if (this.viewerPrefs.stopOnError === "letter" || cfg.deleteOnError !== "off") {
      this.viewerPrefs.forgiveErrors = false;
    }
    const t = this.test;
    const lang = this.run.model && this.run.model.lang;
    this.ghost = new HeadlessRun({ entries: this.run.entries, text: t.target, prefs: this.sharerPrefs, model: this.run.model });
    /* The viewer's own look and sound for a test of their own, as the
       practice page has them: how the text looks (util/text-look.js,
       tokens the stylesheet reads on the stage), the key sounds and the
       error sound. */
    const look = lookTokens(prefs);
    if (look) this.stage.setAttribute("data-look", look); else this.stage.removeAttribute("data-look");
    if (prefs.colorfulWords === true) {
      const cs = getComputedStyle(this.doc.documentElement);
      const v = (k) => cs.getPropertyValue(k).trim();
      const c = readableAccent(v("--accent"), v("--fg-0"), [v("--bg-0"), v("--bg-2")]);
      if (c) this.stage.style.setProperty("--tt-colorful", c);
    }
    setSoundPrefs(soundPrefsOf(prefs));
    const mods = this.mods ? this.mods.on : [];
    paintView(this.surface, mods, this.mods);
    this.cycle = mods.includes("layouts") ? { words: 0, at: 0, layout: layoutFor(this.mods, 0, 0) || layout } : null;
    if (this.cycle) this.layout = this.cycle.layout;
    this.caret = this.doc.createElement("span");
    this.caret.className = "tt-ghost-caret";
    this.caret.setAttribute("aria-hidden", "true");
    /* Every key of the run, for the level (engine/skill.js): a run typed
       from a link is practice, and practice counts toward it. The
       reference its XP is read against is fetched now, so it is in hand
       when the run is saved. */
    this.presses = [];
    loadReference(listLanguage(lang) || "en");
    /* And the one the viewer's track is read in now, which a run on
       another list does not change (engine/skill.js, the language typed
       most on a track). */
    {
      const p = getActive();
      const tr = p && p.skill && p.skill.tracks && p.skill.tracks[trackId(this.layout, isMobileLike() && !physicalKeyboardOn() ? "touch" : "keyboard")];
      if (tr && tr.lang) loadReference(tr.lang);
    }
    /* The keys to tap, on a phone or a tablet (keyboards/touch-choice.js). */
    const tapped = this.tapped = tapKeys(this.input, String(t.target || ""));
    this.engine = new TypingEngine({
      host: this.stage,
      inputEl: this.input,
      textEl: this.surface,
      liveEl: this.liveEl,
      hintEl: this.hintEl,
      /* The reader's own speed unit, as on the practice page. */
      speedUnit: this.unit,
      mode: t.mode,
      durationSec: TIMED.has(t.mode) ? t.seconds : 30,
      words: t.words || 1,
      freedom: this.viewerPrefs.stopOnError !== "letter",
      stopOnError: cfg.stopOnError,
      difficulty: cfg.difficulty,
      minWpm: cfg.minWpm,
      minAcc: cfg.minAcc,
      minBurst: cfg.minBurst,
      confidenceMode: cfg.confidenceMode,
      lazyMode: cfg.lazyMode,
      strictSpace: cfg.strictSpace,
      blindMode: cfg.blindMode,
      indicateTypos: cfg.indicateTypos,
      quickRestart: () => testConfig(getActive() || profile).quickRestart,
      caret: settings.caret || "line",
      /* Your own cursor (Settings > Text and cursor > Cursor), as on the practice page. */
      cursor: rendererCursor(cursorLook(prefs, settings)),
      /* And your own Finished words: these are your keys. */
      wordEffect: prefs.wordEffect || "keep",
      wordEffectOn: prefs.wordEffectOn || "word",
      /* The viewer's run lines up at each space unless they chose Strict
         matching; the sharer's cursor moves by the rule of its own log. */
      lineUp: runLinesUp({ strict: cfg.strictMatching }),
      forgiveErrors: this.viewerPrefs.forgiveErrors,
      ignoreCapitalization: this.viewerPrefs.ignoreCapitalization,
      skipPunctuation: this.viewerPrefs.skipPunctuation,
      locale: localeForList(lang),
      autoScroll: prefs.autoScroll !== false,
      physicalKeyboard: () => physicalKeyboardOn() || tapped,
      markWord: highlightOf(prefs.highlightWord) !== "off" || needsWordMarks(mods),
      /* The viewer's input extras, as on the practice page: these are
         the viewer's keys (typing-engine.js). */
      oppositeShift: cfg.oppositeShift,
      handOf: (ch) => { const f = fingerForKey(ch, this.layout); return f ? f.charAt(0) : null; },
      deleteOnError: cfg.deleteOnError,
      reportEvery: prefs.reportFrequency || "word",
      adaptive: { onChar: (prev, ch, ok, ms, prev2) => {
        this.model.record(prev, ch, ok, ms, prev2);
        if (typeof ch === "string" && ch.length === 1 && this.presses.length < 20000) this.presses.push({ prev: typeof prev === "string" && prev.length === 1 ? prev : null, ch, ok: !!ok, ms });
      }, onKey: (ch, ok) => {
        if (ok) playKey(); else playMistake();
        if (this.cycle && this.mods.every) requestAnimationFrame(() => this._cycleStep());
      } },
      ...(this.cycle ? { emulateKey: createEmulator({ getLayoutId: () => this.cycle.layout, isEnabled: () => true }).translate } : {}),
      onTick: () => {
        if (this.tapped && this.engine) highlightNextKey(this.engine.targetArr[this.engine.cursor] ?? null);
        /* Zen has no end of its own, and a timed test here has no more
           words than the ones they typed: the text's end is the end of
           the run (owner, December 19, 2026: a timed race against a past
           run went on to the clock with the text all typed). */
        const e = this.engine;
        if (e && (e.mode === "zen" || TIMED.has(e.mode)) && e.running && e.cursor >= e.targetArr.length) e.finish();
      },
      onFinish: (res) => this._onFinish(res),
      onRestart: () => this.start(),
      onEscape: () => {
        const e = this.engine;
        if (!e) return;
        const st = this.stage.dataset.state;
        if (st !== "running" && st !== "ready") return;
        if (e.startTs === 0) e.startTs = performance.now();
        if (e._pauseAt) e.resumeTimer();
        e._stopped = true;
        e.finish();
      },
    });
    this.engine.start(t.target);
    applyCursorLook(this.stage, cursorLook(prefs, settings));
    if (prefs.wordEffect && prefs.wordEffect !== "keep") this.stage.setAttribute("data-word-fx", prefs.wordEffect);
    else this.stage.removeAttribute("data-word-fx");
    if (mods.includes("memory")) startMemory(this.surface, wordCount(t.target));
    this.engine.renderer.container.appendChild(this.caret);
    this.reader = attachTestReader(this.engine, {
      host: this.stage, input: this.input, label: "Type this test",
      level: readAloudLevel(prefs),
    });
    if (!this.engine.softKeyboardOnly()) this.engine.setHint(this.hasGhost ? "Start typing. Their cursor starts with your first key." : "Start typing.");
    this.raf = requestAnimationFrame(this._frame);
  }

  /* Layout cycling: the next layout once the cursor has passed enough
     words (only ever forward), as the practice page has it. */
  _cycleStep() {
    const e = this.engine;
    if (!this.cycle || !e) return;
    const cur = Number(e.cursor) || 0;
    if (cur <= this.cycle.at) return;
    const arr = e.targetArr || [];
    for (let i = this.cycle.at; i < cur && i < arr.length; i++) if (arr[i] === " ") this.cycle.words++;
    this.cycle.at = cur;
    const next = layoutFor(this.mods, this.cycle.words, 0);
    if (next && next !== this.cycle.layout) {
      this.cycle.layout = next;
      const name = (LAYOUT_LIST.find((l) => l.id === next) || {}).name || next;
      if (this.reader) this.reader.describe(`Layout now ${name}.`);
    }
  }

  // ------------------------------------------------------------- ghost
  /* The viewer's run time: what the engine's own live numbers use, so
     the ghost and the timer agree about how much time has passed, a
     pause included. */
  elapsed() {
    const e = this.engine;
    if (!e || !e.startTs) return 0;
    return Math.max(0, (e._pauseAt || e.now()) - e.startTs);
  }

  _tick() {
    this.raf = null;
    if (this.destroyed || !this.engine) return;
    const e = this.engine;
    if (this.hasGhost && e.running && e.startTs) {
      const t = this.elapsed();
      this.ghost.advanceTo(t);
      this._place();
      const w = t > 0 ? netWpm(this.ghost.engine ? this.ghost.engine.correctChars : 0, Math.min(t, this.ghost.duration || t)) : 0;
      if (this.themWpmEl) { const v = speedValue(w, this.unit); if (this.themWpmEl.textContent !== v) this.themWpmEl.textContent = v; }
    }
    if (!e.finished) this.raf = requestAnimationFrame(this._frame);
  }

  /* One transform on one element, from the renderer's position cache,
     the way the pace caret does it (engine/pace-caret.js says why). */
  _place() {
    const r = this.engine && this.engine.renderer;
    if (!r || !r._pos) return;
    const n = r.chars.length;
    if (!n) return;
    const i = Math.min(this.ghost.cursor, n);
    if (r._dirty || Math.min(i, n - 1) >= r._posCount) return;
    let at = Math.min(i, n - 1);
    /* With less motion nothing glides: the ghost stands at the start of
       its word until it reaches the next one (plans/motion-2.md, fault 9). */
    if (i < n && reducedMotion()) {
      const a = this.engine.targetArr;
      while (at > 0 && a[at - 1] !== " " && a[at - 1] !== "\n") at--;
    }
    const k = at * 4;
    const x = r._pos[k] + (i >= n ? r._pos[k + 2] : 0);
    const y = r._pos[k + 1];
    let left = (r._innerOffX || 0) + x;
    let top = (r._innerOffY || 0) + y;
    if (r.container.classList.contains("tt-text--tape")) left -= (r._tapeShift || 0);
    else top -= (r.scrollPx || 0);
    this.caret.style.transform = `translate(${left}px, ${top}px)`;
    this.caret.dataset.on = "true";
    this.caret.dataset.wrong = this.ghost.lastWrong && this.ghost.lastKind === "char" ? "true" : "false";
    this.caret.dataset.index = String(i);
  }

  // ------------------------------------------------------------ finish
  _onFinish(res) {
    if (this.tapped) unmountVirtualKeyboard();
    this.tapped = false;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    /* The ghost stands where the sharer was at the moment the viewer
       finished. */
    if (this.hasGhost) { this.ghost.advanceTo(this.elapsed()); this._place(); }
    this.ghostAtEnd = { idx: this.ghost.idx, cursor: this.ghost.cursor, clock: Math.round(this.ghost.clock) };
    if (this.reader) this.reader.finish(res);
    res.lang = (this.run.model && this.run.model.lang) || null;
    res.layout = this.layout;
    stopMemory();
    /* The modifiers the viewer typed under, the sharer's. */
    if (this.mods) res.mods = encodeMods(this.mods);
    this.result = res;
    if (res.failed) {
      /* A race ended with Esc, or broken by a rule, counts the typing it
         had: to Service and site totals, never to a record. */
      this._reportLeft(res.keylog || (this.engine && this.engine.keylog));
      this._paintFailed(res);
      return;
    }
    const state = this.state0();
    /* The text came in a link, and a link can carry any text: the run
       is the viewer's own, saved like any other, and sets no personal
       best (engine/test-rules.js). */
    res.context = "link";
    res.rule = this.viewerRule || "standard";
    res.skillPresses = this.presses || [];
    res.touch = isMobileLike() && !physicalKeyboardOn();
    res.ime = !!res.ime && !res.touch;
    try { res.charStats = charStats(res.keylog, res.target, { ms: res.ms, prefs: this.viewerPrefs, locale: localeForList(res.lang) }); } catch {}
    try { res.errorKinds = errorKinds(res.keylog, res.target, { ms: res.ms, prefs: this.viewerPrefs, locale: localeForList(res.lang), layout: res.layout || undefined }); } catch {}
    /* One measure of time typing (release 311; engine/active-time.js):
       the run's active time for the totals, and its Service points. */
    try {
      const act = readLog(res.keylog);
      res.activeMs = act.ms;
      /* Once: what the race reports when it is begun again or left is
         not reported again, nor is a finished race. */
      if (this.engine) this.engine._svcDone = true;
      const got = reportService({ activeMs: act.ms, acc: res.accuracy, keys: res.chars, suspect: !!res.suspect, even: act.even, run: true, profileId: this.profileId || undefined });
      res._servicePts = got.b && !got.b.why ? got.b.points : 0;
      res._serviceLine = got.line;
      res._serviceText = got.text;
      reportTime(act.ms, { suspect: !!res.suspect, even: act.even });
    } catch {}
    let rec = null;
    try {
      rec = recordSession(res, this.model.serializeForSave(), {
        mode: state.mode,
        language: state.language,
        layout: this.layout,
        words: state.mode === "words" ? state.words : null,
        duration: TIMED.has(state.mode) ? state.duration : null,
        bookSlug: state.bookSlug || null,
        bookCh: state.bookSlug ? state.bookCh : null,
        bookPage: state.bookSlug ? state.bookPage : null,
        bookParaId: state.bookSlug ? state.bookParaId : null,
        own: state.mode === "custom",
        kind: state._customMeta ? state._customMeta.kind : null,
        sourceId: state._customMeta ? state._customMeta.sourceId : null,
        prefs: prefsMask(this.viewerPrefs),
        textHash: textHash(res.target),
      }, { profileId: this.profileId || undefined, modelOwner: this.profileId });
    } catch (err) {
      console.warn("[ghost] record", err);
      rec = null;
    }
    res._notSaved = !rec || rec.saved === false;
    res._meta = (rec && rec.meta) || {};
    this.saved = res._notSaved ? null : { id: rec.id };
    /* The race's points, kept with the run it saved (release 349). */
    if (!res._notSaved && res._servicePts != null) markRunPoints(rec.id, res._servicePts, this.profileId || undefined);
    if (!res._notSaved) saveRunReplay({ id: rec.id, state, result: res, prefs: this.viewerPrefs });
    this.compare = this._compare(res);
    this._paintResult(res, state);
    /* The engine's keyboard goes with its surface: a finished test must
       not go on pulling keys into an input that is no longer there. */
    this._teardownRun();
  }

  /* The practice page's `state`, as far as recording and sharing the
     viewer's run need one. */
  state0() {
    const m = this.run.model || {};
    const t = this.test;
    return Object.assign({
      mode: t.mode,
      language: m.lang || null,
      layout: this.layout,
      words: t.words,
      duration: TIMED.has(t.mode) ? t.seconds : null,
    }, stateForSrc(m.src));
  }

  _compare(res) {
    const text = this.test.target;
    const youReach = reachTimes({ entries: res.keylog, text, prefs: this.viewerPrefs, model: Object.assign({}, this.run.model, { mode: this.test.mode, dur: TIMED.has(this.test.mode) ? this.test.seconds : this.run.model.dur }) });
    const themReach = reachTimes({ entries: this.run.entries, text, prefs: this.sharerPrefs, model: this.run.model });
    const where = fasterWhere(text, youReach, themReach);
    const s = this.sharerResult || {};
    return {
      you: { wpm: speedNumber(res.wpm, this.unit), exact: Number(res.wpm) || 0, acc: Number(wholeAccuracy(res.accuracy)), ms: res.ms },
      them: { wpm: speedNumber(s.wpm || 0, this.unit), exact: Number(s.wpm) || 0, acc: Number(wholeAccuracy(s.accuracy || 0)), ms: s.ms || 0 },
      where,
    };
  }

  _paintFailed(res) {
    const why = res.failed && res.failed.reason === "short"
      ? "Too short to count, so it was not saved. Type a little more before you press Esc."
      : this.failRulesOn
        ? `This run broke one of your test rules, so it was not saved. You chose to have your difficulty and minimums apply to ${ruleGroupNoun("shared")}. Settings can change that.`
        : "This run broke one of your test rules, so it was not saved.";
    const hint = this.root.querySelector(".ghost-run__hint");
    if (hint) { hint.textContent = why; hint.setAttribute("role", "alert"); }
    this._teardownRun();
  }

  _paintResult(res, state) {
    const c = this.compare;
    const youAhead = c.you.wpm > c.them.wpm;
    const themAhead = c.them.wpm > c.you.wpm;
    const side = (who, d, ahead) => `
      <div class="ghost-vs__side${ahead ? " ghost-vs__side--ahead" : ""}" data-ghost-side="${who}">
        <p class="ghost-vs__who">${who === "you" ? "You" : esc(this.name || "Them")}</p>
        <p class="ghost-vs__wpm"><span data-ghost-wpm>${speedValue(d.exact, this.unit)}</span><small>${this.unit}</small></p>
        <p class="ghost-vs__row"><span data-ghost-acc>${d.acc}</span>% accuracy · ${esc(secs(d.ms))}</p>
      </div>`;
    const w = c.where;
    const chips = w.words.map((x) => {
      const title = x.who ? `${x.w}: you ${secs(x.you)}, ${this.name || "them"} ${secs(x.them)}` : `${x.w}: not finished by both of you`;
      return `<li class="ghost-where__word${x.who === "you" ? " ghost-where__word--you" : x.who === "them" ? " ghost-where__word--them" : ""}" title="${esc(title)}"><span class="visually-hidden">${esc(title)}</span><span aria-hidden="true">${esc(x.w)}</span></li>`;
    }).join("");
    const counted = w.you + w.them;
    const sum = counted
      ? `You were faster on ${w.you} of the ${w.words.filter((x) => x.who).length} words you both finished, and ${this.name || "they"} on ${w.them}.`
      : "You did not both finish any word, so there is nothing to compare word by word.";
    const savedLine = res._notSaved ? NO_ROOM_MESSAGE : "Saved to your profile, as your own run. Its text came from a link, so it sets no personal best.";
    this.root.innerHTML = `
      <div class="ghost-run__head">
        <h2 class="ghost-run__title" id="tt-ghost-heading" tabindex="-1">${youAhead ? "You were faster" : themAhead ? (this.name ? `${esc(this.name)} was faster` : "They were faster") : "Dead even"}</h2>
        <p class="ghost-run__test">${esc(testLabel(this.test))}, the same text</p>
      </div>
      <div class="ghost-vs" data-ghost-vs>
        ${side("you", c.you, youAhead)}
        ${side("them", c.them, themAhead)}
      </div>
      <div class="ghost-where" data-ghost-where>
        <h3 class="ghost-where__title">Where each of you was faster</h3>
        <p class="ghost-where__sum">${esc(sum)}</p>
        <ul class="ghost-where__words">${chips}</ul>
        <p class="ghost-where__legend"><span><span class="ghost-where__swatch" style="background:var(--fg-0)"></span>you were faster</span><span><span class="ghost-where__swatch" style="box-shadow:inset 0 0 0 1.5px var(--fg-1)"></span>${this.name ? `${esc(this.name)} was faster` : "they were faster"}</span></p>
      </div>
      <p class="ghost-run__note" data-ghost-saved${res._notSaved ? ' role="alert"' : ""}>${esc(savedLine)}</p>
      ${res._serviceText ? `<p class="ghost-run__note" id="tt-service-points">${esc(res._serviceText)}</p>` : ""}
      ${res._serviceLine ? `<p class="ghost-run__note" id="tt-service">${esc(res._serviceLine)}</p>` : ""}
      <div class="ghost-run__actions">
        <button type="button" class="btn btn--primary" data-ghost-again data-start-key>Type it again</button>
        ${res._notSaved ? "" : `<button type="button" class="btn" id="tt-ghost-share" data-share data-share-kind="result" data-share-surface="share-landing">Share your run</button>`}
        <button type="button" class="btn" data-ghost-leave>Back to their run</button>
      </div>
    `;
    this.root.querySelector("[data-ghost-again]").addEventListener("click", () => this.start());
    this.root.querySelector("[data-ghost-leave]").addEventListener("click", () => this.leave());
    /* The viewer's own link, built from the viewer's own run: the share
       button on the practice page's card, by the same one call. */
    const shareBtn = this.root.querySelector("#tt-ghost-share");
    if (shareBtn) wireResultShare(shareBtn, { result: res, state, profile: getActive(), prefs: this.viewerPrefs });
    this._mountTell(res);
    const h = this.root.querySelector("#tt-ghost-heading");
    try { h.focus({ preventScroll: true }); } catch {}
    this.root.scrollIntoView({ block: "start", behavior: "auto" });
  }

  /* "Tell <handle>" (release 35; plans/boards.md, R3 to R5): a race
     against a run that names its sharer may be told to them, by its
     racer, each time, and never without the press. Only in a build with
     accounts, only signed in (the session cache says so without a
     request), and never on your own run. What is sent is the two speeds
     and your accuracy; the sharer's inbox names you only if you are
     friends. Nothing is asked of the account service until the press. */
  _mountTell(res) {
    const by = this.run.model && this.run.model.by;
    if (!by || !HANDLE_RE.test(by) || res._notSaved || !document.querySelector('meta[name="gt-api"]')) return;
    /* The session cache is read through its module, loaded only here, so
       a build without accounts never fetches account code. */
    import("../auth/session.js").then(({ readSession }) => {
      const s = readSession();
      const me = s && s.user && s.user.handle;
      if (!me || me === by) return;
      /* The result may have been left while the module loaded. */
      if (this.result !== res || this.root.querySelector("[data-race-tell]")) return;
      this._tellButton(res, by);
    }).catch(() => {});
  }

  _tellButton(res, by) {
    const box = document.createElement("div");
    box.className = "race-tell";
    box.dataset.raceTell = "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.id = "tt-ghost-tell";
    btn.textContent = `Tell ${by}`;
    const note = document.createElement("p");
    note.className = "race-tell__note";
    note.id = "tt-ghost-tell-note";
    note.setAttribute("role", "status");
    note.textContent = "Sends them your speed and theirs.";
    box.append(btn, note);
    const actions = this.root.querySelector(".ghost-run__actions");
    if (actions) actions.after(box); else this.root.append(box);
    const c = this.compare;
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        const api = await import("../net/inbox-api.js");
        try {
          await api.tellRace({ to: by, wpm: Math.round(c.you.exact * 100) / 100, acc: Math.round((Number(res.accuracy) || 0) * 100) / 100, theirs: Math.round(c.them.exact * 100) / 100 });
          btn.remove();
          note.textContent = `Sent to ${by}.`;
        } catch (e) {
          btn.disabled = false;
          note.textContent = api.inboxErrorText(e);
        }
      } catch {
        btn.disabled = false;
        note.textContent = "That could not be sent. Try again.";
      }
    });
  }

  // ------------------------------------------------------------ leave
  leave() {
    this._reportLeft();
    this._teardownRun();
    this.root.hidden = true;
    this.root.innerHTML = "";
    this.onDone();
  }

  /* The typing of a race that ends as no result (release 311): begun
     again, left (Back to their run), ended before its end, or left with
     the page. Its active time since its first key goes to Service and to
     site totals, as a finished race's does, by the same rule
     (service-report.js). Once for an engine: `_svcDone` is set here and
     when a finished race reports, so no path counts a race twice. `log`
     is a finished engine's keylog (a race ended with Esc); a race still
     going is read from the engine. */
  _reportLeft(log) {
    const e = this.engine;
    if (!e || e._svcDone || !e.startTs) return null;
    if (!log && !(e.running && !e.finished)) return null;
    e._svcDone = true;
    try {
      const r = readLog(log || e.keylog);
      if (!(r.ms > 0)) return null;
      const keys = Math.max(0, Number(e.totalKeystrokes) || 0);
      const ok = Math.max(0, (Number(e.correctKeys) || 0) - (Number(e.autoCorrect) || 0));
      const acc = keys > 0 ? Math.max(0, Math.min(100, (ok / keys) * 100)) : 0;
      const secs = Math.max(0, Math.floor(((e._pauseAt || e.now()) - e.startTs) / 1000));
      const suspect = secs > 0 && ((Number(e.correctChars) || 0) / 5) / (secs / 60) > FLAG_WPM;
      reportService({ activeMs: r.ms, acc, keys, suspect, even: r.even, run: true, profileId: this.profileId || undefined });
      reportTime(r.ms, { suspect, even: r.even });
      return r.ms;
    } catch { return null; }
  }

  _teardownRun() {
    if (this.tapped) unmountVirtualKeyboard();
    this.tapped = false;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.reader && this.reader.detach) { try { this.reader.detach(); } catch {} }
    this.reader = null;
    if (this.engine) { try { this.engine.destroy(); } catch {} }
    this.engine = null;
    if (this.ghost) this.ghost.destroy();
    this.ghost = null;
  }

  destroy() {
    if (this.destroyed) return;
    this._reportLeft();
    this._teardownRun();
    if (typeof removeEventListener === "function") removeEventListener("pagehide", this._hide);
    this.destroyed = true;
  }

  /* What the gate reads. The glyph counts come from the DOM. */
  state() {
    const e = this.engine;
    const g = this.ghost;
    return {
      ready: !!this.test,
      active: !!e && !e.finished,
      running: !!(e && e.running),
      finished: !!this.result,
      failed: !!(this.result && this.result.failed),
      test: this.test ? { mode: this.test.mode, words: this.test.words, seconds: this.test.seconds, target: this.test.target } : null,
      elapsed: Math.round(this.elapsed()),
      ghostIndex: g ? g.idx : (this.ghostAtEnd ? this.ghostAtEnd.idx : null),
      ghostCursor: g ? g.cursor : (this.ghostAtEnd ? this.ghostAtEnd.cursor : null),
      ghostClock: g ? Math.round(g.clock) : (this.ghostAtEnd ? this.ghostAtEnd.clock : null),
      ghostWrong: g ? g.lastWrong : null,
      caretIndex: this.caret && this.caret.dataset.index != null ? Number(this.caret.dataset.index) : null,
      viewerCursor: e ? e.cursor : null,
      result: this.result ? {
        wpm: Math.round(this.result.wpm), accuracy: Number(wholeAccuracy(this.result.accuracy)),
        keylog: this.result.keylog ? this.result.keylog.length : 0, ms: this.result.ms,
      } : null,
      sharer: this.sharerResult ? { wpm: Math.round(this.sharerResult.wpm), accuracy: Number(wholeAccuracy(this.sharerResult.accuracy)) } : null,
      saved: this.saved,
      compare: this.compare ? { you: this.compare.you, them: this.compare.them, youFaster: this.compare.where.you, themFaster: this.compare.where.them } : null,
    };
  }
}

/* The one call /r/ makes. Null when the link has nothing to type. */
export function mountGhost(opts = {}) {
  if (!opts.root) return null;
  const g = new GhostTest(opts);
  return g.test ? g : null;
}

export default mountGhost;
