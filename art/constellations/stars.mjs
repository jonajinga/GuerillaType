/* The 88 constellations for the constellation game's sketch
   (plans/constellations.md):
     node art/constellations/stars.mjs <bsc5-orig.json>
   writes art/constellations/page/sky.js.

   Positions (J2000), brightness and color index are the measurements of the
   Bright Star Catalogue, 5th revised edition (Hoffleit and Warren, 1991).
   The lines are chosen here, by each star's Greek letter or its number in
   Flamsteed's list; no other chart's lines were read. */
import { readFileSync, writeFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(process.argv[2]));
const G = { a: "Alp", b: "Bet", g: "Gam", d: "Del", e: "Eps", z: "Zet", h: "Eta", q: "The", i: "Iot", k: "Kap", l: "Lam", m: "Mu", n: "Nu", x: "Xi", o: "Omi", p: "Pi", r: "Rho", s: "Sig", t: "Tau", u: "Ups", f: "Phi", c: "Chi", y: "Psi", w: "Ome" };
/* abbreviation | Latin name | English name | lines */
const ALL = `And|Andromeda|Andromeda|a d b g,b m n
Ant|Antlia|The Air Pump|e a i
Aps|Apus|The Bird of Paradise|a g b d
Aqr|Aquarius|The Water Bearer|e b a g z h,a q l t d
Aql|Aquila|The Eagle|g a b,a d z g,d l,d h q
Ara|Ara|The Altar|q a b g d h z e a
Ari|Aries|The Ram|41 a b g
Aur|Auriga|The Charioteer|a b q Tau:b i h e a
Boo|Bootes|The Herdsman|a e d b g r a h
Cae|Caelum|The Chisel|d a b g
Cam|Camelopardalis|The Giraffe|7 b a g
Cnc|Cancer|The Crab|a d g i,d b
CVn|Canes Venatici|The Hunting Dogs|a b
CMa|Canis Major|The Great Dog|b a o d h,d e,a i g
CMi|Canis Minor|The Little Dog|a b
Cap|Capricornus|The Sea Goat|a b y w z e d g i q a
Car|Carina|The Keel|a b w q u i e c
Cas|Cassiopeia|Cassiopeia|b a g d e
Cen|Centaurus|The Centaur|a b e z m n q,z g d p,h n i
Cep|Cepheus|Cepheus|a b g i z a,b i
Cet|Cetus|The Sea Monster|a g d o z q h i b t z
Cha|Chamaeleon|The Chameleon|a g b d
Cir|Circinus|The Compasses|b a g
Col|Columba|The Dove|e a b g,b h,g d
Com|Coma Berenices|Berenice's Hair|a b g
CrA|Corona Australis|The Southern Crown|g a b d z
CrB|Corona Borealis|The Northern Crown|q b a g d e i
Crv|Corvus|The Raven|a e g d b e
Crt|Crater|The Cup|a b g d a,g z h,d e q
Cru|Crux|The Southern Cross|g a,b d
Cyg|Cygnus|The Swan|a g h b,k i d g e z
Del|Delphinus|The Dolphin|e b a g d b
Dor|Dorado|The Goldfish|g a b d
Dra|Draco|The Dragon|l k a i q h z y c e d x n b g x
Equ|Equuleus|The Little Horse|a b d g
Eri|Eridanus|The River|b w m n o g d e h t3 t4 t5 t6 u2 u4 q i k f c a
For|Fornax|The Furnace|a b n
Gem|Gemini|The Twins|a t e m h,t i b,b u d z g,d l
Gru|Grus|The Crane|g l d b e z,d a b
Her|Hercules|Hercules|g b d a,b z e p h z,e d,p r q i,h s t f
Hor|Horologium|The Clock|a i h z m b
Hya|Hydra|The Water Snake|z e d s h r e,z q i a u l m n x b g p
Hyi|Hydrus|The Little Water Snake|a b g a
Ind|Indus|The Indian|b a q d
Lac|Lacerta|The Lizard|b a 4 5 2 6 1
Leo|Leo|The Lion|e m z g h a q b d g,d q
LMi|Leo Minor|The Little Lion|10 21 30 46 b 21
Lep|Lepus|The Hare|m a b e m,b g d a,a z h,m k,m l
Lib|Libra|The Scales|a b g,s a,g u t
Lup|Lupus|The Wolf|z a b d g h,d f h
Lyn|Lynx|The Lynx|a 38 31 21 15 2
Lyr|Lyra|The Lyre|a z b g d z,a e
Men|Mensa|The Table Mountain|a g h b
Mic|Microscopium|The Microscope|a g e q
Mon|Monoceros|The Unicorn|a z d b g,d 18 e 13 15
Mus|Musca|The Fly|l e a b d g a
Nor|Norma|The Set Square|g e d h g
Oct|Octans|The Octant|n b d n
Oph|Ophiuchus|The Serpent Bearer|a b h z e d k a,h x q
Ori|Orion|Orion|l a z k b d g l,a g,d e z
Pav|Pavo|The Peacock|a b d p h,b g,b e z
Peg|Pegasus|Pegasus|And:a b a g And:a,a z q e,b h
Per|Perseus|Perseus|h g a d e x z o,a k b r
Phe|Phoenix|The Phoenix|a b g d z b e a
Pic|Pictor|The Painter's Easel|a g b
Psc|Pisces|The Fishes|t u f h o a n m z e d w i q g k l i
PsA|Piscis Austrinus|The Southern Fish|a e m b g d a
Pup|Puppis|The Stern|x r z s t n p x
Pyx|Pyxis|The Mariner's Compass|b a g
Ret|Reticulum|The Net|a b d e a
Sge|Sagitta|The Arrow|a d g,b d
Sgr|Sagittarius|The Archer|g d e z t s f l d,f d,f z,g e
Sco|Scorpius|The Scorpion|b d p,d s a t e m z h q i k l
Scl|Sculptor|The Sculptor|a i d g b
Sct|Scutum|The Shield|a b d g a
Ser|Serpens|The Serpent|b g k i b d a e m,n x h q
Sex|Sextans|The Sextant|g a b d
Tau|Taurus|The Bull|b e d g a z,g l
Tel|Telescopium|The Telescope|e a z
Tri|Triangulum|The Triangle|a b g a
TrA|Triangulum Australe|The Southern Triangle|a b g a
Tuc|Tucana|The Toucan|a g b z e d a
UMa|Ursa Major|The Great Bear|h z e d g b a d,a o u b,u q i,q k,g c y l,y m,c n
UMi|Ursa Minor|The Little Bear|a d e z b g h z
Vel|Vela|The Sails|g l y m f k d g
Vir|Virgo|The Maiden|n b h g d e,g q a i m,a z d,z t
Vol|Volans|The Flying Fish|g d e b a e
Vul|Vulpecula|The Fox|a 13`.split("\n").map((v) => { const [con, latin, name, lines] = v.split("|"); return { con, latin, name, lines }; });
/* The Southern Cross is five stars to most who see it: the fifth hangs loose. */
const LOOSE = { Cru: ["e"] };
if (ALL.length !== 88) throw new Error(`${ALL.length} constellations`);

