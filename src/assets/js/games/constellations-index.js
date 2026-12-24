/* The constellations that can be typed in Star by Star, in the order they are
   offered: how many stars each has, and its file, which holds its story and
   its picture and is fetched when it is wanted (constellations-figures.js).
   LONG is the lines that take the most room, and LONG_NEXT the same of those
   that can stand second. Written by art/constellations/index.mjs; do not edit by hand. */
export const COUNTS = Object.freeze({ Ori: 8, UMa: 17, Leo: 9, Cru: 5, Sco: 14, Lyr: 6, Cyg: 9, Del: 5, CMa: 8, Tau: 7, And: 6, Per: 11, Cas: 5, Peg: 8, Gem: 12, Aql: 8, CrB: 7, Ari: 4, Sgr: 8, Cen: 11 });
export const FILES = Object.freeze({
  Ori: () => import("./figures/ori.js"),
  UMa: () => import("./figures/uma.js"),
  Leo: () => import("./figures/leo.js"),
  Cru: () => import("./figures/cru.js"),
  Sco: () => import("./figures/sco.js"),
  Lyr: () => import("./figures/lyr.js"),
  Cyg: () => import("./figures/cyg.js"),
  Del: () => import("./figures/del.js"),
  CMa: () => import("./figures/cma.js"),
  Tau: () => import("./figures/tau.js"),
  And: () => import("./figures/and.js"),
  Per: () => import("./figures/per.js"),
  Cas: () => import("./figures/cas.js"),
  Peg: () => import("./figures/peg.js"),
  Gem: () => import("./figures/gem.js"),
  Aql: () => import("./figures/aql.js"),
  CrB: () => import("./figures/crb.js"),
  Ari: () => import("./figures/ari.js"),
  Sgr: () => import("./figures/sgr.js"),
  Cen: () => import("./figures/cen.js"),
});
export const LONG = Object.freeze([
  "In South America, guides saw it lean and said midnight was past.",
  "It stands almost upright when it is highest, and then it leans,"
]);
export const LONG_NEXT = Object.freeze([
  "In South America, guides saw it lean and said midnight was past.",
  "It stands almost upright when it is highest, and then it leans,"
]);
