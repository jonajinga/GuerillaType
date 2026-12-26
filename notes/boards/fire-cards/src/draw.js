/* A drawing for the owner: the cards between waves in a night of Keep
   the Fire with friends (the plan's F1b, its first part). It is the
   game's own stage (games/fire-stage.js) with a keeper for each seat,
   stood still at a rest, and the cards as they would be offered.
   ?state=open is the rest as it begins; ?state=taken is a few seconds
   on. Nothing here is played. */
import { createWood } from "game/fire-stage.js";
import { sideOf, LIGHT } from "game/fire-room-rules.js";
import { figureSvgWith } from "og/figure.js";
import { outfitSvg } from "og/outfit.js";

const q = new URLSearchParams(location.search), taken = q.get("state") === "taken";
const PEOPLE = [
  { name: "You", who: "gorilla", band: "red", worn: ["head-cap"] },
  { name: "BrassKestrel482", who: "orangutan", band: "teal", worn: ["neck-scarf"] },
  { name: "QuietHeron17", who: "female-tuft", band: "gold", worn: ["head-boonie"] },
  { name: "Seat 4", who: "gorilla", band: "purple", worn: [], game: true },
];
const stage = document.getElementById("stage"), canvas = stage.querySelector("canvas"), rest = document.getElementById("rest");
const keeperOf = (p) => (o) => { try { return figureSvgWith(outfitSvg, { who: p.who, band: p.band, worn: p.worn, ink: "#0b0f0e", paper: "#f1ead8", seed: "fire", ...o }); } catch { return ""; } };
const keepers = PEOPLE.map((p, n) => ({ of: keeperOf(p), at: sideOf(n, 4).mid }));
const wood = createWood(canvas, { reduced: true, keepers, fire: "wood", place: "clearing" });
const r = stage.getBoundingClientRect(); wood.resize(Math.round(r.width), Math.round(r.height));
const s = { creatures: [], logs: 9, phase: "rest", target: null, waves: 5 };
const mark = (n) => `<i class="m m${n}"></i>`;
/* Three cards, the same three for every seat. Two are for the fire and one for the hands. */
const CARDS = [
  { word: "kindle", does: "Two more logs.", fire: true, by: taken ? 1 : -1 },
  { word: "steady", does: "Creatures in the light are slower still.", fire: true, begun: taken ? 2 : -1 },
  { word: "ember", does: "Every sixth word throws a second spark.", fire: false, done: taken ? 2 : 0 },
];
rest.innerHTML = `<p class="ask">Type a word to take it <span>${taken ? "Next wave in 5" : "Next wave in 9"}</span></p><ul class="cards">${CARDS.map((c) => {
  const gone = c.by >= 0, n = c.done || 0;
  const who = gone ? `<span class="who">${mark(c.by)}${PEOPLE[c.by].name} took it for everyone</span>`
    : c.begun >= 0 ? `<span class="who">${mark(c.begun)}${PEOPLE[c.begun].name} is typing it</span>`
    : c.also && c.also.length ? `<span class="who">${c.also.map((a) => mark(a) + PEOPLE[a].name).join(", ")} took it too</span>` : "";
  return `<li class="card${n ? " on" : ""}${gone ? " gone" : ""}"><span class="top"><span class="name">${gone ? `<b>${c.word}</b>` : `<b>${c.word.slice(0, n)}</b>${c.word.slice(n)}`}</span>
    <span class="whose">${c.fire ? "For the fire: one of you takes it, for all" : "For the hands: each of you may take it"}</span></span>
    <span class="does">${c.does}</span>${who}</li>`; }).join("")}</ul>`;
function paint() { for (let i = 0; i < 40; i++) wood.step(0.05, s.logs, s.creatures); wood.draw(s, { lightAt: LIGHT, done: 0.15 }); }
let n = 0; const again = () => { paint(); if (++n < 30) setTimeout(again, 120); else document.documentElement.dataset.ready = "1"; };
again();
