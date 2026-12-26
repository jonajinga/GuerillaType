/* A drawing for the owner: the friends themselves at the fire (the next
   release of Keep the Fire with friends). It is the game's own stage
   (games/fire-stage.js) with a keeper for each seat, stood still:
   ?seats=4 chooses how many. Nothing here is played. */
import { createWood } from "game/fire-stage.js";
import { sideOf, layOut, placeOf, LIGHT } from "game/fire-room-rules.js";
import { figureSvgWith } from "og/figure.js";
import { outfitSvg } from "og/outfit.js";

const q = new URLSearchParams(location.search), seats = Math.max(2, Math.min(4, Number(q.get("seats")) || 4));
/* Four made-up people: a character, a bandana, and what the picture wears. The fourth seat is the game's: a plain gorilla in the seat's color. */
const PEOPLE = [
  { name: "You", who: "gorilla", band: "red", worn: ["head-cap"] },
  { name: "BrassKestrel482", who: "orangutan", band: "teal", worn: ["neck-scarf"] },
  { name: "QuietHeron17", who: "female-tuft", band: "gold", worn: ["head-boonie"], body: new URLSearchParams(location.search).get("body") || "" },
  { name: "Seat 4", who: "gorilla", band: "purple", worn: [], game: true, body: new URLSearchParams(location.search).get("body") || "" },
];
const stage = document.getElementById("stage"), canvas = stage.querySelector("canvas"), plates = document.getElementById("plates");
const keeperOf = (p) => (o) => { try { return figureSvgWith(outfitSvg, { who: p.who, band: p.band, worn: p.worn, ink: "#0b0f0e", paper: "#f1ead8", seed: "fire", ...(p.body ? { frame: p.body, dark: true } : {}), ...o }); } catch (e) { console.log("FIG", String(e).slice(0, 200)); return null; } };
const keepers = PEOPLE.slice(0, seats).map((p, n) => ({ of: keeperOf(p), at: sideOf(n, seats).mid }));
const wood = createWood(canvas, { reduced: true, keepers, fire: "wood", place: "clearing" });
const r = stage.getBoundingClientRect(); wood.resize(Math.round(r.width), Math.round(r.height));
/* A moment of a night for these seats: what is out at about a third of the first wave's way. */
const night = layOut(12, PEOPLE.slice(0, seats).map(() => 40)), ms = Number(q.get("ms")) || 14000, WORDS = ["river", "stone", "gather", "wind", "lantern", "ash", "kindle", "owl", "harbor", "moss", "thunder", "path", "ember", "quiet", "north", "cedar"];
const seen = {}, out = night.list.filter((c) => c.wave === 0 && ms >= c.born && ms < c.home && (seen[c.seat] = (seen[c.seat] || 0) + 1) <= (innerWidth < 600 ? 2 : 3)).map((c, i) => ({ id: c.i, seat: c.seat, kind: c.kind, text: WORDS[i % WORDS.length], done: 0, at: c.at, seed: c.seed, p: Math.max(0.05, placeOf(c, ms)) }));
for (const c of out) c.dim = c.seat !== 0 && c.p > LIGHT + 0.05;
const target = out.filter((c) => c.seat === 0).sort((a, b) => a.p - b.p)[0];
if (target) target.done = 2;
const s = { creatures: out, logs: 5 + 2 * (seats - 1), phase: "wave", target, waves: 5 };
/* Each keeper looks to a creature of its own side; seat 2 has just thrown. */
if (!q.get("still")) out.forEach((c) => { if (c !== target && !out.some((o) => o.seat === c.seat && o.p < c.p)) wood.look(c.seat, c); });
if (target) wood.look(0, target);
function paint() {
  for (let i = 0; i < 40; i++) wood.step(0.05, s.logs, s.creatures);
  wood.draw(s, { lightAt: LIGHT, done: 0.15 });
  plates.innerHTML = ""; const laid = [];
  for (const c of out) {
    const e = document.createElement("div"), { x, y } = wood.place(c);
    e.className = "plate" + (c === target ? " on" : "") + (c.dim ? " dim" : "");
    e.innerHTML = (c.seat ? `<i class="m m${c.seat}"></i>` : "") + `<b>${c.text.slice(0, c.done)}</b>${c.text.slice(c.done)}`;
    plates.append(e);
    const w = e.offsetWidth, h = e.offsetHeight, up = y < r.height / 2;
    /* laid apart, roughly, as the game's own plates are: one that would cover another is moved down past it */
    let px = Math.max(4, Math.min(r.width - w - 4, x - w / 2)), py = Math.max(4, Math.min(r.height - h - 4, up ? y - 62 * wood.size - h : y + 26 * wood.size));
    for (let n = 0; n < 8; n++) { const hit = laid.find((q) => px < q.x + q.w + 4 && q.x < px + w + 4 && py < q.y + q.h + 3 && q.y < py + h + 3); if (!hit) break; py = up ? hit.y - h - 4 : hit.y + hit.h + 4; }
    laid.push({ x: px, y: py, w, h });
    e.style.transform = `translate(${px.toFixed(0)}px,${py.toFixed(0)}px)`;
  }
}
/* The figures are pictures that load: paint until they are all there. */
let n = 0; const again = () => { paint(); if (++n < 30) setTimeout(again, 120); else document.documentElement.dataset.ready = "1"; };
again();
