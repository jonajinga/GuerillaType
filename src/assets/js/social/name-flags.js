/* The country flag beside a codename (release flags; plans/guerrilla-
   theme.md, "Country flags"). Accounts only, since only an account has a
   codename.

   A person who wears a country flag from the Supply Depot shows it
   beside their codename, unless they turn off Show my flag beside my
   codename in the Cache (it starts on). The account service puts it
   beside every codename it names (`flagCc` beside `handle`, `fromFlagCc`
   beside `from`, `withFlagCc` beside `with`; workers/api/src/social/
   codename-flag.ts), and net/api.js hands every answer here, so
   social/rank-tag.js finds a codename's flag without each page passing
   it on. Your own codename takes this browser's own choice, at once.

   A flag says nothing about where a person lives: anyone may fly any
   flag. The drawing is the flag's own small file (lib/og/flags.js),
   loaded only where a flag is shown; its name, for a screen reader,
   comes with engine/countries.js, loaded then too. */

import { flagSrc, flagSvg, ownFlag } from "../og/flags.js";

const seen = new Map();
const KEYS = { handle: "flagCc", from: "fromFlagCc", with: "withFlagCc" };
const CC = /^[a-z]{2}$/;

/* Remember the flags an answer carries. An answer that names a person
   without one says they show none (any more). */
export function noteFlags(data, depth = 0) {
  if (!data || typeof data !== "object" || depth > 12) return;
  if (Array.isArray(data)) { for (const x of data) noteFlags(x, depth + 1); return; }
  for (const key in KEYS) {
    const h = data[key];
    if (typeof h !== "string" || !h) continue;
    const cc = data[KEYS[key]];
    if (typeof cc === "string" && CC.test(cc)) seen.set(h, cc); else seen.delete(h);
  }
  for (const k in data) if (data[k] && typeof data[k] === "object") noteFlags(data[k], depth + 1);
}

/* The flag your own codename shows (lib/og/flags.js): the country flag
   the open profile wears and holds, while the switch is on; else "". */
export { ownFlag };

export const flagOfHandle = (handle) => seen.get(String(handle || "")) || "";

/* A flag's <svg> (lib/og/flags.js, flagSvg) as an element. */
const flagEl = (cc, o) => {
  const t = document.createElement("template");
  t.innerHTML = flagSvg(cc, o);
  return t.content.firstElementChild;
};

/* The small flag: a drawing of the flag from its sprite, its name filled
   in once the list of names has loaded, as an image's alt was. */
export function flagNode(cc) {
  if (!flagSrc(cc)) return null;
  const svg = flagEl(cc, { cls: "name-flag", w: 16, h: 12 });
  import("../engine/countries.js").then((m) => {
    const t = m.flagOfText(cc);
    if (t) { svg.removeAttribute("aria-hidden"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", t.replace(/^the f/, "F")); }
  }).catch(() => {});
  pairSoon();
  return svg;
}

/* The flag on a flagpole beside a picture (release 229; the owner,
   November 30, 2026: "couldnt we show the flag as the flagpole here? I'd
   prefer to show the flag like that wherever the user icon is
   actually"). social/person.js puts it on every disc whose person shows
   a flag: a thin pole in the theme's ink standing at the picture's
   left (release 252), the same small flag at its top, flying toward
   the picture. The disc says nothing to a
   screen reader, so the flag after the codename beside it stays, for
   its name, and is only hidden from the eye (data-on-pole). */
export function poleNode(cc, handle) {
  const src = flagSrc(cc);
  if (!src) return null;
  const s = document.createElement("span");
  s.className = "disc__pole";
  s.setAttribute("aria-hidden", "true");
  s.dataset.flag = cc;
  s.dataset.handle = String(handle || "");
  s.append(flagEl(cc, { w: 16, h: 12 }));
  return s;
}

/* Hide from the eye each flag after a codename whose picture beside it
   (the nearest few boxes around) carries the same flag on its pole. */
const shownPole = (p) => getComputedStyle(p).display !== "none";
const nameOf = (img) => {
  const c = img.closest(".codename") || (img.parentElement && img.parentElement.querySelector(".codename"));
  return c ? c.textContent.trim() : "";
};
export function pairPoles(root = document) {
  for (const img of root.querySelectorAll(".name-flag")) {
    const cc = img.dataset.flag, who = nameOf(img);
    let on = false;
    for (let a = img.parentElement, i = 0; a && i < 5 && !on; a = a.parentElement, i++) {
      on = [...a.querySelectorAll(`.disc__pole[data-flag="${cc}"]`)].some((p) => p.dataset.handle === who && (shownPole(p) || !!p.parentElement.querySelector("use[data-flag]")));
    }
    if (on) img.dataset.onPole = ""; else delete img.dataset.onPole;
  }
}
let pending = 0;
export function pairSoon() {
  if (pending || typeof requestAnimationFrame !== "function") return;
  pending = requestAnimationFrame(() => { pending = 0; pairPoles(); setTimeout(pairPoles, 400); });
}
