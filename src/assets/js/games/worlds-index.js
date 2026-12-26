/* The worlds that can be typed in World by World, in the order they are
   offered: the name of each, how many lines it has, and its file, which is
   fetched when it is wanted (worlds.js). Written by art/worlds/index.mjs; do not edit by hand. */
export const NAMES = Object.freeze({ sun: "The Sun", mercury: "Mercury", venus: "Venus", earth: "Earth", moon: "The Moon", mars: "Mars", jupiter: "Jupiter", io: "Io", europa: "Europa", ganymede: "Ganymede", saturn: "Saturn", enceladus: "Enceladus", titan: "Titan", uranus: "Uranus", neptune: "Neptune", triton: "Triton", pluto: "Pluto", outward: "The long way out", seas: "The seas", craters: "The craters", heights: "The mountains", landings: "The landing places", poles: "The poles", farside: "The far side" });
export const COUNTS = Object.freeze({ sun: 10, mercury: 10, venus: 10, earth: 10, moon: 10, mars: 10, jupiter: 10, io: 10, europa: 10, ganymede: 10, saturn: 10, enceladus: 10, titan: 10, uranus: 10, neptune: 10, triton: 10, pluto: 10, outward: 12, seas: 10, craters: 10, heights: 10, landings: 10, poles: 10, farside: 10 });
export const FILES = Object.freeze({
  sun: () => import("./worlds/sun.js"),
  mercury: () => import("./worlds/mercury.js"),
  venus: () => import("./worlds/venus.js"),
  earth: () => import("./worlds/earth.js"),
  moon: () => import("./worlds/moon.js"),
  mars: () => import("./worlds/mars.js"),
  jupiter: () => import("./worlds/jupiter.js"),
  io: () => import("./worlds/io.js"),
  europa: () => import("./worlds/europa.js"),
  ganymede: () => import("./worlds/ganymede.js"),
  saturn: () => import("./worlds/saturn.js"),
  enceladus: () => import("./worlds/enceladus.js"),
  titan: () => import("./worlds/titan.js"),
  uranus: () => import("./worlds/uranus.js"),
  neptune: () => import("./worlds/neptune.js"),
  triton: () => import("./worlds/triton.js"),
  pluto: () => import("./worlds/pluto.js"),
  outward: () => import("./worlds/outward.js"),
  seas: () => import("./worlds/seas.js"),
  craters: () => import("./worlds/craters.js"),
  heights: () => import("./worlds/heights.js"),
  landings: () => import("./worlds/landings.js"),
  poles: () => import("./worlds/poles.js"),
  farside: () => import("./worlds/farside.js"),
});
