/* The keyboard shortcuts, and the short list of them that ? opens
   (plans/options.md, section 11, item 4: it took the place of the "How
   it works" window, whose place in More went to the guide). Ctrl+/ and
   Cmd+/ open the list too.

   The list names only shortcuts this site has, read from the code that
   handles them: this file (search, the list, Alt and a letter), the
   reader (reader/reader.js: Enter, the arrows, J, K, Z, Esc; and
   highlights/reader-hl.js: H, N, S), the
   typing input (engine/input-capture.js: Tab then Enter, Esc, Enter,
   Ctrl+Backspace, and in a long text Tab, Shift+Enter and Ctrl+Enter)
   and the practice page (pages/practice-boot.js: Enter on the results
   card). It is drawn each time it opens, so it follows
   Quick restart and the one-key switch in Settings. The guide's
   Keyboard shortcuts section has the whole table.

   Navigation shortcuts use Alt+letter so they coexist with active typing
   on the practice surface — single-letter shortcuts would be eaten by
   the input-capture's "any printable key refocuses the typing input"
   behavior. Alt+key combinations don't conflict and work everywhere. */

import { getActive, testConfig } from "./profiles.js";
import { icon } from "./util/icons.js";
import { playAddress } from "./nav-current.js";
import { jobKey, readKeyJobs } from "./keyboards/jobs-keys.js";
import { actsAlone, keyTitle, jobsText } from "./keyboards/jobs.js";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");

/* Settings -> Keyboard shortcuts. A one-key shortcut must be possible to
   turn off (WCAG 2.1.4): speech input types characters, and a stray ?
   should not open a dialog. Read per keypress so a change in another
   tab applies at once. */
function singleKeyOff() {
  try { const p = getActive(); return !!(p && p.preferences && p.preferences.singleKeyShortcutsOff); } catch { return false; }
}
function quickRestart() {
  try { return testConfig(getActive()).quickRestart || "off"; } catch { return "off"; }
}
function paragraphRestart() {
  try { return testConfig(getActive()).paragraphRestart || "tab"; } catch { return "tab"; }
}
/* A typing test's or a game's own input: "/" there opens search until
   the run begins. */
const TYPING_INPUTS = new Set(["tt-input", "tt-ghost-input", "game-input"]);
const typingInput = (el) => !!(el && TYPING_INPUTS.has(el.id));
/* Where Play goes (nav-current.js, playAddress), or "" where there is no
   Play: the build without accounts, which has no ranked runs, and a
   child's place, which has no boards. The account service's address is
   in the page only with accounts (layouts/base.njk). */
function playHref() {
  const d = document.documentElement;
  if (d.hasAttribute("data-child") || !document.querySelector('meta[name="gt-api"]')) return "";
  return playAddress(d.hasAttribute("data-signed-in"));
}
/* Where Race now is (plans/racing.md, RC1): the Race page, which
   presses its own Race now when it opens at #now, with an account or
   without. "" where there are no races: the build without accounts, and a
   child's place, which has no strangers. */
function raceHref() {
  const d = document.documentElement;
  if (d.hasAttribute("data-child") || !document.querySelector('meta[name="gt-api"]')) return "";
  return "/race/#now";
}
/* A page may use a letter itself, as First keys and the race of two do, and
   some hear it only after this file has. So a one-key shortcut waits until
   every listener has had the key, and gives way to a page that used it. */
function unlessUsed(e, go) {
  setTimeout(() => { if (!e.defaultPrevented) go(); });
}
/* A page whose keys belong to a test or a game: any letter begins or
   goes on with the run there, until the test's results card shows. */
function keysTaken() {
  if (document.body && document.body.hasAttribute("data-running")) return true;
  /* Every page typed on says so (`typed: true` in its front matter), its
     start and its end among them: a letter there may be the child's name, or
     the last of a race. */
  if (!document.documentElement.hasAttribute("data-typing-page") && ![...TYPING_INPUTS].some((id) => document.getElementById(id))) return false;
  const card = document.getElementById("tt-results");
  return !(card && !card.hidden);
}
/* A run in progress and not paused (util/run-state.js). */
function runGoing() {
  const b = document.body;
  /* Keys already kept for the test by the early script (typing-shell.njk)
     count as a run going until practice-boot.js has typed them, as in
     layouts/base.njk. */
  return !!window.__ttEarlyTyped || (!!b && b.hasAttribute("data-running") && !b.hasAttribute("data-paused"));
}
const ALT_LABEL = isMac ? "⌥" : "Alt";
const MOD_LABEL = isMac ? "⌘" : "Ctrl";

