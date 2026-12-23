/* The card before a lesson that brings in new keys: where the hands
   rest, which finger types each new key, and a keyboard with the keys on
   it. Before the first lesson of the course it also teaches the home
   position: the resting keys, the bumps the index fingers find, and the
   thumbs on Space. pages/practice-boot.js opens it, once for a lesson in
   a visit and never for one already passed, and only where the hand
   guide shows (Settings > Keyboard > Hand guide).

   Which keys are new is worked out by the build (src/_data/lessons.js,
   `nk`). Everything else comes from the layout: the finger and its
   resting key from handTarget() (viz/hand-guide.js), the caps and the
   bumps from viz/keyboard-geometry.js, so the card is right on Dvorak as
   on QWERTY.

   The card is the site's dialog, a sheet on a phone. Start, Enter and
   Escape close it, and so does a letter, which goes to the test: a person
   who knows the keys can just type. */
import { icon } from "../util/icons.js";
import { afterClose } from "../util/close-after-fade.js";
import { homeKeys, handTarget } from "./hand-guide.js";
import { layoutRows } from "../engine/layouts.js";
import { keyboardCaps, homeBumps, CELL_H, GAP, PITCH_X, PITCH_Y } from "./keyboard-geometry.js";

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const isLetter = (c) => /^\p{L}$/u.test(c);
/* A key as it is printed on the cap, and in words where the sign alone
   would be lost in a sentence. */
const SIGN = { ";": "semicolon", ",": "comma", ".": "period", "'": "apostrophe", "-": "hyphen", "?": "question mark", "!": "exclamation mark", '"': "quotation mark", ":": "colon", "/": "slash" };
const capOf = (ch) => (isLetter(ch) ? ch.toUpperCase() : ch);
const keyHtml = (ch) => `<kbd>${esc(capOf(ch))}</kbd>${SIGN[ch] ? ` (${SIGN[ch]})` : ""}`;
const list = (a) => (a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")}, and ${a[a.length - 1]}`);
export const FINGER = { L_pinky: "left pinky", L_ring: "left ring finger", L_middle: "left middle finger", L_index: "left index finger", R_index: "right index finger", R_middle: "right middle finger", R_ring: "right ring finger", R_pinky: "right pinky", L_thumb: "left thumb", R_thumb: "right thumb" };
const ORDER = Object.keys(FINGER);

/* What the card says, as { title, lines, keys, home, shift }, or null when
   the layout has none of the lesson's keys, or is not typed with two
   resting hands. `lines` are HTML. */
export function cardWords({ keys, first = false, layoutId = "qwerty" }) {
  const chars = [...new Set(Array.from(String(keys || "")))];
  const home = homeKeys(layoutId);
  if (!chars.length || !home.L_index || !home.R_index) return null;
  const charAt = {};
  for (const row of layoutRows(layoutId)) for (const k of row) charAt[k.code] = k.ch;
  const lines = [];
  if (first) {
    const rest = (side) => ORDER.filter((f) => f.startsWith(side) && home[f]).map((f) => charAt[home[f]]);
    const left = rest("L"), right = rest("R");
    lines.push(`Rest your left fingers on ${left.map((c) => `<kbd>${esc(capOf(c))}</kbd>`).join(" ")} and your right on ${right.map((c) => `<kbd>${esc(capOf(c))}</kbd>`).join(" ")}. These are the home keys.`);
    const [a, b] = homeBumps(layoutId).map((code) => charAt[code]);
    lines.push(`${keyHtml(a)} and ${keyHtml(b)} have small bumps. Your index fingers can find them without your eyes.`);
    lines.push("Keep your thumbs over Space.");
  }
  /* Capitals are one new thing, however many letters. */
  if (chars.length > 6 && chars.every((c) => isLetter(c) && c !== c.toLowerCase())) {
    lines.push("Hold Shift with the pinky of one hand and press the letter with the other hand.");
    lines.push("Then let both go, and bring your fingers back to the home keys.");
    return { title: "New: capital letters", lines, keys: [], shift: true };
  }
  const by = new Map(), at = [];
  for (const ch of chars) {
    const t = handTarget(ch, layoutId);
    if (!t) continue;
    at.push(ch);
    if (!by.has(t.finger)) by.set(t.finger, []);
    by.get(t.finger).push({ ch, t });
  }
  if (!at.length) return null;
  let reach = false, held = false;
  const fingers = ORDER.filter((f) => by.has(f));
  for (const f of fingers) {
    const those = by.get(f), away = those.some(({ t }) => t.dx || t.dy);
    reach = reach || away;
    held = held || those.some(({ t }) => t.shift);
    const names = list(those.map(({ ch }) => keyHtml(ch)));
    lines.push(at.length === 1
      ? (first ? `This lesson\u2019s key is ${names}. Press it with your ${FINGER[f]}.` : away ? `Press ${names} with your ${FINGER[f]}.` : `Your ${FINGER[f]} already rests on ${names}.`)
      : `${names}: your ${FINGER[f]}.`);
  }
  if (held) lines.push("Hold Shift with the pinky of your other hand.");
  if (reach) lines.push(at.length === 1 ? `Then bring it back to <kbd>${esc(capOf(charAt[home[fingers[0]]]))}</kbd>.` : "Bring each finger back to its home key.");
  return { title: first ? "Where your hands go" : `New ${at.length === 1 ? "key" : "keys"}: ${list(at.map(capOf))}`, lines, keys: at, shift: held };
}

/* The keyboard: every cap, the home keys outlined, the bumps drawn, and
   the new keys filled. The words beside it say all of it, so it is a
   picture with a short name. */
export function cardKeyboard({ keys, first, shift, layoutId = "qwerty" }) {
  const board = keyboardCaps(layoutId, { shape: "staggered", labels: "lower", keys: shift ? "full" : "numbers" }).caps;
  const home = new Set(Object.values(homeKeys(layoutId))), bumps = new Set(homeBumps(layoutId));
  const isNew = (cap) => cap.kind === "char" && keys.some((k) => cap.base === k || cap.shift === k);
  /* Only what teaches: the letters, the home keys and the new ones, each
     row whole between its first and its last. With Shift, the whole board. */
  const counts = (cap) => shift || isNew(cap) || home.has(cap.code) || (cap.kind === "char" && isLetter(cap.base || ""));
  const span = new Map();
  for (const cap of board) if (cap.kind !== "space" && counts(cap)) { const s = span.get(cap.y) || [Infinity, -Infinity]; span.set(cap.y, [Math.min(s[0], cap.x), Math.max(s[1], cap.x)]); }
  const caps = board.filter((cap) => cap.kind === "space" || (span.has(cap.y) && cap.x >= span.get(cap.y)[0] && cap.x <= span.get(cap.y)[1]));
  const EDGE = 4;
  let x0 = Infinity, y0 = Infinity, x1 = 0, y1 = 0;
  const g = caps.map((cap) => {
    const space = cap.kind === "space", held = !!shift && /^Shift/.test(cap.code || "");
    const x = cap.x * PITCH_X, y = cap.y * PITCH_Y + (space ? 6 : 0);
    const w = cap.w * PITCH_X - GAP, h = space ? CELL_H - 6 : cap.h * PITCH_Y - GAP;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h);
    const on = isNew(cap) || held ? "new" : home.has(cap.code) || (space && first) ? "home" : "";
    const label = cap.kind === "char" ? capOf(cap.base) : space ? "Space" : held ? "Shift" : "";
    const mid = x + w / 2;
    return `<g${on ? ` data-key-card="${on}"` : ""}><rect class="key-card__cap" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" ry="8"/>`
      + (label ? `<text class="key-card__lbl${label.length > 1 ? " key-card__lbl--word" : ""}" x="${mid}" y="${y + h / 2 + 1}">${esc(label)}</text>` : "")
      + (bumps.has(cap.code) ? `<rect class="key-card__bump" x="${mid - 11}" y="${y + h - 10}" width="22" height="4" rx="2"/>` : "") + "</g>";
  }).join("");
  const said = `A keyboard with the home keys outlined${keys.length ? ` and ${list(keys.map((k) => SIGN[k] || capOf(k)))} filled in` : shift ? " and both Shift keys filled in" : ""}.`;
  const box = [x0 - EDGE, y0 - EDGE, x1 - x0 + 2 * EDGE, y1 - y0 + 2 * EDGE].map((n) => Math.round(n * 10) / 10).join(" ");
  return `<svg class="key-card__kb notranslate" translate="no" viewBox="${box}" role="img" aria-label="${esc(said)}" focusable="false">${g}</svg>`;
}

