/* Site-styled replacements for window.confirm() and window.prompt().
   Uses native <dialog> for built-in focus trap, ESC handling, and
   backdrop, with the existing .info-modal chrome so the two look alike.
   Both helpers return a Promise so call sites read like the natives:
     if (!(await confirmModal({...}))) return;
     const name = await promptModal({...});
*/

import { htmlEscape } from "./dom.js";

let _confirmEl = null;
let _promptEl = null;

/* The confirmation, as the board draws it (B2; plans/boards.md, "The
   Apple way, family B"): a box in the middle at every width, its title
   and line, then Cancel and the action as two equal buttons, Cancel
   first and the action dark (the owner's answer of 23 November 2026).
   It asks only where an action cannot be undone; anything that can be
   undone goes ahead at once and offers Undo in its toast. Escape and
   Cancel close it. */
function ensureConfirmEl() {
  if (_confirmEl) return _confirmEl;
  const el = document.createElement("dialog");
  el.id = "confirm-modal";
  el.className = "info-modal info-modal--confirm";
  el.setAttribute("role", "alertdialog");
  el.setAttribute("aria-labelledby", "confirm-modal-title");
  el.setAttribute("aria-describedby", "confirm-modal-message");
  el.innerHTML = `
    <div class="info-modal__body">
      <h2 class="info-modal__title" id="confirm-modal-title" data-title>Confirm</h2>
      <p class="info-modal__message" id="confirm-modal-message" data-message></p>
      <div class="field info-modal__typed" data-typed hidden>
        <label class="info-modal__label" for="confirm-modal-typed" data-typed-label></label>
        <input type="text" id="confirm-modal-typed" class="info-modal__input" data-typed-input
               autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="80">
        <p class="info-modal__hint" id="confirm-modal-typed-why" data-typed-why aria-live="polite"></p>
      </div>
      <div class="info-modal__actions">
        <button type="button" class="btn" data-cancel>Cancel</button>
        <button type="button" class="btn btn--primary" data-ok>OK</button>
      </div>
    </div>
  `;
  document.body.appendChild(el);
  _confirmEl = el;
  return el;
}