/* The rows, as the shortcuts stand now. keys: a list of keys pressed
   together, or `then` for one after the other. */
function rows() {
  const quick = quickRestart();
  const off = singleKeyOff();
  /* A long text on the page (a book, a poem, one of your texts:
     practice-boot.js marks <html> with data-long-text) has keys of its
     own, listed in a group of their own there and nowhere else, so the
     list stays short. Tab restarts its paragraph, and Tab then Enter the
     whole text, whatever Quick restart says (engine/input-capture.js). */
  const long = document.documentElement.hasAttribute("data-long-text");
  const paraTab = long && paragraphRestart() === "tab";
  const test = [];
  if (paraTab) test.push({ keys: ["Tab"], then: ["Enter"], desc: "Restart the whole text. A second Tab leaves the text instead." });
  else if (quick === "tab") test.push({ keys: ["Tab"], desc: "Restart the test" });
  else test.push({ keys: ["Tab"], then: ["Enter"], desc: "Restart the test. A second Tab leaves the text instead." });
  if (quick === "enter") test.push({ keys: ["Enter"], desc: "Restart the test" });
  if (quick === "esc") test.push({ keys: ["Esc"], desc: "Restart the test. To see your results, press End test while you type." });
  else test.push({ keys: ["Esc"], desc: "End the test and see your results" });
  test.push({ keys: ["Enter"], desc: "The next test, on the results card. With Shift, the previous text." });
  /* Race (pages/ranked-run.js, release 2), where a ranked card offers it. */
  if (document.getElementById("tt-ranked-race")) test.push({ keys: ["A"], desc: off ? "Race the run just above: turned off, so use its button" : "Race the run just above, on a ranked run's results card" });
  test.push({ keys: isMac ? ["⌥", "Delete"] : ["Ctrl", "Backspace"], desc: "Go back a whole word" });
  /* A long text: a book, a poem, a parable, an idiom or one of your
     texts (the owner's request of 7 November 2026). */
  const text = [];
  if (long) {
    if (paraTab) text.push({ keys: ["Tab"], desc: "Back to the start of the paragraph" });
    text.push({ keys: ["Shift", "Enter"], desc: "Skip the rest of the sentence" });
    text.push({ keys: [MOD_LABEL, "Enter"], desc: "Skip the rest of the paragraph" });
  }
  const site = [
    { keys: [MOD_LABEL, "K"], desc: "Search" },
    { keys: ["/"], desc: off ? "Search, when no test or game is going: turned off" : "Search, when no test or game is going" },
    { keys: ["?"], desc: off ? `This list: turned off, so press ${MOD_LABEL} / instead` : `This list, as does ${MOD_LABEL} /` },
    /* Play (plans/competing.md, release 1), where the menus hold it:
       the build with accounts, and not in a child's place. */
    ...(playHref() ? [{ keys: ["P"], desc: off ? "Play, a rated text: turned off" : "Play, a rated text, on a page with no test or game" }] : []),
    /* R, Race now, is in the guide's whole table and not in this short
       list, which another gate holds to ten rows (check-quick-menu.mjs). */
    { keys: [ALT_LABEL, "T"], desc: "Switch between your light and dark themes" },
    { keys: [ALT_LABEL, "letter"], desc: "Go to a page: H home, P practice, L lessons, D drills, C challenges, Q quotes, B library, S stats, U guide, X your texts" },
  ];
  /* The reader's keys (reader/reader.js), listed where a reader is open:
     the reader page, and Read on the practice page. */
  /* A Wikipedia article's chapters are its pages (reader.js, book.unit). */
  const whole = document.querySelector('.reader[data-kind="wiki"]') ? "page" : "chapter";
  const reading = !document.querySelector(".reader") ? [] : [
    { keys: ["Enter"], desc: "Read the paragraph with focus alone" },
    { keys: ["←"], desc: "The previous paragraph, reading one at a time" },
    { keys: ["→"], desc: "The next paragraph, reading one at a time" },
    { keys: ["K"], desc: off ? "The previous paragraph: turned off, so use the arrow" : `The previous paragraph, or the one above in the whole ${whole}` },
    { keys: ["J"], desc: off ? "The next paragraph: turned off, so use the arrow" : `The next paragraph, or the one below in the whole ${whole}` },
    { keys: ["Z"], desc: off ? "Zen: turned off, so use its button" : "Zen: only the text, full screen where the browser allows it" },
    { keys: ["Esc"], desc: `Leave Zen, or go back to the whole ${whole} from one paragraph` },
    /* Highlights and notes (highlights/reader-hl.js). */
    { keys: ["H"], desc: off ? "Highlight: turned off, so select words and use the bar" : "Highlight the selected words, or the paragraph with focus" },
    { keys: ["N"], desc: off ? "Note: turned off, so use Note in the bar" : "Add a note to the selection or the paragraph with focus" },
    { keys: ["S"], desc: off ? "Select by word: turned off, so select with the mouse or a finger" : "Select by word: the arrows move, Shift with them selects, Enter opens the bar" },
  ];
  /* The keys the person gave jobs (keyboards/jobs.js): those that act on
     their own, and those that act with the hold key down. */
  const { keys, hold } = readKeyJobs();
  const own = Object.keys(keys).filter((c) => actsAlone(c) || hold).map((c) => ({ keys: actsAlone(c) ? [keyTitle(c)] : [keyTitle(hold), keyTitle(c)], desc: jobsText(keys[c]) }));
  return { test, text, site, own, reading, off };
}

