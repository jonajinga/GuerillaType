/* The leaderboards page's three choices (release 275; the owner's design
   of December 1, 2026, "Boards, Redesigned"), in the Change board sheet:
   What and Which, each a row of chips, and Language, a pop-up button
   (a real select under a label, so the list is the browser's own); and
   the period as tabs over the board. lb/picker.js says what
   each choice offers; the markup is in src/leaderboards.njk.

   A row of chips never wraps to a second line (the owner, December 1,
   2026): a row that does not fit scrolls sideways inside itself, and a
   chip's words are never cut (it is as wide as its words). Each row is
   a toolbar with one stop for the Tab key, its chosen chip; the arrow
   keys, Home and End move along it, and Enter or Space chooses. The
   period's tabs are a tablist: the arrow keys move and choose.

   Drawn by pages/leaderboards-boot.js and leaderboards-time-skill.js,
   which hand it the state and take back what was chosen. */

import { KINDS, testOptions, testLabel, hasWordList, LANGUAGES } from "./picker.js";

const $ = (id) => document.getElementById(id);

/* The Games and Endless kinds' second choice, from the page's own
   data: [{ id, title, href }]. */
export function links() {
  try { return JSON.parse($("lb-link-data").textContent); } catch { return { games: [], endless: [] }; }
}

/* A row's chips, drawn again only when its options change, so a press
   keeps its focus. */
function fillRow(row, options, value, attr) {
  const sig = options.map((o) => `${o.value}\u0001${o.name}`).join("\u0002");
  if (row.dataset.sig !== sig) {
    row.dataset.sig = sig;
    row.replaceChildren(...options.map((o) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset[attr] = o.value;
      b.textContent = o.name;
      return b;
    }));
  }
  let chosen = null;
  for (const b of row.children) {
    const on = b.dataset[attr] === value;
    b.setAttribute("aria-pressed", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on) chosen = b;
  }
  if (!chosen && row.firstElementChild) row.firstElementChild.tabIndex = 0;
  if (chosen) inView(row, chosen);
}

/* The chosen chip in sight, by the row's own scroll alone: the page
   itself never moves. */
function inView(row, chip) {
  const pad = 16;
  const left = chip.offsetLeft - row.offsetLeft;
  if (left < row.scrollLeft + pad) row.scrollLeft = Math.max(0, left - pad);
  else if (left + chip.offsetWidth > row.scrollLeft + row.clientWidth - pad) row.scrollLeft = left + chip.offsetWidth - row.clientWidth + pad;
}

/* Arrow keys, Home and End along a row; `choose` for a tablist, where
   moving is choosing. */
function rove(row, choose) {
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
    inView(row, items[to]);
    if (choose) items[to].click();
  });
}

export function mountPicker({ onKind, onTest, onLang, onWin, onLink }) {
  const kind = $("lb-kind"), test = $("lb-test"), lang = $("lb-lang");
  const testBox = $("lb-which"), langBox = $("lb-language");
  const tabs = $("lb-periods");
  const data = links();
  let shownKind = KINDS[0].id;

  for (const row of [kind, test]) rove(row, false);
  const langPop = lang.closest(".pop");
  lang.replaceChildren(...LANGUAGES.map((l) => new Option(l.name, l.code)));
  if (tabs) rove(tabs, true);
  kind.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-kind]");
    if (!b) return;
    /* Service (release 311) is a page of its own: choosing it opens it. */
    const k = KINDS.find((x) => x.id === b.dataset.kind);
    if (k && k.href) location.assign(k.href);
    else onKind(b.dataset.kind);
  });
  test.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-test]");
    if (!b) return;
    if (shownKind === "games" || shownKind === "endless") onLink(shownKind, b.dataset.test);
    else onTest(b.dataset.test);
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
      fillRow(kind, KINDS.map((x) => ({ value: x.id, name: x.name })), k.id, "kind");

      let opts;
      if (k.id === "games") opts = data.games.map((g) => ({ value: g.id, name: g.title }));
      else if (k.id === "endless") opts = data.endless.map((g) => ({ value: g.id, name: g.title }));
      else opts = testOptions(k.id);
      if (k.id === "quotes" && s.quote) opts = [{ value: "quote", name: "This quote" }, ...opts];
      testBox.hidden = !opts.length;
      if (!testBox.hidden) {
        fillRow(test, opts, s.quote && k.id === "quotes" ? "quote" : s.link || s.test, "test");
        const label = k.link ? (k.id === "games" ? "Game" : "Group of runs") : testLabel(k.id);
        test.setAttribute("aria-label", `Which: ${label.toLowerCase()}`);
      }

      langBox.hidden = !hasWordList(k.id, s.test);
      if (!langBox.hidden) {
        lang.value = s.lang;
        const o = lang.options[lang.selectedIndex];
        const t = langPop && langPop.querySelector(".pop__text");
        if (t) t.textContent = o ? o.textContent : "";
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
