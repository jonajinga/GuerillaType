/* Keep the Fire (plans/games.md, section 6): a campfire in a dark wood,
   and creatures that come at it from every side, each with a word.

   This file joins three parts and holds no rule of its own:
     games/fire-rules.js  the night: waves, creatures, logs, cards, score
     games/fire-stage.js  the clearing: the kept picture, the fire, the
                          keeper and the creatures
     games/fire-lines.js  the Elder's phrases

   The words are laid over the canvas as text. A plate stands on the
   outer side of its creature, never over the fire and never over
   another plate (layPlates).

   ONE AT A TIME is a mode with no clock: one creature, which waits at
   the edge of the light. Nothing is lost, the night keeps its waves and
   its cards, and the screen reader is told each word as it comes. */

import { night, CARDS, MOST_LOGS, LOGS, kindOf, tonightPlan, WATCH } from "./fire-rules.js";
import { mulberry32 } from "../util/rng.js";
import { createWood, FIRES, PLACES } from "./fire-stage.js";
import { gameFolds } from "./folds.js";
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { figureSvgWith } from "../og/figure.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { shownPicture } from "../social/my-picture.js";
import { ownWorn } from "../social/worn.js";
import { ELDERS } from "./fire-lines.js";
import sounds from "./fire-sounds.js";
import { loadWords, commonWords, listWords, fits, letters, makePicker, typesLetter } from "./words.js";
import { PACE } from "./pace.js";
import { FIRE } from "./score/themes.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const same = (typed, want) => typed === want || typesLetter(typed, want);
/* How far each creature's drawing reaches above and below its middle. */
/* Which fire burns: a look chosen on the start screen and kept on this
   device with the profile (preferences.fire). It changes no rule. */
const fireNow = () => { const p = getActive(), id = p && p.preferences && p.preferences.fire; return FIRES[id] ? id : "wood"; };
/* Where the fire is kept: a look too, kept the same way (preferences.firePlace). */
const placeNow = () => { const p = getActive(), id = p && p.preferences && p.preferences.firePlace; return PLACES[id] ? id : "clearing"; };
function looksChoice() {
  const row = (attr, now, key, known) => { const keys = [...document.querySelectorAll(`[data-gx-${attr}]`)], show = () => { const v = now(); for (const b of keys) b.setAttribute("aria-pressed", String(b.dataset[`gx${attr[0].toUpperCase()}${attr.slice(1)}`] === v)); }; for (const b of keys) b.addEventListener("click", () => { const v = b.dataset[`gx${attr[0].toUpperCase()}${attr.slice(1)}`]; if (known[v]) writePreference(key, v, { quiet: true }); show(); }); show(); return keys.length; };
  if (!row("fire", fireNow, "fire", FIRES)) return;
  row("place", placeNow, "firePlace", PLACES);
  /* Tonight is in the clearing for everyone, so its place is not offered. */
  const fold = document.querySelector('[data-gx-fold="gx-places"]'), places = document.getElementById("gx-places"), tonight = document.querySelector('[data-gx-mode="tonight"]');
  if (fold && tonight) { const show = () => { const on = tonight.getAttribute("aria-pressed") === "true"; fold.hidden = on; if (on && places) { places.hidden = true; fold.setAttribute("aria-expanded", "false"); } }; new MutationObserver(show).observe(tonight, { attributes: true, attributeFilter: ["aria-pressed"] }); show(); }
  gameFolds();
}
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", looksChoice, { once: true }); else looksChoice(); }
const ROOM = { moth: [22, 20], beetle: [27, 24], boar: [30, 27], elder: [106, 52], fox: [26, 24], wolf: [32, 28], hedgehog: [22, 20], toad: [20, 18] };
const SEES = { moth: "A moth", beetle: "A beetle", boar: "A boar", elder: "The Elder", fox: "A fox", wolf: "A wolf", hedgehog: "A hedgehog", toad: "A toad" };
/* Tonight's date, the same for everyone: the day in UTC, as the other daily rounds have it. */
const utcDay = () => new Date().toISOString().slice(0, 10);
const dayText = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
/* The day whose night this device has played to its end: Tonight counts once a day. */
const TONIGHT_KEY = "gt:fire-tonight";
const readDay = () => { try { return localStorage.getItem(TONIGHT_KEY) || ""; } catch { return ""; } };
const writeDay = (d) => { try { localStorage.setItem(TONIGHT_KEY, d); } catch {} };
/* The language of the watch's words on this device. Its board is for the
   common English words, so a watch in another language asks for no ticket
   and keeps a best of its own, by the language. */
let watchLang = "en";
if (typeof document !== "undefined") loadWords("fire-watch").then((src) => { watchLang = src.lang || "en"; }).catch(() => {});
/* The list a watch is kept on, chosen on the start screen and kept with
   the profile (preferences.fireWords); empty, the person's common words. */
