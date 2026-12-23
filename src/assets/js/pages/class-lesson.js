/* A class's lesson on the big screen (plans/classes.md, "The lesson"),
   from Start the lesson on the class's page (pages/classes-page.js,
   src/classes-class.njk): five steps, and one button, Next.

     1. join    the address, the code, and a head for each pupil who is in
     2. key     each new key in turn, its finger lit (viz/lesson-scenes.js)
     3. line    one short line typed by everybody at once
     4. bridge  practice: the class's work, and the bridge it builds
     5. stop    hands off the keys, and what was learned

   Start sets the keys as the class's work (social/class-pieces.js), so
   the pupils' Practice leads to them. The bridge is counted from the
   summaries the class page reads already: the minutes typed since the
   lesson began, and how many have done the work. Nothing new is sent or
   kept about anyone, no name is shown, since the whole room reads the
   screen, and nothing makes a sound.

   How far the lesson is stays in this tab (sessionStorage, KEY), so that
   a page closed by mistake can go on. Right Arrow and Page Down press
   Next, and Left Arrow and Page Up press Back, as a presenter's remote
   does. */

import { $ } from "../util/dom.js";
import { getActive } from "../profiles.js";
import { LAYOUT_LIST } from "../engine/layouts.js";
import { handTarget } from "../viz/hand-guide.js";
import { PLANKS, bridgeScene, bridgeWords, fingerWords, gorillaAt, handsScene, planksFor } from "../viz/lesson-scenes.js";
import { PIECES, pieceName, pieceOf } from "../social/class-pieces.js";
import { didWork, pupilsText } from "../social/classes.js";

export const KEY = "gt:class-lesson";
export const STEPS = ["join", "key", "line", "bridge", "stop"];
const TITLES = { join: "Join the class", bridge: "Now practice. Press Start it.", stop: "Hands off the keys" };
/* While the class joins, the page is read this often, for this long. */
const JOIN_MS = 10_000, JOIN_FOR_MS = 10 * 60_000;
const KEEP_MS = 2 * 60 * 60_000;

/* The keyboards that hold every letter the lessons teach. */
const LETTERS = "abcdefghijklmnopqrstuvwxyz";
export const layoutsFor = () => LAYOUT_LIST.filter((l) => l.id !== "numpad" && [...LETTERS].every((c) => handTarget(c, l.id)));
/* The keys of a piece that this keyboard has. */
export const keysOn = (piece, layoutId) => [...piece.keys].filter((c) => fingerWords(c, layoutId));
/* The keys taught before a piece. */
export const taughtBefore = (n) => PIECES.slice(0, n - 1).map((p) => p.keys).join("");
/* Which keys to offer: the ones set now, until every pupil has done
   them, then the next; the first where no keys are set. */
export function nextPiece(d) {
  const w = d && d.work && d.work.work;
  if (!w || w.kind !== "piece") return 1;
  const all = d.pupils.length > 0 && d.pupils.every((p) => didWork(p, d.work));
  return all ? Math.min(PIECES.length, w.piece + 1) : w.piece;
}
/* What the class has typed since the lesson began. `last` is each pupil's
   minutes this week when the class was last read, and `sum` what has been
   added since the start; a pupil who joined later began with none. The
   week's minutes begin again on Monday, and a pupil may be taken out:
   neither takes anything from the sum. */
const minsOf = (p) => (p.summary && p.summary.mins) || 0;
export const tallyFrom = (pupils) => ({ sum: 0, last: Object.fromEntries(pupils.map((p) => [p.id, minsOf(p)])) });
export function tally({ sum, last }, pupils) {
  const now = { ...last };
  for (const p of pupils) {
    const was = last[p.id] || 0, is = minsOf(p);
    sum += is >= was ? is - was : is;
    now[p.id] = is;
  }
  return { sum, last: now };
}
const minutesText = (n) => `${n.toLocaleString()} ${n === 1 ? "minute" : "minutes"}`;

/* { data: () => the class as last read, read: () => read it again,
     setWork: (work) => Promise, head: (name) => its picture } */
