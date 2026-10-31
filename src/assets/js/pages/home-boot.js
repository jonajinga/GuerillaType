/* Home page boot. Three jobs:
     1. Animate the hero -- one-time fade-in-up + rotating accent word.
     2. Boot a slim TypingEngine in tape mode (15s sprint) so the
        visitor can jump straight into typing without leaving the home
        page.
     3. On finish, show an inline results popup with WPM / accuracy /
        chars and a row of next-action buttons (run-again, longer
        tape, tape-zen, switch mode). No redirect -- the visitor
        decides what's next without losing the home context. */

import { TypingEngine, SHORT_RUN_MESSAGE } from "../engine/typing-engine.js";
import { uniformText } from "../engine/wordpicker.js";
import { recordSession } from "../engine/session-recorder.js";
/* The home sprint is a real session: it lands in the profile, on the
   contribution grid and in Recent sessions on /stats/, so it gets the
   same link record and the same keystroke log as a run typed on
   /practice/. Without them its rows were the only ones on that page
   with no Share button. */
import { saveRunReplay } from "../share/session-link.js";
import { AdaptiveModel } from "../engine/adaptive.js";
import { textHash } from "../engine/replay-store.js";
import { prefsMask } from "../share/codec.js";
import { charStats } from "../engine/metrics.js";
import { getActive, physicalKeyboardOn, NO_ROOM_MESSAGE } from "../profiles.js";
import { Analytics } from "../analytics.js";
import { attachTestReader, readAloudLevel } from "../a11y/test-reader.js";

/* ── Hero animation ──────────────────────────────────────────────
   Trip the CSS fade-in-up by setting data-hero-title="ready", then run
   the accent word once through its six words and come to rest on the
   first. It used to change every four seconds for as long as the page
   was open, inside a live region, so a screen reader announced every
   change and nothing could stop it (WCAG 2.2.2 allows motion that
   ends within five seconds). Reduced-motion users get the static
   state with no rotation. */
(function initHeroAnimation() {
  const title = document.querySelector("[data-hero-title]");
  if (!title) return;
  requestAnimationFrame(() => { title.dataset.heroTitle = "ready"; });

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const word = title.querySelector("[data-rotor-word]");
  if (!word || reduced) return;

  const WORDS = ["better", "faster", "cleaner", "smoother", "sharper", "calmer"];
  const STEP_MS = 650;   // six changes back to "better": under four seconds in all
  /* It plays once, on the visitor's first movement, key or touch, not
     on load: nothing moves before somebody is there to see it, and a
     page read by a machine (Lighthouse's contrast check caught the word
     mid-fade, at 1.02:1) only ever sees "better". */
  const START = ["pointermove", "pointerdown", "keydown", "touchstart", "scroll"];
  const play = () => {
    START.forEach((t) => window.removeEventListener(t, play, true));
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      const next = WORDS[i % WORDS.length];
      word.style.opacity = "0";
      setTimeout(() => { word.textContent = next; word.style.opacity = "1"; }, 160);
      if (i >= WORDS.length) clearInterval(timer);
    }, STEP_MS);
  };
  START.forEach((t) => window.addEventListener(t, play, { capture: true, passive: true }));
})();

/* ── Tape sprint engine ──────────────────────────────────────── */
/* The hero button, the eyebrow counter and the page copy all promise
   15 seconds, so 15 is the sprint. One constant feeds the engine, the
   stored session and the analytics event.
   The engine option is `durationSec`, not `duration`: passing
   `duration` was silently ignored and every home sprint ran the
   engine's 30-second default while the results card, the session
   record and the share link all said 15. */
const SPRINT_SECONDS = 15;
const stage = document.getElementById("tt-stage");
const inputEl = document.getElementById("tt-input");
const textEl = document.getElementById("tt-text");
const hintEl = document.getElementById("tt-hint");
const liveEl = document.getElementById("home-typing-live");
const timerEl = document.getElementById("tt-progress-fill");
const resultsEl = document.getElementById("home-results");
const closeBtn = document.getElementById("home-results-close");
const againBtn = document.getElementById("home-results-again");

