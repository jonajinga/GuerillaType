/* The achievements report (plans/quiet.md, T3 and T4): how many are
   earned, the three nearest goals with a bar each, then the groups, one
   row each, which open their badges. An earned badge is drawn in the one
   medal color (--warn, the brass of the palette).

   The catalog is engine/achievements.js: names, conditions and groups
   are its data, and nothing here decides what is earned. What this file
   adds is how far along a countable badge is (a ladder: speed, runs,
   streak, level, characters, hours), read from the same figures the
   catalog's own tests read, and the drawing each group's badges carry.

   groupsOf() and nearest() are pure, so a gate can test them in node. */

import { htmlEscape } from "../util/dom.js";
import { inUnit, floorValue, ruleText } from "../util/speed-unit.js";
import { statsIcon } from "./icons.js";
import { longestStreak } from "./summary-view.js";
import { earnedCount } from "../engine/achievements.js";

const GLYPH = {
  "First steps": "footprints", Speed: "gauge", Accuracy: "crosshair", Volume: "layers",
  "Time invested": "hourglass", Levels: "chevrons-up", Streaks: "flame", Lessons: "graduation-cap",
  Modes: "sliders-horizontal", Challenges: "swords", Drills: "dumbbell", Bests: "ribbon",
  Special: "sparkles", Recovery: "undo-2", "Time of day": "sun-moon", Endurance: "timer",
  Practice: "target", Library: "book-open", Variety: "shuffle", Time: "clock",
  Rituals: "coffee", Mastery: "crown", Growth: "sprout", Games: "gamepad-2",
  /* The groups of November 22, 2026. Growth's one badge joined
     Recovery then; its icon stays for a profile's old copy of the page. */
  Consistency: "scale", "Collections and pins": "pin", "Course stages": "flag", "Kinds of typing": "blocks",
  "More modes": "puzzle", "Languages and layouts": "keyboard", "Rules and modifiers": "wand-sparkles", Ranked: "trophy",
  "Catch the Word": "arrow-down-to-line", "Typing Race": "car", "Boss Battle": "castle", "Punctuation Storm": "cloud-lightning", "Star Shooter": "rocket", "Word Stack": "layers", "Word Snake": "worm", "Typing Golf": "flag",
  /* Release 127: Skyline Guard. Word Stack and Word Snake were retired
     then; their groups show only to a profile that holds one of theirs. */
  "Skyline Guard": "building-2",
  /* Ciphers (plans/guerrilla-theme.md, item 9). */
  Ciphers: "key-round",
};
const CHARS = { "first-1k-chars": 1e3, "ten-k-chars": 1e4, "fifty-k-chars": 5e4, "hundred-k-chars": 1e5, "half-million-chars": 5e5, "million-chars": 1e6, "vol-1k": 1e3, "vol-10k": 1e4, "vol-100k": 1e5, "vol-1m": 1e6, "chars-2m": 2e6, "chars-5m": 5e6, "chars-10m": 1e7, "five-million-chars": 5e6, "ten-million-chars": 1e7, "chars-25m": 2.5e7, "chars-50m": 5e7 };
const HOURS = { "time-30min": 0.5, "time-2h": 2, "time-10h": 10, "time-50h": 50, "time-1h": 1, "time-5h": 5, "time-25h": 25, "time-100h": 100, "time-500h": 500, "hours-10": 10, "hours-50": 50, "hours-100": 100, "time-250h": 250, "time-1000h": 1000 };
const short = (n) => (n >= 1e6 ? `${n / 1e6}M` : n >= 1000 ? `${n / 1000}k` : String(n));

/* What a countable badge counts: { ladder, need, done, unit, mark }, or
   null for a badge that is earned in one stroke. */
export function ladderOf(a, profile) {
  const p = profile || {};
  const lt = p.lifetime || {};
  let m;
  if ((m = /^wpm-(\d+)$/.exec(a.id))) return { ladder: "wpm", need: +m[1], done: Number(lt.bestTestWpm) || 0, unit: "wpm", mark: m[1] };
  if ((m = /^sessions-(\d+)$/.exec(a.id))) return { ladder: "runs", need: +m[1], done: Number(lt.sessions) || 0, unit: "runs", mark: short(+m[1]) };
  if ((m = /^streak-(\d+)$/.exec(a.id))) return { ladder: "streak", need: +m[1], done: longestStreak(p), unit: "days", mark: m[1] };
  if ((m = /^level-(\d+)$/.exec(a.id))) return { ladder: "level", need: +m[1], done: Number(p.skill && p.skill.peak) || 0, unit: "levels", mark: m[1] };
  if (CHARS[a.id]) return { ladder: "chars", need: CHARS[a.id], done: Number(lt.chars) || 0, unit: "characters", mark: short(CHARS[a.id]) };
  if (HOURS[a.id]) return { ladder: "hours", need: HOURS[a.id], done: Math.floor(((Number(lt.totalMs) || 0) / 3600000) * 10) / 10, unit: "hours", mark: null };
  if ((m = /^acc-(90|95|98|99|100)$/.exec(a.id))) return { ladder: null, need: null, done: null, unit: null, mark: m[1] };
  return null;
}

/* The catalog as groups, in the catalog's order: each
   { name, glyph, earned, total, items }, an item being
   { a, earned, at, step }. Earned badges come first, in the order they
   were earned; then the rest, the steps of a ladder by their size. */
/* What one profile is shown: every achievement it can earn, and those
   of a retired game (engine/achievements.js, `retired`) only when it
   holds them, so a retired game's group appears only to a profile that
   earned something in it. */
