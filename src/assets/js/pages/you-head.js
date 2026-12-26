/* The head of the You page, /menu/you/ (partials/you/header.njk), in both
   builds since release 41b (plans/boards.md, 41b.4).

   Signed in: the disc with your picture or the handle's first letter,
   the handle, and this browser's level and streak. Without an account
   (a build without accounts, or signed out): your picture, your level
   and your streak, the level where the handle would be. With none of
   them, or only the default picture of a profile that never chose, the
   head is hidden, so a first visit opens on the Your picture row as
   before.

   Everything here is read from this browser: the open profile, and the
   session cache for the handle (util/session-cache.js), so no account
   module is loaded and nothing is asked of the account service. It
   follows a change of picture, another profile opened, a sync, and
   signing in or out (account.js sends gt:account).

   The Apple way (family F, 23 November 2026): under the head, two large
   numbers, the average speed of the last 30 days and the streak, once
   the profile has a run. The speed is counted as Stats' first tile
   counts it (stats/summary-view.js, rangeSummary): the mean of the
   counted runs, a flagged run left out, over today and the 29 days
   before it (stats/kept-range.js, which that module reads too, so this
   page does not load the catalog that module brings).

   Under the codename, the ribbons you wear (the board "Ribbons on
   You", decided December 9, 2026; honors/you-rack.js). */

import { getActive } from "../profiles.js";
import { mainTrack } from "../engine/skill-summary.js";
import { currentStreak } from "../engine/public-summary.js";
import { fillDisc, setDiscPatch } from "../social/person.js";
import { shownPicture, pictureChosen, PICTURE_EVENT } from "../social/my-picture.js";
import { readSessionCache } from "../util/session-cache.js";
import { myWorn, myWornLook, OUTFIT_EVENT } from "../social/my-outfit.js";
/* Your whole body beside your picture (plans/gorilla-body.md). */
import { parsePicture, DEFAULT_MARK } from "../og/picture.js";
import { bodyFigureSvgWith } from "../og/body-figure.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { myBody, BODY_EVENT, darkNow, onMode } from "../social/my-body.js";
import { paceLine } from "../engine/rank.js";
import { ownShown } from "../engine/kept-rank.js";
import { setCodename, rankTag } from "../social/rank-tag.js";
import { insigniaSvg } from "../og/rank-art.js";
import { speedText, speedUnit, speedValue, speedUnitOf } from "../util/speed-unit.js";
import { totalsOf } from "../engine/service.js";
import { coinsNow } from "../social/my-coins.js";
import { headLine } from "../util/service-line.js";
import { daysBack, rangeEnd, speedDays, meanOf } from "../stats/kept-range.js";

const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');

/* The mean speed of the counted runs of the last 30 days, or null: the
   summary's own reckoning (stats/kept-range.js), 30 calendar days back,
   past the runs kept from each day's sums. */
export function speedLast30(p, now = new Date()) {
  return meanOf(speedDays(p, daysBack(now, 30), rangeEnd(now))).wpm;
}

/* The background and the nameplate you wear from the Supply Depot
   (release 195): their own drawings only, loaded while worn
   (lib/og/outfit-lazy.js), set by lib/og/item-views.js. The nameplate
   carries your rank and codename (your level without an account) in the
   site's own fonts; the words stay in the page for a screen reader. */
let depotDrawn = "";
function paintDepotHead(head, worn, rankName, name) {
  const bgEl = head.querySelector("[data-you-bg]"), plateEl = head.querySelector("[data-you-plate]"), nameEl = head.querySelector("[data-you-handle]");
  const bg = worn.find((id) => id.startsWith("background-")) || "", plate = worn.find((id) => id.startsWith("nameplate-")) || "";
  const key = [bg, plate, rankName, name].join("|");
  if (key === depotDrawn) return;
  depotDrawn = key;
  if (!bg && !plate) { bgEl.hidden = true; bgEl.textContent = ""; plateEl.hidden = true; plateEl.textContent = ""; nameEl.classList.remove("visually-hidden"); head.removeAttribute("data-bg"); setDiscPatch(head.querySelector("[data-you-disc]"), false); return; }
  Promise.all([import("../og/outfit-lazy.js"), import("../og/item-views.js")]).then(async ([lazy, views]) => {
    await lazy.loadDepotItems([bg, plate].filter(Boolean));
    if (key !== depotDrawn) return;
    const b = bg && lazy.depotItemArt(bg), pl = plate && lazy.depotItemArt(plate);
    bgEl.innerHTML = b ? views.backgroundSvg(b, { width: 480, height: 240, seed: "yb" }) : "";
    /* The background fills the whole head, however tall (the owner's
       request of December 13, 2026), so it is cut to cover, not fitted. */
    const bs = bgEl.querySelector("svg");
    if (bs) bs.setAttribute("preserveAspectRatio", "xMidYMid slice");
    bgEl.hidden = !b;
    if (b) head.setAttribute("data-bg", ""); else head.removeAttribute("data-bg");
    plateEl.innerHTML = pl && name ? views.nameplateSvg(pl, { width: 264, rank: rankName, handle: name, seed: "yp" }) : "";
    plateEl.hidden = !(pl && name);
    /* The estimate in the drawing keeps the words on the plate; this makes
       it exact, now and when the fonts have loaded (release 289). */
    const fit = () => { if (!plateEl.hidden) views.fitPlateText(plateEl.querySelector("svg")); };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (key === depotDrawn) fit(); }).catch(() => {});
    nameEl.classList.toggle("visually-hidden", !plateEl.hidden);
    /* The plate writes the rank's name without its insignia, and hides
       the line that has it: the picture's patch shows the rank then
       (release 252: one insignia, never none). */
    setDiscPatch(head.querySelector("[data-you-disc]"), !plateEl.hidden);
  }).catch(() => {});
}

