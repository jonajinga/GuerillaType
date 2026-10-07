/* Home page boot. Three jobs:
     1. Animate the hero -- one-time fade-in-up + rotating accent word.
     2. Boot a slim TypingEngine in tape mode (15s sprint) so the
        visitor can jump straight into typing without leaving the home
        page.
     3. On finish, show an inline results popup with WPM / accuracy /
        chars and a row of next-action buttons (run-again, longer
        tape, tape-zen, switch mode). No redirect -- the visitor
        decides what's next without losing the home context. */

import { TypingEngine } from "../engine/typing-engine.js";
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
import { getActive, physicalKeyboardOn } from "../profiles.js";
import { Analytics } from "../analytics.js";

/* ── Hero animation ──────────────────────────────────────────────
   Trip the CSS fade-in-up by setting data-hero-title="ready", then
   start a 4-second word-swap on the accent rotor. Reduced-motion
   users get the static state with no rotation. */
(function initHeroAnimation() {
  const title = document.querySelector("[data-hero-title]");
  if (!title) return;
  requestAnimationFrame(() => { title.dataset.heroTitle = "ready"; });

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const word = title.querySelector("[data-rotor-word]");
  if (!word || reduced) return;

  const WORDS = ["better", "faster", "cleaner", "smoother", "sharper", "calmer"];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % WORDS.length;
    word.style.opacity = "0";
    setTimeout(() => { word.textContent = WORDS[i]; word.style.opacity = "1"; }, 220);
  }, 4000);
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
      freedom: profile.settings && profile.settings.freedom !== false,
      caret: (profile.preferences && profile.preferences.cursorStyle) || (profile.settings && profile.settings.caret) || "line",
      adaptive: { onChar: (prev, ch, ok, ms, prev2) => model.record(prev, ch, ok, ms, prev2) },
      onFinish: (result) => {
        result.lang = "en-1k";
        result.layout = layout;
        result.mode = "tape";
        /* No `result.duration = 15` here any more. The engine reports
           the setting it actually ran (Math.round(this.duration/1000)),
           so overwriting it was what hid the 30-second run: the card
           and the record said 15 while the clock said 30. */
        /* The same shape practice-boot's linkRecordFor() builds, for
           the one mode this page has. `tape` is a word stream, so the
           target it generated is kept on this device and travels after
           the "#"; there is no public id to name it by. */
        const sprintState = { mode: "tape", language: "en-1k", layout };
        const sprintPrefs = (profile && profile.preferences) || {};
        try {
          const rec = recordSession(result, model.serializeForSave(), {
            mode: "tape",
            language: "en-1k",
            layout,
            prefs: prefsMask(sprintPrefs),
            textHash: textHash(result.target),
          });
          saveRunReplay({ id: rec && rec.id, state: sprintState, result, prefs: sprintPrefs });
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
      if (textEl) textEl.textContent = "Couldn't load the word list. Refresh to try again.";
    });

  if (closeBtn) closeBtn.addEventListener("click", hideResults);
}
