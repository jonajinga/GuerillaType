/* Layout emulation, and the "your layout setting looks wrong" detector.

   EMULATION. Normally the engine types whatever character the operating
   system reports (KeyboardEvent.key). With the layoutEmulate preference
   on, a printable key press is translated from the PHYSICAL key
   (KeyboardEvent.code) through the selected layout's base or shift
   layer instead, and the OS layout is ignored. That is what lets
   someone practise Dvorak on a machine set to QWERTY without touching
   system settings.

   translate(e) answers one of two things:
     null     "not mine" -- the caller carries on exactly as it would
              with emulation off;
     a string the characters to type instead of e.key. An empty string
              means the press was consumed and types nothing (a dead key
              waiting for its letter).

   What it leaves alone, each for a reason:
     - Ctrl / Alt / Meta chords. They are shortcuts, not text, and the
       caller has already returned before asking. AltGr is checked here
       as well (Windows reports it as Ctrl+Alt, other systems do not):
       the third layer is not modelled, so AltGr combinations go to the
       OS untouched.
     - IME composition (isComposing, key "Process", keyCode 229). A
       composing keyboard is producing text by its own rules and a code
       lookup would fight it.
     - Soft keyboards. A phone's on-screen keyboard sends no usable
       code (empty, or "Unidentified"), so there is nothing to translate
       and emulation switches itself off for that press. A hardware
       keyboard attached to the same phone does send codes and is
       emulated.
     - Space, Enter, Tab, Backspace, the numpad: not in the layout
       tables, so translateCode() returns null and they pass through.
       The one exception is a dead key waiting for its letter: Space
       then types the bare accent, Backspace or Escape cancels it.
     - Partial layouts (Numpad): no code table, so nothing is emulated.
     - Known limit: Chrome on Linux delivers the OS's OWN dead keys as
       a composition (isComposing is true on the letter that follows),
       so someone whose system layout has dead keys gets the OS's
       composed character for that one press, not the emulated one.

   DEAD KEYS. If the EMULATED layout has a dead key (the acute on a
   Spanish board), the emulator composes it with the next letter, so
   Spanish on a US machine can still type "á". The OS's own dead keys
   are irrelevant while emulating: only the code is read.

   GAMES. The games read the keyboard themselves and do not go through
   input-capture.js, so emulation does not apply there; Settings says
   so. */

import { translateCode, getLayout, keyCellFor } from "./layouts.js";

const COMBINING = {
  "´": "́", "`": "̀", "^": "̂", "¨": "̈",
  "~": "̃", "ˇ": "̌", "°": "̊", "˝": "̋",
  // Added 2026-11-09 with the layouts that have them: Canadian French
  // and Neo (cedilla), and the Greek tonos and dialytika tonos.
  "¸": "̧", "˛": "̨", "˘": "̆", "˙": "̇", "¯": "̄",
  "΄": "́", "΅": "̈́",
};

const LETTER = /^\p{L}$/u;