/* Two of one letter within a fiftieth of a degree are one star to the eye,
   and as bright as both. */
const field = [], by = new Map();
for (const s of rows) {
  if (!s.RAh || s.Vmag == null) continue;
  const ra = (+s.RAh + +s.RAm / 60 + +s.RAs / 3600) * 15, dec = (s["DE-"] === "-" ? -1 : 1) * (+s.DEd + +s.DEm / 60 + +s.DEs / 3600), v = { ra, dec, mag: +s.Vmag, bv: +(s["B-V"] || 0) };
  if (v.mag <= 5.6) field.push(v);
  const m = /^(\d+)?\s*([A-Z][a-z]{1,2})?\s*(\d)?\s*([A-Z][A-Za-z]{2})$/.exec(String(s.Name || "").trim()); if (!m) continue;
  const put = (k) => { const w = by.get(k); if (w && Math.hypot((w.ra - v.ra) * Math.cos(v.dec * Math.PI / 180), w.dec - v.dec) < 0.03) { by.set(k, { ...(v.mag < w.mag ? v : w), mag: Math.round(-250 * Math.log10(10 ** (-w.mag / 2.5) + 10 ** (-v.mag / 2.5))) / 100 }); return; } if (!w || v.mag < w.mag) by.set(k, v); };
  if (m[2]) { put(`${m[4]}:${m[2]}`); if (m[3]) put(`${m[4]}:${m[2]}${m[3]}`); }
  if (m[1]) put(`${m[4]}:${m[1]}`);
}
const lost = [];
const find = (con, l) => { const [c, q] = l.includes(":") ? l.split(":") : [con, l]; const k = /^\d/.test(q) ? q : G[q[0]] + q.slice(1), s = by.get(`${c}:${k}`); if (!s) lost.push(`${c} ${l}`); return s; };
const D = Math.PI / 180, out = [];
for (const { con, latin, name, lines } of ALL) {
  const list = [], links = [], idx = (l) => { let i = list.findIndex((v) => v.l === l); if (i < 0) { const s = find(con, l); if (!s) return -1; i = list.length; list.push({ l, ...s }); } return i; };
  for (const run of lines.split(",")) { const ids = run.split(" ").map(idx).filter((v) => v >= 0); for (let i = 1; i < ids.length; i++) links.push([ids[i - 1], ids[i]]); }
  for (const l of LOOSE[con] || []) idx(l);
  let X = 0, Y = 0, Z = 0; for (const s of list) { X += Math.cos(s.dec * D) * Math.cos(s.ra * D); Y += Math.cos(s.dec * D) * Math.sin(s.ra * D); Z += Math.sin(s.dec * D); }
  const ra0 = ((Math.atan2(Y, X) / D) + 360) % 360, de0 = Math.atan2(Z, Math.hypot(X, Y)) / D;
  const hours = ra0 / 15, month = ((Math.floor(((hours - 21) / 24) * 12 + 8.7) % 12) + 12) % 12 + 1;
  out.push({ con, latin, name, month, ra: +ra0.toFixed(2), dec: +de0.toFixed(2), stars: list.map((s) => [+s.ra.toFixed(3), +s.dec.toFixed(3), s.mag, s.bv > 1.1 ? 1 : s.bv < 0 ? 2 : 0, s.l]), links });
}
if (lost.length) { console.error("No such star:", lost.join(", ")); process.exitCode = 1; }
field.sort((a, b) => a.mag - b.mag);
const FIELD = field.map((s) => [Math.round(s.ra * 100), Math.round(s.dec * 100), Math.round(s.mag * 10), s.bv > 1.1 ? 1 : s.bv < 0 ? 2 : 0]).flat();
writeFileSync(new URL("page/sky.js", import.meta.url), `/* Made by art/constellations/stars.mjs: do not edit. The sky by the
   measurements of the Bright Star Catalogue, 5th revised edition (Hoffleit
   and Warren, 1991). FIGURES: the 88 constellations; a star is [right
   ascension, declination, magnitude, tint, letter] in degrees of J2000, and
   tint 1 is a warm star and 2 a blue one. FIELD: every star to magnitude
   5.6, four numbers each: hundredths of a degree, tenths of a magnitude,
   tint. */
export const FIGURES = [\n${out.map((f) => "  " + JSON.stringify(f)).join(",\n")},\n];\nexport const FIELD = [${FIELD.join(",")}];\n`);
console.log(out.length, "figures", field.length, "stars in the field"); console.log(out.map((f) => `${f.con}${f.stars.length}`).join(" "));
