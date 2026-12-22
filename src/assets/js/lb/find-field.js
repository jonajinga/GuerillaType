/* Find a codename, above a board (plans/race-and-replay-polish.md, S3).

   One small form: a label, a field for a codename, Find, and, when the
   page already shows your own row, Your place. Two ways to look:

   - From the service (every board the account service ranks): the page
     passes `find(name)`, which asks GET /lb/find, and `draw(data, block)`,
     which draws the rows it sent, with the page's own row code, into a
     block under the form and returns the found person's row. The block
     has a Clear button.
   - Among the rows drawn (leagues, the weekly hour, most improved): the
     page passes `local()`, the rows now drawn, each with data-handle. The
     row found is scrolled to, focused and marked.

   A found row says "Found: " in words a screen reader reads, since
   aria-current is kept for your own row. The messages are in one polite
   live region. The match is the whole codename, whatever its case. */

import { reducedMotion } from "../util/motion.js";

export const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
export const validHandle = (s) => HANDLE_RE.test(String(s || ""));

export const SAYS = {
  bad: "A codename is letters, digits, and hyphens.",
  error: "The boards could not be reached. Try again in a moment.",
  none: (name) => `No one with the codename ${name} is on this board.`,
  noneHere: (name) => `No one with the codename ${name} is among the places shown here.`,
};

/* The place in a list of handles (or of rows with a handle) that is this
   codename, whole and without regard to case; -1 for none. */
export function matchIndex(list, name) {
  const want = String(name || "").trim().toLowerCase();
  if (!want) return -1;
  return (list || []).findIndex((x) => String((x && typeof x === "object" ? x.handle : x) || "").toLowerCase() === want);
}

let counter = 0;
/* The Motion switch as well as the device (plans/motion-2.md, fault 3):
   a smooth scroll given in script is not stilled by any CSS rule. */
const reduced = () => reducedMotion();

function make(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* The found row is marked in class and in words. */
function mark(row) {
  row.classList.add("is-found");
  const into = row.querySelector("th, .lb__who, .glist__label") || row;
  const word = make("span", "visually-hidden", "Found: ");
  word.setAttribute("data-found-word", "");
  into.prepend(word);
}
function unmark(root) {
  for (const w of root.querySelectorAll("[data-found-word]")) w.remove();
  for (const r of root.querySelectorAll(".is-found")) r.classList.remove("is-found");
}

function bring(row) {
  if (!row) return;
  row.setAttribute("tabindex", "-1");
  try { row.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" }); } catch {}
  try { row.focus({ preventScroll: true }); } catch {}
}

/* opts: host (an empty element), find + draw (from the service) or local
   (the rows drawn now), watch (the element, or elements, the board is
   drawn in; when they change the found rows go and Your place is
   reconsidered) and mine (the own row now drawn, or null). */
export function mountFindField(opts) {
  const host = opts.host;
  if (!host) return null;
  const id = `lb-find-${++counter}`;
  const root = make("div", "lb-find");
  const form = make("form", "lb-find__form");
  form.noValidate = true;
  form.setAttribute("role", "search");
  const field = make("div", "lb-find__field");
  const label = make("label", "lb-find__label", "Find a codename");
  label.htmlFor = id;
  const input = make("input", "lb-find__input");
  input.type = "text";
  input.id = id;
  input.maxLength = 64;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  input.setAttribute("enterkeyhint", "search");
  field.append(label, input);
  const go = make("button", "btn lb-find__go", "Find");
  go.type = "submit";
  const yours = make("button", "btn btn--quiet lb-find__yours", "Your place");
  yours.type = "button";
  yours.hidden = true;
  form.append(field, go, yours);
  const status = make("p", "lb-find__status");
  status.setAttribute("role", "status");
  const block = make("div", "lb-find__block");
  block.hidden = true;
  block.setAttribute("role", "group");
  block.setAttribute("aria-label", "Found codename and the places around it");
  const body = make("div", "lb-find__body");
  const clearBtn = make("button", "btn btn--quiet lb-find__clear", "Clear");
  clearBtn.type = "button";
  block.append(clearBtn, body);
  root.append(form, status, block);
  host.append(root);

  const watched = [].concat(opts.watch || []).filter(Boolean);
  const mineRow = () => {
    if (opts.mine) return opts.mine();
    for (const w of watched) {
      const r = w.querySelector(".is-me, [aria-current='true']");
      if (r) return r;
    }
    return null;
  };
  const say = (text) => { status.textContent = text || ""; };
  const refresh = () => { yours.hidden = !mineRow(); };

  function clear() {
    body.textContent = "";
    block.hidden = true;
    say("");
    for (const w of watched) unmark(w);
    if (obs) obs.takeRecords();
  }

  let seq = 0;
  let obs = null;
  async function submit(ev) {
    ev.preventDefault();
    const mine = ++seq;
    const name = input.value.trim();
    clear();
    if (!validHandle(name)) { say(SAYS.bad); return; }
    if (opts.local) {
      const rows = opts.local();
      const at = matchIndex(rows.map((r) => r.dataset.handle || ""), name);
      if (at < 0) { say(SAYS.noneHere(name)); return; }
      mark(rows[at]);
      if (obs) obs.takeRecords();
      bring(rows[at]);
      return;
    }
    go.disabled = true;
    try {
      const data = await opts.find(name);
      if (mine !== seq) return;
      if (!data || !data.found || !Array.isArray(data.entries) || !data.entries.length) { say(SAYS.none(name)); return; }
      const row = opts.draw(data, body);
      block.hidden = false;
      if (row) { mark(row); bring(row); }
    } catch (err) {
      if (mine !== seq) return;
      say(err && err.code === "bad_handle" ? SAYS.bad : err && err.code === "no_board" ? SAYS.none(name) : SAYS.error);
    } finally {
      if (mine === seq) go.disabled = false;
    }
  }
  form.addEventListener("submit", submit);
  clearBtn.addEventListener("click", () => { seq++; go.disabled = false; clear(); try { input.focus(); } catch {} });
  yours.addEventListener("click", () => bring(mineRow()));

  if (watched.length && typeof MutationObserver === "function") {
    obs = new MutationObserver(() => {
      /* The board was drawn again: what was found belongs to the old one. */
      seq++;
      go.disabled = false;
      if (!block.hidden || status.textContent || watched.some((w) => w.querySelector(".is-found"))) clear();
      refresh();
    });
    for (const w of watched) obs.observe(w, { childList: true, subtree: true });
  }
  refresh();
  return { clear, refresh };
}