export function createEmulator({ getLayoutId, isEnabled }) {
  let pendingDead = "";

  function translate(e) {
    if (!isEnabled()) return null;
    if (e.isComposing || e.keyCode === 229 || e.key === "Process" || e.key === "Unidentified") return null;
    /* Backspace or Escape after a dead key cancels the accent, as a
       real board does. A plain Backspace is consumed (nothing was typed
       yet, so there is nothing to delete and deleting the previous
       letter would surprise); Escape is handed back so the caller still
       ends or restarts the run. input-capture.js asks before its own
       Backspace handling precisely so this can answer.

       This test sits ABOVE the code, modifier and AltGr checks below,
       and reads the logical key rather than the physical code, for two
       reasons found in review. First, Ctrl, Alt or Cmd+Backspace (the
       word rewind) used to return at the modifier check before reaching
       here, so the word was rewound but the accent stayed pending, and
       the next letter typed "´h": two characters and two errors from
       one key press. Second, input-capture.js decides that a press is a
       Backspace from e.key, and a Backspace can live on another key:
       Caps Lock under Colemak and the Linux caps:backspace option
       reports key "Backspace" with code "CapsLock". Testing the code
       here meant that press deleted a letter AND kept the accent. Both
       sides now ask the same question.

       A modified Backspace answers null after clearing the accent, so
       the rewind the person asked for still happens; a plain one
       answers "" and only cancels the accent, as before. */
    if (pendingDead && (e.key === "Backspace" || e.key === "Escape")) {
      pendingDead = "";
      if (e.key === "Escape") return null;
      return (e.ctrlKey || e.metaKey || e.altKey) ? null : "";
    }
    const code = e.code;
    if (!code || code === "Unidentified") return null;
    if (e.ctrlKey || e.metaKey || e.altKey) return null;
    if (e.getModifierState && e.getModifierState("AltGraph")) return null;
    const layoutId = getLayoutId();
    const lay = getLayout(layoutId);
    if (!lay) return null;

    // A dead key followed by Space types the accent on its own.
    if (pendingDead && code === "Space") {
      const out = pendingDead;
      pendingDead = "";
      return out;
    }

    let shift = !!e.shiftKey;
    const base = translateCode(layoutId, code, false);
    if (base == null) return null;
    // Caps Lock flips letters only, as it does on a real board.
    if (LETTER.test(base) && e.getModifierState && e.getModifierState("CapsLock")) shift = !shift;
    const ch = translateCode(layoutId, code, shift);
    if (ch == null) return null;

    if (pendingDead) {
      const dead = pendingDead;
      pendingDead = "";
      /* A dead key whose cap is a plain character (US International's '
         is a dead acute) composes as the accent it stands for and, when
         nothing composes, types its own character. */
      const composed = (ch + COMBINING[(lay.deadMap && lay.deadMap[dead]) || dead]).normalize("NFC");
      // One code point means the accent landed on the letter. Anything
      // else (acute + "t") types both, which is what a real board does.
      return Array.from(composed).length === 1 ? composed : dead + ch;
    }
    if (lay.dead && lay.dead.includes(ch) && COMBINING[(lay.deadMap && lay.deadMap[ch]) || ch]) {
      pendingDead = ch;
      return "";
    }
    return ch;
  }

  return { translate, reset() { pendingDead = ""; } };
}

/* MISMATCH DETECTOR. With emulation off the layout setting only drives
   the drawings, and nothing stops it disagreeing with the real
   keyboard: pick "Dvorak" in Settings on a QWERTY machine and the
   heatmap paints every sample on the wrong cap. This watches letter
   keys only (punctuation differs between national variants of the same
   layout far too often to be evidence) and calls onMismatch once when
   the produced letter keeps disagreeing with what the selected layout
   has on that physical key. */
export function createMismatchDetector({ getLayoutId, onMismatch, threshold = 8 }) {
  let agree = 0;
  let disagree = 0;
  let fired = false;
  return function observe(e) {
    if (fired || !e || !e.code || e.isComposing || e.keyCode === 229) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/^Key[A-Z]$/.test(e.code) || !e.key || Array.from(e.key).length !== 1) return;
    if (!LETTER.test(e.key)) return;
    const layoutId = getLayoutId();
    const expected = translateCode(layoutId, e.code, false);
    if (expected == null) return;            // partial layout: no opinion
    const got = e.key.toLowerCase();
    if (got === expected || e.key === translateCode(layoutId, e.code, true)) { agree++; return; }
    /* A letter the layout does not have at all is a different SCRIPT,
       not a different arrangement: someone typing Russian with the
       setting on QWERTY. That is still a mismatch worth one hint. */
    disagree++;
    if (disagree >= threshold && disagree > agree * 2) {
      fired = true;
      onMismatch({ layoutId, onLayout: !!keyCellFor(got, layoutId) });
    }
  };
}
