// Builds the board as phone-sized sheets: each at most 1200 by 2400 CSS px,
// shot at deviceScaleFactor 2, one theme per sheet (light, then dark).
// node sheets.mjs [only-name-fragment]
import { writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as D from "./draw.mjs";
import { charPicture } from "./chars.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const SHEETS = join(OUT, "sheets");
const require = createRequire(import.meta.url);
const FONT = "file:///home/user/GuerillaType/src/assets/fonts/iosevka-latin.woff2";
const only = process.argv[2] || "";

const THEMES = {
  light: { paper: "#FFFFFF", ink: "#111111", muted: "#5C5C5C", panel: "#F4F4F3", line: "#E4E4E2", raised: "#FFFFFF", wash: "#EDEDEC" },
  dark: { paper: "#111111", ink: "#EDEDED", muted: "#9B9B9B", panel: "#1C1C1C", line: "#2C2C2C", raised: "#232323", wash: "#181818" },
};

/* ---- shop pieces ------------------------------------------------- */
const price = (g) => g === "revolutionary"
  ? `<span class="price earned">Earned, not sold</span>`
  : `<span class="price">${D.coinSvg(15)}<b>${D.GRADES[g].price.toLocaleString("en-US")}</b></span>`;
const gradeTag = (g) => `<span class="grade">${D.gradeSvg(g, 16)}${D.GRADES[g].name}</span>`;
const card = (art, name, g, { run, span = 1, season } = {}) =>
  `<div class="card s${span}"><div class="art">${art}</div><div class="meta"><div class="name">${name}</div>`
  + (run ? `<div class="run">${run}</div>` : "")
  + (season ? `<div class="season">Seasonal: ${D.SEASONS[season].when}</div>` : "")
  + `<div class="row">${gradeTag(g)}${price(g)}</div></div></div>`;
let seedN = 0;
const pics = (o) => { const s = "k" + ++seedN; return `<span class="pair">${D.picture({ ...o, size: 112, seed: s })}${D.picture({ ...o, size: 48, seed: s + "s" })}</span>`; };
const sec = (title, note, body) => `<h3>${title}${note ? `<span>${note}</span>` : ""}</h3><div class="cards">${body}</div>`;

/* ---- item art for the inventory --------------------------------- */
const vbSet = (svg, vb) => svg.replace(/viewBox="[^"]+"/, `viewBox="${vb}" preserveAspectRatio="xMidYMid slice"`).replace(/ width="[^"]+" height="[^"]+"/, ' width="100%" height="100%"');
const CROPS = { hat: "258 14 176 176", face: "320 108 124 124", neck: "296 168 140 140", back: "204 20 268 268", flag: "204 20 268 268", frame: "204 20 268 268", band: "222 52 200 200" };
function art(slot, key) {
  const seed = "a" + ++seedN;
  if (slot === "Head") return vbSet(D.picture({ hat: key, seed }), CROPS.hat);
  if (slot === "Face") return vbSet(D.picture({ gear: [key], seed }), CROPS.face);
  if (slot === "Neck") return vbSet(D.picture({ gear: [key], seed }), CROPS.neck);
  if (slot === "Back" || slot === "Flag") return vbSet(D.picture({ gear: [key], seed }), CROPS.back);
  if (slot === "Frame") return vbSet(D.picture({ frame: key, seed }), CROPS.frame);
  if (slot === "Bandana") return vbSet(D.picture({ band: key, seed }), CROPS.band);
  if (slot === "Background") return vbSet(D.backgroundSvg(key), { jungle: "0 0 110 110", camp: "130 4 110 110", rain: "130 10 110 110", topo: "10 40 100 100", radio: "0 10 110 110" }[key]);
  if (slot === "Cursor") return vbSet(D.cursorSvg(key), "116 4 56 46");
  if (slot === "Nameplate") return vbSet(D.nameplateSvg(key), key === "brass" ? "0 -40 120 122" : "0 -40 120 122");
  if (slot === "Effect") {
    if (key.startsWith("flare-")) return vbSet(D.flareSvg({ color: key.slice(6) }), "140 -18 100 100");
    if (key.startsWith("smoke-")) return vbSet(D.smokeSvg({ color: key.slice(6) }), "0 84 160 46");
    return vbSet(D.HOLIDAY_EFFECTS[key].draw(), "116 -18 124 124");
  }
  return "";
}
const NAMES = {
  Head: (k) => D.HEADGEAR[k].name, Face: (k) => D.GEAR[k].name, Neck: (k) => D.GEAR[k].name, Back: (k) => D.GEAR[k].name, Flag: (k) => D.GEAR[k].name,
  Frame: (k) => `${D.FRAMES[k].name} frame`, Bandana: (k) => `${(D.FABRICS[k] || D.SOLIDS.find((s) => s.id === k)).name}`,
  Background: (k) => D.BACKGROUNDS[k].name, Cursor: (k) => D.CURSORS[k], Nameplate: (k) => (k === "brass" ? "Brass plate" : "Stencil"),
  Effect: (k) => (k.startsWith("flare-") ? `Flare, ${k.slice(6)}` : k.startsWith("smoke-") ? `Smoke, ${k.slice(6)}` : D.HOLIDAY_EFFECTS[k].name),
};
const SLOTS = ["Head", "Face", "Neck", "Back", "Flag", "Frame", "Bandana", "Background", "Cursor", "Nameplate", "Effect"];
const GEAR_SLOTS = ["Head", "Face", "Neck", "Back", "Flag"];
const OWNED = [
  ["Head", "boonie", "rare"], ["Head", "cap", "standard"], ["Head", "headphones", "rare"], ["Head", "beanie", "standard"], ["Head", "pumpkin", "rare"],
  ["Face", "aviators", "rare"], ["Face", "round", "rare"], ["Face", "grass", "standard"], ["Face", "monocle-brass", "unique"], ["Face", "paint-olive", "standard"],
  ["Neck", "shemagh", "rare"], ["Neck", "tags", "standard"], ["Neck", "xmas-scarf", "standard"],
  ["Back", "strap-olive", "standard"], ["Back", "antenna-whip", "rare"],
  ["Flag", "flag-green", "rare"], ["Flag", "lantern", "rare"],
  ["Frame", "woodland", "rare"], ["Frame", "brass", "unique"], ["Frame", "rope", "standard"], ["Frame", "lights", "unique"],
  ["Bandana", "woodland", "standard"], ["Bandana", "night", "rare"], ["Bandana", "jade", "standard"], ["Bandana", "tiger", "rare"],
  ["Background", "jungle", "rare"], ["Background", "camp", "rare"], ["Background", "rain", "standard"],
  ["Cursor", "tracer", "rare"], ["Cursor", "ember", "rare"], ["Cursor", "brass", "standard"],
  ["Nameplate", "stencil", "standard"], ["Nameplate", "brass", "rare"],
  ["Effect", "smoke-green", "rare"], ["Effect", "flare-white", "revolutionary"], ["Effect", "snow", "rare"],
];
const KITS = [
  { name: "Kit 1: Jungle", worn: { Head: "boonie", Face: "grass", Back: "strap-olive", Flag: "flag-green", Frame: "woodland", Bandana: "woodland", Background: "jungle", Cursor: "tracer", Nameplate: "stencil", Effect: "smoke-green" } },
  { name: "Kit 2: Night ops", worn: { Head: "headphones", Face: "round", Neck: "shemagh", Back: "antenna-whip", Frame: "brass", Bandana: "night", Background: "camp", Cursor: "ember", Nameplate: "stencil", Effect: "flare-white" } },
  { name: "Kit 3: Holiday", worn: { Head: "beanie", Neck: "xmas-scarf", Frame: "lights", Bandana: "jade", Background: "camp", Cursor: "brass", Nameplate: "brass", Effect: "snow" } },
];
const kitPicture = (kit, size, extra = {}) => {
  const w = kit.worn;
  return D.picture({ frame: w.Frame, band: w.Bandana, hat: w.Head, gear: [w.Face, w.Neck, w.Back, w.Flag].filter(Boolean), rank: "scout", size, seed: "kp" + ++seedN, ...extra });
};
const gearCount = (kit) => GEAR_SLOTS.filter((s) => kit.worn[s]).length;
const kitSummary = (kit) => [kit.worn.Frame && NAMES.Frame(kit.worn.Frame), ...GEAR_SLOTS.filter((s) => kit.worn[s]).map((s) => NAMES[s](kit.worn[s]).toLowerCase())].join(", ");
const CHECK = `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const PLUS = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;

const slotBox = (slot, kit, { sel } = {}) => {
  const k = kit.worn[slot];
  const g = k && OWNED.find((o) => o[0] === slot && o[1] === k);
  return `<div class="slot${k ? "" : " empty"}${sel === slot ? " sel" : ""}"><div class="sbox">${k ? art(slot, k) : ""}${g ? `<span class="sg">${D.gradeSvg(g[2], 12)}</span>` : ""}</div><div class="sl">${slot}</div></div>`;
};
const tile = (o, kit) => {
  const [slot, k, g] = o, worn = kit.worn[slot] === k;
  return `<div class="tile${worn ? " worn" : ""}"><div class="tbox">${art(slot, k)}<span class="tg">${D.gradeSvg(g, 13)}</span>${worn ? `<span class="wb">${CHECK}</span>` : ""}</div><div class="tn">${NAMES[slot](k)}</div></div>`;
};
const chips = (sel) => ["All", ...SLOTS].map((s) => `<span class="chip${s === sel ? " on" : ""}">${s}</span>`).join("");
const previewStrip = (kit, w) => `<div class="pstrip"><div class="pbg">${D.backgroundSvg(kit.worn.Background, { w }).replace(/viewBox="([^"]+)"/, 'viewBox="$1" preserveAspectRatio="xMidYMid slice"')}<span class="pline">${vbSet(D.cursorSvg(kit.worn.Cursor), "0 8 360 36")}</span></div><div class="pplate">${D.nameplateSvg(kit.worn.Nameplate)}</div></div>`;

function stage(kit, size, slotSel) {
  const left = ["Head", "Face", "Neck", "Back", "Flag"].map((s) => slotBox(s, kit, { sel: slotSel })).join("");
  const right = ["Frame", "Bandana", "Background", "Cursor", "Nameplate"].map((s) => slotBox(s, kit, { sel: slotSel })).join("");
  const n = gearCount(kit);
  return `<div class="stage"><div class="scol">${left}</div><div class="hero"><div class="halo-bg"></div>${kitPicture(kit, size)}
    <div class="meter"><span class="pips">${[0, 1, 2, 3].map((i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>Gear ${n} of ${D.MAX_GEAR}</div>
    <div class="effslot">${slotBox("Effect", kit, { sel: slotSel })}</div></div><div class="scol">${right}</div></div>`;
}

/* ---- the phone screens ------------------------------------------- */
const status = `<div class="status"><b>9:41</b><span class="sb"><i></i><i></i><i></i></span></div>`;
function phoneOutfit() {
  const kit = KITS[0];
  return `<div class="phone"><div class="screen">${status}
    <div class="pnav"><h1>Outfit</h1><span class="bal">${D.coinSvg(16)}<b>1,240</b></span></div>
    <div class="kitbar">${KITS.map((k, i) => `<span class="kchip${i === 0 ? " on" : ""}">${k.name.split(": ")[1]}</span>`).join("")}<span class="kchip add">${PLUS}</span></div>
    ${stage(kit, 196)}
    ${previewStrip(kit, 342)}
    <div class="pbtn">Open the Cache<small>${OWNED.length} items</small></div>
    <div class="home"></div></div></div>`;
}
function phoneCache() {
  const kit = KITS[0];
  return `<div class="phone"><div class="screen">${status}
    <div class="dim"><div class="dimpic">${kitPicture(kit, 120)}</div></div>
    <div class="sheet"><div class="grab"></div><div class="shead"><h2>Cache</h2><span class="done">Done</span></div>
    <div class="chips scroll">${chips("All")}</div>
    <div class="count">${OWNED.length} items, ${Object.keys(kit.worn).length} worn</div>
    <div class="grid g4">${OWNED.slice(0, 20).map((o) => tile(o, kit)).join("")}</div></div>
    <div class="home"></div></div></div>`;
}
function phoneKits() {
  return `<div class="phone"><div class="screen">${status}
    <div class="pnav"><h1>Kits</h1><span class="link">Edit</span></div>
    <p class="lead">A kit is a whole outfit, saved. Tap Wear to change into it.</p>
    <div class="kits">${KITS.map((k, i) => `<div class="kit${i === 1 ? " on" : ""}">${kitPicture(k, 76)}<div class="kt"><b>${k.name}</b><span>${kitSummary(k)}</span></div><span class="wear">${i === 1 ? `${CHECK} Worn` : "Wear"}</span></div>`).join("")}
    <div class="kit new">${PLUS}<b>Save this outfit as a kit</b></div></div>
    <div class="home"></div></div></div>`;
}

/* ---- the computer screen ----------------------------------------- */
function desktop(kitIdx, filter) {
  const kit = KITS[kitIdx];
  const items = filter === "All" ? OWNED : OWNED.filter((o) => o[0] === filter);
  return `<div class="desk"><div class="dtop"><span class="wm">GuerillaType</span><span class="dnav"><span>Practice</span><span>Lessons</span><span>Compete</span><span class="on">You</span></span><span class="bal">${D.coinSvg(16)}<b>1,240</b> GuerillaCoin</span></div>
  <div class="dbody"><aside class="dkits"><h2>Kits</h2>${KITS.map((k, i) => `<div class="dkit${i === kitIdx ? " on" : ""}">${kitPicture(k, 52, { list: true })}<div><b>${k.name}</b><span>${i === kitIdx ? "Worn" : "Wear"}</span></div></div>`).join("")}<div class="dkit new">${PLUS}<b>Save as a kit</b></div></aside>
  <main class="dstage"><div class="dhead"><h1>Outfit</h1><span>${kit.name}</span></div>${stage(kit, 360, filter === "All" ? null : filter)}${previewStrip(kit, 520)}</main>
  <aside class="dcache"><div class="shead"><h2>Cache</h2><span class="count">${items.length} ${filter === "All" ? "items" : `for ${filter}`}</span></div><div class="chips">${chips(filter)}</div><div class="grid g4d">${items.slice(0, 24).map((o) => tile(o, kit)).join("")}</div></aside></div></div>`;
}

/* ---- the sheets --------------------------------------------------- */
const glassesSheet = () => {
  const rows = [[{}, "The plain mark"], [{ gear: ["aviators"] }, "Aviators"], [{ gear: ["round"] }, "Round field glasses"],
    [{ gear: ["aviators"], hat: "cap", band: "rust" }, "Aviators with a field cap"], [{ gear: ["round"], hat: "headphones", band: "jade" }, "Round glasses with headphones"]];
  const close = (k) => `<div class="close"><svg viewBox="318 112 108 76" width="540" height="380">${D.picture({ gear: [k], size: 10 }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg><p>${D.GEAR[k].name}, close up</p></div>`;
  return `<h1>Glasses <span>redrawn for the three-quarter face</span></h1>
  <p class="lead">The near lens is larger and sits over the shaded near eye; the far lens is narrower and tucks under the brow's right lobe. A brass double bridge on the aviators, a keyhole bridge on the round pair, an arm to the ear, a glint on each lens. At 160, 112 and 48 px.</p>
  <div class="gl">${rows.map(([o, l]) => `<div class="glrow">${[160, 112, 48].map((s) => D.picture({ ...o, size: s, seed: "gl" + ++seedN })).join("")}<p>${l}</p></div>`).join("")}</div>
  <div class="closes">${close("aviators")}${close("round")}</div>
  ${sec("In the shop", "", card(pics({ gear: ["aviators"] }), "Aviators", "rare") + card(pics({ gear: ["round"] }), "Round field glasses", "rare") + card(pics({ gear: ["monocle-brass"] }), "Brass monocle", "unique", { run: "41 of 500" }) + card(pics({ gear: ["monocle-silver"] }), "Silver monocle", "rare"))}`;
};
const phoneSheet = () => `<h1>The outfit, on a phone <span>390 by 844</span></h1>
  <p class="lead">Your gorilla large, eleven slots around it, the Cache of everything you own, and kits you change into with one tap. Gear is capped at four pieces at once; the meter shows it.</p>
  <div class="phones">${phoneOutfit()}${phoneCache()}</div>
  <div class="phones one">${phoneKits()}<div class="notes"><h3>How it works</h3><ul>
  <li>Tap a slot to open the Cache on that slot.</li><li>Tap an item to wear it; tap it again to take it off.</li><li>A fifth piece of gear asks which one to take off.</li><li>A kit saves every slot at once. Wear swaps all of them.</li><li>Frame, bandana and rank patch do not count as gear.</li></ul></div></div>`;
const deskSheet = () => `<h1>The outfit, on a computer <span>1440 by 900, shown at 80 percent</span></h1>
  <div class="dwrap">${desktop(0, "All")}</div><h3 class="cap">The Face slot chosen: the Cache shows only what fits it.</h3><div class="dwrap">${desktop(1, "Face")}</div>`;
const holidayCard = (season, [kind, k, g, run]) => {
  let artH, name;
  if (kind === "effect") { artH = `<span class="eff">${D.HOLIDAY_EFFECTS[k].draw()}</span>`; name = D.HOLIDAY_EFFECTS[k].name; }
  else {
    const o = kind === "frame" ? { frame: k } : kind === "band" ? { band: k } : kind === "hat" ? { hat: k } : { gear: [k] };
    artH = pics(o) + (kind === "band" ? `<span class="sw">${D.swatch(k, { w: 36, h: 36 })}</span>` : "");
    name = kind === "frame" ? `${D.FRAMES[k].name} frame` : kind === "band" ? `${D.FABRICS[k].name} bandana` : kind === "hat" ? D.HEADGEAR[k].name : D.GEAR[k].name;
  }
  return card(artH, name, g, { run, season });
};
const holidaySheet = (sets, first) => `<h1>Holiday gear <span>${first ? "seasonal: each sold only in its season" : "continued"}</span></h1>`
  + sets.map((set) => `<h3>${D.SEASONS[set.season].name}<span>in season ${D.SEASONS[set.season].when}</span></h3><div class="cards">${set.items.map((it) => holidayCard(set.season, it)).join("")}${set.season === "halloween" || set.season === "christmas" ? `<div class="card together">${D.picture({ ...(set.season === "halloween" ? { hat: "pumpkin", frame: "spooky", gear: ["glow-eyes"], band: "#C9661C" } : { hat: "beanie", frame: "lights", gear: ["xmas-scarf"], band: "jade" }), size: 150, seed: "ht" + ++seedN })}<div class="name">The set, worn</div></div>` : ""}</div>`).join("");
const shop1 = () => `<h1>Supply Depot <span>frames and bandanas</span></h1>${marks()}`
  + sec("Picture frames", "at 112 and 48 px", [["rope", "standard"], ["bamboo", "rare"], ["brass", "unique", "14 of 250"], ["woodland", "rare"]].map(([k, g, run]) => card(pics({ frame: k }), `${D.FRAMES[k].name} frame`, g, { run })).join(""))
  + sec("Bandanas, solid", "fully colored; the band line is a tint of the color", D.SOLIDS.map((c) => card(pics({ band: c.id }), `${c.name} bandana`, "standard")).join(""))
  + sec("Bandanas, patterned", "with the cloth", [["woodland", "standard"], ["tiger", "rare"], ["stars", "rare"], ["night", "rare"]].map(([k, g]) => card(pics({ band: k }) + `<span class="sw">${D.swatch(k, { w: 36, h: 36 })}</span>`, `${D.FABRICS[k].name} bandana`, g)).join(""));
const shop2 = () => `<h1>Supply Depot <span>headgear and the face</span></h1>`
  + sec("Headgear", "set high, so the bandana shows beneath", [["boonie", "rare"], ["cap", "standard"], ["headphones", "rare"]].map(([k, g]) => card(pics({ hat: k, band: "#3E8E4F" }), D.HEADGEAR[k].name, g)).join(""))
  + sec("Face", "face paint shows in lists too; the rest on large pictures only", [["aviators", "rare"], ["round", "rare"], ["monocle-brass", "unique", "41 of 500"], ["monocle-silver", "rare"], ["paint-olive", "standard"], ["paint-ochre", "standard"], ["paint-blue", "standard"], ["grass", "standard"], ["toothpick", "standard"]].map(([k, g, run]) => card(pics({ gear: [k] }), D.GEAR[k].name, g, { run })).join(""));
const shop3 = () => `<h1>Supply Depot <span>the neck, the back and camp flags</span></h1>`
  + sec("At the neck", "large pictures only", [["tags", "standard"], ["compass", "rare"], ["scarf", "standard"], ["shemagh", "rare"]].map(([k, g]) => card(pics({ gear: [k] }), D.GEAR[k].name, g)).join(""))
  + sec("On the back", "large pictures only", [["strap-olive", "standard"], ["strap-coyote", "standard"], ["antenna-whip", "rare"], ["antenna-pennant", "rare"]].map(([k, g]) => card(pics({ gear: [k] }), D.GEAR[k].name, g)).join(""))
  + sec("Camp flags", "behind the picture, large pictures only", [["flag-green", "rare"], ["flag-red", "rare"], ["flag-blue", "rare"]].map(([k, g]) => card(pics({ gear: [k] }), D.GEAR[k].name, g)).join(""));
const shop4 = () => `<h1>Supply Depot <span>backgrounds, cursors and nameplates</span></h1>`
  + sec("Backgrounds", "behind the typing test", [["jungle", "rare"], ["topo", "standard"], ["radio", "rare"], ["camp", "rare"], ["rain", "standard"]].map(([k, g]) => card(`<span class="bg">${D.backgroundSvg(k, { w: 220 })}<span class="over">the quiet river runs</span></span>`, D.BACKGROUNDS[k].name, g, { span: 2 })).join(""))
  + sec("Cursors", "", [["brass", "standard"], ["tracer", "rare"], ["ember", "rare"], ["needle", "standard"]].map(([k, g]) => card(vbSet(D.cursorSvg(k), "0 0 360 50").replace('width="100%" height="100%"', 'width="360" height="50"'), D.CURSORS[k], g, { span: 2 })).join(""))
  + sec("Nameplates", "", [["stencil", "Stencil nameplate", "standard"], ["brass", "Brass plate nameplate", "rare"]].map(([k, n, g]) => card(D.nameplateSvg(k), n, g, { span: 2 })).join(""));
const shop5 = () => {
  const cols = Object.keys(D.EFFECT_COLORS);
  const scout = D.RANKS.find((r) => r.id === "scout");
  const trade = `<div class="card s2 trade"><div class="art">${D.picture({ band: "night", size: 112, seed: "tp" })}</div><div class="meta"><div class="tag">Trading Post</div><div class="name">Night bandana</div><div class="row">${gradeTag("rare")}</div><div class="wants">Wants: Brass frame or 300 coins</div><div class="who">${D.insigniaSvg(scout, { size: 16, inline: true })}<span><span class="rk">Scout</span> BrassKestrel482</span></div></div></div>`;
  return `<h1>Supply Depot <span>personal best effects and the Trading Post</span></h1>`
    + sec("Signal flares", "earned by feats", cols.map((c) => card(`<span class="eff">${D.flareSvg({ color: c, w: 190 })}</span>`, `Signal flare, ${D.EFFECT_COLORS[c].name.toLowerCase()}`, "revolutionary")).join(""))
    + sec("Smoke screens", "", cols.map((c) => card(`<span class="eff">${D.smokeSvg({ color: c, w: 190 })}</span>`, `Smoke screen, ${D.EFFECT_COLORS[c].name.toLowerCase()}`, "rare")).join(""))
    + sec("Trading Post", "", trade);
};
const together = () => `<h1>Everything together <span>at most four pieces of gear, plus frame, bandana and patch</span></h1>
  <p class="lead">At 160 px with all gear, as on a profile or the Trading Post; at 48 px as in a list, which keeps the frame, the hat, face paint and the patch.</p>
  <div class="combos">${D.COMBOS.map((o, k) => `<div class="combo">${D.picture({ ...o, size: 160, seed: "c" + k })}${D.picture({ ...o, size: 48, list: true, seed: "cs" + k })}<p>${o.label}</p></div>`).join("")}
  ${[{ frame: "lights", band: "jade", hat: "beanie", gear: ["xmas-scarf"], rank: "lookout", label: "Christmas: string lights, knit beanie, holiday scarf, Lookout patch" },
    { frame: "spooky", band: "#C9661C", hat: "pumpkin", gear: ["glow-eyes"], rank: "squad-leader", label: "Halloween: spooky frame, jack-o'-lantern, glowing eyes, Squad Leader patch" },
    { frame: "marigold", band: "#8350C8", gear: ["papel", "rose"], face: "calm", rank: "commander", label: "Marigold frame, papel picado, a rose, Commander patch" }].map((o, k) => `<div class="combo">${D.picture({ ...o, size: 160, seed: "ch" + k })}${D.picture({ ...o, size: 48, list: true, seed: "chs" + k })}<p>${o.label}</p></div>`).join("")}</div>`;
const marks = () => `<div class="marks">${Object.keys(D.GRADES).map((g) => `<span class="gm">${D.gradeSvg(g, 16)}${D.GRADES[g].name}<small>${D.GRADES[g].price ? `${D.coinSvg(14)} ${D.GRADES[g].price}` : "Earned, not sold"}</small></span>`).join("")}<span class="big">${D.coinSvg(40)}${D.coinSvg(20)}${D.coinSvg(14)}</span></div>`;

/* ---- release round: glasses, headphones, face and body ---------- */
const big = (o, s) => D.picture({ ...o, size: s, seed: "r" + ++seedN });
const compareRow = (rows) => `<div class="cmp">${rows.map(([o, l]) => `<div class="cmpc">${big(o, 160)}${big(o, 48)}<p>${l}</p></div>`).join("")}</div>`;
const zoomed = (o, label, vb) => `<div class="close"><svg viewBox="${vb}" width="520" height="${Math.round(520 * +vb.split(" ")[3] / +vb.split(" ")[2])}">${D.picture({ ...o, size: 10, seed: "z" + ++seedN }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg><p>${label}</p></div>`;
const glassesPhones = () => `<h1>Glasses and headphones <span>redrawn</span></h1>
  <p class="lead">Glasses: one lens shape, used twice, as a real pair. The far lens is the same lens turned a little with the face (0.86 across). Headphones: ink shapes parted by paper lines, as the mark is drawn, with one accent color. The band arches over the crown, the near cup sits on the ear with its cushion ring showing, and the far cup peeks past the crown.</p>
  <h3>Glasses <span>at 160 and 48 px, beside the plain mark</span></h3>
  ${compareRow([[{}, "The plain mark"], [{ gear: ["aviators"] }, "Aviators"], [{ gear: ["round"] }, "Round field glasses"], [{ gear: ["aviators"], band: "rust" }, "Aviators, rust bandana"]])}
  <div class="closes">${zoomed({ gear: ["aviators"] }, "Aviators, close up", "326 120 100 60")}${zoomed({ gear: ["round"] }, "Round field glasses, close up", "326 120 100 60")}</div>
  <h3>Headphones <span>at 160 and 48 px, beside the plain mark</span></h3>
  ${compareRow([[{}, "The plain mark"], [{ hat: "headphones" }, "Studio headphones"], [{ hat: "headset" }, "Field headset with a boom mic"], [{ hat: "headphones", band: "jade", gear: ["aviators"] }, "Studio headphones with aviators"]])}
  <div class="closes">${zoomed({ hat: "headphones" }, "Studio headphones, close up", "254 24 176 120")}${zoomed({ hat: "headset" }, "Field headset, close up", "254 24 176 120")}</div>
  ${sec("In the shop", "", card(pics({ gear: ["aviators"] }), "Aviators", "rare") + card(pics({ gear: ["round"] }), "Round field glasses", "rare") + card(pics({ hat: "headphones" }), "Studio headphones", "rare") + card(pics({ hat: "headset" }), "Field headset", "rare"))}`;
const DETAIL_GRADES = { "tattoo-key": "rare", "tattoo-star": "standard", "tattoo-leaf": "standard", "scar-brow": "standard", "scar-cheek": "standard", "beard-short": "standard", "beard-full": "rare", goatee: "standard", "mustache-handlebar": "rare", "mustache-field": "standard", "mustache-thin": "standard", sideburns: "standard" };
const faceBody = () => {
  const byKind = D.DETAIL_KINDS.map((kind) => sec(kind === "Beard" ? "Beards and goatees" : kind === "Sideburns" ? "Sideburns" : kind + "s", "",
    Object.entries(D.DETAILS).filter(([, d]) => d.kind === kind).map(([k, d]) => card(pics({ details: [k] }), d.name, DETAIL_GRADES[k])).join(""))).join("");
  const strip = ["Tattoo", "Scar", "Beard", "Mustache", "Sideburns"].map((s, i) => { const key = ["tattoo-key", "scar-brow", "beard-full", null, "sideburns"][i]; return `<div class="slot${key ? "" : " empty"}"><div class="sbox">${key ? vbSet(D.picture({ details: [key], seed: "fb" + ++seedN }), key.startsWith("tattoo") ? "270 180 72 72" : key === "scar-brow" ? "350 116 70 70" : key === "sideburns" ? "310 140 70 70" : "330 170 90 90") : ""}</div><div class="sl">${s}</div></div>`; }).join("");
  return `<h1>Face and body <span>a new slot group</span></h1>
  <p class="lead">Tattoos, scars, beards, mustaches and sideburns are part of the look, not gear: they never count toward the four pieces, and like face paint they show in list pictures too. Wear one of each kind at once.</p>
  <div class="fbrow"><div class="fbstrip">${strip}</div><div class="fbmeter">${big({ frame: "rope", band: "olive", hat: "boonie", gear: ["round", "tags", "strap-olive"], details: ["beard-full", "scar-brow", "tattoo-key"], rank: "scout" }, 150)}<div><b>Gear 4 of 4</b><span>Boonie hat, round field glasses, dog tags, pack strap.</span><b>Face and body, not counted</b><span>Full beard, brow scar, key cap tattoo.</span></div></div></div>
  ${byKind}`;
};
const CHARS = [["gorilla", "Gorilla"], ["gorilla-female", "Gorilla, female"], ["gorilla-female-tuft", "Female, with a tuft"], ["chimpanzee", "Chimpanzee"], ["orangutan", "Orangutan"], ["orangutan-flanged", "Orangutan, flanged"], ["mandrill", "Mandrill"]];
const COLS = [[[], "Plain"], [["tattoo-star"], "Star tattoo"], [["scar-brow"], "Brow scar"], [["scar-cheek"], "Cheek scar"], [["beard-short"], "Short beard"], [["beard-full"], "Full beard"], [["goatee"], "Goatee"], [["mustache-handlebar"], "Handlebar"], [["mustache-field"], "Field"], [["mustache-thin"], "Thin"], [["sideburns"], "Sideburns"]];
const characters = () => `<h1>Face and body on every character <span>each detail moves with that head's eye, cheek or mouth</span></h1>
  <div class="cgrid"><div></div>${COLS.map(([, l]) => `<div class="ch">${l}</div>`).join("")}<div class="ch">Aviators</div>
  ${CHARS.map(([w, l]) => `<div class="rh">${l}</div>${COLS.map(([d]) => charPicture({ who: w, details: d, size: 88, seed: "cg" + ++seedN })).join("")}${charPicture({ who: w, gear: ["aviators"], size: 88, seed: "cg" + ++seedN })}`).join("")}</div>
  <h3>Together, at 160 and 48 px</h3>
  <div class="cmp">${[
    [{ who: "gorilla-female", band: "#C94C78", frame: "bamboo", details: ["tattoo-leaf", "scar-cheek"], gear: ["round"], rank: "lookout" }, "Female: leaf tattoo, cheek scar, round glasses"],
    [{ who: "chimpanzee", band: "#2F6FD0", frame: "rope", details: ["goatee", "mustache-handlebar"], gear: ["aviators"], rank: "fighter" }, "Chimpanzee: goatee and handlebar, aviators"],
    [{ who: "orangutan-flanged", frame: "brass", details: ["beard-short", "scar-brow"], rank: "commander" }, "Flanged orangutan: short beard, brow scar"],
    [{ who: "mandrill", band: "#1F8585", frame: "woodland", details: ["beard-full", "tattoo-key"], rank: "legend" }, "Mandrill: full beard, key cap tattoo"],
  ].map(([o, l]) => `<div class="cmpc">${charPicture({ ...o, size: 160, seed: "ct" + ++seedN })}${charPicture({ ...o, size: 48, list: true, seed: "ct" + ++seedN })}<p>${l}</p></div>`).join("")}</div>`;

const LIST = [
  ["sheet-01-glasses", glassesSheet],
  ["sheet-02-inventory-phone", phoneSheet],
  ["sheet-03-inventory-computer", deskSheet],
  ["sheet-04-holidays", () => holidaySheet(D.HOLIDAY_SETS.slice(0, 4), true)],
  ["sheet-05-holidays-more", () => holidaySheet(D.HOLIDAY_SETS.slice(4), false)],
  ["sheet-06-shop-frames-bandanas", shop1],
  ["sheet-07-shop-headgear-face", shop2],
  ["sheet-08-shop-neck-back-flags", shop3],
  ["sheet-09-shop-backgrounds-cursors-nameplates", shop4],
  ["sheet-10-shop-effects-trading-post", shop5],
  ["sheet-11-everything-together", together],
  ["sheet-12-glasses-headphones", glassesPhones],
  ["sheet-13-face-and-body", faceBody],
  ["sheet-14-face-and-body-characters", characters],
];

const css = `
@font-face{font-family:Iosevka;src:url(${FONT}) format("woff2")}
*{box-sizing:border-box} html,body{margin:0;background:var(--paper)}
body{font-family:Inter,system-ui,sans-serif;color:var(--ink);width:1200px;padding:28px 32px 36px}
h1{margin:0 0 6px;font:650 24px Inter;letter-spacing:-.01em} h1 span{font-weight:400;color:var(--muted);font-size:15px;margin-left:8px}
.lead{margin:4px 0 14px;color:var(--muted);font-size:14px;line-height:1.5;max-width:900px}
h3{margin:22px 0 10px;font:600 15px Inter} h3 span{font-weight:400;color:var(--muted);font-size:13px;margin-left:8px}
.cards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.card{--disc:var(--paper);background:var(--panel);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}
.card.s2{grid-column:span 2}
.art{display:flex;align-items:center;justify-content:center;min-height:116px;gap:8px;position:relative}
.pair{display:flex;align-items:flex-end;gap:6px} svg{display:block}
.sw{position:absolute;top:0;right:0}
.name{font-size:13.5px;font-weight:550}
.run{font-size:12px;color:var(--ink);font-variant-numeric:tabular-nums}
.season{font-size:11.5px;color:var(--muted)}
.row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 6px;margin-top:2px;font-size:12px;color:var(--muted)}
.grade{display:flex;align-items:center;gap:5px;white-space:nowrap}
.price{display:flex;align-items:center;gap:4px;color:var(--ink);white-space:nowrap} .price b{font-weight:600;font-variant-numeric:tabular-nums} .price.earned{color:var(--muted)}
.eff svg{width:100%;height:auto}
.bg{position:relative;display:block;border-radius:8px;overflow:hidden;line-height:0;border:1px solid var(--line)}
.bg .over{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font:15px/1 Iosevka,monospace;color:var(--ink)}
.trade{flex-direction:row;align-items:center;gap:16px} .trade .art{min-height:0} .trade .meta{display:flex;flex-direction:column;gap:6px;flex:1}
.tag{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em} .wants{font-size:13px} .who{display:flex;align-items:center;gap:6px;font-size:13px} .rk{color:var(--muted)}
.marks{display:flex;gap:18px;align-items:center;margin:12px 0 0;padding:10px 12px;background:var(--panel);border-radius:12px;font-size:13px;flex-wrap:wrap}
.gm{display:flex;align-items:center;gap:6px} .gm small{display:flex;align-items:center;gap:3px;color:var(--muted);font-size:12px;margin-left:2px} .big{margin-left:auto;display:flex;align-items:center;gap:8px}
.combos{display:grid;grid-template-columns:repeat(3,1fr);gap:22px 18px}
.combo{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap;--disc:var(--panel)} .combo p{margin:0;width:100%;font-size:12.5px;color:var(--muted);line-height:1.4}
.together{align-items:center;justify-content:center;--disc:var(--paper)}
/* glasses */
.gl{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;--disc:var(--panel)} .glrow{display:flex;flex-direction:column;align-items:flex-start;gap:6px;background:var(--wash);border-radius:14px;padding:10px}
.glrow p{margin:0;font-size:12.5px;color:var(--muted)}
.closes{display:flex;gap:16px;margin-top:16px;--disc:var(--panel)} .close{background:var(--wash);border-radius:14px;padding:10px;overflow:hidden} .close p{margin:6px 2px 0;font-size:12.5px;color:var(--muted)}
/* phones */
.phones{display:flex;gap:40px;justify-content:center;margin-top:8px} .phones.one{justify-content:flex-start;padding-left:58px;margin-top:28px;align-items:flex-start}
.phone{width:406px;height:860px;border-radius:58px;padding:8px;background:#0B0B0B;box-shadow:0 0 0 1px #3a3a3a, 0 20px 50px rgba(0,0,0,.18);flex:none}
.screen{position:relative;width:390px;height:844px;border-radius:50px;overflow:hidden;background:var(--paper);--disc:var(--panel)}
.status{height:50px;display:flex;align-items:center;justify-content:space-between;padding:6px 32px 0;font-size:15px} .sb{display:flex;gap:4px} .sb i{display:block;width:17px;height:10px;border-radius:3px;background:var(--ink);opacity:.85}
.pnav{display:flex;align-items:flex-end;justify-content:space-between;padding:6px 20px 8px} .pnav h1{font:700 32px Inter;margin:0;letter-spacing:-.02em} .bal{display:flex;align-items:center;gap:5px;font-size:14px;color:var(--muted)} .bal b{color:var(--ink);font-weight:600}
.link,.done{color:#1F8585;font-size:16px;font-weight:550}
.kitbar{display:flex;gap:8px;padding:4px 16px 10px} .kchip{padding:7px 13px;border-radius:999px;background:var(--panel);font-size:14px;font-weight:550;color:var(--muted)} .kchip.on{background:var(--ink);color:var(--paper)} .kchip.add{display:flex;align-items:center;padding:7px 10px}
.stage{display:flex;justify-content:space-between;align-items:flex-start;padding:4px 14px 0;gap:6px}
.scol{display:flex;flex-direction:column;gap:6px}
.slot{width:56px;display:flex;flex-direction:column;align-items:center;gap:3px}
.sbox{position:relative;width:54px;height:54px;border-radius:14px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;padding:3px}
.sbox svg{width:100%;height:100%}
.slot.empty .sbox{background:transparent;box-shadow:inset 0 0 0 1.5px var(--line);border:0;background-image:repeating-linear-gradient(135deg,transparent 0 6px,var(--wash) 6px 7px)}
.slot.sel .sbox{box-shadow:inset 0 0 0 2px var(--ink)}
.sg{position:absolute;right:3px;top:3px;line-height:0;background:var(--paper);border-radius:4px;padding:1px}
.sl{font-size:10.5px;color:var(--muted);letter-spacing:.01em}
.hero{position:relative;display:flex;flex-direction:column;align-items:center;flex:1;padding-top:10px}
.halo-bg{position:absolute;top:18px;left:50%;width:190px;height:190px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,var(--wash) 0,var(--wash) 55%,transparent 72%)}
.hero>svg{position:relative}
.meter{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);margin-top:2px} .pips{display:flex;gap:3px} .pips i{display:block;width:14px;height:5px;border-radius:3px;background:var(--line)} .pips i.on{background:var(--ink)}
.effslot{margin-top:12px} .effslot .slot{width:120px} .effslot .sbox{width:120px;height:60px}
.pstrip{margin:12px 16px 0;display:flex;flex-direction:column;gap:8px}
.pbg{position:relative;border-radius:12px;overflow:hidden;line-height:0;box-shadow:inset 0 0 0 1px var(--line)} .pbg>svg{width:100%;height:110px} .pline{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);height:34px;padding:0 10px} .pline svg{height:100%;width:auto}
.pplate svg{height:30px;width:auto}
.pbtn{margin:12px 16px 0;padding:13px 16px;border-radius:14px;background:var(--ink);color:var(--paper);font-weight:600;font-size:15px;display:flex;justify-content:space-between;align-items:center} .pbtn small{font-weight:400;opacity:.7}
.home{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:134px;height:5px;border-radius:3px;background:var(--ink);opacity:.85}
.dim{height:170px;display:flex;justify-content:center;align-items:flex-start;padding-top:4px;opacity:.45}
.sheet{position:absolute;left:0;right:0;top:150px;bottom:0;background:var(--raised);border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.12);padding:6px 14px}
.grab{width:38px;height:5px;border-radius:3px;background:var(--line);margin:2px auto 8px}
.shead{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px} .shead h2{margin:0;font:700 22px Inter}
.chips{display:flex;flex-wrap:wrap;gap:6px} .chips.scroll{flex-wrap:nowrap;overflow:hidden;margin-right:-14px}
.chip{padding:6px 11px;border-radius:999px;background:var(--panel);font-size:13px;color:var(--muted);white-space:nowrap} .chip.on{background:var(--ink);color:var(--paper);font-weight:550}
.count{font-size:12px;color:var(--muted);margin:10px 0 8px}
.grid{display:grid;gap:10px 8px} .grid.g4{grid-template-columns:repeat(4,1fr)} .grid.g4d{grid-template-columns:repeat(4,1fr)}
.tile{display:flex;flex-direction:column;gap:4px;min-width:0}
.tbox{position:relative;aspect-ratio:1;border-radius:14px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;padding:4px} .tbox svg{width:100%;height:100%}
.tile.worn .tbox{box-shadow:inset 0 0 0 2px var(--ink)}
.tg{position:absolute;right:4px;top:4px;line-height:0;background:var(--paper);border-radius:4px;padding:1px}
.wb{position:absolute;left:4px;bottom:4px;width:18px;height:18px;border-radius:50%;background:var(--ink);color:var(--paper);display:flex;align-items:center;justify-content:center}
.tn{font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lead{font-size:14px}
.phone .lead{margin:0 20px 12px}
.kits{display:flex;flex-direction:column;gap:10px;padding:0 16px}
.kit{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:var(--panel);--disc:var(--paper)} .kit.on{box-shadow:inset 0 0 0 2px var(--ink)}
.kt{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0} .kt b{font-size:15px} .kt span{font-size:12px;color:var(--muted);line-height:1.35}
.wear{padding:7px 14px;border-radius:999px;background:var(--ink);color:var(--paper);font-size:13px;font-weight:600;display:flex;align-items:center;gap:4px} .kit.on .wear{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.kit.new{justify-content:center;gap:8px;color:var(--muted);background:transparent;box-shadow:inset 0 0 0 1.5px var(--line);padding:16px} .kit.new b{font-weight:550;font-size:14px}
.notes{max-width:440px;padding-top:10px} .notes h3{margin-top:0} .notes ul{margin:0;padding-left:18px;color:var(--muted);font-size:14px;line-height:1.7}
/* desktop */
.dwrap{width:1152px;height:720px;margin-top:8px;border-radius:14px;overflow:hidden;box-shadow:0 0 0 1px var(--line),0 14px 40px rgba(0,0,0,.12)}
.desk{width:1440px;height:900px;transform:scale(.8);transform-origin:0 0;background:var(--paper);display:flex;flex-direction:column;--disc:var(--panel)}
.dtop{height:60px;display:flex;align-items:center;gap:32px;padding:0 28px;border-bottom:1px solid var(--line)} .wm{font-weight:700;font-size:17px} .dnav{display:flex;gap:22px;color:var(--muted);font-size:14.5px} .dnav .on{color:var(--ink);font-weight:600} .dtop .bal{margin-left:auto}
.dbody{flex:1;display:grid;grid-template-columns:260px 1fr 470px;min-height:0}
.dkits{border-right:1px solid var(--line);padding:22px 16px;display:flex;flex-direction:column;gap:8px} .dkits h2,.dcache h2{margin:0 0 6px;font:700 20px Inter}
.dkit{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;--disc:var(--paper)} .dkit.on{background:var(--panel)} .dkit div{display:flex;flex-direction:column;gap:2px} .dkit b{font-size:14px;font-weight:600} .dkit span{font-size:12px;color:var(--muted)}
.dkit.new{color:var(--muted);box-shadow:inset 0 0 0 1.5px var(--line);justify-content:center;margin-top:6px} .dkit.new b{font-weight:550}
.dstage{padding:22px 28px;display:flex;flex-direction:column;min-width:0} .dhead{display:flex;align-items:baseline;gap:12px} .dhead h1{font:700 28px Inter;margin:0} .dhead span{color:var(--muted);font-size:15px}
.dstage .stage{padding:6px 10px 0;width:100%;max-width:700px;margin:0 auto} .dstage .slot{width:76px} .dstage .sbox{width:72px;height:72px;border-radius:18px} .dstage .scol{gap:10px} .dstage .sl{font-size:12px}
.dstage .halo-bg{width:340px;height:340px} .dstage .effslot .slot{width:170px} .dstage .effslot .sbox{width:170px;height:72px}
.dstage .pstrip{flex-direction:row;align-items:center;margin:14px 0 0;gap:16px} .dstage .pbg{flex:1} .dstage .pbg>svg{height:96px} .dstage .pplate svg{height:34px}
.dcache{border-left:1px solid var(--line);padding:22px 20px;background:var(--wash);overflow:hidden} .dcache .chips{margin-bottom:14px} .dcache .tbox{background:var(--paper)}
.cap{margin-top:26px}
.hair{fill:var(--hair,var(--ink-c))}
.cmp{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;--disc:var(--panel)} .cmpc{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap;background:var(--wash);border-radius:14px;padding:10px} .cmpc p{margin:0;width:100%;font-size:12.5px;color:var(--muted)}
.closes .close svg{display:block}
.fbrow{display:flex;gap:28px;align-items:center;margin:6px 0 4px} .fbstrip{display:flex;gap:10px} .fbstrip .slot{width:64px} .fbstrip .sbox{width:62px;height:62px}
.fbmeter{display:flex;gap:14px;align-items:center;--disc:var(--panel)} .fbmeter div{display:flex;flex-direction:column;gap:3px;font-size:13px} .fbmeter span{color:var(--muted);margin-bottom:6px}
.cgrid{display:grid;grid-template-columns:96px repeat(12,88px);gap:2px 0;align-items:center;margin-top:10px;--disc:var(--panel)} .ch{font-size:11px;color:var(--muted);text-align:center} .rh{font-size:12px;color:var(--ink);padding-right:6px}
`;

mkdirSync(SHEETS, { recursive: true });
const { chromium } = require("playwright");
const browser = await chromium.launch();
const out = [];
for (const [name, fn] of LIST) {
  if (only && !name.includes(only)) continue;
  for (const theme of ["light", "dark"]) {
    const t = THEMES[theme];
    const vars = Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(";");
    const html = `<!doctype html><meta charset="utf-8"><title>${name}</title><style>:root{${vars}} ${css}</style>${D.STYLE.replace("svg {", ":root svg {")}<body>${fn()}</body>`;
    const file = `${name}${theme === "dark" ? "-dark" : ""}`;
    writeFileSync(join(SHEETS, file + ".html"), html);
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
    await page.goto("file://" + join(SHEETS, file + ".html"));
    await page.waitForTimeout(300);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    await page.screenshot({ path: join(SHEETS, file + ".png"), fullPage: true });
    await page.close();
    out.push(`${file}.png ${w}x${h}${h > 2400 || w > 1200 ? "  TOO BIG" : ""}`);
  }
}
await browser.close();
console.log(out.join("\n"));
