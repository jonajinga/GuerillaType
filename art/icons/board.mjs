/* The boards' page (plans/icons.md). node art/icons/board.mjs <shots dir> <page dir>
   The pictures come from screens.mjs; the drawings from icons.json and extra.json. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from "node:fs";
import { ICONS, IDS } from "./draw.mjs";
import { MASTERS } from "./masters.mjs";
import { lucide } from "./blind.mjs";
const [, , SHOTS, OUT] = process.argv, rd = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const J = rd("./icons.json"), X = rd("./extra.json"), M = rd("./masters.json"), VS = rd("./versions.json");
mkdirSync(OUT, { recursive: true });
const used = new Set();
const img = (n, w, h, alt) => { used.add(n); return `<img src="${n}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy">`; };
const TILE = "M-2.25-4H18.25L20-2.25V18.25L18.25 20H-2.25L-4 18.25V-2.25Z";
const svg = (st, id, s, on = false, px = s) => {
  if (st === "today") return lucide(id).replace(/ width="24"/, ` width="${px}"`).replace(/ height="24"/, ` height="${px}"`);
  const set = J[st][id]; if (!set) return `<svg width="${px}" height="${px}" viewBox="0 0 24 24"><path d="${X[st][id]}"/></svg>`;
  if (on && st === "stamp") return `<svg width="${px}" height="${px}" viewBox="-4 -4 24 24"><path d="${TILE}${set[16]}"/></svg>`;
  return `<svg width="${px}" height="${px}" viewBox="0 0 ${s} ${s}"><path d="${set[s + (on ? "on" : "")]}"/></svg>`;
};
const NAMES = { today: "Today", stamp: "A. Stamp", keycap: "B. Keycap", lamp: "C. Lamp" };
const STY = ["today", "stamp", "keycap", "lamp"];
const strip = (part, w, W, H, alt) => ["light", "dark"].map((t) => `<div class="row" tabindex="0" role="group" aria-label="${alt}, ${t} theme">${STY.map((s) => `<figure style="width:${W}px">${img(`${part}-${s}-${t}-${w}`, W, H, `${alt}, ${NAMES[s]}, ${t} theme`)}<figcaption>${NAMES[s]}</figcaption></figure>`).join("")}</div>`).join("");
const sheet = (st) => `<div class="sheet">${IDS.map((id) => `<div class="cell"><div class="big">${svg(st, id, 48, false, 96)}</div><div class="small">${svg(st, id, 48)}${svg(st, id, 24)}${svg(st, id, 16)}</div><p>${ICONS[id].name}</p></div>`).join("")}</div>
<div class="pair"><div class="states"><p>At rest, and for the page you are on, 24 px</p>${IDS.slice(0, 18).map((id) => `<span>${svg(st, id, 24)}${svg(st, id, 24, true)}</span>`).join("")}</div><div class="states dark"><p>The same in the dark theme</p>${IDS.slice(0, 18).map((id) => `<span>${svg(st, id, 24)}${svg(st, id, 24, true)}</span>`).join("")}</div></div>`;
const BARS = [["today", "Today"], ["caps", "1. Caps on a plate"], ["quiet", "1b. Caps, the page you are on not lit"], ["long", "2. One long key"], ["flat", "3. Flat keys, no plate"], ["pressed", "4. Today's bar with one key in it"]];
const NOTE = {
  today: "Five tabs on a glass capsule. The page you are on has a gray pill.",
  caps: "Each tab is a keycap. The key of the page you are on is held down and lit, so the place shows by position and by color.",
  quiet: "The same plate and the same height. The held key takes the plate's color. It is calmer, and in the dark theme it is harder to find.",
  long: "It reads as a row of buttons more than as a key, and a pressed part cannot truly go down. I would not build it.",
  flat: "The page shows between the keys, and its words run into the labels. This one makes the bar worse.",
  pressed: "The least change. The key looks raised, though, where the page you are on ought to look pressed.",
};
const V = [["practice", "v_practice", "Practice", "The keyboard", "One key with the G"], ["compete", "v_compete", "Compete", "The cup", "First place in a laurel"], ["missions", "v_missions", "Missions", "The target", "A folded map with its X"], ["bests", "v_bests", "Personal bests", "The stopwatch with a star", "A flag on the summit"], ["bests", "v_bests2", "Personal bests", "The stopwatch with a star", "A crown"]];
const m = (id, z, on = false, px = z) => `<svg width="${px}" height="${px}" viewBox="0 0 ${z} ${z}"><path d="${M[id][z + (on ? "on" : "")]}"/></svg>`;
const pic = (d, px) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const MID = Object.keys(MASTERS), PICK = { practice: 2, compete: 1, library: 1, learn: 1, you: 2, bests: 2, missions: 1, today: 1, leaderboards: 1, wordlists: 0, lessons: 2, shop: 0 };
const WHY = { practice: "F and J carry the bumps that every typist feels for. Nothing else could mean typing so exactly.", compete: "A cup is known at once. Its bowl is now a key, so it is ours.", library: "Books in a field crate, in place of books on a shelf.", learn: "The cap's board is a keycap seen from above, with its front edge.", you: "A key in the bandana. It is the one I would put on a shirt.", bests: "Your flag on the highest place you have reached.", missions: "The map, with the objective ringed.", today: "Today's leaf with the same ring, so the two are kin and still differ.", leaderboards: "The podium is three keys, and first place stands highest.", wordlists: "None of the three new ones beat the first drawing, so I drew that one again. Filled, the words are cut out of the page.", lessons: "A stack of lesson cards, the first on top.", shop: "The awning of keys looked like a castle, and the crate like a wallet. I drew the stall again." };
const master = (id) => `<section class="mast"><div class="hero2">${m(id, 48, false, 144)}${m(id, 48, true, 144)}</div><div class="mt"><h3>${MASTERS[id].name}</h3><p>${WHY[id]}</p><div class="ladder">${[48, 24, 20, 16].map((z) => `<span>${m(id, z)}${m(id, z, true)}<i>${z}</i></span>`).join("")}</div></div>
<div class="vs">${[["The first board", K0(id)], ...VS[id].map((v) => [v.idea, pic(v[24], 48)])].map(([t, g], i) => `<div${PICK[id] === i ? ' class="pick"' : ""}>${g}<span>${t}${PICK[id] === i ? ". <b>My pick</b>" : ""}</span></div>`).join("")}</div></section>`;
const K0 = (id) => pic(J.keycap[id][24], 48);
const slip = (dark) => `<div class="slip${dark ? " dark" : ""}">${MID.map((id) => `<p>${svg("today", id, 24, false, 20)}${m(id, 20)}${m(id, 20, true)}${MASTERS[id].name}</p>`).join("")}</div>`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Icon and key bar boards</title>
<meta name="claude:search" content="Design boards for a typing site: twelve master icons in a keycap style with the versions behind each, then three styles for a family of 24 icons, shown at four sizes and in the real screens beside today's icons, and the phone's bottom bar drawn as keyboard keys in several ways. The page gives a recommendation, a naming test, and the cost.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#111);--ink:light-dark(#111,#ededed);--soft:light-dark(#444,#b8b8b8);--card:light-dark(#f4f4f3,#1c1c1c);--line:light-dark(#d9d9d6,#383838);--cap:light-dark(#fff,#333335);--side:light-dark(#b9b9b5,#050505);--plate:light-dark(#dededb,#1c1c1e)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:40px 20px 80px}h1{font-size:clamp(34px,5vw,52px);line-height:1.05;letter-spacing:-.02em;margin:0 0 18px;text-wrap:balance}h2{font-size:32px;line-height:1.1;margin:76px 0 12px}h3{font-size:21px;margin:44px 0 6px}p{max-width:68ch;margin:0 0 14px}
svg{display:block;flex:none;fill:currentColor;fill-rule:evenodd}svg.lucide,svg[stroke]{fill:none}
.top{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:40px;align-items:center}.top .shots{display:flex;gap:16px}.top img{width:270px}
img{display:block;height:auto;max-width:none;border-radius:14px;outline:1px solid var(--line)}figure{margin:0;flex:none;scroll-snap-align:start}figure img{width:100%}figcaption{font-size:14px;color:var(--soft);padding:8px 2px}
.row{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x proximity;padding:3px 3px 10px;margin-bottom:12px}
.sheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:18px 0}.cell{background:var(--card);border-radius:12px;padding:16px 10px 10px;display:grid;justify-items:center;gap:14px}.cell p{margin:0;font-size:14px;color:var(--soft)}.small{display:flex;align-items:end;gap:14px;height:48px}
.now{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px 10px;margin:16px 0;font-size:14px;color:var(--soft)}.now span{display:flex;gap:10px;align-items:center}.now svg{color:var(--ink)}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:10px}.states{display:flex;flex-wrap:wrap;gap:14px 20px;background:#fff;color:#111;border:1px solid var(--line);border-radius:12px;padding:16px}.states.dark{background:#111;color:#ededed}.states p{flex:1 0 100%;margin:0;font-size:14px}.states span{display:flex;gap:7px}
table{border-collapse:collapse;width:100%;max-width:900px;font-size:16px}th,td{text-align:left;padding:10px 14px 10px 0;border-bottom:1px solid var(--line);vertical-align:top}th{font-weight:600}td{font-variant-numeric:tabular-nums}.scroll{overflow-x:auto}
.vars{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px}.vars>div{background:var(--card);border-radius:12px;padding:18px}.vars b{display:block;margin-bottom:12px}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:14px;color:var(--soft)}.two div{display:grid;gap:10px;align-content:start}.two span{display:flex;gap:14px;color:var(--ink)}
.way{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;margin:30px 0}.way .row figure{width:390px}
.mast{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px 36px;align-items:center;border-top:1px solid var(--line);padding:30px 0}.mast h3{margin:0 0 6px;font-size:24px}.hero2{display:flex;gap:26px;background:var(--card);border-radius:14px;padding:26px}.ladder{display:flex;flex-wrap:wrap;align-items:end;gap:26px}.ladder span{display:flex;align-items:end;gap:9px}.ladder i{font-style:normal;font-size:13px;color:var(--soft)}.vs{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px;margin-top:8px}.vs div{display:flex;gap:14px;align-items:center;padding:12px;border-radius:10px;font-size:14px;line-height:1.35;color:var(--soft)}.vs svg{color:var(--ink)}.vs .pick{outline:2px solid var(--ink);color:var(--ink)}
.slip{background:#fff;color:#111;border:1px solid var(--line);border-radius:12px;padding:8px 18px}.slip.dark{background:#111;color:#ededed}.slip p{display:flex;gap:16px;align-items:center;min-height:44px;margin:0;font-size:16px}.old{border-top:3px solid var(--ink);padding-top:40px}
.move{display:flex;flex-wrap:wrap;gap:12px}.move button{font:inherit;font-size:16px;display:flex;align-items:center;gap:10px;min-height:48px;padding:0 18px;border:0;border-radius:10px;background:var(--card);color:inherit;cursor:pointer}.move svg{transition:transform .16s ease-out}.move button:active .turn{transform:rotate(45deg)}.move button:active .back{transform:rotate(-60deg)}.move button:active .on{transform:translateX(4px)}.move button:active .up{transform:translateY(-3px)}
.live{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:366px;padding:5px 5px 8px;border:1px solid var(--side);border-radius:18px;background:var(--plate);margin:16px 0}.live button{font:12px/1.15 Inter,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:51px;padding:3px 0;border:0;border-radius:10px;background:var(--cap);color:inherit;box-shadow:0 4px 0 var(--side);cursor:pointer;transition:transform .06s ease-out,box-shadow .06s ease-out;touch-action:manipulation}.live button:active,.live [aria-pressed=true]{transform:translateY(3px);box-shadow:0 1px 0 var(--side)}.live [aria-pressed=true]{background:var(--ink);color:var(--bg);font-weight:600}.live .f,.live [aria-pressed=true] .r,.live button:active .r{display:none}.live [aria-pressed=true] .f,.live button:active .f{display:block}
button:focus-visible,.row:focus-visible{outline:3px solid #1e6ae8;outline-offset:2px}ul,ol{padding-left:22px;max-width:70ch}li{margin:7px 0}
@media(max-width:940px){.top{grid-template-columns:minmax(0,1fr)}.top .shots{overflow-x:auto}}@media(max-width:760px){.mast{grid-template-columns:minmax(0,1fr)}.hero2{justify-content:center}.hero2 svg{width:120px;height:120px}}@media(max-width:600px){h2{margin-top:56px}.top img{width:220px}th,td{padding-right:9px;font-size:15px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}.move button:active svg{transform:none!important}.live button:active{transform:none}}
</style></head><body><main>
<div class="top"><div><h1>Twelve icons that could only be GuerillaType's</h1>
<p>These are the first twelve in the Keycap style: the five tabs, and the seven places that were hardest to draw. I drew three new versions of each, chose one, and drew my choice again for 16, 20, 24, and 48 px, at rest and filled.</p>
<p>The ideas now come from this site: keys, type, and field gear. All 72 drawings at the three menu sizes pass a set of measurements, whose limits I set while drawing them, and you have the last word on every one.</p>
<p>Nothing on the site has changed. These screens are the built pages with the drawings put in place.</p></div>
<div class="shots">${img("m-menu-light", 390, 844, "The Compete page with the new icons and the bar of keys, light theme")}${img("m-you-dark", 390, 844, "The You menu with the new icons, dark theme")}</div></div>

<h2>The twelve</h2><p>Each is shown large at rest and filled, then at its four sizes. Under it stand the first board's drawing and the three new versions, with my pick marked.</p>
${MID.map(master).join("")}

<h2>At the size people see</h2><p>Each row holds today's icon, the new one, and the new one filled, all at 20 px. The 20 is now a drawing of its own and no longer the 24 made smaller.</p>
<div class="pair">${slip(false)}${slip(true)}</div>
<h3>In the menus</h3><p>The icons around the twelve are still the first board's sketches.</p>
<div class="row" tabindex="0" role="group" aria-label="The new icons in the real menus">${[["m-menu-light", "Compete, light"], ["m-menu-dark", "Compete, dark"], ["m-you-light", "The You menu, light"], ["m-you-dark", "The You menu, dark"]].map(([n, c]) => `<figure style="width:390px">${img(n, 390, 844, c)}<figcaption>${c}</figcaption></figure>`).join("")}</div>
<div class="row" tabindex="0" role="group" aria-label="The new icons on a computer">${[["m-panel-light", "On a computer, light"], ["m-panel-dark", "On a computer, dark"]].map(([n, c]) => `<figure style="width:1100px">${img(n, 1100, 412, c)}<figcaption>${c}</figcaption></figure>`).join("")}</div>

<h2>The icon fills as the key goes down</h2><p>Press a key. The cap sinks 3 px and its icon fills at the same moment, so the bar and the icons behave as one thing. With less motion asked for, the icon still fills and nothing moves.</p>
<div class="live" role="group" aria-label="The bar as keys, to try">${["practice", "compete", "library", "learn", "you"].map((id, i) => `<button type="button" id="k-${id}" aria-pressed="${i === 1}">${m(id, 24).replace("<svg", '<svg class="r"')}${m(id, 24, true).replace("<svg", '<svg class="f"')}${MASTERS[id].name}</button>`).join("")}</div>

<h2>What else the best families do</h2><p>I looked for what separates a fine set of drawings from a system that stays fine for years. The first three are done for these twelve.</p>
<table><tbody>
<tr><th>A written standard</th><td>Done, as a draft. It sets the idea, the weights at each size, the states, and how a new icon joins.</td></tr>
<tr><th>Measured faults</th><td>Done. A script checks ink, centering, thin lines, tight gaps, and whether two icons look alike when small and blurred. It found an F that nearly touched its key at 16 px, and podium keys half a pixel apart. Both are mended.</td></tr>
<tr><th>A true drawing for each size</th><td>Done, with 20 px added. No icon on the site would be shown at a size it was not drawn for.</td></tr>
<tr><th>More contrast</th><td>I recommend it. A person whose device asks for more contrast would get the filled icons everywhere. They exist already, so it costs almost nothing.</td></tr>
<tr><th>Icons that grow with the text</th><td>I recommend it. An icon beside larger text would step up to its next drawing, from 20 to 24, and not stay small.</td></tr>
<tr><th>One table of meanings</th><td>I recommend it. Every icon has its name, its place, and the words a person might search for. The build checks it, and the public page reads from it.</td></tr>
<tr><th>Large pictures from the same hand</th><td>I recommend it, later. An empty page, such as Trades with no trades, would show its own icon at 96 px, drawn in full.</td></tr>
<tr><th>The installed app's shortcuts</th><td>I recommend it, later. The shortcuts under the app's own icon would use the family too.</td></tr>
<tr><th>A record of changes</th><td>I recommend it. A changed drawing keeps its name, and a name that goes keeps an alias, so nothing breaks for anyone who took the family.</td></tr>
<tr><th>A thinner line in the dark theme</th><td>I would leave it out. White on black looks a little heavier than black on white, but a second set would double the weight for a difference few would see.</td></tr>
</tbody></table>

<h2>What I need from you now</h2><ol><li>For each of the twelve: keep my pick, take another version, or send it back.</li><li>If the bar of keys is a yes, and with the lit key.</li><li>Whether the family should also have the four parts I recommend for the first release: more contrast, growing with the text, the table of meanings, and the record of changes.</li></ol>

<h2 class="old">The first boards, for reference</h2><p>Everything below is as you first saw it. The Keycap style moves forward, and the twelve above replace their drawings here.</p>
<h2>The three styles</h2><p>Every style draws the same 24 places and signs. Each icon is shown at 96 px, then at 48, 24, and 16. The 16 and 24 are separate drawings. The 48 keeps the bones of the 24, with a finer line and more in it.</p>
<h3>Today</h3><p>The same 24, as the site shows them now. Compete and Personal bests share one drawing, Missions and Today's mission share one, and Leaderboards, Word lists, and All lessons share one.</p><div class="now">${IDS.map((id) => `<span>${svg("today", id, 24)}${ICONS[id].name}</span>`).join("")}</div>
<h3>A. Stamp</h3><p>Solid shapes with cut corners, close to the rank marks. For the page you are on, the drawing is cut out of a tile. It is the boldest of the three and the lightest to load. Its weakness is a long menu: a column of black shapes is louder than the words beside it, and it stands nearest to the ranks.</p>${sheet("stamp")}
<h3>B. Keycap (recommended)</h3><p>A line of 1.5 px with a foot of 2.75, and the round corners of a key. For the page you are on, the cap is filled, and a thin gap still parts it from its foot. Its weakness is weight: the outlines take the most bytes.</p>${sheet("keycap")}
<h3>C. Lamp</h3><p>Each thing stands under one lamp, half in the light and half in the dark, in ink and paper alone, as the gorilla is. It has the most character at 48 px and above. At 16 px the halves crowd each other, and its resting form is close enough to its filled form that the page you are on is harder to pick out.</p>${sheet("lamp")}

<h2>Can a stranger name them?</h2><p>Fresh readers, each a small model that had seen nothing of the site, looked at one sheet apiece. The first reader named 24 drawings at 24 px with no list to choose from. The second matched the 16 px drawings to the 24 names. A model is not a person, and this is one reader for each cell, so a gap of two or three between the new styles means nothing. The gap from today's icons at 16 px does.</p>
<table><thead><tr><th>Style</th><th>Named with no list, 24 px</th><th>Matched to the names, 16 px</th></tr></thead><tbody><tr><td>Today</td><td>17 of 24</td><td>19 of 24</td></tr><tr><td>A. Stamp</td><td>22 of 24</td><td>24 of 24</td></tr><tr><td>B. Keycap</td><td>19 of 24</td><td>24 of 24</td></tr><tr><td>C. Lamp</td><td>20 of 24</td><td>24 of 24</td></tr></tbody></table>
<p style="margin-top:14px">All five of today's misses at 16 px are places that share a drawing with another place, so no reader could have told them apart. In the first column I counted a plain synonym, such as Profile for You, as right. With no list, every reader took the cup for Achievements and missed the stopwatch, which is why both have a second idea below. An earlier round took the letters "Aa" for fonts, so I drew Word lists again before this one. I deepened the lamp's shadows a little after it.</p>

<h2>In the real places</h2><p>Each row runs today, A, B, C, at real size. Slide it sideways. Rows in the menus hold the 24 px drawing at 20 px, where today's icon is 18. The 35 other icons these screens need are sketches at 24 px, drawn so that no screen mixes two families.</p>
<h3>A section's menu and the bottom bar</h3>${strip("menu", 390, 390, 844, "The Compete menu on a phone")}
<h3>The You menu</h3>${strip("you", 390, 390, 844, "The You menu on a phone")}
<h3>Settings</h3>${strip("settings", 390, 390, 844, "Settings on a phone")}
<h3>The results card</h3>${strip("results", 390, 390, 844, "The results card on a phone")}
<h3>On a computer: the section's menu</h3>${strip("panel", 1440, 1100, 412, "The Compete menu on a computer")}
<h3>On a computer: the You menu</h3>${strip("you", 1440, 380, 600, "The You menu on a computer")}
<h3>On a computer: Settings</h3>${strip("settings", 1440, 700, 600, "Settings on a computer")}
<h3>On a computer: the test bar</h3>${strip("test", 1440, 1100, 70, "The test bar on a computer")}
<h3>On a computer: the results card</h3>${strip("results", 1440, 1100, 640, "The results card on a computer")}

<h2>Second ideas for four places</h2><p>These are the places where another picture might serve better. I would keep the first idea in each, except Personal bests, where I would take the summit. The second ideas have not been through the naming test.</p>
<div class="vars">${V.map(([a, b, n, x, y]) => `<div><b>${n}</b><div class="two"><div><span>${svg("keycap", a, 48)}${svg("keycap", a, 24)}</span>${x}</div><div><span>${svg("keycap", b, 24, false, 48)}${svg("keycap", b, 24)}</span>${y}</div></div></div>`).join("")}</div>

<h2>A small movement</h2><p>A press may move an icon only where the movement says what the press does. Hold each one. With less motion asked for, nothing moves. Icons in menu rows stay still.</p>
<div class="move"><button type="button">${svg("keycap", "settings", 24).replace("<svg", '<svg class="turn"')}Settings</button><button type="button">${svg("keycap", "restart", 24).replace("<svg", '<svg class="back"')}Restart</button><button type="button">Next test${svg("keycap", "next", 24).replace("<svg", '<svg class="on"')}</button><button type="button">${svg("keycap", "share", 24).replace("<svg", '<svg class="up"')}Share</button></div>

<h2>The bottom bar as keys</h2><p>The bar to try is near the top of this page.</p>
${BARS.map(([k, n]) => `<div class="way"><h3 style="margin:0">${n}</h3><p>${NOTE[k]}</p><div class="row" tabindex="0" role="group" aria-label="${n}">${["light", "dark"].map((t) => `<figure>${img(`bar-${k}-keycap-${t}`, 390, 144, `${n}, ${t} theme`)}<figcaption>${t === "light" ? "Light" : "Dark"}</figcaption></figure>`).join("")}${`<figure>${img(`press-${k}-light`, 390, 104, `${n}, Library under the thumb`)}<figcaption>Library under the thumb</figcaption></figure>`}</div></div>`).join("")}
<h3>What each one measures, at 390 px wide</h3><div class="scroll"><table><thead><tr><th>Bar</th><th>Height</th><th>From the foot</th><th>Each target</th></tr></thead><tbody><tr><td>Today</td><td>66 px</td><td>76 px</td><td>71 by 56</td></tr><tr><td>1. Caps on a plate</td><td>66 px</td><td>76 px</td><td>68 by 51</td></tr><tr><td>2. One long key</td><td>56 px, and 5 of edge</td><td>71 px</td><td>73 by 56</td></tr><tr><td>3. Flat keys</td><td>56 px</td><td>66 px</td><td>68 by 56</td></tr><tr><td>4. One key in today's bar</td><td>66 px</td><td>76 px</td><td>71 by 56</td></tr></tbody></table></div>
<p style="margin-top:14px">A key's target falls from 56 px tall to 51. That is above the 48 px standard for a row, but the bar's check asks for 56 today, so the check would change with it.</p>
<h3>The caps beside each icon style</h3><div class="row" tabindex="0" role="group" aria-label="The caps with each icon style">${STY.map((s) => `<figure style="width:390px">${img(`bar-caps-${s}-light`, 390, 144, `Caps with ${NAMES[s]}`)}<figcaption>${NAMES[s]}</figcaption></figure>`).join("")}</div>
<h3>Small phones and large text</h3><p>At 320 px every label fits on one line. With larger text, today's bar breaks its words in two. The keys would go to two rows instead, three and two, as a keyboard has rows. That takes 61 px more than the one row does, and only for a person who asked for larger text on a small phone.</p>
<div class="row" tabindex="0" role="group" aria-label="The bar at 320 px">${[["today", 100, "Today, 320 px"], ["today", 130, "Today, text at 130 percent"], ["caps", 100, "Caps, 320 px"], ["caps", 130, "Caps, text at 130 percent"], ["caps", 200, "Caps, text at 200 percent"]].map(([k, z, c]) => `<figure style="width:320px">${img(`bar320-${k}-${z}`, 320, 140, c)}<figcaption>${c}</figcaption></figure>`).join("")}</div>
<h3>Phones with no button, forced colors, and the keyboard a person owns</h3><div class="row" tabindex="0" role="group" aria-label="Three more views"><figure style="width:390px">${img("safe-caps", 390, 180, "The keys above the strip at the foot of a phone with no button")}<figcaption>Above the strip at the foot of the phone, as today</figcaption></figure><figure style="width:390px">${img("forced-caps", 390, 404, "The keys and icons in forced colors")}<figcaption>Forced colors: keys and icons keep their shapes</figcaption></figure><figure style="width:390px">${img("bar-owned-keycap-light", 390, 144, "The bar in a navy and brass keyboard's colors")}${img("bar-owned-keycap-dark", 390, 144, "The same in the dark theme")}<figcaption>In the colors of an owned keyboard, Navy and brass</figcaption></figure></div>
<p>The owned keyboard is pretty, and it is too much. The bar stands on nearly every page, and a color that says "yours" on the desk would only be noise there. Every pair of colors would need its own contrast check as well. I would leave it out.</p>
<h3>Does a key shape make the bar worse?</h3><p>In two ways, a little. The plate is solid, so the page no longer shows through it, and one black key holds the eye more than a gray pill does. If that is too strong, 1b keeps the keys and drops the black. The flat keys do make the bar worse. The dot on You keeps its place, on the shoulder of the picture, in all of them.</p>

<h2>What it would cost</h2><table><tbody>
<tr><th>Ideas to draw</th><td>The site has 171 icon files and 171 places that show one. 46 icons serve more than one place. A drawing for every place, and the signs on buttons, comes to about 230 to 300 ideas. The boards hold 59 of them.</td></tr>
<tr><th>Drawings</th><td>Three for a place (16, 24, and the filled 24) and two for a sign, or about 650 to 800. One script writes the sizes from shared parts, so the work goes with the ideas.</td></tr>
<tr><th>Storage</th><td>One file for the places, fetched once and kept. The bar, the header, and the signs stay in the page, so nothing appears late there.</td></tr>
<tr><th>Weight, compressed</th><td>Today's icons sit in every page: 5.8 KB of the Compete menu's 24.2, and 6.7 KB of the home page. All 171 places at 24 px would be one file of about 18 KB as stamps, 30 as keycaps, or 24 as lamps. That is an estimate from the 59 drawn here, at rest. The filled and 16 px drawings are extra, and the page would carry only the ones it shows.</td></tr>
<tr><th>Stylesheet</th><td>The keys add 0.3 KB. global.css goes from 42.1 KB to about 42.4, under its limit of 44.</td></tr>
<tr><th>Checks</th><td>About 20 checks name today's icons or read the bar, and each changes with its surface. One new check fails the build if two places share a drawing, if a place has none, or if one screen draws from two families.</td></tr></tbody></table>
<h3>The order of releases</h3><ol><li>The rule, the family's kit, the new check, and the signs (check, close, chevron, search, play, info, and their kin), everywhere at once.</li><li>The bottom bar as keys, with its five icons.</li><li>The You menu.</li><li>Every section's menu, on phones and computers.</li><li>Settings.</li><li>The test bar and the results card.</li><li>The Everything pages, the guide, games, and the rest. Then today's files go.</li></ol>
<p>The signs go first because every surface holds a chevron. After that, each menu changes whole.</p>
<h3>A page for the family</h3><p>I would add a public page, linked from the license page, that shows every icon with its name and gives it away as a file or as code, CC0, with no account and no credit asked.</p>

</main><script>{const b=[...document.querySelectorAll('.live button')];for(const k of b)k.addEventListener('click',()=>b.forEach(o=>o.setAttribute('aria-pressed',o===k)))}</script></body></html>`;
writeFileSync(`${OUT}/index.html`, html);
for (const n of used) copyFileSync(`${SHOTS}/${n}.webp`, `${OUT}/${n}.webp`);
console.log(used.size, "pictures", (html.length / 1024).toFixed(0), "KB of page", /[\u2013\u2014]/.test(html) ? "HAS DASHES" : "no dashes");
