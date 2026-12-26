/* The field for a note on a run, on the results card under Run log and in
   Stats where a run is opened. It saves by itself: when it is left, and a
   little over a second after the last key, never in the middle of a composed
   character. `mountRunNote(host, id)` draws it, or draws nothing for a run that
   is not kept. In a child's place it is not drawn
   (plans/results-sections.md, decision 15). */

import { getActive } from "./profiles.js";
import { setSessionNote } from "./personal.js";
import { NOTE_MAX, cleanNote, noteOf } from "./engine/run-note.js";
import { inChildRoom } from "./room.js";

const AFTER_MS = 1200;

export function mountRunNote(host, id) {
  if (!host || !id || inChildRoom()) return;
  const run = () => (getActive().sessions || []).find((s) => s && s.id === id);
  if (!run()) return;
  const field = `run-note-${id}`;
  host.classList.add("run-note");
  host.innerHTML = `<h4 class="run-note__label"><label for="${field}">Note</label></h4>
    <div class="run-note__box"><textarea class="run-note__field" id="${field}" rows="2" maxlength="${NOTE_MAX}" dir="auto" autocomplete="off" aria-describedby="${field}-left"></textarea>
    <p class="run-note__foot"><span id="${field}-left"></span><span class="run-note__saved" role="status"></span></p></div>`;
  const el = host.querySelector("textarea"), left = host.querySelector(`#${CSS.escape(field)}-left`), saved = host.querySelector(".run-note__saved");
  el.value = noteOf(run());
  let timer = 0, composing = false;
  const show = () => {
    const n = Math.max(0, NOTE_MAX - el.value.length);
    left.textContent = `${n} ${n === 1 ? "character" : "characters"} left`;
    /* It grows with its text, so nothing scrolls inside it. */
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  };
  const save = () => {
    clearTimeout(timer);
    timer = 0;
    if (composing || cleanNote(el.value) === noteOf(run())) return;
    saved.textContent = setSessionNote(id, el.value) ? "Saved" : "Not saved: this browser has no room left for it.";
  };
  el.addEventListener("input", () => {
    show();
    saved.textContent = "";
    clearTimeout(timer);
    timer = setTimeout(save, AFTER_MS);
  });
  el.addEventListener("compositionstart", () => { composing = true; });
  el.addEventListener("compositionend", () => { composing = false; clearTimeout(timer); timer = setTimeout(save, AFTER_MS); });
  el.addEventListener("blur", () => { composing = false; save(); });
  /* A tab closed, or a phone put away, in the middle of a sentence. */
  const away = () => { if (!el.isConnected) { removeEventListener("pagehide", away); return; } composing = false; save(); };
  addEventListener("pagehide", away);
  /* On a phone the keyboard covers the foot of the page: once it is up, the
     field comes into view. */
  el.addEventListener("focus", () => {
    const view = window.visualViewport;
    if (view) view.addEventListener("resize", () => { if (document.activeElement === el) el.scrollIntoView({ block: "center" }); }, { once: true });
  });
  /* A height is known only once the section that holds it is open. */
  if (typeof ResizeObserver === "function") {
    let wide = 0;
    new ResizeObserver(() => { const w = el.clientWidth; if (w && w !== wide) { wide = w; show(); } }).observe(el);
  }
  show();
}