const ROUTES = {
  h: "/", p: "/practice/", l: "/lessons/", d: "/drills/",
  c: "/challenges/", q: "/quotes/", b: "/library/",
  s: "/stats/", u: "/guide/", x: "/texts/",
};

const kbd = (k) => `<kbd>${escapeHtml(k)}</kbd>`;
const keysHtml = (r) => r.keys.map(kbd).join(`<span class="shortcuts__plus" aria-hidden="true">+</span>`)
  + (r.then ? `<span class="shortcuts__then">then</span>${r.then.map(kbd).join("")}` : "");
const listHtml = (title, list) => `
  <section class="shortcuts-group">
    <h3 class="shortcuts-group__title">${title}</h3>
    <dl class="shortcuts-list">
      ${list.map((r) => `<dt>${keysHtml(r)}</dt><dd>${escapeHtml(r.desc)}</dd>`).join("")}
    </dl>
  </section>`;

let overlay = null;
function build() {
  if (overlay) return overlay;
  const el = document.createElement("dialog");
  el.id = "shortcuts-overlay";
  el.className = "shortcuts-overlay";
  el.setAttribute("aria-labelledby", "shortcuts-overlay-title");
  el.innerHTML = `
    <div class="shortcuts-overlay__head">
      <h2 class="shortcuts-overlay__title" id="shortcuts-overlay-title">Keyboard shortcuts</h2>
      <button type="button" class="shortcuts-overlay__close" aria-label="Close">${icon("x")}</button>
    </div>
    <div class="shortcuts-overlay__body" data-shortcuts-body></div>
    <div class="shortcuts-overlay__foot" data-shortcuts-foot></div>
  `;
  document.body.appendChild(el);
  el.querySelector(".shortcuts-overlay__close").addEventListener("click", () => close());
  el.addEventListener("click", (e) => { if (e.target === el) close(); });
  el.addEventListener("close", () => { overlay && overlay.classList.remove("is-open"); });
  overlay = el;
  return el;
}
function fill(el) {
  const { test, text, site, own, reading, off } = rows();
  el.querySelector("[data-shortcuts-body]").innerHTML = (reading.length ? listHtml("Reading", reading) : "") + listHtml("In a test", test) + (text.length ? listHtml("In this text", text) : "") + listHtml("Anywhere", site) + (own.length ? listHtml("Your keys", own) : "");
  el.querySelector("[data-shortcuts-foot]").innerHTML = (off
    ? `<p>The one-key shortcuts are turned off. <a href="/settings/#pref-singleKeyShortcutsOff">Turn them on in Settings</a>.</p>`
    : `<p>The one-key shortcuts act only when you are not typing. <a href="/settings/#pref-singleKeyShortcutsOff">Turn them off in Settings</a>.</p>`)
    + `<p><a href="/guide/keyboard-shortcuts/">Every shortcut, in the guide</a></p>`;
}
function open() {
  const el = build();
  fill(el);
  if (!el.open) el.showModal();
  el.classList.add("is-open");
}
function close() {
  if (overlay && overlay.open) overlay.close();
}
/* For the command line in Search ("Show the keyboard shortcuts"). */
window.openShortcuts = open;
function escapeHtml(s){return String(s).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]))}