export const shownTo = (catalog, profile) => {
  const have = new Set((profile && profile.achievements) || []);
  return catalog.filter((a) => !a.retired || have.has(a.id));
};
export function groupsOf(catalog, profile) {
  const have = new Set((profile && profile.achievements) || []);
  const dates = (profile && profile.achievementDates) || {};
  const order = [];
  const map = new Map();
  shownTo(catalog, profile).forEach((a, i) => {
    if (!map.has(a.group)) { map.set(a.group, []); order.push(a.group); }
    map.get(a.group).push({ a, i, earned: have.has(a.id), at: typeof dates[a.id] === "string" ? dates[a.id] : "", step: ladderOf(a, profile) });
  });
  return order.map((name) => {
    const all = map.get(name);
    const on = all.filter((x) => x.earned).sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : x.i - y.i));
    const size = (x) => (x.step && x.step.need != null ? x.step.need : Infinity);
    const off = all.filter((x) => !x.earned).sort((x, y) => size(x) - size(y) || x.i - y.i);
    return { name, glyph: GLYPH[name] || "medal", earned: on.length, total: all.length, items: [...on, ...off] };
  });
}

/* The three nearest goals: the next step of each ladder, the closest
   first. */
export function nearest(catalog, profile, max = 3) {
  const have = new Set((profile && profile.achievements) || []);
  const next = new Map();
  for (const a of catalog) {
    if (have.has(a.id) || a.retired) continue;
    const s = ladderOf(a, profile);
    if (!s || !s.ladder || !(s.need > 0) || s.done >= s.need) continue;
    const cur = next.get(s.ladder);
    if (!cur || s.need < cur.step.need) next.set(s.ladder, { a, step: s });
  }
  return [...next.values()].sort((x, y) => y.step.done / y.step.need - x.step.done / x.step.need).slice(0, max);
}

function medal(item, glyph, tag = "span") {
  const mark = item.step && item.step.mark ? `<span class="ach__mark">${htmlEscape(item.step.mark)}</span>` : statsIcon(glyph);
  return `<${tag} class="ach__medal" aria-hidden="true">${mark}</${tag}>`;
}
/* A best speed toward a speed to reach: rounded down, never up, so it
   never reads as reached before it is (release 243); the speed to
   reach is a rule's. */
const count = (n, unit, UNIT) => (unit === "wpm" ? floorValue(n, UNIT) : n.toLocaleString("en-US"));
const total = (n, unit, UNIT) => (unit === "wpm" ? ruleText(n, UNIT) : `${n.toLocaleString("en-US")} ${unit}`);

/* Draw the report. `els` are its places in the page. */
export function renderAchievements(els, all, profile, UNIT) {
  const catalog = shownTo(all, profile);
  const groups = groupsOf(catalog, profile);
  /* The count the results card's Earned section shows too (release 346;
     engine/achievements.js, earnedCount). */
  const earned = earnedCount(catalog, profile);
  if (els.count) els.count.innerHTML = `<strong>${earned}</strong> of ${catalog.length} earned`;
  if (els.bar) els.bar.style.width = `${catalog.length ? (earned / catalog.length) * 100 : 0}%`;
  if (els.groups) els.groups.textContent = `${groups.length} groups`;

  const next = nearest(catalog, profile);
  if (els.next) {
    const sec = els.next.closest(".stats-section");
    if (sec) sec.hidden = !next.length;
    els.next.innerHTML = next.map(({ a, step }) => `
      <li class="ach-next__row" data-id="${htmlEscape(a.id)}">
        ${medal({ step }, GLYPH[a.group] || "medal")}
        <span class="ach-next__body">
          <span class="ach__name">${htmlEscape(inUnit(a.name, UNIT))}</span>
          <span class="ach__desc">${count(step.done, step.unit, UNIT)} of ${total(step.need, step.unit, UNIT)}</span>
          <span class="ach-meter" aria-hidden="true"><span style="width:${Math.max(2, Math.min(100, (step.done / step.need) * 100)).toFixed(1)}%"></span></span>
        </span>
      </li>`).join("");
  }

  const when = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
  els.grid.innerHTML = groups.map((g) => {
    /* On the row: the last three earned, then what comes next, five in all. */
    const on = g.items.filter((x) => x.earned).slice(-3);
    const peek = [...on, ...g.items.filter((x) => !x.earned).slice(0, 5 - on.length)];
    return `
    <details class="ach-group" data-group="${htmlEscape(g.name)}">
      <summary class="ach-group__row">
        <span class="ach-group__name">${htmlEscape(g.name)}<span class="ach-group__count">${g.earned} of ${g.total}</span></span>
        <span class="ach-group__peek" aria-hidden="true">${peek.map((x) => `<span class="ach-peek${x.earned ? " ach-peek--earned" : ""}">${medal(x, g.glyph)}</span>`).join("")}</span>
        <span class="ach-group__chevron" aria-hidden="true">${statsIcon("chevron-down")}</span>
      </summary>
      <ul class="ach-group__list">${g.items.map((x) => {
        const desc = inUnit(x.a.desc, UNIT);
        const date = x.earned && x.at ? when(x.at) : "";
        return `
        <li class="ach ${x.earned ? "ach--earned" : "ach--locked"}" data-id="${htmlEscape(x.a.id)}">
          ${medal(x, g.glyph)}
          <span class="ach__body">
            <span class="ach__name">${htmlEscape(inUnit(x.a.name, UNIT))}</span>
            <span class="ach__desc">${htmlEscape(desc)}</span>
            ${x.earned ? `<span class="ach__when">${date ? `Earned ${htmlEscape(date)}` : "Earned"}</span>` : ""}
          </span>
        </li>`;
      }).join("")}</ul>
    </details>`;
  }).join("");
  return { earned, total: catalog.length, groups: groups.length };
}
