/* Ciphers at the desk. The rules are the site's own (games/ciphers-rules.js)
   and so is the score. The message is on a sheet of paper; the key is a
   machine of twenty-six drums, one for each cipher letter, and a drum turns to
   its plain letter when it is found. */
import { POINTS, GIVEN, NEXT_MS, dispatch, board, speedPoints, classicLines, isLetter, ALPHABET } from "../../src/assets/js/games/ciphers-rules.js";
import { openDesk } from "../../src/assets/js/games/word/desk-scene.js";
import { scale, walker } from "../../src/assets/js/games/word/sound.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* A minor, five notes, low and soft; a bell of brass for a message read. */
const N = scale(110, [0, 3, 5, 7, 10]), BELL = [[1, 1, 1], [2.76, 0.24, 0.5], [5.4, 0.08, 0.25]];
export const deskGround = { hush: { hz: 300, q: 0.3, peak: 0.028, swell: [0.06, 0.5] }, lamp: { chord: [110, 164.8], peak: 0.02 } };
const ratchet = (S, n = 6) => { for (let i = 0; i < n; i++) S.tap(1500 + i * 60, { ms: 22, peak: 0.055, q: 5, at: i * 62, wet: 0.1 }); };
const gear = (r, n) => { let d = ""; for (let i = 0; i < n; i++) for (const [q, m] of [[0, 0.82], [0.2, 0.82], [0.32, 1], [0.68, 1], [0.8, 0.82]]) { const a = ((i + q) / n) * Math.PI * 2; d += `${d ? "L" : "M"}${(Math.cos(a) * r * m).toFixed(1)} ${(Math.sin(a) * r * m).toFixed(1)}`; } return `<svg class="wd-gear" viewBox="${-r} ${-r} ${r * 2} ${r * 2}" width="${r * 2}" height="${r * 2}" aria-hidden="true"><path d="${d}Z" fill="#b88a34"/><circle r="${r * 0.66}" fill="#e0b85c"/><circle r="${r * 0.52}" fill="#a87a2a"/><path d="M0 ${-r * 0.6}V${r * 0.6}M${-r * 0.52} ${-r * 0.3}L${r * 0.52} ${r * 0.3}M${-r * 0.52} ${r * 0.3}L${r * 0.52} ${-r * 0.3}" stroke="#e0b85c" stroke-width="${r * 0.13}"/><circle r="${r * 0.2}" fill="#6e4c16"/></svg>`; };

