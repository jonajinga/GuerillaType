/* Boss Battle (notes/games-review.md, "Designs").

   Five bosses in a row. Each shows a word and a bar that fills; type the
   word before it is full to hit the boss, one point of damage a letter
   and more with a combo. A full bar is a strike: one heart gone. Three
   hearts. Win by defeating all five; lose by running out of hearts. */

import { loadWords, makePicker, typesLetter } from "./words.js";
import { icon } from "../util/icons.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export const BOSSES = [
  { name: "The Typo", icon: "bug", hp: 30, len: [3, 5] },
  { name: "The Slow Key", icon: "turtle", hp: 40, len: [4, 6] },
  { name: "The Stuck Shift", icon: "arrow-big-up", hp: 50, len: [4, 7] },
  { name: "The Backspace", icon: "delete", hp: 60, len: [5, 8] },
  { name: "The Deadline", icon: "alarm-clock", hp: 72, len: [6, 10] },
];
export const HEARTS = 3;
/* The bar for a word: a start, and time per letter, a little shorter
   with each boss. */
export function barMs(len, bossIndex, hard) {
  const base = hard ? 1100 + 320 * len : 1600 + 420 * len;
  return Math.round(base * (1 - 0.06 * bossIndex));
}
export const damage = (len, combo) => Math.round(len * (1 + 0.1 * Math.min(combo, 10)));
const BREAK_MS = 1200;

