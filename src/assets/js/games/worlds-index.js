/* The worlds that can be typed in World by World, in the order they are
   offered: the name of each, how many lines it has, and its file, which is
   fetched when it is wanted (worlds.js). Written by art/worlds/index.mjs; do not edit by hand. */
export const NAMES = Object.freeze({ sun: "The Sun", moon: "The Moon", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn" });
export const COUNTS = Object.freeze({ sun: 10, moon: 10, mars: 10, jupiter: 10, saturn: 10 });
export const FILES = Object.freeze({
  sun: () => import("./worlds/sun.js"),
  moon: () => import("./worlds/moon.js"),
  mars: () => import("./worlds/mars.js"),
  jupiter: () => import("./worlds/jupiter.js"),
  saturn: () => import("./worlds/saturn.js"),
});