/* A person who types on past the end of a run, after the card's own guard
   has let go (pages/practice-boot.js holds it 2.5 seconds at most), means
   no shortcut: a "p" or an "r" in a word took them to another page. So on
   the card a letter is a shortcut only after a second with none typed. */
const TYPING_ON_MS = 1000;
let typedAt = -Infinity;
function typingOn(e) {
  if (typeof e.key !== "string" || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return false;
  const before = typedAt, card = document.getElementById("tt-results");
  typedAt = performance.now();
  return !!card && !card.hidden && typedAt - before < TYPING_ON_MS;
}

document.addEventListener("keydown", (e) => {
  const more = typingOn(e);
  /* A key the person gave a job (keyboards/jobs.js), before all else. */
  if (jobKey(e)) return;
  const tag = (e.target && e.target.tagName) || "";
  const editable = tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable);
  if (more && !editable && tag !== "SELECT") return;

  // Ctrl/Cmd+/ opens the list from anywhere — including while typing.
  const isCtrlSlash = e.key === "/" && (e.ctrlKey || e.metaKey);
  if (isCtrlSlash) { e.preventDefault(); e.stopPropagation(); open(); return; }

  // Cmd/Ctrl+K opens site search palette.
  if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey) && !e.altKey) {
    e.preventDefault(); e.stopPropagation();
    if (window.openSearch) window.openSearch();
    return;
  }

  /* A plain "a", for the run above, on a ranked run's results card
     presses Race, the recording of that run (pages/ranked-run.js,
     release 2). Not R, which is Race now (below).
     Only while that button is on the card, so never as typing; not in a
     field or over a dialog, and not with the one-key shortcuts turned
     off. */
  if ((e.key === "a" || e.key === "A") && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat
      && !editable && tag !== "SELECT" && !singleKeyOff() && !document.querySelector("dialog[open]")) {
    const raceBtn = document.getElementById("tt-ranked-race");
    if (raceBtn && raceBtn.getClientRects().length && !raceBtn.disabled) { e.preventDefault(); e.stopImmediatePropagation(); raceBtn.click(); return; }
  }

  /* "/" opens search as well, as on many sites, wherever it cannot be
     meant as typing (the owner's request of 8 November 2026): on every
     page, a typing test's or a game's own input included, whenever no
     run is going (ready, paused or on the results). No text begins
     with "/" (pages/practice-boot.js, firstNotSlash), so a test never
     needs one to start. During a run it types, since code, paths and
     some books hold it. Not in any other field or a list, not over an
     open dialog, and not with the one-key shortcuts turned off
     (WCAG 2.1.4). The early script in layouts/base.njk keeps the same
     rule until this file has loaded. */
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && (typingInput(e.target) || (!editable && tag !== "SELECT"))
      && !singleKeyOff() && !runGoing() && !document.querySelector("dialog[open]")) {
    /* Immediate: the typing input's own listener on the document
       (engine/input-capture.js) must not take focus back. */
    e.preventDefault(); e.stopImmediatePropagation();
    /* Straight to the site search, in one step, since release 371
       (plans/menu-overhaul.md). From release 200 until then "/" opened
       your picture's menu with focus in a field there, and the first
       key typed closed the menu and opened the search. */
    if (window.openSearch) window.openSearch();
    return;
  }

  /* A plain "?" opens the list, but never as typing: not in a field or
     the typing input, not while a run or a game is going (whatever has
     focus, the next key is meant for it), not in a menu or over another
     dialog, and not with the one-key shortcuts turned off. */
  /* By the character, not the key: on many layouts "/" itself takes
     Shift (Shift+7 on a German keyboard), and must not open the list. */
  const isQuestionMark = e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey;
  if (isQuestionMark && !editable && tag !== "SELECT" && !singleKeyOff() && !document.body.hasAttribute("data-running")
      && !(e.target && e.target.closest && e.target.closest('[role="menu"], [role="listbox"]'))
      && !document.querySelector("dialog[open]:not(#shortcuts-overlay)")) {
    e.preventDefault(); e.stopPropagation(); open(); return;
  }

  /* A plain "p" is Play (plans/competing.md, release 1): a rated text
     of the kind last typed rated. Never as typing: not in a field, not
     on a page whose keys belong to a test or a game until its results
     show, not in a menu or over a dialog, and not with the one-key
     shortcuts turned off. */
  if ((e.key === "p" || e.key === "P") && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat
      && !editable && tag !== "SELECT" && !singleKeyOff() && !keysTaken()
      && !(e.target && e.target.closest && e.target.closest('[role="menu"], [role="listbox"]'))
      && !document.querySelector("dialog[open]")) {
    const play = playHref();
    if (play) { unlessUsed(e, () => { window.location.href = play; }); return; }
  }

  /* A plain "r" is Race now (plans/racing.md, RC1), under the rule P
     keeps: never as typing, not in a field, not on a page whose keys
     belong to a test or a game until its results show, not in a menu or
     over a dialog, and not with the one-key shortcuts turned off. On the
     Race page it presses the button that is there. */
  if ((e.key === "r" || e.key === "R") && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat
      && !editable && tag !== "SELECT" && !singleKeyOff() && !keysTaken()
      && !(e.target && e.target.closest && e.target.closest('[role="menu"], [role="listbox"]'))
      && !document.querySelector("dialog[open]")) {
    const race = raceHref();
    if (race) {
      unlessUsed(e, () => {
        const here = document.getElementById("race-now");
        if (here && here.getClientRects().length) { if (!here.disabled) here.click(); }
        else window.location.href = race;
      });
      return;
    }
  }

  // Esc closes any open dialog (shortcuts overlay, search palette).
  if (e.key === "Escape") {
    const search = document.getElementById("site-search");
    if (search && search.open) { e.preventDefault(); search.close(); return; }
    if (overlay && overlay.open) { e.preventDefault(); close(); return; }
  }

  // Alt+letter navigation + actions work EVERYWHERE — including the
  // typing surface. Use e.code (KeyR) instead of e.key because some
  // platforms emit alternate glyphs for Alt+letter (e.g. Option+R = ®).
  // Alt+R was the legacy restart binding — replaced by Tab+Enter on
  // the practice surface (handled in input-capture.js) since Alt+R
  // collides with NVIDIA GeForce overlay and other gaming overlays.
  /* On a Mac, Option+letter is how accents and many letters are typed
     (Option+E, Option+U; Option+L is ł on the Polish Pro layout). In a
     text field or the typing surface it must type, not take the person
     to another page. Elsewhere the shortcuts still work. */
  if (e.altKey && !e.ctrlKey && !e.metaKey && !(isMac && editable)) {
    const code = e.code || "";
    const letter = code.startsWith("Key") ? code.slice(3).toLowerCase() : (e.key || "").toLowerCase();
    if (letter === "t") { e.preventDefault(); e.stopPropagation(); window.toggleTheme && window.toggleTheme(); return; }
    if (ROUTES[letter]) {
      e.preventDefault(); e.stopPropagation();
      /* Stats opens over the page (panel-links.js); the rest are pages. */
      if (!(window.gtOpenPanel && window.gtOpenPanel(ROUTES[letter], document.activeElement))) window.location.href = ROUTES[letter];
      return;
    }
  }
}, { capture: true });