const listIds = () => (typeof document === "undefined" ? [] : [...document.querySelectorAll("#gx-firewords-in option")].map((o) => o.value));
const listNow = () => { const p = getActive(), id = p && p.preferences && p.preferences.fireWords; return id && listIds().includes(id) ? id : ""; };
function wordsChoice() {
  const box = document.getElementById("gx-firewords"), pick = document.getElementById("gx-firewords-in"); if (!box || !pick) return;
  const show = () => { const w = document.querySelector('[data-gx-mode="watch"]'); box.hidden = !(w && w.getAttribute("aria-pressed") === "true"); };
  pick.value = listNow();
  pick.addEventListener("change", () => writePreference("fireWords", pick.value, { quiet: true }));
  for (const b of document.querySelectorAll("[data-gx-mode]")) new MutationObserver(show).observe(b, { attributes: true, attributeFilter: ["aria-pressed"] });
  show();
}
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wordsChoice, { once: true }); else wordsChoice(); }
const otherWords = (mode) => mode === "watch" && (!!listNow() || watchLang !== "en");
/* A list that has too few words of each creature's own length is drawn by
   its own lengths: a short, a middling or a long word of that list. */
const SIZE_OF = { moth: 0, toad: 0, fox: 1, beetle: 1, hedgehog: 1, boar: 2, wolf: 2 };
function thirds(words) {
  const n = words.map(letters).sort((a, b) => a - b), a = n[Math.floor(n.length / 3)], b = Math.max(a + 1, n[Math.floor((n.length * 2) / 3)]);
  return [[n[0], a], [a + 1, b], [b + 1, n[n.length - 1]]];
}
const BASE_SAY = "Type a creature's word before it reaches the fire. Between waves, type the word of the card you want. Type flare to clear the light.";

/* A picker for a night drawn from a seed: the same words for the same
   draws, and no word again within thirty. */
function seededPick(words, rand) {
  const recent = [], pools = new Map();
  return ({ min, max, avoid }) => {
    const span = `${min}-${max}`;
    if (!pools.has(span)) pools.set(span, words.filter((w) => letters(w) >= min && letters(w) <= max));
    const pool = pools.get(span);
    for (let i = 0; i < 60 && pool.length; i++) {
      const w = pool[Math.floor(rand() * pool.length)];
      if (recent.includes(w) || (avoid && avoid(w))) continue;
      recent.push(w); if (recent.length > 30) recent.shift();
      return w;
    }
    return null;
  };
}

