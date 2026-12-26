/* Coming to Light (plans/coming-to-light.md): a person types the story of a
   picture, a line for each of its parts, and the picture comes up out of
   blank paper as they type.

   This file joins the parts and holds no rule of its own:
     constellations-rules.js   what a key does and what is kept, as in Star by
                               Star, whose stories are told the same way
     light-stories.js          the stories and the outlines of their parts
     light-day.js              their names, and the day's
     light-sheet.js            the sheet and the three ways it takes shape
     pages/coming-to-light-boot.js   the pictures under the start screen

   THE SCORE IS THE SPEED over the time from the first key to the last. When
   the last line is typed the whole picture stands clear, whatever keys were
   wrong and whichever way was chosen, with nothing over it and no clock: it
   stays until the person goes on (`resting`, games/shell.js).

   A line with a wrong key leaves its part soft until the end, and the round's
   card says how many were clear.

   MISTAKES KEPT BLURRED (`blurNow`, off until a person turns it on; the owner,
   December 24, 2026). Then the soft parts stay when the story is told, and the
   words that had a wrong key can be typed again, each in its sentence. A part
   belongs to a line, so it clears by the share of its words put right. A
   wrong key is never typed here, so there is nothing to take back with
   Backspace, and a word with one in it is a word to correct. By then the
   score, the best and the day's result are settled: a key of the correcting
   is told to the shell as none. One press shows the picture clear without. */
import sounds from "./light-sounds.js";
import { howNow } from "./how-now.js";
import { paintRow } from "./story-line.js";
import { telling, fold, tells, cleanFound, withRound, nextFigure } from "./constellations-rules.js";
import { STORIES } from "./light-stories.js";
import { nameOf, storyOfDay } from "./light-day.js";
import { createSheet, large, smallOf } from "./light-sheet.js";
import { utcDay } from "./ciphers-rules.js";
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { LIBRARY_PREFIX } from "../engine/daily-picture.js";
import { dataBase } from "../engine/data-url.js";
import { speedText } from "../util/speed-unit.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const STORY = Object.fromEntries(STORIES.map((s) => [s.id, s]));
export const ORDER = STORIES.map((s) => s.id);
export const COUNTS = Object.fromEntries(STORIES.map((s) => [s.id, s.lines.length]));
export const storyOf = (id) => STORY[id];
export const foundNow = () => cleanFound(((getActive() || {}).gameStats || {}).comingtolight, COUNTS);
/* The way a picture takes shape: kept with the profile, and no rule. */
export const WAYS = ["both", "darkroom", "parts"];
export const wayNow = () => { const p = getActive(), w = p && p.preferences && p.preferences.lightWay; return WAYS.includes(w) ? w : "both"; };
export const blurNow = () => { const p = getActive(); return !!(p && p.preferences && p.preferences.lightBlur); };
/* The picture the next round is of: the one chosen below the start screen or
   named in the address, or the next not yet seen whole. */
let chosen = null, heard = () => {};
export const picture = () => (chosen ? chosen : nextFigure(ORDER, foundNow()));
export function choose(id) { chosen = STORY[id] ? id : null; heard(); }
export const onPicture = (f) => { heard = f; };
export const dayPicture = () => storyOfDay(utcDay());
/* A key pressed out of habit after the last one does not leave the picture. */
const QUIET_S = 1.2;

/* The whole picture on the whole screen, with its credit under it. */
function full(story, src) {
  const d = document.createElement("dialog"); d.className = "gx-ctl__full"; d.setAttribute("aria-label", story.title);
  d.innerHTML = `<img src="${esc(src)}" alt="${esc(story.title)}"><div class="gx-ctl__fullbar"><p>${credit(story)}</p><button type="button" class="btn">Close</button></div>`;
  const shut = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); d.close(); };
  d.querySelector("button").addEventListener("click", shut); d.addEventListener("close", () => d.remove());
  d.addEventListener("keydown", (e) => e.stopPropagation());
  large(story).then((b) => { if (!b || !d.isConnected) return; const u = URL.createObjectURL(b); d.querySelector("img").src = u; d.addEventListener("close", () => URL.revokeObjectURL(u)); });
  document.body.append(d); d.showModal(); if (d.requestFullscreen) d.requestFullscreen().catch(() => {});
}
const credit = (s) => `<cite>${esc(s.title)}</cite>${[s.by, s.date].filter(Boolean).map((t) => `, ${esc(t)}`).join("")}. <a href="${esc(s.page)}" target="_blank" rel="noopener">${esc(s.holder)}</a>`;
let last = null;