const plateShown = (head) => { const pl = head.querySelector("[data-you-plate]"); return !!pl && !pl.hidden; };

/* The ribbons you wear (honors/you-rack.js), under the picture, rank and
   codename: loaded only once the profile holds an achievement, and
   drawn again only when the achievements or the choice of what to
   wear change. */
let rackKey = "";
function paintRack(head, p) {
  const box = head.querySelector("[data-you-rack]");
  if (!box) return;
  const ach = (p && Array.isArray(p.achievements)) ? p.achievements : [];
  const key = JSON.stringify([p && p.id, ach.length, p && p.preferences && p.preferences.honors, p && p.daily ? Object.keys(p.daily).length : 0]);
  if (key === rackKey) return;
  rackKey = key;
  if (!ach.length) {
    box.hidden = true;
    const room = head.querySelector("[data-you-rack-room]");
    if (room) room.hidden = true;
    try { localStorage.setItem("tt:you-rack", "0"); } catch {}
    return;
  }
  import("../honors/you-rack.js").then(async (m) => {
    const worn = await m.wornOf(p, { accounts: ACCOUNTS });
    if (key === rackKey) m.drawRack(box, worn, { dress: m.dressOf(p) });
  }).catch(() => {});
}

/* The line under the codename or the nameplate (the owner's choice of
   December 10, 2026, option A): the level on a brass keycap, and this
   week's pace, when it is another rank than the one held, as that
   rank's insignia with an arrow, up for faster and down for slower.
   Each says its whole sentence in its tooltip and to a screen reader
   ("Level 16", "Typing at Squad Leader pace this week"); the streak is
   the tile below, so it is not said here too. */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ARROW = (up) => `<svg class="you-mark__arrow" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false"><path d="${up ? "M5 1.5L9 8H1z" : "M5 8.5L9 2H1z"}" fill="currentColor"/></svg>`;
function paintMarks(sub, level, shown) {
  const marks = [];
  if (level >= 1) {
    const said = `Level ${level.toLocaleString()}`;
    marks.push(`<span class="you-mark" data-tip="${esc(said)}" data-tip-quiet><span class="you-mark__key" aria-hidden="true">${level.toLocaleString()}</span><span class="you-mark__word" aria-hidden="true">Level</span><span class="visually-hidden">${esc(said)}.</span></span>`);
  }
  const pace = shown && shown.pace;
  if (pace && shown.rank) {
    const said = paceLine(shown);
    marks.push(`<span class="you-mark you-mark--pace" data-tip="${esc(said)}" data-tip-quiet><span class="you-mark__pace" aria-hidden="true">${ARROW(pace.n > shown.rank.n)}${insigniaSvg(pace.n, { size: 20 })}</span><span class="you-mark__word" aria-hidden="true">This week</span><span class="visually-hidden">${esc(said)}.</span></span>`);
  }
  sub.classList.toggle("you-head__sub--marks", marks.length > 0);
  /* The streak has a tile of its own under the head, so it is not said
     here as well (plans/small-details.md, number 12). */
  sub.innerHTML = marks.join("");
}

/* The head as last drawn, kept for the next first paint (release 388;
   the owner, December 10, 2026: "The profile pic and ribbons load
   last here"). The picture, the nameplate, the background and the rack
   each wait on drawings and modules that load after the page, so they
   came in after the codename. The line under the head in
   partials/you/header.njk puts this copy back before the first paint,
   for this profile and this codename only, and across releases while
   the head's markup is the same (data-head-v, release 435); the drawings
   made here then take its place where they differ, and the picture is
   held while it is drawn again (social/person.js, fillDisc's hold). */
