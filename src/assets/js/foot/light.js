/* The light of the camp at the foot of the page (foot/camp.js;
   plans/footer.md): given an hour, a month, and a day, where the sun and
   the moon stand and what color everything is. No position is asked for and nothing is fetched:
   sunrise and sunset are those of the middle north, by the month. */
const RGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), HEX = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const blend = (a, b, t) => HEX(RGB(a).map((v, i) => v + (RGB(b)[i] - v) * t)), tint = (c, m) => HEX(RGB(c).map((v, i) => v * m[i]));
const lum = (h) => { const c = RGB(h).map((v) => ((v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const RISE = [7.4, 6.9, 6.2, 6.3, 5.6, 5.3, 5.5, 6, 6.6, 7.1, 6.8, 7.3], SET = [16.8, 17.5, 18.1, 19.7, 20.2, 20.6, 20.5, 19.9, 19, 18.2, 16.8, 16.5];

/* Six lights: sky top, middle, and low; the far range; the haze; and what
   the light does to a thing's own color. */
const SKY = {
  night: ["#0a1024", "#131d3f", "#25325f", "#1c2748", [.27, .33, .52]],
  first: ["#26356b", "#76689a", "#e2a08d", "#5a5784", [.55, .55, .72]],
  rise: ["#5f8fc4", "#f0b592", "#ffe0a6", "#a68ba2", [.95, .82, .76]],
  day: ["#58a5d8", "#9fd2ea", "#e4f3ee", "#8fb1c6", [1, 1, 1]],
  late: ["#5d93c9", "#cfcfc2", "#ffdca0", "#9c9aa8", [1, .92, .78]],
  set: ["#3b3f74", "#c65f78", "#ffb067", "#7d5a7f", [.84, .62, .62]],
  dusk: ["#141f4b", "#46488a", "#b9738f", "#3e4279", [.46, .46, .7]],
};
function skyAt(hour, rise, set) {
  const keys = [[0, "night"], [rise - 1.6, "night"], [rise - .7, "first"], [rise + .2, "rise"], [rise + 2, "day"], [set - 2.4, "day"], [set - 1, "late"], [set - .1, "set"], [set + .8, "dusk"], [set + 1.9, "night"], [24, "night"]];
  let i = 0; while (i < keys.length - 2 && hour >= keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], t = Math.min(1, Math.max(0, (hour - t0) / (t1 - t0 || 1)));
  return { a: SKY[a], b: SKY[b], t };
}
/* The moon's age as a share of its month: 0 is new, a half is full. */
const moonAge = (d) => { const a = ((d.getTime() / 864e5 - 10962.76) / 29.530588) % 1; return a < 0 ? a + 1 : a; };

const LAND = { winter: ["#e9f0f4", "#cfdce6", "#dfe9ef"], spring: ["#94b862", "#6c9449", "#a9c777"], summer: ["#86a94f", "#5c843c", "#9cbb60"], fall: ["#b39a52", "#86713a", "#c6ab61"] };
const LEAF = { winter: ["#6b5847", "#6b5847"], spring: ["#e7a9b8", "#f4cdd3"], summer: ["#5b8f45", "#79ab58"], fall: ["#cf6a2c", "#e79a3a"] };
export const seasonOf = (m, south) => ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall", "winter"][(m - 1 + (south ? 6 : 0)) % 12];

/* Every color of the scene as custom properties, and where things stand. */
export function campLight({ hour, month, weather, dark, page = "", fire, south, date }) {
  const m0 = (month - 1 + (south ? 6 : 0)) % 12, rise = RISE[m0], set = SET[m0], k = skyAt(hour, rise, set), season = seasonOf(month, south);
  const pick = (i) => blend(k.a[i], k.b[i], k.t), lit = k.a[4].map((v, i) => v + (k.b[4][i] - v) * k.t);
  const gray = { rain: .5, snow: .34, fog: .42, cloud: .3 }[weather] || 0, dim = dark ? .74 : 1;
  const bright = (lit[0] + lit[1] + lit[2]) / 3, veil = blend("#0e1428", "#c3ccd2", Math.min(1, Math.max(0, (bright - .3) / .7)));
  const sky = [0, 1, 2, 3].map((i) => tint(blend(pick(i), veil, gray), [dim, dim, dim]));
  const L = lit.map((v) => v * dim * (1 - gray * .28)), on = (c) => tint(c, L), up = up2(LAND[season], on), leaf = LEAF[season];
  /* The near ground carries the closing line, so it steps away from its
     words until they stand 5.5 to 1. */
  const pale = (lum(up[1]) + .05) ** 2 > .0564, say = pale ? "#17160f" : "#fff8ea", con = () => { const a = lum(say) + .05, b = lum(up[1]) + .05; return Math.max(a, b) / Math.min(a, b); };
  for (let i = 0; i < 30 && con() < 5.5; i++) up[1] = blend(up[1], pale ? "#ffffff" : "#000000", .05);
  const night = bright * dim < .62;
  const v = {
    "sky-1": sky[0], "sky-2": sky[1], "sky-3": sky[2], far: sky[3], "far-l": blend(sky[3], sky[2], .3), snowcap: on("#f3f7fa"),
    ridge: blend(on("#5f8d80"), sky[3], .5), "ridge-2": blend(on("#4a7a68"), sky[3], .24), tree: on("#2f5c48"), "tree-l": on("#437860"), "tree-n": on("#1f4335"),
    water: blend(on("#6fb0c8"), sky[2], .45), glint: blend(on("#ffffff"), sky[2], .3), land: up[0], "land-2": up[1], "land-l": up[2],
    leaf: on(leaf[0]), "leaf-l": on(leaf[1]), wood: on("#7c5236"), "wood-l": on("#b07f52"), "wood-d": on("#523322"), stone: on("#8d8b88"), "stone-l": on("#b3b0ab"),
    canvas: on("#d8a24a"), "canvas-l": on("#eec274"), "canvas-d": on("#a87530"), dark: on("#2c2430"), red: on("#c8372d"), cream: on("#fff3da"), teal: on("#1f8585"), brass: on("#cfa032"), iron: on("#4b4a55"), brown: on("#8a5a34"), fox: on("#d0662a"),
    cloud: blend(on("#ffffff"), sky[2], .25), "cloud-d": blend(on("#c9d3dc"), sky[1], .4),
    "f-1": "#d9482b", "f-2": "#f59a2e", "f-3": "#ffe9a8", lamp: night ? "#ffd982" : on("#ffe6ae"),
    glow: !fire ? 0 : ((night ? .95 : .5 - bright * .32) * (fire > 1 ? 1 : .8)).toFixed(2), stars: weather && !["clear", "wind"].includes(weather) ? 0 : Math.max(0, 1 - bright * 2.1).toFixed(2),
    /* The signs keep two woods, light by day and dark by night, so that
       their words stay plain at every hour and are never half lit. */
    plank: night ? "#4b3424" : "#e6c795", "plank-e": night ? "#2c1c12" : "#b98d56", "plank-h": night ? "#2a1b12" : "#5a3a24", word: night ? "#fff2da" : "#24160a", "word-h": "#fff2da", lantern: night ? "#e8791e" : "#ffd982", here: night ? "#ffe2a0" : "#2a1b12", "here-w": night ? "#24160a" : "#fff2da",
    say,
  };
  const span = set - rise, sun = (hour - rise) / span, moonHour = (hour + 24 - set - .4) % 24, nightSpan = 24 - span, moon = moonHour / nightSpan;
  /* A paint, lit by the hour, and faded by the air between (foot/paint.js).
     How far the lamps are lit follows the dark. */
  const paint = (c, far = 0) => blend(on(c), blend(sky[3], sky[2], .4), far * .86), lamps = Math.min(1, Math.max(0, (.86 - bright * (1 - gray * .28)) / .3));
  return { paint, lamps, leaf: season === "winter" ? null : leaf, snow: season === "winter", vars: v, edge: Math.abs(lum(sky[0]) - (/^#[0-9a-f]{6}$/i.test(page) ? lum(page) : dark ? .0056 : 1)) > .72, night, season, rise, set, sun: sun > -.06 && sun < 1.06 ? sun : null, moon: moon > 0 && moon < 1 ? moon : null, age: moonAge(date) };
}
const up2 = (a, on) => a.map(on);
/* The day's own weather: the same for everybody, chosen by the date and
   the season, and never the weather outside, which the site does not know. */
const ODDS = { winter: "clear snow snow cloud clear fog", spring: "clear rain cloud clear wind rain", summer: "clear clear cloud clear rain clear", fall: "clear wind fog cloud rain clear" };
export const dayNo = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
export const roll = (n, of) => { let x = (n + 1) * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) % of; };
export const weatherOf = (d, season) => ODDS[season].split(" ")[roll(dayNo(d), 6)];

/* The seasons turn over in the south. The browser's own time zone says
   enough to know, and it goes nowhere. */
const SOUTH = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea|Port_Moresby)|^Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Luanda|Blantyre)|^Indian\/(Mauritius|Reunion|Antananarivo)|^America\/(Sao_Paulo|Argentina|Buenos_Aires|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Lima|Bahia|Campo_Grande|Cuiaba|Porto_Velho)/;
export const inSouth = (zone) => SOUTH.test(String(zone || ""));

/* The day's wind, by its weather: how far what hangs is moved, how high the
   flag's wave is, how long the wave takes, and how fast the clouds go. */
const AIR = { clear: [1, .8, 2.4, 1], cloud: [1.2, 1, 2.1, .8], rain: [1.5, 1.15, 1.9, .7], snow: [.9, .75, 2.55, 1.1], fog: [.5, .5, 3.35, 1.5], wind: [2.4, 1.6, 1.3, .45] };
export const windOf = (weather) => { const [sw, fw, ft, cd] = AIR[weather] || AIR.clear; return { "--sw": sw, "--fw": fw, "--ft": `${ft}s`, "--cd": `${Math.round(160 * cd)}s` }; };
