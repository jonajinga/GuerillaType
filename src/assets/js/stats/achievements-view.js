/* The achievements report (plans/quiet.md, T3 and T4; plans/achievements.md,
   phase 3; the owner's decisions of December 9, 2026): how many are
   earned, the three nearest goals with a bar each, then the families (twelve with accounts, eleven without),
   one row each, closed until opened. A family holds ladder cards (one
   card for the tiers of one measure, with the highest tier reached, the
   next named and a bar), then set cards (one card for things to collect,
   "4/15", with a mark for each and the next named), and its single
   achievements as compact rows.
   An earned mark is drawn in the one medal color (--warn, the brass of
   the palette). The page is quiet (the owner, December 9, 2026): a ladder
   card is three lines, a single is one, a count is written "4/15", and
   the date and the full condition are in a tooltip; a screen reader
   reads the same in words ("4 of 15 tiers earned", "Not earned yet").

   The catalog is engine/achievements.js: names, conditions and groups
   are its data, and nothing here decides what is earned. Which family a
   group is in, and which ids are the tiers of one ladder, is
   engine/achievement-families.js. What this file adds is the drawing.

   shownTo() and groupsOf() are pure, so a gate can test them in node. */

import { htmlEscape } from "../util/dom.js";
import { inUnit, floorValue, ruleValue, unitDecimals } from "../util/speed-unit.js";
import { statsIcon } from "./icons.js";
import { badgeSvg } from "../honors/badge-art.js";
import { earnedCount, byId } from "../engine/achievements.js";
import { familiesOf, nearestTiers, FIRST_GOALS, ladderOfId, tierMark, tierValue as tierGoalValue, badgeOf } from "../engine/achievement-families.js";
import { tierLabel, tierGoal } from "../engine/achievement-tiers.js";

/* What one profile is shown: every achievement it can earn, and those
   of a retired game (engine/achievements.js, `retired`) only when it
   holds them, so a retired game's group appears only to a profile that
   earned something in it. */
export const shownTo = (catalog, profile) => {
  const have = new Set((profile && profile.achievements) || []);
  return catalog.filter((a) => !a.retired || have.has(a.id));
};

/* The catalog as its old groups, in the catalog's order: each
   { name, earned, total }. The page shows families now; a group is the
   small word on a card. */
export function groupsOf(catalog, profile) {
  const have = new Set((profile && profile.achievements) || []);
  const order = [];
  const map = new Map();
  shownTo(catalog, profile).forEach((a) => {
    if (!map.has(a.group)) { map.set(a.group, []); order.push(a.group); }
    map.get(a.group).push(a);
  });
  return order.map((name) => ({ name, earned: map.get(name).filter((a) => have.has(a.id)).length, total: map.get(name).length }));
}

const fmt = (n) => Number(n).toLocaleString("en-US");
/* A figure toward a figure: "68/70", in the reader's unit for a speed
   (rounded down, never up, so it never reads as reached before it is,
   release 243), and the same in words for a screen reader. */