export function wireLesson({ data, read, setWork, head }) {
  const sheet = $("#lesson-sheet"), stage = $("#class-lesson");
  const piece = $("#lesson-piece"), layout = $("#lesson-layout");
  const title = $("#lesson-title"), next = $("#lesson-next"), back = $("#lesson-back");
  const say = (msg) => { const s = $("#lesson-status"); s.textContent = msg || ""; s.hidden = !msg; };
  let at = null, joinTimer = 0, laid = -1, typed = 0;

  piece.replaceChildren(...PIECES.map((p, i) => new Option(pieceName(p), String(i + 1))));
  layout.replaceChildren(...layoutsFor().map((l) => new Option(l.name, l.id)));

  const kept = () => {
    try {
      const v = JSON.parse(sessionStorage.getItem(KEY) || "null");
      return v && data() && v.id === data().id && pieceOf(v.piece) && Date.now() - v.began < KEEP_MS ? v : null;
    } catch { return null; }
  };
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(at)); } catch {} };

  const tellWork = () => {
    const d = data(), w = d && d.work && d.work.work, n = Number(piece.value);
    const same = w && w.kind === "piece" && w.piece === n;
    $("#lesson-note").textContent = same ? "These keys are the class's work now."
      : `Start sets these keys as the class's work${w ? ", in place of the work set now" : ""}.`;
  };
  piece.addEventListener("change", tellWork);

  function openSheet() {
    const d = data();
    if (!d) return;
    piece.value = String(nextPiece(d));
    const mine = ((getActive() || {}).preferences || {}).layout;
    layout.value = mine;
    if (layout.selectedIndex < 0) layout.value = "qwerty";
    $("#lesson-resume").hidden = !kept();
    say("");
    tellWork();
    sheet.showModal();
  }

  async function start() {
    const d = data(), n = Number(piece.value), w = d.work && d.work.work;
    const go = $("#lesson-start");
    go.disabled = true;
    say("");
    try {
      if (!(w && w.kind === "piece" && w.piece === n)) await setWork({ kind: "piece", piece: n });
    } catch (e) { say(e.message); return; } finally { go.disabled = false; }
    at = { id: d.id, piece: n, layout: layout.value, step: 0, key: 0, done: 0, began: Date.now(), typed: tallyFrom(d.pupils) };
    show();
  }

  function show() {
    sheet.close();
    if (!stage.open) stage.showModal();
    laid = -1;
    draw();
  }

  const keys = () => keysOn(pieceOf(at.piece), at.layout);
  const count = () => {
    const d = data(), n = d.pupils.length;
    at.typed = tally(at.typed, d.pupils);
    keep();
    return { n, mins: at.typed.sum, done: d.pupils.filter((p) => didWork(p, d.work)).length };
  };

  function draw() {
    const step = STEPS[at.step], p = pieceOf(at.piece);
    keep();
    for (const s of stage.querySelectorAll("[data-step]")) s.hidden = s.dataset.step !== step;
    stage.dataset.at = step;
    $("#lesson-count").textContent = `${at.step + 1} of ${STEPS.length}`;
    back.disabled = at.step === 0 && !at.key;
    next.textContent = step === "stop" ? "End" : "Next";
    let said = "";
    if (step === "key") {
      const k = keys()[at.key], name = k === ";" ? "Semicolon" : k.toUpperCase(), words = fingerWords(k, at.layout);
      const b = document.createElement("b");
      b.textContent = k.toUpperCase();
      b.translate = false;
      title.replaceChildren(b, ` ${words}`);
      stage.querySelector('[data-step="key"]').innerHTML = handsScene(k, at.layout, taughtBefore(at.piece) + keys().slice(0, at.key).join(""));
      said = `${name}. ${words}.`;
    } else if (step === "line") {
      title.textContent = "Type together";
      typed = at.done || 0;
      drawLine();
      said = `Type together: ${p.line}`;
    } else {
      title.textContent = TITLES[step];
      said = TITLES[step];
      if (step === "stop") $("#lesson-learned").textContent = `Today: ${pieceName(p)}.`;
    }
    $("#lesson-said").textContent = `Step ${at.step + 1} of ${STEPS.length}. ${said}`;
    clearInterval(joinTimer);
    if (step === "join") {
      const until = Date.now() + JOIN_FOR_MS;
      joinTimer = setInterval(() => { if (Date.now() > until) clearInterval(joinTimer); else if (document.visibilityState !== "hidden") read(); }, JOIN_MS);
    }
    update();
    (step === "line" ? $("#lesson-type") : next).focus({ preventScroll: true });
  }

  /* What the class's numbers change: the heads, the bridge, the totals. */
  function update() {
    const d = data();
    if (!at || !stage.open || !d) return;
    const step = STEPS[at.step], c = count();
    for (const e of stage.querySelectorAll("[data-lesson-code]")) e.textContent = d.code;
    if (step === "join") {
      const box = $("#lesson-heads");
      while (box.children.length > c.n) box.lastElementChild.remove();
      for (let i = box.children.length; i < c.n; i++) box.append(head(d.pupils[i].name));
      $("#lesson-here").textContent = c.n ? `${pupilsText(c.n)} in the class` : "The first pupil in shows here.";
    }
    if (step === "bridge") {
      /* It only grows: a pupil taken out takes nothing down. */
      const now = Math.max(at.laid || 0, planksFor({ mins: c.mins, done: c.done, pupils: c.n }));
      if (now !== laid) {
        const host = $("#lesson-bridge");
        if (laid < 0) host.innerHTML = bridgeScene(now, taughtBefore(at.piece) + keys().join(""));
        else {
          host.querySelectorAll(".lb-key").forEach((k, i) => k.toggleAttribute("hidden", i >= now));
          host.firstElementChild.setAttribute("aria-label", bridgeWords(now));
        }
        laid = at.laid = now;
        const g = gorillaAt(now), e = $("#lesson-gorilla");
        e.style.setProperty("--x", g.x);
        e.style.setProperty("--y", g.y);
        keep();
      }
      $("#lesson-typed").textContent = now === PLANKS ? "The bridge is whole."
        : c.mins ? `${minutesText(c.mins)} typed by the class.` : "Every minute typed lays a key. The first come soon.";
    }
    if (step === "stop") $("#lesson-total").textContent = c.mins ? `The class typed ${minutesText(c.mins)}.` : "";
  }

  function drawLine() {
    const line = pieceOf(at.piece).line, box = $("#lesson-type");
    const was = document.createElement("span"), rest = document.createElement("span"), cursor = document.createElement("i");
    was.className = "is-typed";
    was.textContent = line.slice(0, typed);
    rest.textContent = line.slice(typed);
    box.replaceChildren(was, cursor, rest);
    $("#lesson-told").textContent = typed === line.length ? "Well typed." : "Everyone types it on their own keys.";
  }

  function forward() {
    if (STEPS[at.step] === "key" && at.key < keys().length - 1) at.key++;
    else if (at.step === STEPS.length - 1) { end(); return; }
    else { at.step++; at.key = 0; at.done = 0; }
    draw();
  }
  function backward() {
    if (STEPS[at.step] === "key" && at.key > 0) at.key--;
    else if (at.step > 0) { at.step--; at.key = STEPS[at.step] === "key" ? keys().length - 1 : 0; at.done = 0; }
    else return;
    laid = -1;
    draw();
  }
  function end() {
    try { sessionStorage.removeItem(KEY); } catch {}
    at = null;
    stage.close();
  }

  next.addEventListener("click", forward);
  back.addEventListener("click", backward);
  $("#lesson-close").addEventListener("click", () => stage.close());
  stage.addEventListener("close", () => clearInterval(joinTimer));
  stage.addEventListener("keydown", (e) => {
    if (!at || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); if (!e.repeat) forward(); return; }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); if (!e.repeat) backward(); return; }
    /* Here the room types: a letter is for the line or for the lit key,
       and never for one of the site's own shortcuts. */
    if (e.key.length !== 1) return;
    const onButton = e.target.closest && e.target.closest("button");
    if (e.key === " " && onButton) return;
    e.stopPropagation();
    const step = STEPS[at.step], ch = e.key.toLowerCase();
    if (step === "line") {
      e.preventDefault();
      const line = pieceOf(at.piece).line;
      if (ch === line[typed]) { typed++; at.done = typed; keep(); drawLine(); }
    } else if (step === "key" && ch === keys()[at.key]) {
      const lit = stage.querySelector(".ls-hands");
      lit.classList.remove("is-pressed");
      void lit.getBoundingClientRect();
      lit.classList.add("is-pressed");
    }
  });

  $("#lesson-start").addEventListener("click", start);
  $("#lesson-resume").addEventListener("click", () => { at = kept(); if (at) show(); });

  return {
    open: openSheet,
    update,
    /* Whether the class page need not read the class just now. */
    quiet: () => stage.open && !!at && !["join", "bridge", "stop"].includes(STEPS[at.step]),
  };
}
