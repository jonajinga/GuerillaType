/* The leaderboards page's controls (release 202): the line with the
   reset and This week | All time, and the line of three pop-up buttons,
   the kind, the length or the board within it, and the word list. The
   markup is in src/leaderboards.njk; each pop-up button is a label with
   its own words and a chevron over a real select, so the list is the
   browser's own and works with a keyboard and a screen reader as a
   select does. lb/picker.js says what each choice offers.

   Drawn by pages/leaderboards-boot.js and leaderboards-time-skill.js,
   which hand it the state and take back what was chosen. */

import { KINDS, testOptions, testLabel, hasWordList, LANGUAGES } from "./picker.js";

const $ = (id) => document.getElementById(id);

function fill(select, options, value) {
  select.replaceChildren(...options.map((o) => new Option(o.name, o.value)));
  select.value = value;
  if (select.value !== value && select.options.length) select.selectedIndex = 0;
}
/* The words on the button are the chosen option's. */
function words(pop, select) {
  const t = pop.querySelector(".pop__text");
  const o = select.options[select.selectedIndex];
  if (t) t.textContent = o ? o.textContent : "";
}

/* The Games and Endless kinds' second choice, from the page's own
   data: [{ id, title, href }]. */
export function links() {
  try { return JSON.parse($("lb-link-data").textContent); } catch { return { games: [], endless: [] }; }
}

export function mountPicker({ onKind, onTest, onLang, onWin, onLink }) {
  const kind = $("lb-kind"), test = $("lb-test"), lang = $("lb-lang");
  const popKind = $("lb-pop-kind"), popTest = $("lb-pop-test"), popLang = $("lb-pop-lang");
  const seg = $("lb-win-seg");
  const data = links();
  fill(kind, KINDS.map((k) => ({ value: k.id, name: k.name })), KINDS[0].id);
  fill(lang, LANGUAGES.map((l) => ({ value: l.code, name: l.name })), "en");

  kind.addEventListener("change", () => onKind(kind.value));
  test.addEventListener("change", () => {
    const k = kind.value;
    if (k === "games" || k === "endless") onLink(k, test.value);
    else onTest(test.value);
  });
  lang.addEventListener("change", () => onLang(lang.value));
  if (seg) seg.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-win]");
    if (b && !b.disabled) onWin(b.dataset.win);
  });

  return {
    /* { kind, test, quote, lang, win, periods }: periods is "both"
       (This week and All time), or "none". */
    paint(s) {
      const k = KINDS.find((x) => x.id === s.kind) || KINDS[0];
      fill(kind, KINDS.map((x) => ({ value: x.id, name: x.name })), k.id);
      words(popKind, kind);

      let opts;
      if (k.id === "games") opts = data.games.map((g) => ({ value: g.id, name: g.title }));
      else if (k.id === "endless") opts = data.endless.map((g) => ({ value: g.id, name: g.title }));
      else opts = testOptions(k.id);
      if (k.id === "quotes" && s.quote) opts = [{ value: "quote", name: "This quote" }, ...opts];
      popTest.hidden = !opts.length;
      if (!popTest.hidden) {
        fill(test, opts, s.quote && k.id === "quotes" ? "quote" : s.link || s.test);
        test.setAttribute("aria-label", k.link ? (k.id === "games" ? "Game" : "Group of runs") : testLabel(k.id));
        words(popTest, test);
      }

      popLang.hidden = !hasWordList(k.id, s.test);
      if (!popLang.hidden) {
        lang.value = s.lang;
        words(popLang, lang);
      }

      if (seg) {
        seg.hidden = s.periods !== "both";
        for (const b of seg.querySelectorAll("[data-win]")) b.setAttribute("aria-pressed", String(b.dataset.win === s.win));
      }
    },
  };
}

/* "1 d 10 h", "10 h 12 min", "12 min": how long a board has left, in
   the plain units, for the line under the title. */
export function leftShort(ms) {
  if (!(ms > 0)) return "";
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
  if (d) return `${d} d ${h} h`;
  if (h) return `${h} h ${m} min`;
  return `${m} min`;
}
