/* The worlds that can be typed in World by World, in the order they are
   offered: the name of each, how many lines it has, and its file, which is
   fetched when it is wanted (worlds.js). Written by art/worlds/index.mjs; do not edit by hand. */
export const NAMES = Object.freeze({ sun: "The Sun", mercury: "Mercury", venus: "Venus", earth: "Earth", moon: "The Moon", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn", uranus: "Uranus", neptune: "Neptune", pluto: "Pluto" });
export const COUNTS = Object.freeze({ sun: 10, mercury: 10, venus: 10, earth: 10, moon: 10, mars: 10, jupiter: 10, saturn: 10, uranus: 10, neptune: 10, pluto: 10 });
export const FILES = Object.freeze({
  sun: () => import("./worlds/sun.js"),
  mercury: () => import("./worlds/mercury.js"),
  venus: () => import("./worlds/venus.js"),
  earth: () => import("./worlds/earth.js"),
  moon: () => import("./worlds/moon.js"),
  mars: () => import("./worlds/mars.js"),
  jupiter: () => import("./worlds/jupiter.js"),
  saturn: () => import("./worlds/saturn.js"),
  uranus: () => import("./worlds/uranus.js"),
  neptune: () => import("./worlds/neptune.js"),
  pluto: () => import("./worlds/pluto.js"),
});