/* Opens the card. `start()` runs as it closes, to give the text the
   keyboard; it is told whether a letter closed it. Returns the dialog, or
   null when there is nothing to say. */
export function openKeyCard({ keys, first, layoutId, start }) {
  const words = cardWords({ keys, first, layoutId });
  if (!words || document.querySelector("dialog[open]")) return null;
  const d = document.createElement("dialog");
  d.className = "dialog key-card";
  d.id = "tt-key-card";
  d.setAttribute("aria-labelledby", "tt-key-card-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="tt-key-card-title">${esc(words.title)}</h2>
      <button type="button" class="dialog__close" data-key-card-close aria-label="Close">${icon("x")}</button>
    </div>
    <div class="dialog__body">
      ${cardKeyboard({ keys: words.keys, first, shift: words.shift, layoutId })}
      <ul class="key-card__lines">${words.lines.map((l) => `<li>${l}</li>`).join("")}</ul>
      <button type="button" class="btn btn--primary key-card__start" data-start-key data-key-card-close autofocus>Start</button>
    </div>`;
  for (const b of d.querySelectorAll("[data-key-card-close]")) b.addEventListener("click", () => d.close());
  /* A press on the page behind closes it too. */
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  /* A letter belongs to the test: the card steps aside before the
     browser puts the letter anywhere, so it lands in the text. */
  d.addEventListener("keydown", (e) => {
    if (e.key.length !== 1 || e.key === " " || e.ctrlKey || e.metaKey || e.altKey) return;
    d.close();
    start();
  });
  d.addEventListener("close", () => { afterClose(d, () => d.remove()); start(); }, { once: true });
  document.body.append(d);
  d.showModal();
  return d;
}