export default {
  id: "fire",
  sounds,
  score: (mode) => (mode === "calm" ? null : FIRE),
  ownsLine: true,
  /* The cards and the flare are English in every language. Tonight's words, and
     a list chosen for the watch, are English too. */
  wordsFrom: (mode) => (mode === "tonight" || (mode === "watch" && listNow()) ? null : mode === "watch" ? "fire-watch" : "fire"),
  needed: "abcdefghijklmnopqrstuvwxyz ",
  /* The game board (lb/game-post.js): Tonight played again on this device
     asks for no ticket, and its card says why it was not posted. */
  skipBoard: (mode) => (mode === "tonight" && readDay() === utcDay()) || otherWords(mode),
  offBoard: otherWords,
  keyOf: (mode) => (otherWords(mode) ? `fire-watch-${listNow() || watchLang}` : ""),
  notCounted: (mode) => (mode === "tonight" ? "Not posted: only your first night of the date, played to its end, goes on the board." : mode === "watch" ? "Not posted: the board takes only the common English words." : ""),
  nowOf: (mode) => (mode === "tonight" ? dayText(utcDay()) : ""),
  hud: (mode) => [{ id: "wave", label: "Wave" }, ...(mode === "calm" ? [] : [{ id: "logs", label: "Logs" }]), { id: "score", label: "Score" }],
  startSay: (mode) => (mode === "calm" ? "One creature at a time, and it waits. Type its word, and between waves the word of the card you want."
    : mode === "tonight" ? `Tonight's night, the same for everyone. ${BASE_SAY}` : mode === "watch" ? `There is no dawn. Keep the fire as long as you can. ${BASE_SAY}` : BASE_SAY),

  /* `seat`, when given, is a seat at one fire kept by several people
     (together/fire.js): it brings the night, in the place of the rules of
     the game alone, and the page of Play together holds the round. */
  async create(api, mode, seat = null) {
    const calm = mode === "calm", { stage } = api, line = api.line || document.getElementById("gx-line");
    stage.classList.add("gx-fire");
    stage.innerHTML = `<canvas class="gx-fire__wood"></canvas><div class="gx-fire__plates"></div>
      <p class="gx-fire__title" data-fire="title"></p>
      <p class="gx-fire__flare" data-fire="flare"></p>
      <div class="gx-fire__rest" data-fire="rest" hidden></div>`;
    const el = (k) => stage.querySelector(`[data-fire="${k}"]`);
    const ui = { plates: stage.querySelector(".gx-fire__plates"), title: el("title"), flare: el("flare"), rest: el("rest") };
    /* The keeper is the player's own gorilla in what it wears (og/figure.js).
       A picture that is not a mark keeps the plain gorilla. Only the worn
       items' drawings load; if one will not, it is left off. */
    const mine = parsePicture(shownPicture()) || {}, mark = mine.kind === "mark" ? mine : {}, worn = mark.kind ? ownWorn() : [];
    const dressing = Promise.resolve().then(() => loadDepotItems(worn)).catch(() => { /* the plain gorilla will do */ });
    const keeperOf = (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: mark.who, band: mark.band, worn, ink: "#0b0f0e", paper: "#f1ead8", seed: "fire", ...o }); } catch { return null; } };
    const fire = fireNow(), own = (name) => (fire === "wood" ? name : `${name}-${fire}`);
    const place = mode === "tonight" || seat ? "clearing" : placeNow();
    /* At a fire kept by several, every seat's own character sits by it: the person's as above, a friend's from
       their picture and what it wears, and a plain gorilla in the seat's color for a seat the game plays. */
    const people = seat && seat.people ? seat.people() : null;
    /* A person's own body, in their build, coat and stance. The figure can draw it from the front only, today,
       and a person who changed coat, build and posture as they turned would look like two people; so it is held
       back (the coordinating session, in the owner's place, December 26, 2026). When the figure draws the body
       from the side and the back, BODIES turns it on for every seat and for the player at once
       (plans/gorilla-body.md). Until then each is their head, their bandana and what they wear, the same from
       every side. */
    const BODIES = false;
    const bodyOf = (p) => (BODIES && p.body ? { frame: p.body, dark: true } : {});
    const sitterOf = (p) => { const pic = parsePicture(p.pic) || {}, m = pic.kind === "mark" ? pic : { band: p.band }, wears = pic.kind === "mark" ? p.worn || [] : []; return (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: m.who, band: m.band, worn: wears, ink: "#0b0f0e", paper: "#f1ead8", seed: "fire", ...bodyOf(p), ...o }); } catch { return null; } }; };
    const theirs = people ? Promise.resolve().then(() => loadDepotItems(people.flatMap((p) => p.worn || []))).catch(() => { /* drawn without what will not load */ }) : null;
    const keepers = people ? people.map((p, k) => ({ of: p.me ? (o) => keeperOf({ ...bodyOf(p), ...o }) : sitterOf(p), at: p.at, own: !!p.me })) : null;
    const wood = createWood(stage.querySelector("canvas"), { reduced: api.reduced, keeperOf, keepers, fire, place });
    /* The clearing's kept picture is painted now, a piece at a time, while the
       words and the creatures load; it is ready when the round is shown. */
    /* The stage is as wide as the page once it is the fire's, which is wider
       than the shell measured it; so the fire measures its own stage. */
    const sizeNow = () => { const r = stage.getBoundingClientRect(); return [Math.round(r.width) || api.width, Math.round(r.height) || api.height]; };
    const painting = wood.prepare(...sizeNow());
    /* Tonight is one night for each date, drawn from the date: its waves,
       its creatures and its words, which are the common English ones for
       everyone. The watch has no dawn. Both bring the four creatures of
       fire-figures-more.js, which no other way loads. */
    const day = api.ticketDay || utcDay();
    const plan = mode === "tonight" ? tonightPlan(day) : mode === "watch" ? WATCH : null;
    const drawn = mode === "tonight" ? mulberry32(plan.seed) : null, again = mode === "tonight" && readDay() === day;
    if (plan) { try { await import("./fire-figures-more.js"); } catch { stage.classList.remove("gx-fire"); stage.innerHTML = ""; return null; } }
    const chosen = mode === "watch" && listNow() ? await listWords(listNow()) : null, listed = chosen && chosen.length >= 90 ? chosen : null;
    const { words, lang } = drawn ? { words: await commonWords(), lang: "en" } : listed ? { words: listed, lang: "en" } : await loadWords(plan ? "fire-watch" : "fire");
    if (mode === "watch" && !listed) watchLang = lang || "en";
    const bySize = listed && !fits(listed, "fire-watch") ? thirds(listed) : null;
    const pick = drawn ? seededPick(words, drawn) : makePicker(words, { lang, useMissed: !listed });
    await dressing; await theirs; await painting;
    const typedEl = document.getElementById("gx-typed");
    const sound = (name, how) => api.sound(name, how);
    /* While the music plays, a key is a note of its chord, with the spark under
       it, and a word done is its root. Else a spark has no pitch. */
    const RUN = [1, 3, 2, 4, 3, 5, 4, 2]; let ran = 0;
    const tuned = (name, midi, how) => { const t = api.score && api.score.tones; if (t) api.sound(name, { ...how, shift: midi(t) - 69 }); return !!t; };

    let titleLeft = 0, crackle = 3, gust = 6 + Math.random() * 6, hurt = 0, choosing = "";
    const title = (text, ms = 2200) => { ui.title.textContent = text; ui.title.classList.add("is-on"); titleLeft = ms; };

    /* ---- the plates ---- */
    const plates = new Map();       // creature id -> { el, w, h, x, y }
    let waiting = true, flareBox = null, flareText = "";   // the flare's place, read once for each change of it
    function plateFor(c) {
      let p = plates.get(c.id);
      if (!p) {
        const e = document.createElement("div");
        e.className = `gx-fire__plate gx-fire__plate--${c.kind}`;
        ui.plates.append(e);
        p = { el: e, w: 0, h: 0, x: null, y: null, shown: "" };
        plates.set(c.id, p);
      }
      return p;
    }
    function paintPlate(c) {
      const p = plateFor(c);
      const now = c.gnats ? c.gnats.join("") : `${c.done}|${c === s.target}|${c.text}|${c.mark || ""}|${c.dim ? 1 : 0}${c.held ? 1 : 0}`;
      if (p.shown === now) return p;
      p.shown = now;
      if (c.gnats) p.el.innerHTML = c.gnats.map((g) => `<span class="gx-fire__gnat">${esc(g)}</span>`).join("");
      else {
        const text = [...c.text];
        /* At a fire kept by several people, a word of another side, or one someone has begun, carries that seat's mark. */
        p.el.innerHTML = `${c.mark || ""}<span class="gx-fire__done">${esc(text.slice(0, c.done).join(""))}</span>${esc(text.slice(c.done).join(""))}`;
        p.el.classList.toggle("is-theirs", !!c.dim);
        p.el.classList.toggle("is-held", !!c.held);
        if (p.mark !== (c.mark || "")) { p.mark = c.mark || ""; p.w = 0; }
        p.el.classList.toggle("is-target", c === s.target);
        if (!p.w || p.text !== c.text) { p.text = c.text; p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; }
      }
      return p;
    }
    const cover = (a, b) => { const x = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), y = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y); return x > 0 && y > 0 ? [x, y] : null; };
    /* `dt`: the ms since they were last laid. They glide by time and not by
       the frame, so a slow phone's plates arrive when a fast one's do. */
    let owed = 0;
    function layPlates(dt) {
      const near = 1 - Math.exp(-dt / 47);
      const W = api.width, H = api.height, k = wood.size, f = wood.fire, seen = new Set(), list = [];
      for (const c of s.creatures) {
        const p = paintPlate(c);
        seen.add(c.id);
        if (c.gnats) {
          const at = wood.gnatPlaces(c);
          [...p.el.children].forEach((g, i) => { if (at[i]) g.style.transform = `translate(${at[i][0].toFixed(1)}px,${at[i][1].toFixed(1)}px) translate(-50%,-50%)`; });
          continue;
        }
        /* On the outer side: above in the upper half, below in the lower. */
        const { x, y } = wood.place(c), [over, under] = ROOM[c.kind];
        const above = y - over * k - p.h / 2, below = y + under * k + p.h / 2;
        /* With no room on that side, the other. */
        /* The Elder's words stand over its antlers wherever there is room, so that its hem is never covered. */
        const up = c.kind === "elder" ? above >= p.h / 2 + 4 : (y < f.y && above >= p.h / 2 + 4) || below > H - p.h / 2 - 4;
        list.push({ c, p, w: p.w, h: p.h, x, y: up ? above : below });
      }
      for (const [id, p] of plates) if (!seen.has(id)) { p.el.remove(); plates.delete(id); }
      const keep = (q) => { q.x = Math.max(q.w / 2 + 4, Math.min(W - q.w / 2 - 4, q.x)); q.y = Math.max(q.h / 2 + 4, Math.min(H - q.h / 2 - 4, q.y)); };
      list.forEach(keep);
      const blocks = [{ x: f.x, y: f.y, w: f.w, h: f.h, fixed: true }];
      /* A word never stands on a face: the plates give way to those who sit round the fire, as to one another. */
      if (keepers) for (const q of wood.sitters) blocks.push({ x: q.x, y: q.y - q.h / 2, w: q.w, h: q.h, fixed: true, sitter: true });
      if (s.flares > 0 || s.flareAt) { const r = ui.flare; blocks.push(flareBox || (flareBox = { x: r.offsetLeft + r.offsetWidth / 2, y: r.offsetTop + r.offsetHeight / 2, w: r.offsetWidth, h: r.offsetHeight, fixed: true })); }
      for (let n = 0; n < 10; n++) {
        let moved = false;
        const all = [...blocks, ...list];
        for (let i = 0; i < all.length; i++) for (let j = Math.max(i + 1, blocks.length); j < all.length; j++) {
          const a = all[i], b = all[j], o = cover(a, b);
          if (!o) continue;
          moved = true;
          /* Apart along the way that is shorter, the creature's own plate
             giving way to the fixed ones entirely. */
          const flat = o[1] <= o[0], d = flat ? o[1] : o[0], sign = flat ? (b.y >= a.y ? 1 : -1) : (b.x >= a.x ? 1 : -1), half = a.fixed ? 1 : 0.5;
          if (flat) { b.y += sign * d * half; if (!a.fixed) a.y -= sign * d * half; } else { b.x += sign * d * half; if (!a.fixed) a.x -= sign * d * half; }
          keep(b); if (!a.fixed) keep(a);
        }
        if (!moved) break;
      }
      /* Where the plates had no room left to part, one may still lie on a sitter: it is moved clear, above or
         below, whichever is nearer, though it then lies on another plate. A word may cover a word for a moment;
         it never covers a face. */
      if (keepers) for (const q of list) for (const b of blocks) if (b.sitter && cover(b, q)) { q.y = q.y < b.y ? b.y - (b.h + q.h) / 2 - 4 : b.y + (b.h + q.h) / 2 + 4; if (q.y < q.h / 2 + 4) q.y = b.y + (b.h + q.h) / 2 + 4; if (q.y > H - q.h / 2 - 4) q.y = b.y - (b.h + q.h) / 2 - 4; }
      for (const q of list) {
        /* Plates glide to their places, so one never jumps under the eye. */
        q.p.x = q.p.x == null ? q.x : q.p.x + (q.x - q.p.x) * near;
        q.p.y = q.p.y == null ? q.y : q.p.y + (q.y - q.p.y) * near;
        /* On its way to its place a plate does not pass over a sitter: it is set down where it is going. */
        if (keepers && blocks.some((b, i) => i > 0 && b.sitter && cover({ x: q.p.x, y: q.p.y, w: q.w, h: q.h }, b))) { q.p.x = q.x; q.p.y = q.y; }
        q.p.el.style.transform = `translate(${(q.p.x - q.w / 2).toFixed(1)}px,${(q.p.y - q.h / 2).toFixed(1)}px)`;
        q.p.el.classList.toggle("is-far", q.c.p > game.light() + (seat ? 0.05 : 0.02) && q.c !== s.target && !q.c.held);
      }
    }

    /* ---- the rest between waves ---- */
    function paintRest() {
      if (s.phase !== "rest") { if (choosing) { choosing = ""; ui.rest.hidden = true; } return; }
      const now = seat ? JSON.stringify([s.rest, s.card, s.cardAt]) : `${s.cards.join()}|${s.card}|${s.cardAt}|${s.slipped}`;
      if (now === choosing) return;
      choosing = now;
      ui.rest.hidden = false;
      if (seat) { paintShared(); return; }
      ui.rest.innerHTML = `<p class="gx-fire__ask">Type a word to take it</p><ul class="gx-fire__cards">${s.cards.map((c) => {
        const on = c === s.card, n = on ? s.cardAt : 0;
        return `<li class="gx-fire__card${on ? " is-on" : ""}"><span class="gx-fire__cardname"><span class="gx-fire__done">${c.slice(0, n)}</span>${c.slice(n)}</span><span class="gx-fire__does">${esc(CARDS[c].does(s.has[c] || 0))}</span></li>`;
      }).join("")}</ul>`;
    }

    /* The rest at a fire kept by several (games/fire-room-rules.js, ROOM_CARDS): the same three cards for
       every seat, set low so that the fire and the friends show above them. A card keeps its two lines from
       the first: whose it is stands where "For all" or "For you" stood, so nothing moves under the eye when
       somebody takes one. The names a screen reader is given stay whole. */
    const FLAME = '<svg class="gx-fire__sign" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5c.6 2.4 3.6 4 3.6 7.4a3.6 3.6 0 0 1-7.2 0c0-1.3.6-2.3 1.4-3 .1 1.1.7 1.7 1.3 1.7C7.9 6 6.9 4 8 1.5z" fill="currentColor"/></svg>';
    const HAND = '<svg class="gx-fire__sign" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 8.2V4.3a.9.9 0 0 1 1.8 0v3M6.3 7.3V2.9a.9.9 0 0 1 1.8 0v4.4M8.1 7.3V3.5a.9.9 0 0 1 1.8 0v4.4M9.9 8V5.2a.9.9 0 0 1 1.8 0v4.6c0 2.7-1.7 4.7-4.3 4.7-1.7 0-2.8-.8-3.7-2.3L2.3 9.8a.9.9 0 0 1 1.5-1l.7 1" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function paintShared() {
      const r = s.rest;
      ui.rest.classList.add("is-shared");
      /* A stage too short for three cards of two lines under the fire: each is then one line. */
      const short = api.height < 380;
      ui.rest.classList.toggle("is-short", short);
      /* There the time to the next wave takes the line the wave's name stood on, clear of the fire, for as long as the cards are up. */
      if (short) title(`Next wave in ${r.left}`, 1600);
      ui.rest.innerHTML = `<p class="gx-fire__ask"><span class="gx-fire__say${r.note ? " is-note" : ""}">${esc(r.note || (r.chosen ? "You have a card" : "Type a word to take it"))}</span> <span class="gx-fire__in">Next wave in ${r.left}</span></p><ul class="gx-fire__cards">${r.cards.map((c) => {
        const n = c.on ? s.cardAt : c.mine || c.spent ? c.word.length : 0, who = c.takers.length ? c.takers : c.begun;
        const said = c.takers.length ? `Taken by ${c.takers.map((x) => x.name).join(", ")}.` : `${c.fire ? "For the fire: one of you takes it, for all." : "For the hands: each of you may take it."}${c.begun.length ? ` ${c.begun.map((x) => x.name).join(", ")} ${c.begun.length > 1 ? "are" : "is"} typing it.` : ""}`;
        return `<li class="gx-fire__card${c.on || c.mine ? " is-on" : ""}${c.spent ? " is-spent" : ""}"><span class="gx-fire__cardtop"><span class="gx-fire__cardname"><span class="gx-fire__done">${c.word.slice(0, n)}</span>${c.word.slice(n)}</span><span class="gx-fire__for" aria-hidden="true">${(who.length ? who.map((x) => `${x.mark}<span class="gx-fire__byname">${esc(x.name)}</span>`) : [`<span class="gx-fire__byname">${c.fire ? "For all" : "For you"}</span>`]).map((x, i) => `<span class="gx-fire__by${c.takers.length ? "" : c.begun.length ? " is-begun" : ""}">${i ? "" : c.fire ? FLAME : HAND}${x}</span>`).join("")}</span><span class="visually-hidden">${esc(said)}</span></span><span class="gx-fire__does">${esc(c.does)}</span></li>`;
      }).join("")}</ul>`;
      paintLine();
    }

    const on = {
      wave({ n, of }) { const text = n === of ? "The last wave" : s.endless ? `Wave ${n}` : `Wave ${n} of ${of}`; title(text); api.say(`${text}.`); if (n > 1) sound("wave"); },
      come(c) {
        if (c.kind === "elder") { sound("elder"); title("The Elder comes"); if (!calm) api.say("The Elder comes."); }
        if (!calm && !c.gnats) api.say(c.text);
      },
      next(c) {
        if (c.gnats) api.say(`Gnats: ${c.gnats.join(", ")}.`);
        else api.say(`${SEES[c.kind]}: ${c.text}.`);
      },
      hit(c) { const how = { pan: c ? panOf(c) : 0 }, sung = tuned("note", (t) => t[RUN[ran++ % 8]], how); if (c) sound(own("spark"), { soft: sung ? 0.3 : 0.6, ...how }); else if (!sung) sound("hit"); },
      slip() {},
      /* A keeper turns to the word its person has begun (a fire kept by several). */
      look({ who, c }) { wood.look(who, c); },
      gone({ c, late }) { wood.scatter(c, late, c.by || 0); if (!c.gnats) { ran = 0; tuned("root", (t) => t[1] - 12, { pan: panOf(c) }); sound(c.kind === "elder" ? "destroyBig" : "scatter", { pan: panOf(c) }); } },
      gnats({ c, letter, n }) {
        const at = wood.gnatPlaces({ ...c, gnats: [...c.gnats, ...Array(n).fill(letter)] });
        for (let i = 0; i < n; i++) { const [x, y] = at[at.length - 1 - i]; wood.pop(x, y); }
        sound("gnat", { combo: Math.min(6, n - 1) });
        if (calm && c.gnats.length) api.say(`${c.gnats.join(", ")}.`);
      },
      flare({ n }) { wood.flare(); sound("flare"); api.say(n ? `Flare. ${n} gone.` : "Flare."); },
      startle() {},
      lost({ c }) { hurt = 900; wood.lost(); sound("logLost"); api.lost(c.gnats ? "" : c.text); api.say(s.logs === 1 ? "One log left." : `${s.logs} logs left.`); },
      rest({ cards, mended }) {
        api.say(`${mended ? "A log mended. " : ""}Wave over. ${cards.map((c) => (c.word ? `${c.word}: ${c.does}` : `${c}: ${CARDS[c].does(s.has[c] || 0)}`)).join(" ")}`);
      },
      /* Alone, the card's name is shown. With several, the wood shows what was taken and who took it is said. */
      take({ card, who, mine, name }) {
        if (!seat) { sound("upgrade"); title(card[0].toUpperCase() + card.slice(1), 1300); return; }
        wood.card(card, who); sound("card", { soft: mine ? 1 : 0.6 });
        api.say(mine ? `You took ${card}.` : `${name} took ${card}.`);
      },
      missed({ text }) { api.say(text); },
      dawn() { if (!(api.score && api.score.tones)) sound("dawn"); title("Dawn", 4000); api.say("Dawn. The fire is still burning."); },
      out() { title("The fire is out", 4000); api.say("The fire is out."); },
    };
    const game = seat ? seat.night({ same, reduced: !!api.reduced, on: (what, detail) => on[what](detail) }) : night({
      pace: api.pace || PACE.start, long: mode === "long", phone: api.width < 640, calm, plan, rand: drawn || api.rand || Math.random, elders: ELDERS, same,
      word: (kind, taken) => { const [min, max] = bySize ? bySize[SIZE_OF[kind] ?? 1] : kindOf(kind).letters; return pick({ min, max, avoid: taken }); },
      on: (what, detail) => on[what](detail),
    });
    const s = game.state;
    const panOf = (c) => Math.cos(c.at) * 0.6 * Math.min(1, c.p + 0.2);

    function paintLine() {
      const c = s.target, card = s.phase === "rest" ? s.card : null;
      const text = card || (s.flareAt ? "flare" : c ? c.text : ""), at = card ? s.cardAt : s.flareAt || (c ? c.done : 0);
      typedEl.innerHTML = text ? `<span class="gx-typed__text">${esc([...text].slice(0, at).join(""))}</span><span class="gx-typed__cursor"></span><span class="gx-fire__left">${esc([...text].slice(at).join(""))}</span>`
        : `<span class="gx-typed__cursor"></span><span class="gx-typed__hint">${s.phase === "rest" ? (s.rest && s.rest.chosen ? "The next wave is coming" : "Type a card's word") : "Type a word you see"}</span>`;
      line.toggleAttribute("data-bad", s.slipped);
    }
    function paintHud() {
      api.hud("wave", s.endless ? String(Math.max(1, s.wave)) : `${Math.max(1, s.wave)} of ${s.waves}`);
      if (!calm) api.hud("logs", String(s.logs));
      api.hud("score", s.score.toLocaleString("en-US"));
      const n = s.flares, f = s.flareAt;
      ui.flare.hidden = !(n || f) || s.phase === "rest";
      const now = `${n}|${f}|${ui.flare.hidden}`;
      if (now === flareText) return;
      flareText = now; flareBox = null;
      ui.flare.innerHTML = `<span class="gx-fire__done">${"flare".slice(0, f)}</span>${"flare".slice(f)}${n > 1 ? ` <span class="gx-fire__times">x${n}</span>` : ""}`;
    }
    function nextKey() {
      const c = s.target;
      api.nextKey(s.card ? s.card[s.cardAt] : s.flareAt ? "flare"[s.flareAt] : c ? [...c.text][c.done] : null, s.phase === "rest" ? "k" : null);   // the cards are English
    }
    function paint() { paintLine(); paintHud(); paintRest(); nextKey(); }

    return {
      /* The fire burns and its keeper sits by it while the count goes down. */
      ready() {
        paintHud(); paintRest(); paintLine();
        let was = 0; const wait = (now) => { if (!waiting) return; wood.step(was ? Math.min(0.05, (now - was) / 1000) : 0, s.logs); wood.draw(s, { lightAt: game.light(), done: 0 }); was = now; requestAnimationFrame(wait); };
        wait(0);
      },
      start() { waiting = false; paint(); },
      frame(dt, _ms, last = true) {
        const d = dt / 1000, phase = s.phase, logs = s.logs;
        game.step(d);
        if (s.over) { api.end({}); return; }
        wood.step(d, s.logs, s.creatures);
        hurt = Math.max(0, hurt - dt);
        owed += dt;
        if (last) wood.draw(s, { lightAt: game.light(), done: game.progress(), mood: s.phase === "dawn" ? "dawn" : s.phase === "out" ? "tired" : hurt > 0 || s.logs <= 1 ? "worried" : "calm" });
        if (last) { layPlates(owed); owed = 0; }
        if (titleLeft > 0 && (titleLeft -= dt) <= 0) ui.title.classList.remove("is-on");
        if (!calm && (crackle -= d) <= 0) { crackle = 2.5 + Math.random() * 4; if (s.logs) sound(own("crackle"), { soft: 0.5 }); }
        /* On the summit, the wind: a gust now and then, and never two close together. */
        if (place === "summit" && !calm && (gust -= d) <= 0) { gust = 11 + Math.random() * 12; sound(Math.random() < 0.5 ? "gust-summit" : "gust-summit-2", { soft: 0.35, pan: Math.random() - 0.5 }); }
        if (phase !== s.phase || logs !== s.logs) paint(); else if (seat && s.phase === "rest") paintRest();
      },
      key(ch) {
        const res = game.key(ch);
        paint();
        api.streak(s.bestCombo);
        return res;
      },
      ownSlips: true,
      backspace(word) { if (word) game.letGo(); else game.back(); paint(); },
      enter() { game.letGo(); paint(); return "handled"; },
      paintLine() {},
      resize() { wood.resize(...sizeNow()); flareBox = null; for (const p of plates.values()) p.x = null; },
      /* Where a place in the wood is on the stage, for a seat's mark on its side. */
      place: (c) => wood.place(c),
      /* Where each seat's character sits. */
      sitters: () => wood.sitters,
      summary(out) {
        const dawn = s.phase === "dawn";
        const kept = dawn ? s.waves : Math.max(0, s.wave - (s.phase === "rest" || s.phase === "go" ? 0 : 1));
        const rows = [["Waves", s.endless ? String(kept) : `${kept} of ${s.waves}`], ["Scattered", s.scattered.toLocaleString("en-US")]];
        if (!calm) rows.push(["Logs left", String(s.logs)]);
        const worst = Object.entries(s.lostTo).sort((a, b) => b[1] - a[1])[0];
        const plural = { moth: "moths", beetle: "beetles", boar: "boars", gnats: "gnats", elder: "the Elder", fox: "foxes", wolf: "wolves", hedgehog: "hedgehogs", toad: "toads" };
        const TIP = { moth: "They are quick: take them first.", beetle: "Start one before it reaches the light.", boar: "Start them while they are still among the trees.", gnats: "One letter clears every gnat that carries it.", elder: "Each word of its phrase pushes it back.", fox: "They are quick: take them as they come.", wolf: "A wolf takes two logs: start it while it is among the trees.", hedgehog: "Their words are long: start one early.", toad: "They are slow, and their words are short: they can wait." };
        /* Tonight counts once a day, and played to its end. */
        const ended = !out.quit && (dawn || s.phase === "out");
        if (mode === "tonight" && ended && !again) writeDay(day);
        return {
          ...(mode === "tonight" ? { counts: ended && !again } : {}),
          score: s.score, count: s.scattered, ...(dawn && !calm ? { won: true } : !calm && !out.quit && !s.endless ? { lost: true } : {}),
          title: dawn ? "The fire lasted till dawn" : out.quit ? (s.endless ? "Watch ended" : "Night ended") : s.endless && kept ? `The fire lasted ${kept} ${kept === 1 ? "wave" : "waves"}` : "The fire is out",
          rows,
          ...(worst && worst[1] > 1 ? { tip: `You lost most logs to ${plural[worst[0]]}. ${TIP[worst[0]]}` } : {}),
        };
      },
      /* How near the nearest creature is, and how low the fire (score/music.js). */
      mood() {
        const on = s.phase === "wave", near = s.creatures.reduce((m, c) => Math.max(m, 1 - c.p / (game.light() * 1.45)), 0);
        return { danger: on ? Math.min(1, near * 1.15 + (s.logs <= 2 ? 0.2 : 0)) : 0, progress: 0, last: on && (s.logs <= 1 || (s.wave === s.waves && s.creatures.some((c) => c.kind === "elder"))), over: s.phase === "dawn" ? true : s.phase === "out" ? false : undefined, score: mode === "tonight" && again ? 0 : s.score };
      },
      destroy() {
        waiting = false;
        stage.classList.remove("gx-fire");
        line.removeAttribute("data-bad");
        typedEl.innerHTML = "";
      },
      snapshot() {
        return {
          baked: wood.baked, held: wood.held, fireKind: fire, place, phase: s.phase, wave: s.wave, waves: s.endless ? 0 : s.waves, endless: s.endless, day: plan && plan.day ? plan.day : "", list: listed ? listNow() : "", bySize, kinds: plan && plan.kinds ? plan.kinds : null, logs: s.logs, points: s.score, flares: s.flares, flareAt: s.flareAt, combo: s.combo, light: game.light(), cards: s.cards.slice(), card: s.card, cardAt: s.cardAt, took: s.took.slice(), ...(seat ? { rest: s.rest ? { left: s.rest.left, chosen: s.rest.chosen, note: s.rest.note, cards: s.rest.cards.map((c) => ({ word: c.word, fire: c.fire, mine: c.mine, spent: c.spent, takers: c.takers.map((x) => x.name), begun: c.begun.map((x) => x.name) })) } : null, gifts: wood.gifts } : {}), scattered: s.scattered, sparks: wood.sparks, fire: { ...wood.fire }, keeper: wood.keeper,
          target: s.target ? s.target.id : null, creatures: s.creatures.map((c) => ({ id: c.id, kind: c.kind, text: c.text, done: c.done, p: c.p, gnats: c.gnats ? c.gnats.slice() : null, ...(seat ? { seat: c.seat, dim: !!c.dim, held: !!c.held } : {}) })), consts: { LOGS, MOST_LOGS },
        };
      },
    };
  },
};
