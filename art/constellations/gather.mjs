/* Gathers the measured stars of the 88 figures from Wikidata, whose
   structured data is under CC0:
     node art/constellations/gather.mjs <folder to keep them in>
   writes art/constellations/stars.json, which stars.mjs reads: each star's
   values with the number of its record (https://www.wikidata.org/wiki/<id>)
   and the day it was read. A star without a place or a brightness is left
   out, and is never filled in from anywhere else.

   TWO STARS THAT LOOK LIKE ONE. A pair's record often has no brightness, and
   its parts have. Then the light of the parts that stand within a sixteenth of
   a degree of the brightest is added up, the place is the brightest one's, and
   `parts` lists their records.

   ONE STAR AT A TIME, AND SLOWLY. Each star's page on Wikipedia gives only
   the number of its record; the record itself is read at the address that
   Wikidata's robots.txt opens to automated visitors (Special:EntityData).
   Everything read is kept, so that a second run asks for nothing twice. If
   the site says to stop, this stops. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ALL, LOOSE, GREEK } from "./lines.mjs";
const dir = process.argv[2]; mkdirSync(dir, { recursive: true });
const file = `${dir}/seen.json`, seen = existsSync(file) ? JSON.parse(readFileSync(file)) : {};
const OF = Object.fromEntries("And Andromedae,Ant Antliae,Aps Apodis,Aqr Aquarii,Aql Aquilae,Ara Arae,Ari Arietis,Aur Aurigae,Boo Boötis,Cae Caeli,Cam Camelopardalis,Cnc Cancri,CVn Canum Venaticorum,CMa Canis Majoris,CMi Canis Minoris,Cap Capricorni,Car Carinae,Cas Cassiopeiae,Cen Centauri,Cep Cephei,Cet Ceti,Cha Chamaeleontis,Cir Circini,Col Columbae,Com Comae Berenices,CrA Coronae Australis,CrB Coronae Borealis,Crv Corvi,Crt Crateris,Cru Crucis,Cyg Cygni,Del Delphini,Dor Doradus,Dra Draconis,Equ Equulei,Eri Eridani,For Fornacis,Gem Geminorum,Gru Gruis,Her Herculis,Hor Horologii,Hya Hydrae,Hyi Hydri,Ind Indi,Lac Lacertae,Leo Leonis,LMi Leonis Minoris,Lep Leporis,Lib Librae,Lup Lupi,Lyn Lyncis,Lyr Lyrae,Men Mensae,Mic Microscopii,Mon Monocerotis,Mus Muscae,Nor Normae,Oct Octantis,Oph Ophiuchi,Ori Orionis,Pav Pavonis,Peg Pegasi,Per Persei,Phe Phoenicis,Pic Pictoris,Psc Piscium,PsA Piscis Austrini,Pup Puppis,Pyx Pyxidis,Ret Reticuli,Sge Sagittae,Sgr Sagittarii,Sco Scorpii,Scl Sculptoris,Sct Scuti,Ser Serpentis,Sex Sextantis,Tau Tauri,Tel Telescopii,Tri Trianguli,TrA Trianguli Australis,Tuc Tucanae,UMa Ursae Majoris,UMi Ursae Minoris,Vel Velorum,Vir Virginis,Vol Volantis,Vul Vulpeculae".split(",").map((v) => [v.slice(0, 3), v.slice(4)]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  await wait(650); const r = await fetch(url, { headers: { "User-Agent": "star-data-check/1.0" } });
  if (r.status === 404) return null;
  if (!r.ok) { writeFileSync(file, JSON.stringify(seen)); throw new Error(`${r.status} at ${url}: stopping, as asked`); }
  return r.text();
}
const best = (list) => list?.find((s) => s.rank === "preferred") || list?.find((s) => s.rank !== "deprecated"), amount = (s) => (s?.mainsnak?.datavalue ? +s.mainsnak.datavalue.value.amount : null);
const band = (list, q) => best((list || []).filter((s) => s.qualifiers?.P1227?.some((v) => v.datavalue?.value?.id === q)));
const read = (e) => { const c = e.claims || {}; return { id: e.id, ra: amount(best(c.P6257)), dec: amount(best(c.P6258)), V: amount(band(c.P1215, "Q4892529")), B: amount(band(c.P1215, "Q6746395")), claims: c }; };
const record = async (id) => Object.values(JSON.parse(await get(`https://www.wikidata.org/wiki/Special:EntityData/${id}.json`)).entities)[0];
const light = (list, k) => +(-2.5 * Math.log10(list.reduce((a, s) => a + 10 ** (-0.4 * s[k]), 0))).toFixed(3);
function join(s) {
  const all = (s.kids || []).filter((v) => v.V != null && v.V < 6.5 && v.ra != null).sort((a, b) => a.V - b.V), a = all[0]; if (!a) return s;
  const near = all.filter((v) => Math.hypot((v.ra - a.ra) * Math.cos((a.dec * Math.PI) / 180), v.dec - a.dec) < 1 / 16);
  return { ...s, ra: a.ra, dec: a.dec, V: light(near, "V"), B: near.every((v) => v.B != null) ? light(near, "B") : null, parts: near.map((v) => v.id) };
}
async function star(title) {
  if (title in seen) return seen[title];
  const page = await get(`https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`), id = page && /Special:EntityPage\/(Q\d+)/.exec(page)?.[1]; let out = null;
  if (id) { const e = await record(id), { claims: c, ...v } = read(e); out = { ...v, read: new Date().toISOString().slice(0, 10), names: (c.P528 || []).map((s) => s.mainsnak.datavalue?.value).filter((n) => /^([α-ω]|\d+ |HR |HIP )/u.test(n || "")), kids: [] }; if (v.V == null || v.ra == null) for (const p of (c.P527 || []).slice(0, 6)) { const q = p.mainsnak.datavalue?.value?.id; if (q) { const { claims, ...k } = read(await record(q)); out.kids.push(k); } } }
  seen[title] = out; if (Object.keys(seen).length % 10 === 0) writeFileSync(file, JSON.stringify(seen)); return out;
}
/* Records found odd by the checks in stars.mjs and then read by eye on
   December 23, 2026. Each is mended from another of Wikidata's own records, or
   left out. */