if (stage && inputEl && textEl && hintEl) {
  const profile = getActive();
  const layout = (profile.settings && profile.settings.layout) || "qwerty";
  const model = new AdaptiveModel(profile, { layout });

  let engine = null;
  let reader = null;

  function loadWords() {
    return fetch("/data/words/en-1k.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))));
  }

  function buildTarget(words) {
    // 80 random common words -- well over 15 seconds of typing at
    // any plausible speed, so the user never runs out of text mid-
    // sprint.
    return uniformText(words, 80);
  }

  function showResults(result) {
    if (!resultsEl) return;
    const wpm = Math.round(result.wpm || 0);
    const acc = Math.round(result.accuracy || 0);
    const chars = result.chars || result.correctChars || 0;
    const setVal = (sel, v) => {
      const el = resultsEl.querySelector(`[data-metric="${sel}"]`);
      if (el) el.textContent = v;
    };
    setVal("wpm", wpm);
    setVal("acc", acc + "%");
    setVal("chars", chars);
    /* The page markup has no slot for this, and needs none on every
       ordinary run: the line is added only when the browser refused to
       store the sprint (profiles.js NO_ROOM_MESSAGE), and removed again
       on the next one that saves. */
    let note = resultsEl.querySelector("[data-not-saved]");
    const why = result._notSaved ? NO_ROOM_MESSAGE
      : result.failed && result.failed.reason === "short" ? `Not saved. ${SHORT_RUN_MESSAGE}` : "";
    if (why) {
      if (!note) {
        note = document.createElement("p");
        note.className = "home-results__note";
        note.dataset.notSaved = "";
        note.setAttribute("role", "alert");
        const metrics = resultsEl.querySelector(".home-results__metrics");
        if (metrics) metrics.after(note); else resultsEl.appendChild(note);
      }
      note.textContent = why;
    } else if (note) {
      note.remove();
    }
    resultsEl.hidden = false;
    requestAnimationFrame(() => resultsEl.classList.add("home-results--open"));
  }

  function hideResults() {
    if (!resultsEl) return;
    resultsEl.classList.remove("home-results--open");
    setTimeout(() => { resultsEl.hidden = true; }, 220);
  }

  function startSprint(words) {
    const target = buildTarget(words);
    if (engine) {
      try { engine.start(target); } catch {}
      return;
    }
    const engineFreedom = !!(profile.settings && profile.settings.freedom !== false);
    engine = new TypingEngine({
      host: stage,
      inputEl,
      textEl,
      liveEl,
      hintEl,
      timerEl,
      mode: "tape",
      durationSec: SPRINT_SECONDS,
      /* The same answer the practice page gives. Without it this
         engine was the one place on the site that still refused to
         take focus on a tablet whose owner had said it has a keyboard,
         so the home sprint sat behind "Tap here to start typing" while
         /practice/ did not (verifier round 1: a fifth call site). */
      physicalKeyboard: () => physicalKeyboardOn(),
      freedom: engineFreedom,
      caret: (profile.preferences && profile.preferences.cursorStyle) || (profile.settings && profile.settings.caret) || "line",
      adaptive: { onChar: (prev, ch, ok, ms, prev2) => model.record(prev, ch, ok, ms, prev2) },
      onFinish: (result) => {
        result.lang = "en-1k";
        result.layout = layout;
        result.mode = "tape";
        if (reader) reader.finish(result);
        /* Ended early with too little typed (typing-engine.js finish()):
           shown, and kept nowhere. No session, no replay, no analytics. */
        if (result.failed) { showResults(result); return; }
        /* No `result.duration = 15` here any more. The engine reports
           the setting it actually ran (Math.round(this.duration/1000)),
           so overwriting it was what hid the 30-second run: the card
           and the record said 15 while the clock said 30. */
        /* The same shape practice-boot's linkRecordFor() builds, for
           the one mode this page has. `tape` is a word stream, so the
           target it generated is kept on this device and travels after
           the "#"; there is no public id to name it by. */
        const sprintState = { mode: "tape", language: "en-1k", layout };
        /* The settings that change what a key MEANS, as THIS engine ran
           them, which is not the profile's preferences: the sprint is
           built above with the profile's freedom switch and none of the
           assists (space skip, forgive, skip punctuation and the rest).
           The link's bitmask and the replay used to take the
           preferences instead, so a person with "forgive errors" on had
           a sprint scored without it and replayed with it. Stopping on
           a wrong letter is what freedom off means. */
        const sprintPrefs = { stopOnError: !engineFreedom };
        /* The four character counts the history table shows, read off
           the keystroke log by the same walk the practice page uses
           (engine/metrics.js). Without them every sprint showed a dash,
           and the dash's tooltip says the run is older than the counts,
           which a sprint typed today is not. en-1k folds case the
           ordinary way, so no locale. */
        try { result.charStats = charStats(result.keylog, result.target, { ms: result.ms, prefs: sprintPrefs }); } catch {}
        try {
          const rec = recordSession(result, model.serializeForSave(), {
            mode: "tape",
            language: "en-1k",
            layout,
            prefs: prefsMask(sprintPrefs),
            textHash: textHash(result.target),
          });
          /* Refused by a full browser: no session, so no replay to file
             under it, and the card says the run was not kept. */
          if (rec && rec.saved === false) result._notSaved = true;
          else saveRunReplay({ id: rec && rec.id, state: sprintState, result, prefs: sprintPrefs });
        } catch (e) { console.warn(e); }
        try {
          Analytics.sessionFinish({
            mode: "tape", lang: "en-1k", layout,
            wpm: Math.round(result.wpm || 0),
            acc: Math.round(result.accuracy || 0),
            duration: SPRINT_SECONDS, chars: result.chars || 0,
            source: "home_sprint",
          });
        } catch {}
        showResults(result);
      },
      onRestart: () => { hideResults(); startSprint(words); },
    });
    /* What a screen reader hears (a11y/test-reader.js), as on the
       practice page: the word to type, and how the sprint went. */
    reader = attachTestReader(engine, {
      host: stage, input: inputEl, label: "15-second sprint",
      level: readAloudLevel((getActive() || profile).preferences),
    });
    engine.start(target);
  }

  loadWords()
    .then((words) => {
      // Boot the engine. The user clicks/taps the stage to focus,
      // first keystroke arms the timer -- same flow as /practice/.
      startSprint(words);
      // Restart wiring.
      if (againBtn) {
        againBtn.addEventListener("click", () => {
          hideResults();
          // Mark stopped so the engine restart path resets state.
          if (engine) engine._stopped = true;
          startSprint(words);
        });
      }
    })
    .catch((err) => {
      console.warn("[home-tape]", err);
      if (textEl) textEl.textContent = "The words did not load. Reload the page to try again.";
    });

  if (closeBtn) closeBtn.addEventListener("click", hideResults);
}