const KEPT = "tt:you-head-kept";
const KEPT_MAX = 400000;
/* The whole body, in what the picture wears, where the head has room for
   it. A picture that is no mark has no body to show. What is worn loads
   first, and the head is kept again once the body stands in it. */
let bodyTurn = 0;
async function paintBody(head, pic, worn, profile) {
  const el = head.querySelector("[data-you-body]"), turn = ++bodyTurn;
  if (!el || !head.closest(".section-page")) return;
  /* A picture that is the character's head: the body stands alone, since
     the head beside it would say the same thing twice. A picture that is
     something else (a background, a book's cover) keeps its place, and
     the plain character stands beside it. */
  const p = parsePicture(pic), mark = !!p && p.kind === "mark", m = mark ? p : DEFAULT_MARK;
  const link = el.closest(".you-head__pic"); if (link) link.toggleAttribute("data-body-alone", mark);
  try { await loadDepotItems(worn); } catch { /* the body without what it wears */ }
  if (turn !== bodyTurn) return;
  try { el.innerHTML = bodyFigureSvgWith(outfitSvgLoaded, { who: m.who, face: m.face, band: m.band, worn: mark ? worn : [], body: myBody(profile), size: 208, dark: darkNow() }).svg; } catch { el.textContent = ""; }
  keepSoon(head);
}

let keepTimer = 0, keepKey = null;
function keepSoon(head, key) {
  if (key !== undefined) keepKey = key;
  if (keepKey === null) return;
  clearTimeout(keepTimer);
  keepTimer = setTimeout(() => keepHead(head), 400);
}
function keepHead(head) {
  try {
    if (head.hidden) { localStorage.removeItem(KEPT); return; }
    /* The head's own version (data-head-v, a hash of its partial since
       release 435), not the build's, so the copy outlives a release. */
    const v = head.getAttribute("data-head-v") || "";
    /* A tooltip's link to its bubble is not kept: the bubble is not. */
    const html = head.innerHTML.replace(/\saria-describedby="[^"]*"/g, "");
    if (!v || html.length > KEPT_MAX) { localStorage.removeItem(KEPT); return; }
    const at = {};
    for (const n of ["data-who", "data-runs", "data-bg"]) if (head.hasAttribute(n)) at[n] = head.getAttribute(n);
    localStorage.setItem(KEPT, JSON.stringify({ v, k: keepKey, at, html }));
  } catch {}
}

