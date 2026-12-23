/* Gathers the measured stars of the 88 figures from Wikidata, whose
   structured data is under CC0:
     node art/constellations/gather.mjs <folder to keep them in>
   writes <folder>/stars.json, which stars.mjs reads.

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
async function star(title) {
  if (title in seen) return seen[title];
  const page = await get(`https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`), id = page && /Special:EntityPage\/(Q\d+)/.exec(page)?.[1]; let out = null;
  if (id) { const e = Object.values(JSON.parse(await get(`https://www.wikidata.org/wiki/Special:EntityData/${id}.json`)).entities)[0], c = e.claims || {}, ra = amount(best(c.P6257)), dec = amount(best(c.P6258)), V = amount(band(c.P1215, "Q4892529")), B = amount(band(c.P1215, "Q6746395")); out = { id: e.id, ra, dec, V, B, names: (c.P528 || []).map((s) => s.mainsnak.datavalue?.value).filter((v) => /^([α-ω]|\d+ |HR |HIP )/u.test(v || "")) }; }
  seen[title] = out; if (Object.keys(seen).length % 10 === 0) writeFileSync(file, JSON.stringify(seen)); return out;
}
const want = new Set(); for (const { con, lines } of ALL) for (const l of [...lines.split(/[ ,]/), ...(LOOSE[con] || [])]) want.add(l.includes(":") ? l : `${con}:${l}`);
const found = {}, lost = [];
for (const k of want) {
  const [con, l] = k.split(":"), of = OF[con], ok = (s) => s && s.ra != null && s.dec != null && s.V != null, tries = [];
  if (/^\d/.test(l)) tries.push([`${l} ${of}`]); else { const g = GREEK[l[0]]; if (l[1]) tries.push([`${g}${l.slice(1)} ${of}`]); else tries.push([`${g} ${of}`], [`${g}1 ${of}`, `${g}2 ${of}`]); }
  let hit = null; for (const set of tries) { const all = []; for (const t of set) { const s = await star(t); if (ok(s)) all.push({ ...s, title: t }); } if (all.length) { hit = all.sort((a, b) => a.V - b.V)[0]; break; } }
  if (hit) found[k] = hit; else lost.push(k);
}
writeFileSync(file, JSON.stringify(seen)); writeFileSync(`${dir}/stars.json`, JSON.stringify(found, null, 1)); console.log(`${Object.keys(found).length} of ${want.size} stars.`, lost.length ? `Not found, or without a value: ${lost.join(", ")}` : "");