const compact = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}k` : fmt(n));
function figures(ladder, done, need, UNIT) {
  if (ladder.unit === "wpm") {
    const d = floorValue(done, UNIT, unitDecimals(UNIT)), n = ruleValue(need, UNIT);
    return { vis: `${d}/${n}`, said: `${d} of ${n} ${UNIT}` };
  }
  return { vis: `${compact(done)}/${compact(need)}`, said: `${fmt(done)} of ${fmt(need)} ${ladder.unit}` };
}
const when = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
const meter = (share, min = 2, extra = "") => `<span class="ach-meter${extra}" aria-hidden="true"><span style="width:${Math.max(min, Math.min(100, share * 100)).toFixed(1)}%"></span></span>`;
/* A count as drawn ("4/15") and as read ("4 of 15 tiers earned"). */
const count = (n, m, said) => `<span class="ach__count"><span aria-hidden="true">${n}/${m}</span><span class="visually-hidden">${htmlEscape(said)}</span></span>`;
/* The words a tooltip and a screen reader share. */
const tip = (text) => ` tabindex="0" data-tip="${htmlEscape(text)}"`;

/* A family that is open is remembered in this browser, like a choice
   of tab: a convenience, so the page draws as it was with no storage. */
const OPEN_KEY = "tt:ach-open";
const readOpen = () => { try { const v = JSON.parse(localStorage.getItem(OPEN_KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } };
const writeOpen = (list) => { try { localStorage.setItem(OPEN_KEY, JSON.stringify(list)); } catch { /* not kept */ } };

/* The tiers as marks: a labeled dot for each of eight or fewer, with
   the state said in words a screen reader hears; a strip of segments
   above that, whose state the tooltip and the hidden words give. */
function tierMarks(c, UNIT) {
  if (c.tiers.length <= 8) {
    return `<ol class="tiers tiers--dots">${c.tiers.map((t, i) => `<li class="tm tm--dot${t.earned ? " tm--on" : ""}${i === c.next ? " tm--next" : ""}"><i aria-hidden="true"></i><span><span aria-hidden="true">${htmlEscape(t.mark)}</span><span class="visually-hidden">${htmlEscape(tierLabel(c.ladder, t.a, UNIT))}: ${t.earned ? "earned" : i === c.next ? "next" : "not earned"}</span></span></li>`).join("")}</ol>`;
  }
  return `<ol class="tiers tiers--seg" aria-hidden="true">${c.tiers.map((t, i) => `<li class="tm tm--seg${t.earned ? " tm--on" : ""}${i === c.next ? " tm--next" : ""}"></li>`).join("")}</ol>`;
}

/* A ladder card, three lines: its name and count; its tier marks; the
   next tier and its figures. The date reached and the condition are
   in the tooltip of the first line. */
function ladderCard(c, UNIT) {
  const { ladder, tiers, hi, next } = c;
  const top = hi >= 0 ? tiers[hi] : null;
  const next1 = next >= 0 ? tiers[next] : null;
  let said;
  if (top) {
    const label = tierLabel(ladder, top.a, UNIT), date = top.at ? when(top.at) : "";
    said = date ? `Reached ${label} on ${date}.` : `Reached ${label} earlier.`;
  } else said = "Not started.";
  const cond = next1 ? ` Next: ${inUnit(next1.a.desc, UNIT)}` : " Every tier earned.";
  let nextLine;
  if (!next1) nextLine = `<div class="lad__next"><span class="lad__nexttext">Every tier earned</span></div>`;
  else {
    const label = tierLabel(ladder, next1.a, UNIT);
    if (c.figure != null && next1.value > 0) {
      const f = figures(ladder, c.figure, next1.value, UNIT);
      nextLine = `<div class="lad__next"><span class="lad__nexttext">Next: ${htmlEscape(label)}</span><span class="ach__count"><span aria-hidden="true">${htmlEscape(f.vis)}</span><span class="visually-hidden">${htmlEscape(f.said)}</span></span></div>${meter(c.figure / next1.value, c.figure > 0 ? 2 : 0)}`;
    } else nextLine = `<div class="lad__next"><span class="lad__nexttext">Next: ${htmlEscape(label)}</span></div>`;
  }
  /* The badge of the highest tier earned, once on the card (honors/badge-art.js): a picture, with the tier in words beside it as before. */
  const b = top ? badgeOf(top.a) : null;
  return `<li class="lad${c.done ? " lad--on" : ""}${b ? " lad--badge" : ""}" data-ladder="${htmlEscape(ladder.key)}">
    ${b ? badgeSvg(b.family, b.grade, { size: 48, cls: "lad__badge" }) : ""}<div class="lad__head"${tip(`${said}${cond}`)}><span class="ach__name">${htmlEscape(ladder.title)}</span>${count(c.done, tiers.length, `${c.done} of ${tiers.length} tiers earned. ${said}`)}<span class="lad__ribbon" data-slot="ribbon"></span></div>
    ${tierMarks(c, UNIT)}
    ${nextLine}
  </li>`;
}

/* A set card (things to collect, each its own): its name and count;
   a slim bar; a mark for each item, its name, its date and what it asks
   for in the mark's tooltip; and the first item not earned, named. A
   set with every item earned has no last line, since its count says so.
   A mark's state is its look; a screen reader hears it in words. */
function setCard(c, UNIT) {
  const { set, items, done, next } = c;
  const n = items.length, nx = next >= 0 ? items[next] : null;
  const marks = items.map((x, i) => {
    const name = inUnit(x.a.name, UNIT), desc = inUnit(x.a.desc, UNIT);
    const date = x.earned && x.at ? when(x.at) : "";
    const seen = x.earned ? (date ? `Earned ${date}.` : "Earned earlier.") : "";
    const said = x.earned ? (date ? `earned ${date}` : "earned earlier") : i === next ? "next" : "not earned";
    return `<li class="sm${x.earned ? " sm--on" : ""}${i === next ? " sm--next" : ""}" data-id="${htmlEscape(x.a.id)}"${tip(`${name}. ${seen ? `${seen} ` : ""}${desc}`)}><i aria-hidden="true"></i><span class="visually-hidden">${htmlEscape(name)}: ${said}. ${htmlEscape(desc)}</span></li>`;
  }).join("");
  return `<li class="lad set${done ? " lad--on" : ""}" data-set="${htmlEscape(set.key)}">
    <div class="lad__head"><span class="ach__name">${htmlEscape(set.title)}</span>${count(done, n, `${done} of ${n} earned`)}<span class="lad__ribbon" data-slot="ribbon"></span></div>
    ${meter(done / n, done ? 2 : 0)}
    <ol class="set__marks">${marks}</ol>
    ${nx ? `<div class="lad__next"><span class="lad__nexttext">Next: ${htmlEscape(inUnit(nx.a.name, UNIT))}</span></div>` : ""}
  </li>`;
}

/* A single, one line: the mark, the name, and nothing more; its date
   and what it asks for are in the tooltip. */
function singleRow(s, UNIT) {
  const a = s.a;
  const date = s.earned && s.at ? when(s.at) : "";
  const state = s.earned ? (date ? `Earned ${date}.` : "Earned earlier.") : "Not earned yet.";
  const desc = inUnit(a.desc, UNIT);
  return `<li class="ach ${s.earned ? "ach--earned" : "ach--locked"}" data-id="${htmlEscape(a.id)}"${tip(`${state} ${desc}`)}>
    ${s.earned && badgeOf(a) ? `<span class="ach__medal ach__medal--sm ach__medal--badge" aria-hidden="true">${badgeSvg(badgeOf(a).family, badgeOf(a).grade, { size: 32 })}</span>` : `<span class="ach__medal ach__medal--sm ${s.earned ? "ach__medal--on" : "ach__medal--off"}" aria-hidden="true">${s.earned ? statsIcon("check") : '<i class="ring"></i>'}</span>`}
    <span class="ach__name">${htmlEscape(inUnit(a.name, UNIT))}</span><span class="visually-hidden">. ${htmlEscape(state)} ${htmlEscape(desc)}</span></li>`;
}

/* Hidden achievements not yet earned are one line with the count left:
   neither a name nor what one asks for is drawn, anywhere (no id
   either). */
function hiddenLine(n) {
  const words = "Not earned yet. None says what it asks for until you earn it.";
  return `<li class="ach ach--locked ach--hidden"${tip(words)}><span class="ach__medal ach__medal--sm ach__medal--off" aria-hidden="true">${statsIcon("eye-off")}</span><span class="ach__name">${n === 1 ? "1 hidden left" : `${n} hidden left`}</span><span class="visually-hidden">. ${n === 1 ? "One hidden achievement not earned yet" : `${n} hidden achievements not earned yet`}. ${words}</span></li>`;
}

/* The singles not earned yet, folded into one row, "15 to earn", that
   opens to the list (the hidden line is last in it), so an open family
   shows its ladders and what is earned and stays short. With none to
   earn but the hidden, the hidden line stands alone. */
function foldLine(waiting, hidden, UNIT) {
  if (!waiting.length) return hidden ? hiddenLine(hidden) : "";
  return `<li class="ach-fold"><details class="ach-fold__box">
    <summary class="ach ach--locked ach-fold__row"><span class="ach__medal ach__medal--sm ach__medal--off" aria-hidden="true">${statsIcon("chevron-down")}</span><span class="ach__name">${waiting.length} to earn</span></summary>
    <ul class="ach-list ach-list--in">${waiting.map((s) => singleRow(s, UNIT)).join("")}${hidden ? hiddenLine(hidden) : ""}</ul>
  </details></li>`;
}

/* A family row, its summary the disclosure's button. The end of the
   bar line (`fam__ribbon`) holds the family's ribbon once it is held
   (honors/ribbons-view.js draws it), beside the bar and not beside the
   name, so the name keeps its line; the card's top right
   (`lad__ribbon`) is kept free for the medals to come. */
function familyRow(f, open, UNIT) {
  const shown = f.singles.filter((s) => !(s.secret && !s.earned));
  const earnedSingles = shown.filter((s) => s.earned).sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : 0));
  const waiting = shown.filter((s) => !s.earned);
  const hasCards = f.cards.length + f.sets.length > 0;
  return `<details class="ach-group fam" data-family="${htmlEscape(f.id)}"${open ? " open" : ""}>
    <summary class="ach-group__row fam__row">
      <span class="ach__medal ${f.earned ? "ach__medal--on" : "ach__medal--off"}" aria-hidden="true">${statsIcon(f.icon)}</span>
      <span class="ach-group__name"><span class="fam__line"><span class="ach__name">${htmlEscape(f.name)}</span>${count(f.earned, f.total, `${f.earned} of ${f.total} earned`)}</span><span class="fam__barline">${meter(f.total ? f.earned / f.total : 0, f.earned ? 2 : 0, " fam__meter")}<span class="fam__ribbon" data-slot="ribbon"></span></span></span>
      <span class="ach-group__chevron" aria-hidden="true">${statsIcon("chevron-down")}</span>
    </summary>
    <div class="fam__body">
      ${hasCards ? `<ul class="lad-grid">${f.cards.map((c) => ladderCard(c, UNIT)).join("")}${f.sets.map((c) => setCard(c, UNIT)).join("")}</ul>` : ""}
      ${earnedSingles.length || waiting.length || f.hidden ? `<ul class="ach-list">${earnedSingles.map((s) => singleRow(s, UNIT)).join("")}${foldLine(waiting, f.hidden, UNIT)}</ul>` : ""}
    </div>
  </details>`;
}

/* Draw the report. `els` are its places in the page. */
export function renderAchievements(els, all, profile, UNIT) {
  const catalog = shownTo(all, profile);
  const families = familiesOf(catalog, profile);
  /* The count the results card's Earned section shows too (release 346;
     engine/achievements.js, earnedCount). */
  const earned = earnedCount(catalog, profile);
  if (els.count) els.count.innerHTML = `<strong>${earned}</strong> of ${catalog.length} earned`;
  if (els.bar) els.bar.style.width = `${catalog.length ? (earned / catalog.length) * 100 : 0}%`;

  /* The nearest goals; until something is earned, the first three, a
     fixed list. */
  let rows;
  if (earned === 0) {
    rows = FIRST_GOALS.map((id) => {
      const a = byId(id), hit = ladderOfId(id);
      if (!a || !hit) return null;
      const t = hit.ladder.ids.indexOf(id), v = hit.ladder.measure ? Number(tierGoalValue(hit.ladder, id)) : 0;
      const f = v > 0 ? figures(hit.ladder, 0, v, UNIT) : null;
      return { id, mark: tierMark(hit.ladder, id, t), name: hit.ladder.measure ? tierGoal(hit.ladder, a, UNIT) : inUnit(a.name, UNIT), fig: f, share: 0 };
    }).filter(Boolean);
  } else {
    rows = nearestTiers(catalog, profile).map(({ card, tier, share }) => ({
      id: tier.a.id, mark: tier.mark, name: tierGoal(card.ladder, tier.a, UNIT), fig: figures(card.ladder, card.figure, tier.value, UNIT), share,
    }));
  }
  if (els.next) {
    const sec = els.next.closest(".stats-section");
    if (sec) sec.hidden = !rows.length;
    els.next.innerHTML = rows.map((r) => `
      <li class="ach-next__row" data-id="${htmlEscape(r.id)}">
        <span class="ach-next__body">
          <span class="ach-next__line"><span class="ach__name">${htmlEscape(r.name)}</span>${r.fig ? `<span class="ach__count"><span aria-hidden="true">${htmlEscape(r.fig.vis)}</span><span class="visually-hidden">${htmlEscape(r.fig.said)}</span></span>` : ""}</span>
          ${r.fig ? meter(r.share, r.share > 0 ? 2 : 0) : ""}
        </span>
      </li>`).join("");
  }

  /* Open as it was: what is open on the page now, else what this
     browser kept. */
  const was = els.grid.querySelector(".ach-group") ? [...els.grid.querySelectorAll(".ach-group[open]")].map((d) => d.dataset.family) : readOpen();
  els.grid.innerHTML = families.map((f) => familyRow(f, was.includes(f.id), UNIT)).join("");
  if (!els.grid.dataset.wired) {
    els.grid.dataset.wired = "1";
    els.grid.addEventListener("toggle", (e) => {
      const d = e.target;
      if (!d || !d.matches || !d.matches(".ach-group[data-family]")) return;
      const open = new Set(readOpen());
      if (d.open) open.add(d.dataset.family); else open.delete(d.dataset.family);
      writeOpen([...open]);
    }, true);
  }
  return { earned, total: catalog.length, groups: families.length };
}