function ensurePromptEl() {
  if (_promptEl) return _promptEl;
  const el = document.createElement("dialog");
  el.id = "prompt-modal";
  el.className = "info-modal info-modal--prompt";
  el.setAttribute("aria-labelledby", "prompt-modal-title");
  /* The same frame as every sheet: the title, and Close as Lucide's x. */
  el.innerHTML = `
    <div class="info-modal__head">
      <h2 class="info-modal__title" id="prompt-modal-title" data-title>Enter a value</h2>
      <button type="button" class="info-modal__close" aria-label="Close" data-close><svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
    </div>
    <div class="info-modal__body">
      <form data-form>
        <p class="info-modal__message" data-message hidden></p>
        <div class="field">
          <label class="info-modal__label" for="prompt-modal-input" data-label>Value</label>
          <input type="text" id="prompt-modal-input" class="info-modal__input" data-input maxlength="120" autocomplete="off">
        </div>
        <div class="info-modal__actions">
          <button type="button" class="btn" data-cancel>Cancel</button>
          <button type="submit" class="btn btn--primary" data-ok>Save</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(el);
  _promptEl = el;
  return el;
}

/* Resolve once on close. Native <dialog> dispatches a "close" event
   when the dialog is dismissed by any means (ESC, backdrop click,
   form submit, programmatic close), so we hang the resolution off
   that single event and clear it afterward. */
function awaitClose(el, getResult) {
  return new Promise((resolve) => {
    const onClose = () => {
      el.removeEventListener("close", onClose);
      resolve(getResult());
    };
    el.addEventListener("close", onClose);
  });
}

/* `typed`: for anything deleted for good (TODO 5a, typed confirmation).
   The person types this word, or their handle, into a labeled box, and
   the confirm button does nothing until the box matches it exactly
   (spaces at either end aside). The button is aria-disabled rather than
   disabled, so Tab still reaches it and a screen reader reads why it
   does not work yet; the line under the box says the same, and says
   again, once, when it is ready. check-typed-confirm holds every
   permanent delete to this. */
export function confirmModal({
  title = "Are you sure?",
  message = "",
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  danger = false,
  typed = "",
} = {}) {
  const el = ensureConfirmEl();
  el.querySelector("[data-title]").textContent = title;
  /* A list of sentences is drawn as paragraphs, one blank line between. */
  const msgEl = el.querySelector("[data-message]");
  msgEl.textContent = Array.isArray(message) ? message.join("\n\n") : message;
  msgEl.toggleAttribute("data-paragraphs", Array.isArray(message));
  const okBtn = el.querySelector("[data-ok]");
  const cancelBtn = el.querySelector("[data-cancel]");
  okBtn.textContent = confirmLabel;
  cancelBtn.textContent = cancelLabel;
  /* The action is dark, a deletion too (the owner's answer of 23
     November 2026); its words say what it does. */
  okBtn.classList.add("btn--primary");
  okBtn.toggleAttribute("data-danger", !!danger);

  const box = el.querySelector("[data-typed]");
  const input = el.querySelector("[data-typed-input]");
  const why = el.querySelector("[data-typed-why]");
  const word = String(typed || "");
  box.hidden = !word;
  input.value = "";
  input.dataset.word = word;
  const matches = () => !word || input.value.trim() === word;
  const paintTyped = () => {
    const ok = matches();
    if (ok) okBtn.removeAttribute("aria-disabled");
    else okBtn.setAttribute("aria-disabled", "true");
    if (!word) return;
    const say = ok ? `${confirmLabel} is ready.` : `${confirmLabel} works once the box says ${word}.`;
    if (why.textContent !== say) why.textContent = say;
  };
  if (word) {
    el.querySelector("[data-typed-label]").textContent = `To confirm, type ${word}`;
    okBtn.setAttribute("aria-describedby", "confirm-modal-typed-why");
  } else {
    okBtn.removeAttribute("aria-describedby");
    why.textContent = "";
  }
  paintTyped();

  let result = false;

  // Re-bind handlers per open so closures capture the right resolver.
  const onOk = () => {
    if (!matches()) { input.focus(); return; }
    result = true; el.close();
  };
  const onCancel = () => { result = false; el.close(); };
  const onBackdrop = (e) => { if (e.target === el) { result = false; el.close(); } };
  const onInput = () => paintTyped();
  const onKey = (e) => { if (e.key === "Enter") { e.preventDefault(); onOk(); } };

  /* Not { once }: a press while the box does not match must leave the
     button working for the press after it. Removed on close. */
  okBtn.addEventListener("click", onOk);
  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKey);
  cancelBtn.addEventListener("click", onCancel, { once: true });
  // Not { once }: a click inside the dialog is not a click on its
  // backdrop, and must not use the listener up. Removed on close.
  el.addEventListener("click", onBackdrop);

  if (!el.open) el.showModal();
  // Focus the cancel button by default so an accidental Enter doesn't
  // confirm a destructive action. The user must move focus to OK. With
  // a box to type in, the box: nothing can be deleted until it matches.
  if (word) input.focus();
  else setTimeout(() => cancelBtn.focus(), 30);

  return awaitClose(el, () => result).finally(() => {
    // Clean up any handlers that didn't fire (e.g. ESC bypassed clicks).
    okBtn.removeEventListener("click", onOk);
    input.removeEventListener("input", onInput);
    input.removeEventListener("keydown", onKey);
    cancelBtn.removeEventListener("click", onCancel);
    el.removeEventListener("click", onBackdrop);
  });
}

export function promptModal({
  title = "Enter a value",
  label = "Value",
  message = "",
  initial = "",
  placeholder = "",
  confirmLabel = "Save",
  cancelLabel = "Cancel",
  maxLength = 120,
} = {}) {
  const el = ensurePromptEl();
  el.querySelector("[data-title]").textContent = title;
  el.querySelector("[data-label]").textContent = label;
  const msgEl = el.querySelector("[data-message]");
  if (message) { msgEl.textContent = message; msgEl.hidden = false; }
  else { msgEl.textContent = ""; msgEl.hidden = true; }
  const input = el.querySelector("[data-input]");
  input.value = initial || "";
  input.placeholder = placeholder || "";
  input.maxLength = maxLength;
  el.querySelector("[data-ok]").textContent = confirmLabel;
  el.querySelector("[data-cancel]").textContent = cancelLabel;

  let result = null;

  const form = el.querySelector("[data-form]");
  const onSubmit = (e) => {
    e.preventDefault();
    const v = (input.value || "").trim();
    if (!v) { input.focus(); return; }
    result = v;
    el.close();
  };
  const onCancel = () => { result = null; el.close(); };
  const onBackdrop = (e) => { if (e.target === el) { result = null; el.close(); } };

  /* Not { once }: an empty name keeps the dialog open, and a second
     press of Save must still land here rather than submit the form and
     reload the page. Both are removed when the dialog closes. */
  form.addEventListener("submit", onSubmit);
  el.querySelector("[data-cancel]").addEventListener("click", onCancel, { once: true });
  el.querySelector("[data-close]").addEventListener("click", onCancel, { once: true });
  el.addEventListener("click", onBackdrop);

  if (!el.open) el.showModal();
  /* The field at once. showModal puts focus on the dialog's first
     control, the Close button, and the field used to take it 30 ms
     later: an Enter pressed in between, on a busy machine, pressed
     Close, and the profile was never made. */
  input.focus();
  input.select();

  return awaitClose(el, () => result).finally(() => {
    form.removeEventListener("submit", onSubmit);
    el.removeEventListener("click", onBackdrop);
  });
}
