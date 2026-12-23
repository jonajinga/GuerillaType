/* The keyboard's life (plans/keyboards-free.md, release 7): how the build a
   person types on looked, day by day, so that it can be played from its first
   day. preferences.keyboardLife is a list, oldest first,

     [{ d: "2026-12-22", parts: [ids], form: "split" or "", layout: "dvorak" }]

   one for a day on which it changed, as it stood when the day ended, LIFE_MAX at
   most: past that every second of the older half is let go, so the first day is
   always there. Pure: no DOM, no storage. */
import { cleanKeyboard, FORMS } from "./build.js";
export const LIFE_MAX = 80;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export function cleanLife(raw) {
  const out = [];
  for (const e of Array.isArray(raw) ? raw.slice(-2 * LIFE_MAX) : []) {
    if (!e || typeof e !== "object" || !DAY.test(e.d) || (out.length && e.d <= out[out.length - 1].d)) continue;
    out.push({ d: e.d, parts: Array.isArray(e.parts) ? e.parts.filter((x) => typeof x === "string" && x.length <= 60).slice(0, 12) : [], form: FORMS.includes(e.form) ? e.form : "", layout: typeof e.layout === "string" ? e.layout.slice(0, 160) : "qwerty" });
  }
  return out;
}
const same = (a, b) => a.form === b.form && a.layout === b.layout && a.parts.join() === b.parts.join();
/* The list with today's keyboard on it, or the list itself when nothing changed. */
export function withToday(raw, keyboard, layout, day) {
  const life = cleanLife(raw), k = cleanKeyboard(keyboard), b = k && (k.builds.find((x) => x.id === k.active) || k.builds[0]);
  const now = { d: day, parts: b ? b.parts.slice(0, 12) : [], form: (b && b.settings.form) || "", layout: layout || "qwerty" }, last = life[life.length - 1];
  if (last && same(last, now)) return life;
  if (last && last.d === day) { life.pop(); if (life.length && same(life[life.length - 1], now)) return life; }
  life.push(now);
  if (life.length <= LIFE_MAX) return life;
  const half = Math.floor(LIFE_MAX / 2);
  return life.filter((_, i) => i === 0 || i > half || i % 2 === 0);
}
/* Worth playing once it has changed. */
export const canPlay = (raw) => cleanLife(raw).length > 1;