export function mountYouHead(head = document.querySelector("[data-you-head]")) {
  if (!head) return;
  /* The head has no box until its inline script has run (partials/you/header.njk); should that script not have run, it has one from here. */
  head.removeAttribute("data-wait");
  const disc = head.querySelector("[data-you-disc]");
  const name = head.querySelector("[data-you-handle]");
  const sub = head.querySelector("[data-you-sub]");
  const paint = () => {
    const s = ACCOUNTS ? readSessionCache() : null;
    const handle = (s && s.user && s.user.handle) || "";
    const pic = shownPicture();
    /* The level of the track used most lately and the streak as of
       today, as the Stats row's line counts them (nav.js). */
    const p = getActive();
    const tid = p && mainTrack(p);
    const cur = tid && p.skill && p.skill.tracks && p.skill.tracks[tid] && p.skill.tracks[tid].cur;
    const streak = p ? currentStreak(p) : 0;
    const level = cur && cur.l >= 1 ? `Level ${cur.l.toLocaleString()}` : "";
    const days = streak > 0 ? `${streak.toLocaleString()}-day streak` : "";
    /* Your rank (plans/guerrilla-theme.md, items 1 and 2), from this
       browser's level: its name and insignia before your codename, and
       the next one's threshold under the speed. The picture has no
       patch then (release 252: one insignia per person), except while
       a nameplate hides that line (paintDepotHead). */
    const shown = cur && cur.l >= 1 ? ownShown(p) : null;
    const rank = shown ? shown.rank : null;
    /* What your picture wears from the Supply Depot (social/my-outfit.js). */
    /* With the colors on the parts that take them (og/dye.js), on the picture and on the body alike. */
    fillDisc(disc, handle, pic, rank && rank.n, myWornLook(p), { patch: !rank || plateShown(head), hold: true });
    paintBody(head, pic, myWornLook(p), p);
    paintDepotHead(head, myWorn(p), rank ? rank.name : "", handle || level);
    const unit = speedUnit(p);
    /* The line under the codename: the level and, when it is another
       rank than the kept one, this week's pace (paintMarks). */
    /* The rank before the codename is the way to the ranks page
       (release 229), its insignia as tall as the letters; without a
       codename the rank stands alone, the level under it. */
    if (handle) {
      setCodename(name, handle, rank && rank.n);
      paintMarks(sub, cur && cur.l >= 1 ? cur.l : 0, shown);
    } else if (rank) {
      name.textContent = "";
      name.append(rankTag(rank.n));
      paintMarks(sub, cur && cur.l >= 1 ? cur.l : 0, shown);
    } else {
      name.textContent = level || days;
      sub.classList.remove("you-head__sub--marks");
      sub.textContent = "";
    }
    const tag = name.querySelector(".rank-tag");
    if (tag) {
      const a = document.createElement("a");
      a.className = "you-head__rank";
      a.href = "/ranks/";
      a.setAttribute("aria-label", `${tag.textContent.trim()}, all the ranks`);
      tag.replaceWith(a);
      a.append(tag);
    }
    sub.hidden = !sub.textContent;
    head.dataset.who = handle ? "signed-in" : "you";
    /* The default picture alone (23 November 2026) is no reason for a
       head: a first visit still opens on the rows, where Your picture
       shows it. */
    head.hidden = !handle && !level && !days && !(pic && (pictureChosen(p) || pic === "owner"));
    /* The two large numbers, once there is a run. */
    const runs = !!(p && p.lifetime && Number(p.lifetime.sessions) > 0);
    const tiles = head.querySelector(".you-tiles");
    if (tiles) {
      const sp = runs ? speedLast30(p) : null;
      const val = head.querySelector("[data-you-speed]"), u = head.querySelector("[data-you-speed-unit]");
      if (sp == null) { val.textContent = "None yet"; u.textContent = ""; }
      else { val.textContent = String(speedValue(sp, unit)); u.textContent = speedUnitOf(unit); }
      /* The next rank's threshold is the rank card's line, not this one's. */
      head.querySelector("[data-you-speed-sub]").textContent = "Last 30 days";
      head.querySelector("[data-you-streak]").textContent = streak.toLocaleString();
      head.querySelector("[data-you-streak-unit]").textContent = streak === 1 ? "day" : "days";
    }
    /* Your service points, this week and all time (util/service-line.js). */
    const svc = head.querySelector("[data-you-service]");
    if (svc) {
      const t = p ? totalsOf(p) : null;
      svc.querySelector("[data-you-service-n]").textContent = t ? Number(t.week.pts).toLocaleString("en-US") : "0";
      svc.setAttribute("aria-label", t ? headLine(t.week.pts, t.all.pts) : "Service points this week");
    }
    /* Your coins, the one figure (social/my-coins.js). */
    const coins = head.querySelector("[data-you-coins]");
    if (coins) {
      let n = 0;
      try { n = coinsNow().coins; } catch {}
      coins.textContent = Number(n || 0).toLocaleString("en-US");
      if (document.documentElement.hasAttribute("data-signed-in")) {
        import("../social/trade-sync.js").then((m) => { 
          const purse = m.keptPurse();
          /* Coins still on their way, under the two counts (release 612b). */
          const text = m.comingLine(purse);
          let line = head.querySelector("[data-you-coming]");
          if (text && !line) {
            line = document.createElement("p");
            line.className = "you-head__sub";
            line.setAttribute("data-you-coming", "");
            coins.closest(".you-head__pair").after(line);
          }
          /* The counts show once there are runs, and the line with them. */
          if (line && (line.textContent !== text || line.hidden !== (!text || !runs))) { line.textContent = text; line.hidden = !text || !runs; }
        }).catch(() => {});
      }
    }
    paintRack(head, p);
    if (runs) head.setAttribute("data-runs", ""); else head.removeAttribute("data-runs");
    /* Remembered for the next first paint (partials/you/header.njk):
       "2" a head with its numbers, "1" a head, "0" none. */
    try { localStorage.setItem("tt:you-head", head.hidden ? "0" : runs ? "2" : "1"); } catch {}
    keepSoon(head, `${(p && p.id) || ""}|${handle}`);
  };
  paint();
  /* Every later change to the head (a drawing that arrives, the rack, the
     plate) is kept too, once the head has been still a moment. */
  new MutationObserver(() => keepSoon(head)).observe(head, { subtree: true, childList: true, attributes: true, characterData: true });
  for (const ev of [PICTURE_EVENT, OUTFIT_EVENT, BODY_EVENT, "gt:profiles-saved", "gt:synced", "gt:account", "gt:purse"]) window.addEventListener(ev, paint);
  /* A coat is a fur for a light ground and one for a dark. */
  onMode(paint);
  window.addEventListener("storage", paint);
}

mountYouHead();