export default {
  id: "comingtolight",
  sounds,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,'",
  hud: () => [{ id: "line", label: "Line" }],
  formatScore: (n, unit) => speedText(n, unit),
  speedMode: () => true,
  startSay: (mode) => `${nameOf(mode === "daily" ? dayPicture() : picture())}. Type each line of its story to bring the picture up.`,

  create(api, mode) {
    const daily = mode === "daily", id = daily ? dayPicture() : picture(), story = STORY[id], game = telling(story, howNow()), s = game.state, of = story.lines.length;
    const { stage, line } = api, typed = document.getElementById("gx-typed"); if (!daily) chosen = id;
    stage.classList.add("gx-ctl"); line.classList.add("gx-sbs-line", "gx-ctl-line");
    const sheet = createSheet(stage, { reduced: api.reduced }); sheet.open(story, wayNow());
    typed.innerHTML = `<div class="gx-sbs__now" data-sky="now"></div><div class="gx-sbs__next" data-sky="next"></div>`;
    const now = typed.querySelector("[data-sky=now]"), next = typed.querySelector("[data-sky=next]");
    let typedMs = 0, looked = 0, over = false, begun = false;
    /* The words with a wrong key, by line and place; and the one being put right. */
    const slips = new Map(), keepBlur = blurNow(); let left = [], fix = null;
    /* At the end: whose picture it is, and what can be done with it. */
    const tale = document.createElement("div"); tale.className = "gx-ctl__tale"; tale.hidden = true;
    tale.innerHTML = `<p class="gx-ctl__left" hidden></p><p class="gx-ctl__credit">${credit(story)}</p><div class="gx-ctl__acts"><button type="button" class="btn btn--primary" data-ctl="fix" hidden></button><button type="button" class="btn" data-ctl="see" hidden>See it clear</button><button type="button" class="btn btn--primary" data-ctl="on">Go on</button><button type="button" class="btn" data-ctl="full">Full screen</button>${dataBase().origin ? `<button type="button" class="btn" data-ctl="use">Use as my background</button>` : ""}</div>`;
    const act = (k, f) => { const b = tale.querySelector(`[data-ctl=${k}]`); if (b) b.addEventListener("click", () => f(b)); };
    act("fix", () => correct()); act("see", () => clearAll());
    act("on", () => leave()); act("full", () => full(story, sheet.src || smallOf(story.id)));
    act("use", (b) => { writePreference("background", LIBRARY_PREFIX + story.pic, { quiet: true }); b.textContent = "It is your background"; b.disabled = true; api.say(b.textContent); });
    line.append(tale);
    /* While the credit shows there is nothing to pause. A class on the arena: a
       :has() there costs every word added in it, in every game. */
    const arena = stage.closest(".gx-arena"), tell = (on) => { tale.hidden = !on; if (arena) arena.classList.toggle("is-told", on); };
    typed.addEventListener("click", () => { if (fix) { try { document.getElementById("game-input").focus({ preventScroll: true }); } catch {} } });

    /* ---- the line. The letters are changed in place, so a key touches two of them. */
    let drawn = -1, cells = [];
    function paint() {
      if (drawn !== s.line) {
        drawn = s.line; now.innerHTML = game.text.split(" ").map((w) => `<span class="gx-sbs__w">${[...w].map((c) => `<i>${esc(c)}</i>`).join("")}<i class="is-gap" data-gap="1"> </i></span>`).join("");
        cells = [...now.querySelectorAll("i")]; if (cells.length) cells.pop().remove(); next.textContent = game.next;
      }
      paintRow(cells, game.row);
      line.toggleAttribute("data-bad", s.bad);
    }
    /* The picture keeps one size through a round: the line and the next one
       are given the room of the longest there is. */
    let roomFor = 0;
    function room() {
      const wide = typed.clientWidth; if (!wide || wide === roomFor) return; roomFor = wide;
      for (const [el, skip] of [[now, 0], [next, 1]]) {
        const was = [...el.childNodes]; el.style.minHeight = "0"; let tall = 0;
        for (const [, text] of story.lines.slice(skip)) { el.textContent = text; tall = Math.max(tall, el.offsetHeight); }
        el.replaceChildren(...was); el.style.minHeight = `${tall}px`;
      }
    }
    /* ---- the end, and the going back */
    const words = (n) => `${n} ${n === 1 ? "word" : "words"}`, part = (k) => tale.querySelector(k);
    /* What the end offers: the clear picture, or the words still to put right. */
    function offer() {
      const n = left.length; tell(true); typed.hidden = true;
      part(".gx-ctl__left").hidden = !n; part(".gx-ctl__left").textContent = n ? `${words(n)} still blurred` : "";
      const b = part("[data-ctl=fix]"); b.hidden = !n; b.textContent = `Correct ${words(n)}`; part("[data-ctl=see]").hidden = !n;
      for (const k of ["full", "use"]) if (part(`[data-ctl=${k}]`)) part(`[data-ctl=${k}]`).hidden = !!n;
      part("[data-ctl=on]").classList.toggle("btn--primary", !n);
    }
    const listOf = (v) => (v.length > 2 ? `${v.slice(0, -1).join(", ")}, and ${v.at(-1)}` : v.join(" and "));
    function ending() {
      looked = 0; left = keepBlur ? [...slips.values()].sort((a, b) => a.line - b.line || a.at - b.at) : [];
      if (left.length) sheet.stand(); else sheet.finish();
      offer(); api.nextKey(null); if (matchMedia("(pointer: coarse)").matches) { try { document.getElementById("game-input").blur(); } catch {} }
      api.say(left.length ? `The story is told. ${words(left.length)} still blurred: ${listOf(left.map((v) => v.word.replace(/[.,]+$/, "")))}. Press Enter to correct ${left.length === 1 ? "it" : "them"}.` : `The whole picture: ${part(".gx-ctl__credit").textContent}. Press Enter to go on.`);
    }
    function clearAll() { left = []; fix = null; sheet.finish(); api.sound("whole"); looked = 0; offer(); api.nextKey(null); api.say(`The whole picture is clear: ${part(".gx-ctl__credit").textContent}.`); }
    /* A word again, in its sentence: the rest stands quiet around it. */
    function correct() {
      if (!left.length) return; fix = { ...left[0], n: 0, bad: false }; tell(false); typed.hidden = false; next.textContent = "";
      now.innerHTML = s.lines[fix.line].split(" ").map((w, k) => `<span class="gx-sbs__w${k === fix.at ? "" : " is-rest"}">${[...w].map((c) => `<i>${esc(c)}</i>`).join("")}<i class="is-gap"> </i></span>`).join("");
      cells = [...now.children[fix.at].querySelectorAll("i:not(.is-gap)")]; drawn = -1; mend(); try { document.getElementById("game-input").focus({ preventScroll: true }); } catch {}
      api.say(`${fix.word.replace(/[.,]+$/, "")}, in: ${s.lines[fix.line]}`);
    }
    function mend() { cells.forEach((c, k) => { c.className = k < fix.n ? "is-done" : k === fix.n ? "is-cur" : ""; }); line.toggleAttribute("data-bad", fix.bad); api.nextKey(fold(fix.word[fix.n] || " ")); }
    function mendKey(ch) {
      if (!fix || (ch === " " && !fix.n)) return;
      if (!tells(ch, fix.word[fix.n])) { fix.bad = true; mend(); return; }
      fix.bad = false; if (++fix.n < fix.word.length) { mend(); return; }
      const i = fix.line, all = [...slips.values()].filter((v) => v.line === i).length; left.shift(); fix = null; line.removeAttribute("data-bad");
      sheet.clear(i, 1 - left.filter((v) => v.line === i).length / all);
      if (left.length) { api.sound("part"); correct(); } else clearAll();
    }
    const count = () => api.hud("line", `${Math.min(of, s.line + 1)} of ${of}`);
    /* Out of the key press that asked for it, since the end card's first
       button takes the focus and the same Enter would press it. */
    function leave() { if (!s.done || over || fix || looked < QUIET_S) return; over = true; setTimeout(() => { over = false; api.end({}); }, 0); }

    return {
      ready: count,
      start() { count(); paint(); api.nextKey(game.want()); api.say(game.text); },
      frame(dt, ms) { if (!s.done) typedMs = ms; else looked += dt / 1000; },
      /* While the picture stands whole nothing pauses over it. */
      resting: () => s.done,
      want: () => game.want(),
      key(ch) {
        sheet.touch(); if (s.done) { mendKey(ch); return "ignore"; }
        const from = s.line, res = game.key(ch), i = s.line, at = s.slipped;
        if (res === "ignore") return "ignore";
        if (s.re) api.amend(s.re);
        if (at !== null) slips.set(`${from} ${at}`, { line: from, at, word: s.lines[from].split(" ")[at] });
        if (res === "bad") { paint(); api.nextKey(game.want()); return "bad"; }
        if (!begun) { begun = true; api.sound("dip"); sheet.print(); }
        if (res === "star" || res === "whole") {
          const clean = s.clears[s.clears.length - 1] === 1; sheet.settle(i - 1, clean); if (clean) api.bump("clear");
          api.streak(s.clears.length - 1 - s.clears.map((c) => c === 1).lastIndexOf(false));
          if (res === "whole") {
            ending(); api.sound(left.length ? "soft" : "whole");
          } else { api.sound(clean ? "part" : "soft"); sheet.lift(s.line, 0); count(); paint(); api.say(game.text); }
          if (at === null) return "done";
          if (!s.done) api.nextKey(game.want());
          return "bad";
        }
        sheet.lift(s.line, s.at / s.lines[s.line].length);
        if (res === "word") api.sound("word");
        paint(); return "right";
      },
      afterKey() { if (!s.done) api.nextKey(game.want()); },
      ownSlips: true,
      backspace(wide) {
        sheet.touch();
        if (fix) { if (fix.bad) { fix.bad = false; mend(); } return; }
        if (game.back(wide)) { paint(); api.nextKey(game.want()); }
      },
      enter() { if (fix) return "handled"; if (s.done && left.length && looked > QUIET_S) correct(); else leave(); return "handled"; },
      paintLine() {},
      /* The lines take their room first, and the picture what is left. */
      resize() { room(); sheet.resize(); },
      summary() {
        const before = foundNow(), done = s.done, clear = s.clears.filter((c) => c === 1).length;
        const wpm = typedMs > 0 ? (game.credit() / 5) / (typedMs / 60000) : 0;
        const found = done ? withRound(before, id, { wpm, clear }) : before, then = done && !daily ? nextFigure(ORDER, found, id) : null;
        last = { id, done, clear, of, found };
        return {
          score: wpm, count: s.clears.length, counts: done, speedKeys: game.credit(), typedMs, untilMs: typedMs,
          title: done ? nameOf(id) : "Round ended",
          rows: [["Clear lines", `${clear} of ${of}`], ["Pictures", `${Object.keys(found).length} of ${ORDER.length}`]],
          tip: done && clear < of ? keepBlur ? "A word with a wrong key keeps its part blurred until it is typed again." : "A line with a wrong key leaves its part soft until the end." : "",
          ...(then ? { next: { label: `Next: ${nameOf(then)}`, go: () => choose(then) } } : {}),
          keep: (p) => { if (done) p.gameStats.comingtolight = { figures: found }; },
        };
      },
      destroy() { sheet.remove(); stage.classList.remove("gx-ctl"); line.classList.remove("gx-sbs-line", "gx-ctl-line"); line.removeAttribute("data-bad"); tell(false); tale.remove(); typed.hidden = false; typed.replaceChildren(); },
      snapshot() { return { id, line: s.line, at: s.at, text: s.done ? "" : s.lines[s.line], slips: s.slips, clears: s.clears.slice(), done: s.done, looked, typedMs, ready: sheet.ready, failed: sheet.failed, src: sheet.src, way: wayNow(), left: left.map((v) => v.word), fixing: fix ? fix.word.slice(fix.n) : "" }; },
    };
  },
  afterEnd() { heard(last); },
};
