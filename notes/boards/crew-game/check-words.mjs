/* Checks crew-words.js against the writer's rules. Run: node check-words.mjs */
import * as words from "./crew-words.js";
import { blockedIn } from "../../../src/assets/js/engine/wordfilter.js";

const { CONTROLS, HANDS, MATES, LEGS, LINES, SET_PHRASES } = words;
const bad = [];
const need = (ok, what) => { if (!ok) bad.push(what); };
const dupes = (list) => list.filter((x, i) => list.indexOf(x) !== i);

need(CONTROLS.length >= 84, `only ${CONTROLS.length} controls`);
for (const c of CONTROLS) {
  const { name, settings, orders } = c;
  need(/^[a-z]+ [a-z]+$/.test(name) && name.length >= 8 && name.length <= 16, `name: ${name}`);
  need(!/^[sotp]/.test(name), `first letter: ${name}`);
  need(settings.length >= 2 && settings.length <= 3, `setting count: ${name}`);
  need(settings.every((s) => /^[a-z]{2,7}$/.test(s)), `setting form: ${name} ${settings}`);
  need(!dupes(settings.map((s) => s[0])).length, `setting first letters: ${name}`);
  need(orders.length === settings.length, `order count: ${name}`);
  orders.forEach((o, i) => {
    need(/^[SOPT][a-z]*( [a-z]+)+$/.test(o), `order form: ${o}`);
    need(o.length >= 20 && o.length <= 38, `order length ${o.length}: ${o}`);
    need(` ${o} `.includes(` ${name} `), `order lacks name: ${o}`);
    need(o.replace(name, "").split(" ").includes(settings[i]), `order lacks setting: ${o}`);
  });
}
need(!dupes(CONTROLS.map((c) => c.name)).length, `duplicate names: ${dupes(CONTROLS.map((c) => c.name))}`);
for (const i of [0, 1]) {
  const d = dupes(CONTROLS.slice(0, 60).map((c) => c.name.split(" ")[i]));
  need(!d.length, `shared word ${i + 1} in first 60: ${d}`);
}
need(CONTROLS.slice(0, -24).every((c) => !c.near) && CONTROLS.slice(-24).every((c) => c.near === true), "near marks");
const allOrders = CONTROLS.flatMap((c) => c.orders);
need(!dupes(allOrders).length, `duplicate orders: ${dupes(allOrders)}`);
const onOff = CONTROLS.filter((c) => c.settings.some((s) => s === "on" || s === "off")).length;
need(onOff <= 10, `on and off used ${onOff} times`);

need(HANDS.length === 16, "HANDS count");
for (const h of HANDS) {
  need(/^[a-z]+( [a-z]+)?$/.test(h.word) && h.word.length >= 4 && h.word.length <= 10, `hand word: ${h.word}`);
  need(h.cry.split(" ").length <= 8, `cry long: ${h.cry}`);
}
need(!dupes(HANDS.map((h) => h.word)).length, "duplicate hand words");
need(MATES.length === 6 && !dupes(MATES.map((m) => m.name)).length, "MATES count or names");
for (const m of MATES) {
  need(["steady", "quick", "sleepy", "careful"].includes(m.temper), `temper: ${m.name}`);
  need(m.trait.split(" ").length <= 10, `trait long: ${m.trait}`);
}
need(LEGS.length === 5, "LEGS count");
for (const l of LEGS) {
  need([2, 3].includes(l.name.split(" ").length), `leg name: ${l.name}`);
  need(l.line.split(" ").length <= 12, `leg line long: ${l.line}`);
}
for (const r of [LINES.rule, ...LINES.ruleAlternates]) need(r.split(" ").length <= 14, `rule long: ${r}`);
need(LINES.ruleAlternates.length === 3, "rule alternates");
need(Object.keys(LINES.tips).length === 8, "tips count");
need(LINES.names.length === 5, "names count");
for (const n of LINES.names) need([2, 3].includes(n.name.split(" ").length) && !/space|team/i.test(n.name), `game name: ${n.name}`);
need(SET_PHRASES.length === 8, "SET_PHRASES count");

const strings = [];
(function walk(v) {
  if (typeof v === "string") strings.push(v);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
})({ ...words });
for (const s of strings) {
  need(!blockedIn(s).length, `word filter: ${s}`);
  need(!/[\u2013\u2014!0-9]/.test(s) && !/[^\x20-\x7e]/.test(s), `characters: ${s}`);
  need(!/\b(we|our)\b/i.test(s), `we or our: ${s}`);
}

/* 200 crews of 8, 6 controls each: no control twice, first letters distinct on a panel. */
function deal() {
  const deck = CONTROLS.filter((c) => !/^[sotp]/.test(c.name));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const panels = Array.from({ length: 8 }, () => []);
  for (const panel of panels) {
    while (panel.length < 6) {
      const k = deck.findIndex((c) => !panel.some((p) => p.name[0] === c.name[0]));
      if (k < 0) return false;
      panel.push(...deck.splice(k, 1));
    }
  }
  return true;
}
let failed = 0;
for (let i = 0; i < 200; i++) if (!deal()) failed++;
need(!failed, `${failed} of 200 deals could not be filled`);

if (bad.length) {
  console.error(bad.join("\n"));
  process.exit(1);
}
const by = {};
for (const c of CONTROLS) by[c.name[0]] = (by[c.name[0]] || 0) + 1;
console.log(`ok: ${CONTROLS.length} controls, ${strings.length} strings, 200 deals`);
console.log(Object.entries(by).sort().map(([k, n]) => `${k}${n}`).join(" "));
