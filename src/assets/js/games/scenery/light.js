/* The light on the Fireworks game's ground (the owner, December 23, 2026:
   "world class/best in class backgrounds/houses etc"): what color a thing is
   at an hour, in a season, in the weather, and how far off it stands.

   A thing has one color of its own, its paint. The hour multiplies it, and
   the air between lays haze over it. The same paint without the hour is what
   a burst shines on (engine.js), so a red roof is red under a white shell
   and dark under a green one, as it would be.

   The hours follow the camp at the foot of the page (plans/footer.md). */
export const rgb = (h) => (Array.isArray(h) ? h : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return a.map((v, i) => v + (b[i] - v) * t); };
export const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")},${a})`;

/* The most dots to a pixel any stage is drawn at (sharp.js, engine.js). It
   stands here, where every painter already looks, so that a page with a
   scene and no game asks for no file more. */
export const MOST = 3;

/* sky top, middle, and low; the haze; what it does to paint; how lit the
   windows are; the stars. */
export const HOURS = Object.freeze({
  night: { sky: ["#060b1c", "#101a3a", "#283463"], haze: "#22305c", on: [0.25, 0.3, 0.5], lamps: 1, stars: 1 },
  dusk: { sky: ["#141f4b", "#4c4a8c", "#d07f86"], haze: "#5a5288", on: [0.5, 0.45, 0.66], lamps: 0.9, stars: 0.35 },
  dawn: { sky: ["#4a6aa8", "#c99fae", "#ffd9a0"], haze: "#b79aae", on: [0.84, 0.74, 0.76], lamps: 0.35, stars: 0 },
  day: { sky: ["#6fb4de", "#a9d6ea", "#eef4e6"], haze: "#bfd8e2", on: [1, 1, 0.98], lamps: 0, stars: 0 },
});
const WET = { rain: 0.42, snow: 0.22, fog: 0.4 };
export const SEASONS = Object.freeze({
  spring: { leaf: ["#e59fb4", "#f6cfd8"], grass: ["#5f8f45", "#86b25a"] }, summer: { leaf: ["#3f7a3e", "#6aa04e"], grass: ["#4f8140", "#7aa851"] },
  fall: { leaf: ["#c4602a", "#eaa03c"], grass: ["#86733a", "#b09a50"] }, winter: { leaf: null, grass: ["#c9d6e4", "#eef4f9"] },
});

/* The painter's colors at a moment. `far` is 0 at the front and 1 at the
   sky's edge. bare: the paint alone, for a burst to light. */
/* `own`: a world's own hours, in the form of HOURS. */
export function lightOf({ hour = "night", season = "summer", weather = "clear", own = null } = {}) {
  const H = own ? own[hour] || own.night : HOURS[hour], gray = WET[weather] || 0, dull = mix("#1a2036", "#c4ccd2", hour === "night" ? 0.08 : hour === "dusk" ? 0.4 : 1);
  const sky = H.sky.map((c) => mix(c, dull, gray)), haze = mix(H.haze, dull, gray), on = H.on.map((v) => v * (1 - gray * 0.2));
  return {
    hour, season, weather, sky, haze, on, lamps: Math.max(H.lamps, gray * 0.7), stars: H.stars * (gray ? 0.12 : 1), leaf: SEASONS[season].leaf, grass: SEASONS[season].grass, snow: season === "winter",
    night: hour === "night" || hour === "dusk",
    paint: (c, far = 0, bare = false) => { c = rgb(c); if (bare) return c.map((v) => v * (1 - far * 0.75)); return mix(c.map((v, i) => v * on[i]), haze, far * (weather === "fog" ? 1 : 0.86) + (weather === "fog" ? 0.12 : 0)); },
  };
}
