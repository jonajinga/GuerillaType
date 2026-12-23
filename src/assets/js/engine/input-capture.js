/* Input capture — wraps a single hidden <input> element and emits clean
   keystroke events via callbacks. Handles IME composition, blocks paste,
   ignores ctrl/meta combos, normalizes ' ' for space. */

/* Keys that change other keys and type nothing themselves. */
const BARE_MODIFIERS = new Set(["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock", "Fn", "NumLock"]);

export function attachInput(inputEl, host, handlers) {
  inputEl.dataset.types = "";          // what is typed here is a text: keyboards/any-hand.js reads it
  /* Every listener below is registered through on(), which hands it
     this controller's signal, so detach() can take all of them off in
     one call. Without it nothing was ever removed: the practice page
     builds a fresh TypingEngine for every run (restart, Tab then Enter,
     a new word list, auto-advance) on the SAME input and host, and each
     replaced engine kept listening. The next keystroke then reached
     every engine the page had ever built; an old one would start
     running against its own stale text, reach its end or its deadline,
     and call onFinish, which saved a junk session (4% accuracy, found
     in review) beside the real one. With emulation on each stale
     engine also held its own pending accent. The document listener
     matters as much as the input ones: it is what steals focus back to
     the surface, and a stale copy of it does that for an engine nobody
     can see. */
  const ac = new AbortController();
  const on = (target, type, fn, opts) => target.addEventListener(type, fn, { ...(opts || {}), signal: ac.signal });
  let imeActive = false;
  let lastValue = "";
  /* When the keydown handler successfully dispatched a printable
     char, stamp the time. The `input` event (which may also fire
     on iOS even after preventDefault) checks this stamp -- if the
     keydown JUST ran, the input event skips dispatch to avoid
     double-firing. Only Android-style soft keyboards (where
     keydown emits "Unidentified" / keyCode 229) fall through to
     the input-event path. */
  let lastKeydownCharAt = 0;
  /* The last character the keys typed, for a phone's own shorthand (the
     input handler below). */
  let lastTyped = "";
  // Tab+Enter restart. When the user presses
  // Tab on the typing surface, we arm a flag and show a "Press Enter
  // to restart" hint via handlers.onRestartArmed; if Enter follows
  // within 2 seconds, the test restarts. Any other keystroke disarms.
  let restartArmed = false;
  const quickKey = () => (typeof handlers.quickRestart === "function" ? handlers.quickRestart() : "off") || "off";
  /* A long text (a book, a poem, a text of yours): its own keys, below.
     Both read per keypress. */
  const longText = () => typeof handlers.longText === "function" && !!handlers.longText();
  const paraKey = () => (typeof handlers.paragraphRestart === "function" ? handlers.paragraphRestart() : "off") || "off";
  let restartTimer = null;
  function armRestart(kind) {
    restartArmed = true;
    if (restartTimer) clearTimeout(restartTimer);
    /* After a paragraph restart the prompt says more, so it stays a
       little longer. */
    restartTimer = setTimeout(() => {
      restartArmed = false;
      handlers.onRestartDisarmed && handlers.onRestartDisarmed();
    }, kind === "paragraph" ? 3000 : 2000);
    handlers.onRestartArmed && handlers.onRestartArmed(kind);
  }
  function disarmRestart() {
    if (!restartArmed) return;
    restartArmed = false;
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    handlers.onRestartDisarmed && handlers.onRestartDisarmed();
  }

  function focus() {
    if (document.activeElement !== inputEl) inputEl.focus({ preventScroll: true });
  }

  /* Which Shift keys are held, for Opposite-hand Shift (typing-
     engine.js). KeyboardEvent says whether Shift is down but not which
     one, so each Shift's own press and release is watched, on the
     document and before anything else sees it, since the Shift of the
     first capital is often pressed while focus is still elsewhere. A
     key with no Shift down clears both, in case a release was missed
     (the window lost focus with Shift held). Only a key the browser
     marks as a real one (isTrusted) says anything: the site's own
     typing keyboard sends keys of its own, with no Shift to read. */
  let shiftL = false, shiftR = false;
  const watchShift = (down) => (e) => {
    if (e.code === "ShiftLeft") shiftL = down;
    else if (e.code === "ShiftRight") shiftR = down;
  };
  on(document, "keydown", watchShift(true), { capture: true });
  on(document, "keyup", watchShift(false), { capture: true });
  on(window, "blur", () => { shiftL = false; shiftR = false; });
  function keyInfo(e) {
    if (!e.isTrusted) return undefined;
    if (!e.shiftKey) { shiftL = false; shiftR = false; return { shift: "none" }; }
    return { shift: shiftL && shiftR ? "both" : shiftL ? "left" : shiftR ? "right" : null };
  }
  // Force focus when host is clicked or any non-modifier key is pressed.
  on(host, "mousedown", (e) => {
    if (e.button === 0) { e.preventDefault(); focus(); }
  });
  // Mobile: mousedown synthetic events don't reliably trigger the soft
  // keyboard. iOS / Chrome Android only raise the on-screen keyboard
  // from a focus() call that happens INSIDE a user-gesture handler,
  // and "user gesture" on touch means touchend or click. Without this
  // listener, the user has to tap out of the surface and tap back in
  // before the soft keyboard appears -- the original bug. Bind both
  // to handle Safari quirks where one event sometimes does not fire.
  const focusFromTouch = (e) => {
    // Only steal focus when the tap target is the host itself or a
    // non-interactive descendant. If the user tapped a button (toolbar,
    // toggle, etc.), let that button receive its own click.
    const t = e.target;
    if (t && t.closest("button, a, input, select, textarea, [role=button]")) return;
    focus();
  };
  on(host, "touchend", focusFromTouch, { passive: true });
  on(host, "click", focusFromTouch);
  on(document, "keydown", (e) => {
    if (e.target === inputEl) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Tab" || e.key === "Escape") return;
    /* A bare Shift press is not a character and must not move focus.
       Control, Alt and Meta already leave through the line above --
       holding one sets its own flag -- but shiftKey is deliberately
       not in that list, because Shift+letter is a capital and has to
       start the run. The result was that pressing Shift ALONE yanked
       focus to the typing input, and since Shift is pressed before
       Tab, Shift+Tab always ran from the input instead of from
       wherever the user was: every Shift+Tab on this page landed on
       the one button before the surface. Found while writing the
       Tab-order gate for the results card. */
    if (e.key === "Shift") return;
    const t = e.target;
    /* Enter and Space belong to whatever button has focus: they are
       how a keyboard user presses it, and moving focus first meant the
       browser never got to turn the key into a click. That is why the
       whole results-card actions row -- Share, Send feedback, Next
       drill, Back to chapter list -- was mouse-only (measured by the
       share-sheet verifier, 2026-09-16). Links and [role=button] are
       here for the same reason.
       Every other key still goes to the typing surface, so typing
       while a toolbar button happens to hold focus still starts the
       run, which is the behaviour this handler exists for. */
    if ((e.key === "Enter" || e.key === " " || e.key === "Spacebar")
        && t && t.closest && t.closest("button, a, [role=button]")) return;
    // Don't yank focus away from any other form control the user is
    // currently editing -- custom duration / word-count inputs in the
    // mode bar, search boxes, the settings modal, etc. Without this
    // check, the very first keystroke into a number input gets stolen
    // by the typing surface.
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" ||
              t.tagName === "SELECT" || t.isContentEditable)) return;
    /* Only a key that types something starts typing: a character, or a
       dead key starting an accent. Arrow keys, Page Up and Down, Home,
       End and the function keys belong to the page and to whatever has
       focus, and taking them is what broke arrow navigation in the
       header's menus on this page and scrolled nothing
       by keyboard (accessibility survey, 2026-10-15). */
    if (!(typeof e.key === "string" && (e.key.length === 1 || e.key === "Dead"))) return;
    /* And never from inside a menu, a dialog or an open section panel
       of the header (or its button while it is open): a letter typed
       there is meant for them. The tour's card, where it points at the
       text (tour/tour.js, data-keys-through), lets a letter through. */
    if (t && t.closest && !(e.key !== " " && t.closest("[data-keys-through]")) && t.closest('dialog, [role="dialog"], [role="menu"], [role="listbox"], .section-panel, .section-nav__item[data-open="true"]')) return;
    /* And never once the run is over. The engine takes no more keys
       then, so focus on the input bought nothing, and it cost a jump:
       a key or two typed past the end of a timed test pulled focus
       back, the cursor follow scrolled the page to the text, and the
       results card went off the screen under the reader. */
    if (host.dataset.state === "done") return;
    /* Nor while the text is being read instead (Read on the practice
       page, practice-boot.js): a letter there is for the page, and the
       text it would type is not on the screen. */
    if (host.dataset.reading === "true") return;
    focus();
  });

  on(inputEl, "focus", () => {
    host.dataset.focused = "true";
    handlers.onFocus && handlers.onFocus();
  });
  on(inputEl, "blur", (e) => {
    host.dataset.focused = "false";
    // Auto-pause on blur is gone. After many rounds of edge
    // cases (mobile keyboard taps, virtual-keyboard refocus
    // cycles, scroll handlers stealing focus, dropdown chevrons
    // taking focus, settings-modal opens), the only consistent
    // user-experience is "blur never pauses". Users pause via
    // Pause button or Esc. A tap on the typing keyboard never takes
    // focus (engine/virtual-keyboard.js cancels its pointerdown), so
    // focus that moves onto one of its keys was moved there by the
    // keyboard's Tab, and stays: that is how a keyboard user reaches
    // its keys.
  });

  on(inputEl, "compositionstart", () => { imeActive = true; handlers.onImeStart && handlers.onImeStart(); });
  on(inputEl, "compositionend", (e) => {
    imeActive = false;
    handlers.onImeEnd && handlers.onImeEnd(e.data || "");
    inputEl.value = "";
    lastValue = "";
  });

  /* Pasting types nothing: a pasted test would not be typing. The text
     is stopped before it reaches the box (beforeinput), not by
     cancelling the paste event itself. Cancelling paste is what
     browsers' audits flag as blocking paste (Lighthouse's "Prevents
     users from pasting into input fields", which cost the home page
     its best-practices score), and it adds nothing here: the box is an
     invisible key catcher, and the input handler below drops pasted
     text even where beforeinput cannot be cancelled. */
  on(inputEl, "beforeinput", (e) => {
    if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") e.preventDefault();
  });
  on(inputEl, "paste", () => {
    handlers.onPaste && handlers.onPaste();
  });

  // Primary keystroke channel. We used to early-return when
  // imeActive=true, but iOS Safari's predictive bar holds the
  // composition open across many keystrokes -- causing taps to
  // silently disappear ("session feels paused"). The printable
  // single-char filter below already rejects the keyCode-229
  // "Unidentified" events that Android Chrome emits during IME,
  // so dropping the imeActive guard is safe.
  on(inputEl, "keydown", (e) => {
    // "?" is now scoped to non-input contexts in shortcuts.js, so it
    // passes through here as a normal printable character.
    // Backspace handled BEFORE the modifier early-return so Ctrl/Alt
    // backspace (rewind whole word) is captured properly.
    if (e.key === "Backspace") {
      e.preventDefault();
      /* With layout emulation on, a dead key may be waiting for its
         letter. Backspace then cancels the accent and nothing else:
         the emulator answers "" (consumed) in that one case and null
         otherwise, so ordinary Backspace is untouched. */
      if (handlers.emulateKey && handlers.emulateKey(e) === "") return;
      lastTyped = "";
      handlers.onBackspace && handlers.onBackspace(e.ctrlKey || e.altKey || e.metaKey);
      return;
    }
    /* Skip paragraph, in a long text: Ctrl+Enter, or Cmd+Enter on a
       Mac. Before the line below, which lets every other Ctrl and Cmd
       chord go by. Never once the run is over: Enter then belongs to
       the results card. */
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.altKey && longText() && host.dataset.state !== "done") {
      e.preventDefault();
      disarmRestart();
      handlers.onSkipParagraph && handlers.onSkipParagraph();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Tab arms the restart prompt; Enter while armed triggers restart.
    // Tab on its own is consumed (no native focus navigation while
    // armed) — the user can still Esc out of the typing surface for
    // keyboard-only nav, and Tab outside the input retains its normal
    // role. Two-key combo prevents accidental restart.
    if (e.key === "Tab") {
      /* A finished run hands the keyboard back. The Tab-then-Enter
         restart chord only means anything while there is a run to
         restart; once the engine is done the results card is on
         screen, and swallowing Tab there is what made the whole card
         unreachable without a mouse -- ten Tabs and six Shift+Tabs
         never left this input (verifier, round 1). Nothing else about
         the chord changes: during a run Tab still arms it. */
      if (host.dataset.state === "done") return;
      /* Tab, Tab leaves. The first Tab arms the restart chord (Enter
         restarts); a second one disarms it and lets the browser move
         focus on, so the typing surface is never a place a keyboard
         user cannot leave (WCAG 2.1.2). Escape leaves too; see below. */
      if (restartArmed) { disarmRestart(); return; }
      e.preventDefault();
      /* Restart the paragraph, in a long text (Settings -> Restart
         paragraph, Tab by default; the owner's request of 7 November
         2026). Tab takes the cursor back to the start of the paragraph
         and arms the chord as ever, so Tab then Enter still restarts
         the whole text and Tab, Tab still leaves. Quick restart's Tab
         gives way to it here: in a long text one stray Tab must not
         throw away every page typed so far. Shift+Tab is left as it
         was, so stepping back out of the text costs nothing. */
      if (!e.shiftKey && longText() && paraKey() === "tab") {
        const out = handlers.onParagraphRestart ? handlers.onParagraphRestart() : null;
        armRestart(out === "restarted" ? "paragraph" : undefined);
        return;
      }
      /* Quick restart (Settings -> Test behaviour): one key instead of
         the chord. "off" leaves everything in this handler exactly as
         it was. Read per keypress through a function so a change in
         Settings needs no new engine. */
      if (quickKey() === "tab") { disarmRestart(); handlers.onRestart && handlers.onRestart(); return; }
      armRestart();
      return;
    }
    if (e.key === "Escape") {
      disarmRestart();
      // Drops a pending emulated dead key; always answers null here.
      if (handlers.emulateKey) handlers.emulateKey(e);
      if (quickKey() === "esc") {
        /* Restart INSTEAD of ending. stopPropagation matters: the
           practice page also listens for Esc on the document and ends
           the run there, and ending a run is what saves it. */
        e.preventDefault();
        e.stopPropagation();
        handlers.onRestart && handlers.onRestart();
        return;
      }
      handlers.onEscape && handlers.onEscape();
      /* With no run going on (before the first key, or after the
         host's Escape ended it), Escape lets go of the input, so Tab
         moves through the page again. The home page's sprint has no
         Escape handler of its own, and its input took focus on load and
         kept it: a keyboard user could not leave without typing the
         whole sprint (accessibility survey, 2026-10-15). */
      if (host.dataset.state !== "running" && document.activeElement === inputEl) inputEl.blur();
      return;
    }
    if (e.key === "Enter") {
      /* Skip sentence, in a long text: Shift+Enter. Not while the
         chord is armed, when Enter restarts. */
      if (e.shiftKey && !restartArmed && longText()) {
        e.preventDefault();
        handlers.onSkipSentence && handlers.onSkipSentence();
        return;
      }
      /* A mode typed with Enter (Number pad: handlers.enterTypes): Enter
         is a key of the text, so it types, and Quick restart on Enter
         gives way to it. Tab then Enter still restarts. */
      if (!restartArmed && !e.shiftKey && handlers.enterTypes && handlers.enterTypes()) {
        e.preventDefault();
        lastKeydownCharAt = performance.now();
        handlers.onChar && handlers.onChar("\n", e.timeStamp || performance.now(), keyInfo(e));
        return;
      }
      if (restartArmed || quickKey() === "enter") {
        e.preventDefault();
        // Disarm BEFORE firing the restart so the "press Enter to
        // restart" banner clears as part of the same frame -- the
        // host's data-restart-armed attribute would otherwise carry
        // over into the fresh session.
        disarmRestart();
        handlers.onRestart && handlers.onRestart();
        return;
      }
      // Treat Enter as a logical "next" — only meaningful in some modes.
      handlers.onEnter && handlers.onEnter();
      return;
    }
    // Any other keystroke disarms the restart prompt so a stray Tab
    // doesn't linger across normal typing.
    /* A modifier by itself is no such key: Shift, let go and pressed
       again between two Shift+Tabs, disarmed the way out, so the second
       Shift+Tab armed it afresh and focus never left (WCAG 2.1.2). */
    if (restartArmed && !BARE_MODIFIERS.has(e.key)) disarmRestart();
    /* M7b: layout emulation. By this point the press is not a
       shortcut (Ctrl / Alt / Meta returned above), not Backspace, Tab,
       Escape or Enter, so the restart chord, Ctrl+Backspace and every
       global shortcut have already had their turn. emulateKey answers
       null for anything it does not own (IME composition, a soft
       keyboard with no event.code, Space, the numpad) and the normal
       path below runs untouched. A string -- possibly empty, for a dead
       key waiting on its letter -- replaces e.key. The stamp is set for
       the same reason as below: the `input` event must not type the
       OS's character on top of ours. observeKey only watches; it feeds
       the "layout setting looks wrong" hint. */
    if (handlers.observeKey) handlers.observeKey(e);
    if (handlers.emulateKey) {
      const out = handlers.emulateKey(e);
      if (out !== null && out !== undefined) {
        e.preventDefault();
        lastKeydownCharAt = performance.now();
        const ts = e.timeStamp || performance.now();
        const info = keyInfo(e);
        for (const c of out) handlers.onChar && handlers.onChar(c, ts, info);
        return;
      }
    }
    // Printable characters: e.key length 1 = single character; ' ' = space.
    if (e.key.length === 1) {
      e.preventDefault();
      lastKeydownCharAt = performance.now();
      lastTyped = e.key;
      handlers.onChar && handlers.onChar(e.key, e.timeStamp || performance.now(), keyInfo(e));
    }
  });

  // Mobile soft-keyboard fallback. Android Chrome (and iOS during
  // IME composition) emits an `input` event but a keyDown with
  // e.key="Unidentified" / keyCode 229 -- so the printable-char
  // filter above drops the character. This handler picks those up
  // by dispatching the newly typed text via onChar. iOS users who
  // got their keystrokes through keydown won't double-fire because
  // the input event arrives with inputEl.value="" (engine onChar
  // already consumed + the engine's own keydown path cleared via
  // `value=""` on each keystroke).
  on(inputEl, "input", (e) => {
    if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") {
      inputEl.value = "";
      lastValue = "";
      handlers.onPaste && handlers.onPaste();
      return;
    }
    const text = inputEl.value || "";
    // If a keydown printable just dispatched (< 50 ms ago), iOS
    // double-emitted -- skip to avoid double-firing the engine.
    // Otherwise this is an Android-style insertion (keyCode 229)
    // that the keydown handler couldn't see; dispatch each char.
    if (text && (performance.now() - lastKeydownCharAt) >= 50) {
      /* Two presses of Space on a phone may come as a period and a space
         in place of the first one ("Double-space period"). The first has
         been typed already, so what the person pressed is one more space;
         read as a period and a space, it would pass over a whole word. */
      const typed = text === ". " && lastTyped === " " ? " " : text;
      lastTyped = typed[typed.length - 1];
      for (const ch of typed) {
        handlers.onChar && handlers.onChar(ch, performance.now());
      }
    }
    lastValue = "";
    inputEl.value = "";
  });

  /* detach(): the engine that owns this capture is being replaced.
     The pending restart timer goes too, or it would fire
     onRestartDisarmed two seconds later and clear the armed flag the
     NEW engine's capture may have just set on the shared host. Safe to
     call twice. */
  function detach() {
    ac.abort();
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    restartArmed = false;
  }

  return { focus, isImeActive: () => imeActive, detach };
}
