/* Making a layout of your own, on the Change your layout page (engine/
   own-layout.js, engine/layout-judge.js; plans/keyboards-free.md, release 6).
   Two keys trade places at a time: press one and then the other on the drawing,
   or choose both by name. The page says what the layout asks of the hands,
   judged on the person's own typing, and offers one trade at a time with its
   reason. What is being made is kept as preferences.ownLayout, one address. */
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { getLayout, LAYOUT_LIST, LAYOUT_FAMILIES } from "../engine/layouts.js";
import { canCross } from "../engine/bridge.js";
import { isOwn, withSwap, baseOf, KEYS } from "../engine/own-layout.js";
import { pairsOf, judge, bestSwap } from "../engine/layout-judge.js";
import { keyMaps } from "../engine/keys-by.js";
import { cleanKeyJobs, HOLD_MARKS, keyTitle } from "../keyboards/jobs.js";
import { readKeyJobs } from "../keyboards/jobs-keys.js";

export function mountOwn(env) {
  const { h, room, say, board, short } = env, svg = document.getElementById("tt-live-keyboard-svg");
  const prefs = () => ((getActive() || {}).preferences) || {};
  const kept = prefs().ownLayout;
  let id = isOwn(kept) && getLayout(kept) ? kept : env.from, first = "", past = [], turned = new Set(), offer = null;
  const base = () => baseOf(id);
  const { pairs, own } = pairsOf((() => { try { const p = getActive() || {}; const m = keyMaps(p, { layout: (p.settings || {}).layout || "qwerty", touch: false }); return (m && m.perBigram) || {}; } catch { return {}; } })());
  const up = (c) => c.toLocaleUpperCase();
  const cap = (code) => { const k = getLayout(id).codes[code]; return k && k.base ? up(k.base) : ""; };
  const moved = () => Object.keys(getLayout(id).codes).filter((c) => getLayout(id).codes[c].base !== getLayout(base()).codes[c].base).map((c) => getLayout(id).codes[c].base);
  const draw = () => { board(id, moved()); mark(); };
  const mark = () => { for (const g of svg.querySelectorAll("[data-code]")) g.classList.toggle("is-chosen", g.dataset.code === first); };

  function set(next, words) {
    past.push(id); if (past.length > 40) past.shift();
    id = next; first = ""; offer = null;
    writePreference("ownLayout", isOwn(id) ? id : null, { quiet: true });
    paint(); say(words);
  }
  function trade(a, b) { if (!a || !b || a === b) return; const x = cap(a), y = cap(b); set(withSwap(id, a, b), `${x} and ${y} trade places.`); }
  /* The first press takes a key up, the second says where it goes. */
  function press(code) {
    if (!KEYS.includes(code) || !cap(code)) return;
    if (!first) { first = code; mark(); say(`${cap(code)} trades with which key? Press it.`); } else if (first === code) { first = ""; mark(); say("No key is chosen."); } else trade(first, code);
  }
  const onClick = (e) => { const g = e.target.closest && e.target.closest("[data-code]"); if (g && room.dataset.own !== undefined) press(g.dataset.code); };
  svg.addEventListener("click", onClick);
  function leave() { svg.removeEventListener("click", onClick); delete room.dataset.own; }

  const pct = (v) => `${v < 10 ? v.toFixed(1).replace(/\.0$/, "") : Math.round(v)} percent`;
  function table() {
    const now = judge(id, pairs), was = isOwn(id) ? judge(base(), pairs) : null;
    if (!now) return h("p", { class: "br-note", text: "This layout does not type the letters you have typed, so there is nothing to judge it by." });
    const rows = [["Typed on the home row", (j) => pct(j.home)], ["Pairs on one finger", (j) => pct(j.same)], ["Your slow pairs on one finger", (j) => pct(j.slow)], ["How far the fingers go in 1,000 letters", (j) => `${Math.round(j.travel).toLocaleString("en-US")} keys`]].filter((r, i) => i !== 2 || own);
    return h("ul", { class: "glist__rows br-letters", id: "own-table" }, rows.map(([n, f]) => h("li", {}, h("div", { class: "glist__row" }, h("span", { class: "glist__label", text: n }), h("span", { class: "glist__value", text: was ? `${f(now)}, from ${f(was)}` : f(now) })))));
  }
  function suggest() {
    offer = bestSwap(id, pairs, turned);
    if (!offer) { paint(); say(turned.size ? "No other trade would help much." : "No single trade would help much."); return; }
    paint(); document.getElementById("own-take").focus({ preventScroll: true });
  }
  const why = (o) => { const d = 100 * (1 - o.after.travel / o.before.travel), s = o.before.same - o.after.same, out = []; if (d >= 1) out.push(`your fingers would go ${Math.round(d)} percent less far`); if (s >= 0.1) out.push(`${pct(s)} fewer pairs would fall to one finger`); return `${up(o.letters[0])} and ${up(o.letters[1])}: ${out.join(", and ") || "a little easier all round"}.`; };
  const btn = (bid, text, on, cls = "btn") => h("button", { type: "button", class: `${cls} br-main`, id: bid, text, on: ["click", on] });
  function pick(sid, label, value, on) {
    const sel = h("select", { id: sid, class: "br-select" }, h("option", { value: "", text: "Choose a key" }), KEYS.filter((c) => cap(c)).map((c) => h("option", { value: c, text: cap(c) })));
    sel.value = value; sel.addEventListener("change", () => on(sel.value));
    return h("div", { class: "br-field" }, h("label", { for: sid, text: label }), sel);
  }

  /* ---- marks on a held key: a second letter for a key ---- */
  function layer() {
    const jobs = cleanKeyJobs(prefs().keyJobs), have = Object.entries(jobs.types || {});
    const body = h("div", { class: "br-room" });
    if (!jobs.hold) body.append(h("p", { class: "br-note" }, "Choose a key to hold first, on the ", h("a", { href: "/keyboard/", text: "workbench" }), " under Single keys."));
    else {
      let at = "", save = (types, words) => { if (writePreference("keyJobs", { ...jobs, types }, { quiet: true })) { readKeyJobs(); paint(true); say(words); } };
      const mark = h("select", { id: "own-mark", class: "br-select" }, h("option", { value: "", text: "Choose a mark" }), [...HOLD_MARKS].map((m) => h("option", { value: m, text: m })));
      mark.addEventListener("change", () => { if (at && mark.value) save({ ...(jobs.types || {}), [at]: mark.value }, `${keyTitle(jobs.hold)} and ${cap(at)} type ${mark.value}.`); });
      body.append(h("p", { class: "br-note", text: `Hold ${keyTitle(jobs.hold)} and press a letter to type a mark, so your hands stay on the home row.` }), h("div", { class: "br-pair" }, pick("own-layer-key", "This key", "", (v) => { at = v; if (at && mark.value) mark.dispatchEvent(new Event("change")); }), h("div", { class: "br-field" }, h("label", { for: "own-mark", text: "Types" }), mark)));
      if (have.length) body.append(h("ul", { class: "glist__rows br-letters" }, have.map(([c, m]) => h("li", {}, h("div", { class: "glist__row" }, h("span", { class: "glist__label", text: `${cap(c) || keyTitle(c)} types ${m}` }), h("button", { type: "button", class: "btn", "aria-label": `Take ${m} off ${cap(c) || keyTitle(c)}`, text: "Take off", on: ["click", () => { const t = { ...jobs.types }; delete t[c]; save(t, `${cap(c)} types nothing more.`); }] }))))));
    }
    return h("details", { id: "own-layer" }, h("summary", { class: "br-sum", text: "Marks on a held key" }), body);
  }

  function paint(open) {
    room.dataset.own = "";
    draw();
    const cross = isOwn(id) && canCross(getLayout(env.from), getLayout(id));
    const choices = LAYOUT_LIST.filter((l) => getLayout(l.id));
    const sel = h("select", { id: "own-base", class: "br-select" }, LAYOUT_FAMILIES.map((f) => { const ls = choices.filter((l) => l.family === f); return ls.length ? h("optgroup", { label: f }, ls.map((l) => h("option", { value: l.id, text: l.name }))) : null; }));
    sel.value = base(); sel.addEventListener("change", () => { turned = new Set(); set(sel.value, `${env.title(sel.value)}, as it is.`); document.getElementById("own-base").focus({ preventScroll: true }); });
    room.replaceChildren(...[
      h("div", { class: "br-field" }, h("label", { for: "own-base", text: "Begin with" }), sel),
      h("p", { class: "br-note", text: `Press two keys on the keyboard, and they trade places. ${own ? "The figures are worked out from the pairs you type most." : "The figures are worked out from common English, until you have typed more."}` }),
      h("div", { class: "br-pair" }, pick("own-a", "This key", first, (v) => { first = v; mark(); const b = document.getElementById("own-b").value; if (v && b) trade(v, b); }), pick("own-b", "Trades with", "", (v) => { if (first && v) trade(first, v); })),
      table(),
      offer ? h("div", { class: "br-offer", role: "group", "aria-label": "A trade that would help" }, h("p", { id: "own-why", text: why(offer) }), h("div", { class: "br-pair" }, btn("own-take", "Trade them", () => { const o = offer; set(o.id, `${up(o.letters[0])} and ${up(o.letters[1])} trade places.`); document.getElementById("own-suggest").focus({ preventScroll: true }); }, "btn btn--primary"), btn("own-other", "Another", () => { turned.add(offer.letters[0]); suggest(); })))
        : btn("own-suggest", "What would help most?", suggest),
      isOwn(id) ? h("div", { class: "br-pair" }, cross ? btn("own-cross", "Learn it a few letters at a time", () => { const to = id; leave(); env.cross(env.from, to); }, "btn btn--primary") : null, btn("own-type", "Type on it now", () => { if (env.type(id)) say("You type on your own layout now."); })) : null,
      layer(),
      h("div", { class: "br-small" }, past.length ? btn("own-undo", "Undo", () => { id = past.pop(); first = ""; offer = null; writePreference("ownLayout", isOwn(id) ? id : null, { quiet: true }); paint(); say("Undone."); }) : null, isOwn(id) ? btn("own-over", "Start over", () => { turned = new Set(); set(base(), "Started over."); }) : null, btn("own-back", "Back", () => { leave(); env.back(); })),
    ].filter(Boolean));
    if (open) document.getElementById("own-layer").open = true;
  }
  paint();
  say(isOwn(id) ? "This is the layout you were making." : `${env.title(id)}, as it is. Press two keys to trade them.`);
}
