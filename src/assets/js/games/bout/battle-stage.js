/* Boss Battle's five, each with its lair, one after another on one stage.
   The next lair is painted while the last beast is falling, and is laid over
   it as the next one walks in. To the game it is one stage: whatever it is
   told goes to the lair that is up. */
import { createBossStage } from "./boss-stage.js";
import { createSharp, quick } from "../scenery/sharp.js";
import { PRESS } from "./press.js"; import { HILL } from "./hill.js"; import { FORGE } from "./forge.js"; import { LOCK } from "./lock.js"; import { BELFRY } from "./belfry.js";
import { createTypo } from "./typo.js"; import { createSlow } from "./slow.js"; import { createShift } from "./shift.js"; import { createBackspace } from "./backspace.js"; import { createDeadline } from "./deadline.js";
/* A lair, its beast, and the room the beast takes in every pose, in its own
   units from where it stands: up, down, left, right. The water hides what is
   under the Backspace. */
export const FIVE = Object.freeze({ typo: [PRESS, createTypo, [375, 85, 380, 365]], slow: [HILL, createSlow, [400, 85, 520, 265]], shift: [FORGE, createShift, [490, 120, 335, 335]], back: [LOCK, createBackspace, [405, 20, 430, 605]], dead: [BELFRY, createDeadline, [485, 90, 365, 290]] });

export function createBattleStage(host, o) {
  let now = null, next = null, w = 0, h = 0, going = 0; const heard = {}, sharp = createSharp(); let asked = false;
  async function build(id) { const el = document.createElement("div"); el.style.cssText = "position:absolute;inset:0;opacity:0;transition:opacity .45s linear"; host.append(el); if (!asked) { asked = true; if (!window.__ttFullShow && !quick()) sharp.begin(2); } const [lair, beast, room] = FIVE[id], s = createBossStage(el, { ...o, lair, beast, room, sharp }); await s.resize(w, h); s.wait(); return { id, el, s, end() { s.destroy(); el.remove(); } }; }
  const own = {
    get where() { return now && now.id; }, get lair() { return now && FIVE[now.id][0]; },
    async resize(a, b) { w = a; h = b; if (now) await now.s.resize(a, b); if (next) await (await next).s.resize(a, b); },
    ready(id) { if (!id || (now && now.id === id) || (next && next.id === id)) return; if (next) next.then((q) => q.end()); next = build(id); next.id = id; },
    /* Bring up a boss's lair; the beast waits in it until it is told to arrive. */
    async show(id) { const mine = ++going; if (now && now.id === id) return; own.ready(id); const q = await next; if (mine !== going) return; next = null; const was = now; now = q; q.s.fine(); /* the machine is no quicker in the next lair */ for (const k in heard) q.s[k] = heard[k]; q.s.draw(); q.el.style.opacity = 1; if (was) setTimeout(() => was.end(), 500); },
    destroy() { going++; if (now) now.end(); if (next) next.then((q) => q.end()); now = next = null; },
  };
  return new Proxy(own, { get(t, k) { if (k in t) return t[k]; if (!now) return () => {}; const v = now.s[k]; return v; }, set(t, k, v) { heard[k] = v; if (now) now.s[k] = v; return true; } });
}