export default {
  id: "boss",
  needed: "abcdefghijklmnopqrstuvwxyz",
  consts: { BOSSES, HEARTS },
  lineHint: "Type the boss's word",
  hud: [
    { id: "score", label: "Score" },
    { id: "hearts", label: "Hearts", hearts: true },
    { id: "boss", label: "Boss" },
  ],
  startSay: () => "Type each word before the bar fills.",

  async create(api, mode) {
    const hard = mode === "hard";
    const { words, lang } = await loadWords("boss");
    const pick = makePicker(words, { lang });
    const stage = api.stage;
    let bi = 0, hp = BOSSES[0].hp, hearts = HEARTS, combo = 0, bestCombo = 0, dealt = 0;
    let word = "", total = 1, left = 1, breakMs = 0, defeated = 0, over = false;

    stage.classList.add("gx-boss");
    stage.innerHTML = `
      <div class="gx-boss__top">
        <p class="gx-boss__name"></p>
        <div class="gx-boss__hp" role="presentation"><span class="gx-boss__hpfill"></span></div>
        <p class="gx-boss__hptext"></p>
      </div>
      <div class="gx-boss__body"><span class="gx-boss__face"></span></div>
      <div class="gx-boss__word"><p class="gx-boss__text"></p><span class="gx-boss__bar"><span class="gx-boss__fill"></span></span></div>
      <p class="gx-boss__news" hidden></p>`;
    const q = (s) => stage.querySelector(s);
    const nameEl = q(".gx-boss__name"), hpFill = q(".gx-boss__hpfill"), hpText = q(".gx-boss__hptext");
    const face = q(".gx-boss__face"), textEl = q(".gx-boss__text"), fill = q(".gx-boss__fill"), wordBox = q(".gx-boss__word"), news = q(".gx-boss__news");
    const body = q(".gx-boss__body");

    function paintBoss() {
      const b = BOSSES[bi];
      nameEl.textContent = `${b.name}, ${bi + 1} of ${BOSSES.length}`;
      face.innerHTML = icon(b.icon);
      paintHp();
    }
    function paintHp() {
      const b = BOSSES[bi];
      hpFill.style.transform = `scaleX(${Math.max(0, hp / b.hp).toFixed(3)})`;
      hpText.textContent = `Health ${Math.max(0, hp)} of ${b.hp}`;
    }
    function paintWord(n) {
      textEl.innerHTML = `<span class="gx-boss__done">${esc(word.slice(0, n))}</span>${esc(word.slice(n))}`;
    }
    function paintHud() {
      api.hud("score", (dealt * 10).toLocaleString());
      api.hud("hearts", hearts, HEARTS);
      api.hud("boss", `${Math.min(bi + 1, BOSSES.length)} of ${BOSSES.length}`);
    }
    function nextWord() {
      const [a, b] = BOSSES[bi].len;
      word = pick({ min: a + (hard ? 1 : 0), max: b + (hard ? 1 : 0) }) || "word";
      total = left = barMs(word.length, bi, hard);
      paintWord(0);
      wordBox.hidden = false;
      api.say(word);
      api.nextKey(word[0]);
    }
    function shake(el) {
      if (api.reduced) return;
      el.classList.remove("is-hit"); void el.offsetWidth; el.classList.add("is-hit");
    }

    function hit() {
      const dmg = damage(word.length, combo);
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      hp -= dmg;
      api.sound(hp <= 0 ? "destroyBig" : "hit", { combo });
      dealt += Math.min(dmg, dmg + Math.min(0, hp));
      shake(body);
      paintHp();
      paintHud();
      if (hp <= 0) {
        defeated++;
        const b = BOSSES[bi];
        wordBox.hidden = true;
        if (bi === BOSSES.length - 1) {
          over = true;
          api.say(`You defeated ${b.name}. You won.`);
          api.end({ won: true });
          return;
        }
        news.hidden = false;
        news.textContent = `${b.name} is defeated. Next: ${BOSSES[bi + 1].name}.`;
        api.say(news.textContent);
        breakMs = BREAK_MS;
        word = "";
        api.nextKey(null);
        return;
      }
      nextWord();
    }

    function strike() {
      hearts--;
      api.lost(word);
      api.sound("life");
      combo = 0;
      api.setBuffer("");
      shake(stage);
      stage.classList.remove("is-struck"); void stage.offsetWidth; stage.classList.add("is-struck");
      paintHud();
      const b = BOSSES[bi];
      if (hearts <= 0) { over = true; api.say(`${b.name} strikes. No hearts left.`); api.end({ won: false }); return; }
      api.say(`${b.name} strikes. ${hearts} ${hearts === 1 ? "heart" : "hearts"} left.`);
      nextWord();
    }

    return {
      start() { paintBoss(); paintHud(); nextWord(); },
      resize(w, h) {
        stage.style.setProperty("--gx-boss-face", Math.round(Math.max(48, Math.min(150, h * 0.28))) + "px");
        stage.style.setProperty("--gx-boss-word", Math.round(Math.max(28, Math.min(48, w / 14))) + "px");
      },
      frame(dt) {
        if (over) return;
        if (breakMs > 0) {
          breakMs -= dt;
          if (breakMs <= 0) {
            news.hidden = true;
            bi++; hp = BOSSES[bi].hp;
            api.sound("wave");
            paintBoss(); paintHud(); nextWord();
          }
          return;
        }
        if (!word) return;
        left -= dt;
        fill.style.transform = `scaleX(${Math.max(0, 1 - left / total).toFixed(3)})`;
        wordBox.classList.toggle("is-late", left / total < 0.3);
        if (left <= 0) strike();
      },
      key(ch, buf) {
        if (!word) return ch === " " ? "ignore" : "bad";
        if (ch === " " && !buf) return "ignore";
        if (!typesLetter(ch, word[buf.length])) { combo = 0; return "bad"; }
        if (buf.length + 1 === word.length) { hit(); return "done"; }
        paintWord(buf.length + 1);
        return "ok";
      },
      want: (buf) => (word ? word[buf.length] : null),
      afterKey(buf) { if (word) api.nextKey(word[buf.length]); },
      onBuffer(buf) { if (word) paintWord(buf.length); },
      summary(out) {
        const won = !!out.won;
        const secs = api.gameMs / 1000;
        const bonus = won ? hearts * 500 + Math.max(0, Math.round(180 - secs)) * 10 : 0;
        return {
          score: dealt * 10 + bonus, won, count: defeated,
          title: out.quit ? "Round ended" : won ? "You won" : "Round over",
          rows: [
            ["Bosses defeated", `${defeated} of ${BOSSES.length}`],
            ["Hearts left", String(Math.max(0, hearts))],
            ["Longest combo", String(bestCombo)],
          ],
        };
      },
      destroy() { stage.classList.remove("gx-boss", "is-struck"); },
      snapshot() { return { boss: bi, bossName: (BOSSES[bi] || {}).name, hp, hearts, combo, dealt, defeated, word, left, total, between: breakMs > 0 }; },
    };
  },
};
