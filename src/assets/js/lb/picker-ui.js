/* The leaderboards page's three choices (release 275; the owner's design
   of December 1, 2026, "Boards, Redesigned"), in the Change board sheet:
   What, Which, and Language, each a pop-up button (a real select under
   a label, so the list is the browser's own); and
   the period as tabs over the board. lb/picker.js says what
   each choice offers; the markup is in src/leaderboards.njk.

   The period's tabs are a tablist: the arrow keys move and choose.

   Drawn by pages/leaderboards-boot.js and leaderboards-time-skill.js,
   which hand it the state and take back what was chosen. */

import { KINDS, testOptions, testLabel, hasWordList, LANGUAGES } from "./picker.js";

const $ = (id) => document.getElementById(id);

/* The Games and Endless kinds' second choice, from the page's own
   data: [{ id, title, href }]. */
export function links() {
  try { return JSON.parse($("lb-link-data").textContent); } catch { return { games: [], endless: [] }; }
}

/* A pop-up list's options, drawn again only when they change, so a
   choice keeps its focus; the button's words follow the chosen one. */
function fillSelect(select, options, value) {
  const sig = options.map((o) => `${o.value}\u0001${o.name}`).join("\u0002");
  if (select.dataset.sig !== sig) {
    select.dataset.sig = sig;
    select.replaceChildren(...options.map((o) => new Option(o.name, o.value)));
  }
  select.value = value;
  if (select.selectedIndex < 0 && select.options.length) select.selectedIndex = 0;
  words(select);
}

function words(select) {
  const t = select.closest(".pop")?.querySelector(".pop__text");
  const o = select.options[select.selectedIndex];
  if (t) t.textContent = o ? o.textContent : "";
}

/* The period's tabs: the arrow keys, Home and End move along them and
   choose. */
function rove(row) {
  row.addEventListener("keydown", (ev) => {
    const items = [...row.querySelectorAll("button:not([hidden])")];
    const at = items.indexOf(document.activeElement);
    if (at < 0) return;
    let to = -1;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") to = Math.min(items.length - 1, at + 1);
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") to = Math.max(0, at - 1);
    else if (ev.key === "Home") to = 0;
    else if (ev.key === "End") to = items.length - 1;
    if (to < 0) return;
    ev.preventDefault();
    for (const b of items) b.tabIndex = -1;
    items[to].tabIndex = 0;
    items[to].focus({ preventScroll: true });
    items[to].click();
  });
}

export function mountPicker({ onKind, onTest, onLang, onWin, onLink }) {
  const kind = $("lb-kind"), test = $("lb-test"), lang = $("lb-lang");
  const testBox = $("lb-which"), langBox = $("lb-language");
  const tabs = $("lb-periods");
  const data = links();
  let shownKind = KINDS[0].id;

  lang.replaceChildren(...LANGUAGES.map((l) => new Option(l.name, l.code)));
  if (tabs) rove(tabs);
  kind.addEventListener("change", () => {
    /* Service (release 311) is a page of its own, reached by its row
       under the choices, as Games and Endless are: a list that changed
       its page on arrowing would be a trap. */
    onKind(kind.value);
  });
  test.addEventListener("change", () => {
    if (shownKind === "games" || shownKind === "endless") onLink(shownKind, test.value);
    else onTest(test.value);
  });
  lang.addEventListener("change", () => onLang(lang.value));
  if (tabs) tabs.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-win]");
    if (b && !b.disabled) onWin(b.dataset.win);
  });

  return {
    /* { kind, test, quote, lang, link, win, periods }: periods is a list
       of { id, name } tabs, "both" (This week and All time) or "none". */
    paint(s) {
      const k = KINDS.find((x) => x.id === s.kind) || KINDS[0];
      shownKind = k.id;
      fillSelect(kind, KINDS.map((x) => ({ value: x.id, name: x.name })), k.id);

      let opts;
      if (k.id === "games") opts = data.games.map((g) => ({ value: g.id, name: g.title }));
      else if (k.id === "endless") opts = data.endless.map((g) => ({ value: g.id, name: g.title }));
      else opts = testOptions(k.id);
      if (k.id === "quotes" && s.quote) opts = [{ value: "quote", name: "This quote" }, ...opts];
      testBox.hidden = !opts.length;
      if (!testBox.hidden) {
        fillSelect(test, opts, s.quote && k.id === "quotes" ? "quote" : s.link || s.test);
        const label = k.link ? (k.id === "games" ? "Game" : "Group of runs") : testLabel(k.id);
        test.setAttribute("aria-label", `Which: ${label.toLowerCase()}`);
      }

      langBox.hidden = !hasWordList(k.id, s.test);
      if (!langBox.hidden) {
        lang.value = s.lang;
        words(lang);
      }

      if (tabs) {
        const list = Array.isArray(s.periods) ? s.periods : s.periods === "both" ? [{ id: "week", name: "This week" }, { id: "all", name: "All time" }] : [];
        tabs.hidden = !list.length;
        const sig = list.map((t) => `${t.id}:${t.name}`).join("|");
        if (tabs.dataset.sig !== sig) {
          tabs.dataset.sig = sig;
          tabs.replaceChildren(...list.map((t) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "lb-tab";
            b.setAttribute("role", "tab");
            b.setAttribute("aria-controls", "lb-board");
            b.dataset.win = t.id;
            b.textContent = t.name;
            return b;
          }));
        }
        /* This month, or a closed period, chosen in More filters: no
           tab is chosen, and the first keeps the Tab key's stop. */
        const on = list.some((t) => t.id === s.win) ? s.win : "";
        for (const b of tabs.children) {
          const sel = b.dataset.win === on;
          b.setAttribute("aria-selected", String(sel));
          b.tabIndex = sel || (!on && b === tabs.firstElementChild) ? 0 : -1;
        }
      }
    },
  };
}

/* "1 d 10 h", "10 h 12 min", "12 min": how long a board has left, for
   the line beside your place (lb/reset-text.js, release 243). */
export { leftShort } from "./reset-text.js";