export default {
  id: "ciphers", name: "Ciphers", ownsLine: true, ground: deskGround, open: openDesk,
  hud: [{ id: "dispatch", label: "Message" }, { id: "score", label: "Score" }], tick(S) { S.tap(1500, { ms: 30, peak: 0.08, q: 4 }); },
  create(api) {
    const pool = JSON.parse(document.getElementById("gx-ciphers").textContent), lines = classicLines(pool), total = lines.length, sc = api.scene, S = api.voice, walk = walker(8), layer = document.createElement("div"), typed = document.getElementById("gx-typed"); layer.className = "wd-desk";
    layer.innerHTML = `<div class="wd-paper"><p class="wd-text"></p><p class="wd-by"></p></div><div class="wd-machine"><div class="wd-gears">${gear(26, 14)}${gear(18, 10)}${gear(26, 14)}</div><div class="wd-drums">${[...ALPHABET].map((c) => `<span class="wd-drum" data-c="${c}"><span class="win"><span class="roll"></span></span><b>${c.toUpperCase()}</b></span>`).join("")}</div></div>`; api.stage.append(layer);
    const paper = layer.querySelector(".wd-paper"), textEl = layer.querySelector(".wd-text"), byEl = layer.querySelector(".wd-by"), gears = [...layer.querySelectorAll(".wd-gear")], drums = Object.fromEntries([...layer.querySelectorAll(".wd-drum")].map((e) => [e.dataset.c, e]));
    let n = -1, d = null, b = null, between = false, over = false, nextIn = 0, points = 0, found = 0, hints = 0, wrongs = 0, began = 0, cells = [], cur = -1, tall = false, notch = 0, second = 0, won = false;
    const hud = () => { api.hud("score", points.toLocaleString()); api.hud("dispatch", `${Math.min(n + 1, total)} of ${total}`); };
    const turnGears = (by = 1) => { notch += by; gears.forEach((g, i) => { const t = i === 1 ? 10 : 14; g.style.transform = `rotate(${((i === 1 ? -1 : 1) * notch * 360) / t}deg)`; }); };
    /* A drum rolls through a few letters and stops at its own. */
    function roll(c, letter, still) { const e = drums[c], roller = e.querySelector(".roll"); e.classList.add("is-known"); if (still || api.reduced) { roller.textContent = letter; return; } const run = Array.from({ length: 6 }, () => ALPHABET[Math.floor(Math.random() * 26)]).concat(letter); roller.innerHTML = run.map((x) => `<i>${x}</i>`).join(""); const a = roller.animate([{ transform: "translateY(0)" }, { transform: `translateY(-${(6 / 7) * 100}%)` }], { duration: 430, easing: "steps(6)" }); a.onfinish = () => { roller.textContent = letter; }; }
    function paintCell(i) { const c = cells[i], l = b.chars[i].toLowerCase(), known = b.known.has(l); c.classList.toggle("is-blank", !known); c.classList.toggle("is-found", b.found.has(l)); c.classList.toggle("is-hint", b.hinted.has(l)); c.firstElementChild.textContent = known ? b.chars[i] : "\u00a0"; }
    function reveal(l, still) { b.chars.forEach((ch, i) => { if (ch.toLowerCase() !== l) return; paintCell(i); if (!still && !api.reduced) cells[i].firstElementChild.animate([{ opacity: 0, transform: "translateY(-5px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: 60 + (i % 9) * 14, fill: "backwards", easing: "ease-out" }); }); roll(d.key[l], l, still); }
    function cursor() { if (cur >= 0 && cells[cur]) cells[cur].classList.remove("is-cur"); layer.querySelectorAll(".is-asked").forEach((e) => e.classList.remove("is-asked")); cur = b.done || between ? -1 : b.pos; if (cur < 0) return; cells[cur].classList.add("is-cur"); if (b.hidden()) drums[d.key[b.want()]].classList.add("is-asked"); const box = textEl, c = cells[cur]; if (tall && (c.offsetTop + c.offsetHeight > box.scrollTop + box.clientHeight || c.offsetTop < box.scrollTop)) box.scrollTop = Math.max(0, c.offsetTop - 8); }
    function line() { const hint = between ? (over ? "Read" : "Next message") : !b ? "" : b.hidden() ? `Which letter is ${d.key[b.want()].toUpperCase()}? Enter shows it` : b.want() === " " ? "Space" : "Type the sentence"; typed.innerHTML = `<span class="hint" style="margin:0">${esc(hint)}</span>`; }
    function begin() {
      n++; d = dispatch(lines[n], GIVEN.classic[Math.min(n, 4)]); b = board(d); between = false; began = api.gameMs; for (const e of Object.values(drums)) { e.classList.remove("is-known", "is-asked", "is-lit"); e.querySelector(".roll").textContent = ""; }
      paper.classList.remove("is-read"); let html = "", word = ""; const flush = () => { if (word) html += `<span class="w">${word}</span>`; word = ""; };
      b.chars.forEach((ch, i) => { if (ch === " ") { word += `<span class="cell sp" data-i="${i}"><span class="p">\u00a0</span><span class="c">\u00a0</span></span>`; flush(); } else word += `<span class="cell${isLetter(ch) ? "" : " mk"}" data-i="${i}"><span class="p">${isLetter(ch) ? "" : esc(ch)}</span><span class="c">${isLetter(ch) ? d.key[ch.toLowerCase()].toUpperCase() : "\u00a0"}</span></span>`; }); flush(); textEl.innerHTML = html; textEl.scrollTop = 0; cells = []; textEl.querySelectorAll(".cell").forEach((c) => { cells[+c.dataset.i] = c; }); b.chars.forEach((ch, i) => { if (isLetter(ch)) paintCell(i); }); for (const l of d.given) roll(d.key[l], l, true); byEl.textContent = "";
      if (!api.reduced) { paper.animate([{ transform: "translateY(-34px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.8,.3,1)" }); S.tap(2300, { ms: 190, peak: 0.05, q: 0.6, a: 0.05, to: 1300 }); }
      tall = textEl.scrollHeight > textEl.clientHeight + 2; cur = -1; cursor(); hud(); line();
    }
    /* The message comes alive: the cipher sinks into the paper, the words
       rise one after another in the lamplight, and a beacon answers. */
    function readIt() {
      const speed = speedPoints(api.gameMs - began); points += speed; between = true; over = n >= total - 1; nextIn = NEXT_MS; paper.classList.add("is-read"); byEl.textContent = d.by || ""; sc.message(true); cursor(); hud(); line();
      if (!api.reduced) [...textEl.querySelectorAll(".w")].forEach((w, i) => w.animate([{ transform: "none", color: "#241a12" }, { transform: "translateY(-5px)", color: "#a13a1e", offset: 0.4 }, { transform: "none", color: "#241a12" }], { duration: 760, delay: 90 * i, easing: "ease-in-out" }));
      [0, 2, 4, 7].forEach((s, i) => S.note(N(s + 5), { ms: 1500, peak: 0.08, at: i * 150, parts: BELL, wet: 0.7 })); S.note(N(0), { ms: 2200, peak: 0.1, a: 0.5, at: 500, wet: 0.5 }); S.tap(380, { ms: 1100, peak: 0.06, q: 0.6, a: 0.35, at: 520, to: 700 }); api.say(`Decoded: ${d.text}`);
    }
    return {
      start: begin, resize() { tall = textEl.scrollHeight > textEl.clientHeight + 2; },
      frame(dt) { sc.frame(dt / 1000); second += dt; if (second > 1000) { second -= 1000; S.tap(notch % 2 ? 2100 : 1800, { ms: 16, peak: 0.018, q: 7 }); } if (between) { nextIn -= dt; if (nextIn > 0) return; if (over) { between = false; won = true; layer.classList.add("is-gone"); api.end({ won: true, title: "All five read", texts: lines.map((l) => l.text) }); return; } begin(); } },
      key(ch) {
        if (between || !b || b.done) return "ignore"; const want = b.want(), res = b.step(ch); if (res === "ignore") return "ignore";
        if (res === "bad") { wrongs++; points = Math.max(0, points - POINTS.wrong); hud(); if (cells[cur] && !api.reduced) cells[cur].animate([{ transform: "none" }, { transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 170 }); return "bad"; }
        points += POINTS.key; turnGears(); S.tap(900, { ms: 26, peak: 0.075, q: 1.6 }); if (ch !== " ") S.note(N(walk(0) + 5), { ms: 300, peak: 0.032, wet: 0.3 });
        if (res === "decode") { found++; points += POINTS.decode; reveal(want); turnGears(2); ratchet(S); S.note(N(walk(4) + 8), { ms: 760, peak: 0.07, at: 400, parts: BELL, wet: 0.5 }); sc.found(); }
        if (b.done) { readIt(); return "done"; } cursor(); hud(); line(); return "ok";
      },
      wrongSound() { S.tap(300, { ms: 70, peak: 0.1, q: 1.4, to: 200 }); },
      enter() { if (between || !b || b.done) return "handled"; const l = b.hint(); if (l) { hints++; reveal(l); ratchet(S, 4); cursor(); line(); } return "handled"; },
      paintLine(_b, bad) { document.getElementById("gx-line").toggleAttribute("data-bad", !!bad); line(); }, auto: () => (between || !b ? null : b.want()),
      summary() { return { score: points, won, rows: [["Messages", `${won ? total : n} of ${total}`], ["Letters found", found], ["Hints", hints]] }; }, destroy() { layer.remove(); }, get text() { return d && d.text; },
    };
  },
  ending(sc, S, { won, texts = ["Cross the valley before the fog lifts.", "A gray horse waits behind the chapel.", "Quick fingers and calm minds carry the day.", "Leave the red lantern on the bridge at dusk.", "Many hands make light work."] }) { if (!won) return; sc.finish({ won, texts }); [0, 2, 4, 5, 7, 9].forEach((s, i) => S.note(N(s + 5), { ms: 1900, peak: 0.075, at: 200 + i * 210, parts: BELL, wet: 0.8 })); },
  sample(sc, won) { sc.fires = won ? 5 : 1; if (!won) sc.message(true); },
};