const AMEND = {
  "CVn:a": { parts: true, why: "the pair's record gives its right ascension in hours, 12.93, where degrees belong; its parts give 194.0" },
  "Lup:h": { parts: true, why: "the system's record sets a companion's blue brightness beside the bright star's own" },
  "Cru:a": { record: "Q13102", why: "the page leads to the brighter star of the pair, and this record is the pair" },
  "Cen:a": { parts: true, why: "the system's record gives a round -0.1; the records of its two bright stars add up to -0.27" },
  "And:g": { record: "Q13046", why: "the brighter star's own record, which gives the same 2.10 as the system's" },
  "Cen:m": { drop: true, why: "its record gives 14.059, which no eye could see" },
  "Cet:o": { drop: true, why: "it varies too much for one brightness" },
};
const want = new Set(); for (const { con, lines } of ALL) for (const l of [...lines.split(/[ ,]/), ...(LOOSE[con] || [])]) want.add(l.includes(":") ? l : `${con}:${l}`);
const found = {}, lost = [], ok = (s) => s && s.ra != null && s.dec != null && s.V != null;
for (const k of want) {
  const [con, l] = k.split(":"), of = OF[con], tries = [];
  if (/^\d/.test(l)) tries.push([`${l} ${of}`]); else { const g = GREEK[l[0]]; if (l[1]) tries.push([`${g}${l.slice(1)} ${of}`]); else tries.push([`${g} ${of}`], [`${g}1 ${of}`, `${g}2 ${of}`]); }
  let hit = null; for (const set of tries) { const all = []; for (const t of set) { let s = await star(t); if (s && !ok(s)) s = join(s); if (ok(s)) all.push({ ...s, title: t }); } if (all.length) { hit = all.sort((a, b) => a.V - b.V)[0]; break; } }
  const m = AMEND[k];
  if (m?.drop) { lost.push(k); continue; }
  if (m && hit) { const key = `${hit.title} amended`; if (!seen[key]) { const e = await record(m.record || hit.id), { claims: c, ...v } = read(e); seen[key] = { ...v, read: new Date().toISOString().slice(0, 10), kids: [] }; if (m.parts) for (const p of c.P527 || []) { const { claims, ...q } = read(await record(p.mainsnak.datavalue.value.id)); seen[key].kids.push(q); } } hit = { ...hit, ...(m.parts ? join(seen[key]) : seen[key]), why: m.why }; }
  if (hit) found[k] = hit; else lost.push(k);
}
writeFileSync(file, JSON.stringify(seen)); writeFileSync(new URL("stars.json", import.meta.url), `{\n${Object.entries(found).map(([k, s]) => ` ${JSON.stringify(k)}: ${JSON.stringify({ title: s.title, id: s.id, read: s.read || "2026-12-23", ra: s.ra, dec: s.dec, V: s.V, B: s.B, ...(s.parts ? { parts: s.parts } : {}), ...(s.why ? { why: s.why } : {}), names: s.names })}`).join(",\n")}\n}\n`); console.log(`${Object.keys(found).length} of ${want.size} stars.`, lost.length ? `Not found, or without a value: ${lost.join(", ")}` : "");
/* ── the faint stars round the figures ──
     node art/constellations/gather.mjs <folder> --faint
   Every other star with a Greek letter, in every constellation, from the same
   records and under the same rules, so that a figure stands among its true
   neighbors. Writes faint.json. */
if (process.argv.includes("--faint")) {
  const used = new Set(Object.values(found).map((s) => s.id)), faint = {}; let asked = 0;
  for (const { con } of ALL) for (const l of Object.keys(GREEK)) {
    if (want.has(`${con}:${l}`)) continue;
    const title = `${GREEK[l]} ${OF[con]}`; let s = await star(title); asked++;
    if (s && !ok(s)) s = join(s);
    if (ok(s) && s.V < 6.5 && !used.has(s.id)) { used.add(s.id); faint[`${con}:${l}`] = { title, id: s.id, read: s.read || "2026-12-23", ra: s.ra, dec: s.dec, V: s.V, B: s.B, ...(s.parts ? { parts: s.parts } : {}) }; }
    if (asked % 40 === 0) console.log(`${asked} asked, ${Object.keys(faint).length} found`);
  }
  writeFileSync(file, JSON.stringify(seen)); writeFileSync(new URL("faint.json", import.meta.url), `{\n${Object.entries(faint).map(([k, s]) => ` ${JSON.stringify(k)}: ${JSON.stringify(s)}`).join(",\n")}\n}\n`); console.log(`done: ${Object.keys(faint).length} faint stars`);
}
