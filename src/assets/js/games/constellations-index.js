/* The constellations that can be typed in Star by Star, in the order they are
   offered: how many stars each has, and its file, which holds its story and
   its picture and is fetched when it is wanted (constellations-figures.js).
   LONG is the lines that take the most room, and LONG_NEXT the same of those
   that can stand second. Written by art/constellations/index.mjs; do not edit by hand. */
export const COUNTS = Object.freeze({ Ori: 8, UMa: 17, Leo: 9, Cru: 5, Sco: 14, Lyr: 6, Cyg: 9, Del: 5, CMa: 8, Tau: 7, And: 6, Per: 11, Cas: 5, Peg: 8, Gem: 12, Aql: 8, CrB: 7, Ari: 4, Sgr: 8, Cen: 11, Boo: 7, Vir: 12, Her: 14, Aur: 7, Dra: 14, UMi: 6, Cep: 5, Cet: 9, Aqr: 10, Car: 8, Psc: 16, Cnc: 5, Cap: 10, Lib: 6, Oph: 9, Ser: 12, CMi: 2, Com: 3, Tri: 3, Crv: 5 });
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
  Boo: () => import("./figures/boo.js"),
  Vir: () => import("./figures/vir.js"),
  Her: () => import("./figures/her.js"),
  Aur: () => import("./figures/aur.js"),
  Dra: () => import("./figures/dra.js"),
  UMi: () => import("./figures/umi.js"),
  Cep: () => import("./figures/cep.js"),
  Cet: () => import("./figures/cet.js"),
  Aqr: () => import("./figures/aqr.js"),
  Car: () => import("./figures/car.js"),
  Psc: () => import("./figures/psc.js"),
  Cnc: () => import("./figures/cnc.js"),
  Cap: () => import("./figures/cap.js"),
  Lib: () => import("./figures/lib.js"),
  Oph: () => import("./figures/oph.js"),
  Ser: () => import("./figures/ser.js"),
  CMi: () => import("./figures/cmi.js"),
  Com: () => import("./figures/com.js"),
  Tri: () => import("./figures/tri.js"),
  Crv: () => import("./figures/crv.js"),
});
export const LONG = Object.freeze([
  "The god Ammon made the king's daughter pay for her mother's words.",
  "In the second age came winter, and people first lived in houses.",
  "It was always spring, and grain grew in fields no one had plowed."
]);
export const LONG_NEXT = Object.freeze([
  "The god Ammon made the king's daughter pay for her mother's words.",
  "In the second age came winter, and people first lived in houses.",
  "It was always spring, and grain grew in fields no one had plowed."
]);
