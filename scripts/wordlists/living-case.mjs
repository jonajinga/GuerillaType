/* The capitals of an English common name of a living thing: every word
   small except a proper name. People type these lists, so a wrong capital
   is a wrong key. Wikidata and ITIS write them every way ("Blue Whale",
   "asian open-bill stork"), so what they write is not asked: a word keeps
   a capital only when it is a name.

   A name is a demonym or a place of snapshots/proper-names.json, or one of
   living-names.mjs, unless it is an ordinary word as the animals use it
   (CLASH); a person, by the possessive ("Steller's jay"); or part of a
   name of several words ("Christmas Island"). */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { HAND_NAMES } from "./living-names.mjs";

const snap = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "snapshots", "proper-names.json"), "utf8"));
if (snap.sha256 !== createHash("sha256").update(JSON.stringify(snap.items)).digest("hex")) throw new Error("proper-names: the snapshot's items do not match its sha256");

const words = (s) => new Set(s.split(/\s+/).filter(Boolean));
/* Places that are also ordinary words, birds or fish. */
const CLASH = words(`aba acre api ara avia badis bar barrier blanda boulder buffalo camp canna caravela carbonera cascade castor
  corona diadema dives don dorsale eider fan first forest fur garland hirta island isle jade kakan kea kumari lakes lama
  lamia land leer littoral main mainland mango manta maritime mark martin media mesa mesquite midland mobile muli mula nero netta
  nui nyala oni orange orba pampas para pasha passer plains ray razor riverside salt serpentine slough sombrero song split
  subarctic surprise tan tidewater torrent triangle vanga villa vulture windward north south east west northeast northwest
  southeast southwest turkey wels wurm sora tama tertius ula uno usta wau rova tuco sava mosor marta huet culebra milyas`);
const NAMES = new Set([...snap.items.filter((x) => !/[ -]/.test(x)).map((x) => x.toLowerCase()), ...HAND_NAMES]);
for (const w of CLASH) NAMES.delete(w);
/* A kind of animal when it ends a name ("yellow-naped amazon"). */
const KINDS = words(`amazon canary java guinea china goliath mandarin julia pagan derby mocha muscat natal lanai rota apollo
  argentine izak pavon parma blanco arctic goa beira kaluga snaggletooth manu maori catalina`);

/* Wikidata's names of several words that are only words here ("red river
   hog", "giant forest hog"), and the names it has no page for. */
const NOT_PHRASES = new Set(["black forest", "black mountain", "black river", "black sea", "bear lake", "crab cay", "giant forest", "red deer", "red river", "white river", "yellow river", "yellow sea", "blue nile", "star mountains", "middle america", "top end", "free state", "old world", "salt range"]);
const PHRASES = [...snap.items.filter((x) => /[ -]/.test(x)), ...`Admiralty Island|Atlantic Forest|Barrier Reef|Great Barrier Reef|Great Basin|Great Lakes|Great Nicobar|Great Plains|Ha Long|Ha Giang|
  Lord Howe|Lake Buhi|Lake Chala|Lake Cronin|Lake Eacham|Lake Eustis|Lake Junin|Lake Kurumoi|Lake Lerma|Lake Rukwa|Lake Taal|Lake Tebera|Lake Turkana|Lake Wanam|
  New Britain|New Holland|New Grenada|New World|Old World|Rocky Mountain|Rocky Mountains|Black Hills|Western Ghats|Eastern Ghats|Eastern Cape|Western Cape|Western Australia|
  Western Australian|West Indian|West Indies|East Indies|Port Darwin|Port Phillip|Elizabeth Springs|Hong Kong|Andaman Island|Auckland Islands|Chatham Islands|Izu Islands|
  Seychelle Islands|Khasi Hills|Naga Hills|Chin Hills|Shevaroy Hills|Ogilvie Mountains|Gabilan Mountains|Inyo Mountains|Kern Plateau|Cumberland Plateau|Black Sea salmon|
  Aruba Island|Banda Island|Banka Island|Boenjoe Island|Cebu Island|Cerralvo Island|Chesterfield Island|Coiba Island|Culebra Island|Danley Island|Fernandina Island|
  Fiji Island|Fonseca Islands|Franceses Island|Francisco Island|Fraser Island|Gonave Island|Hood Island|Kei Island|Kerkennah Islands|Kimberley Islands|Lancelin Island|
  Lawrence Island|Saint Lawrence Island|Luzon Island|Martín Island|Natuna Island|Nicobar Island|Nkosi Island|Pagai Island|Palau Island|Panay Island|Pribilof Island|
  Providencia Island|Réunion Island|Ruatan Island|Ryukyu Island|Sarso Island|Scawfell Island|Seram Island|Shedao Island|Socotra Island|Solomon Island|Turks Islands|
  Vanikoro Island|Barnett River|Barton Springs|Bellinger River|Blanco River|Cassine River|Ganges River|Iaraka River|Lorentz River|McIvor River|Setekwa River|Sind River|
  Tsomo River|Danube Delta|Niger Delta|Nile Delta|Tana Delta|Dixie Valley|Dumbara Valley|Tepalcatepec Valley|Vegas Valley|Kakhyen Hills|Sirumalai Hills|Travancore Hills|
  Cameron Highlands|Burrup Peninsula|Kennedy Range|Karimui Basin|Maracaibo Basin|Jollyville Plateau|Klamath Lake|Urmia Lake|Utah Lake|Tien Shan|Tian Shan|Helan Shan|
  Emei Shan|Fort Maguire|River Plate|Gulf Coast|Leeward Island|Yok Don|Dead Sea|Sao Tome|São Tomé|Cape May|Entre Ríos|Mona worm|Para foliage|Para dog|Big Bend|Conception Bank|Habana Island|Sierra Madre|Sierra Madres|East Indian|Quang Binh|Shaw Mayer|Cuatro Cienegas|Cuatro Ciénegas|Isla Angel|Free State|White River springfish`.split("|").map((x) => x.trim())]
  .filter((x) => x && !NOT_PHRASES.has(x.toLowerCase())).map((x) => x.split(/[ -]/));
/* A word a phrase writes small stays small ("White River springfish"). */

/* Possessives that are no one's. */
const NOT_PERSONS = words("devil's man's islands' lover's seal's");
/* A title or a given name before a person's name belongs to it. */
const TITLES = words("père pere lord lady prince princess queen king sir saint st mrs miss madame major captain father");
const GIVEN = words("glover andrew anna barbara ben carl chris david donaldson emin ernst maria robert stephen walter luis maggie margot philip ricardo rosendo roshan rory salim thomas john george henry william alfred albert");
const PARTICLES = words("de del der den du la le las los el von van da of the y and");
const PLACE_HEADS = words("san santa rio isla sierra saint");
const DIRECTIONS = words("north south east west central southeast");
const DIRECTED = words("american african asian australian european america africa asia australia china india carolina timor korea vietnam sulawesi indies");
/* British spellings the site's VarCon words do not hold in every form. */
const SPELLING = [[/colour/, "color"], [/^grey/, "gray"], [/grey$/, "gray"], [/armour/, "armor"], [/moustach/, "mustach"], [/harbour/, "harbor"], [/neighbour/, "neighbor"], [/sulphur/, "sulfur"], [/^pigmy/, "pygmy"]];
/* Slips of the sources, and a letter lost in passing ("Wagnerís"). */
const SLIPS = { northem: "northern", sourthern: "southern", portugese: "portuguese", russel: "russell", "wagnerís": "wagner's", "wallaceís": "wallace's" };
/* Entries no rule of words can write. */
const WHOLE = { "chuck-will's-widow": "chuck-will's-widow" };

const upper = (w) => (/^\p{Lu}/u.test(w) ? w : w.replace(/\p{L}/u, (c) => c.toUpperCase()));
const possessive = (w) => /(?:'s|s')$/iu.test(w);

export function livingCase(entry, american) {
  if (WHOLE[entry.toLowerCase()]) return WHOLE[entry.toLowerCase()];
  const src = entry.split(/([ -])/), n = (src.length + 1) / 2;
  const was = src.filter((_, i) => i % 2 === 0);
  const low = was.map((w, i) => {
    let l = w.toLowerCase();
    const slip = SLIPS[l] || (possessive(l) && SLIPS[l.slice(0, -2)] && SLIPS[l.slice(0, -2)] + "'s");
    if (slip) { l = slip; was[i] = /^\p{Lu}/u.test(w) ? upper(slip) : slip; }
    if (possessive(l)) return l;
    let us = american(l);
    for (const [a, b] of SPELLING) us = us.replace(a, b);
    return us;
  });
  /* The word as written, in American spelling, with its capital. */
  const capped = (i) => (low[i] === was[i].toLowerCase() ? upper(was[i]) : upper(low[i]));
  const isName = (i) => NAMES.has(low[i]) && !(i === n - 1 && KINDS.has(low[i]) && !/^(?:of|the)$/.test(low[i - 1] || ""));
  const out = low.map((l, i) => (isName(i) ? capped(i) : l));
  for (let i = 0; i < n; i++) {
    if (possessive(low[i]) && !NOT_PERSONS.has(low[i])) {
      out[i] = capped(i);
      for (let j = i - 1; j >= 0 && (TITLES.has(low[j]) || GIVEN.has(low[j]) || PARTICLES.has(low[j])); j--) {
        if (low[j] === "of" || low[j] === "the") break;
        out[j] = PARTICLES.has(low[j]) && /^\p{Ll}/u.test(was[j]) && j > 0 ? low[j] : capped(j);
      }
    }
    if (PARTICLES.has(low[i])) {
      if (!/^(?:of|the|and)$/.test(low[i]) && /^\p{Lu}/u.test(was[i]) && i < n - 1 && (isName(i + 1) || possessive(low[i + 1]) || PARTICLES.has(low[i + 1]))) out[i] = capped(i);
    }
    if (i < n - 1 && PLACE_HEADS.has(low[i])) out[i] = capped(i);
    if (i < n - 1 && /^(?:san|santa|saint|rio|isla)$/.test(low[i])) out[i + 1] = capped(i + 1);
    if (i < n - 1 && /^(?:mt|mount)$/.test(low[i]) && /^\p{Lu}/u.test(was[i + 1])) { out[i] = capped(i); out[i + 1] = capped(i + 1); }
    if (i < n - 1 && DIRECTIONS.has(low[i]) && DIRECTED.has(low[i + 1])) { out[i] = capped(i); out[i + 1] = capped(i + 1); }
    if (i < n - 1 && /^(?:trans|indo|afro)$/.test(low[i]) && NAMES.has(low[i + 1])) out[i] = capped(i);
  }
  for (const p of PHRASES) {
    const at = p.map((w) => w.toLowerCase());
    for (let i = 0; i + at.length <= n; i++) if (at.every((w, k) => low[i + k] === w)) at.forEach((w, k) => { out[i + k] = (PARTICLES.has(w) && k) || /^\p{Ll}/u.test(p[k]) ? low[i + k] : capped(i + k); });
  }
  /* "Guinea pig" and "guinea fowl" are no one's country. */
  for (let i = 0; i < n - 1; i++) if (low[i] === "guinea" && /^(?:pig|fowl|hen|worm)$/.test(low[i + 1]) && low[i - 1] !== "new") out[i] = low[i];
  return src.map((s, i) => (i % 2 ? s : out[i / 2])).join("");
}

/* The first word of a living thing's name in the other languages. Where
   the name of a person or a place comes last (Spanish, French, Italian,
   Portuguese, Polish, Russian, Indonesian), the first word is the kind,
   and small. In Dutch and Turkish a name may lead ("Blyths kikkerbek",
   "Şili flamingosu"), so a word that is a name, or a Dutch one that ends
   as an adjective of a place or a possessive does, keeps its capital.
   German writes its nouns large and is left alone. */
const PLACE_TR = new Set("amerika amerikan afrika afrikalı asya avrupa avustralya hindistan hint çin japon şili kıbrıs mısır anadolu akdeniz karadeniz kafkas arap iran suriye türk halep girit rusya sibirya brezilya meksika kanada kaliforniya ispanya italya fransız ingiliz alman macar yunan hazar himalaya filipin filipinler endonezya malezya tayland vietnam kore moğol tibet nepal seylan madagaskar güney kuzey doğu batı atlas pasifik galapagos hawaii yeni komodo nil kongo gabon kenya somali etiyopya cezayir fas tunus libya sudan arjantin peru bolivya ekvador kolombiya venezuela guyana küba jamaika haiti finike van kızılırmak sumatra java cava borneo bali".split(" "));
export function livingFirst(entry, lang) {
  const [first] = entry.split(" ");
  if (lang === "de" || !/^\p{Lu}/u.test(first) || /\p{Lu}\p{Lu}/u.test(first)) return entry;
  const small = first.toLocaleLowerCase(lang), head = small.split("-")[0];
  if (lang === "nl" && (/(?:'s?|s)$/.test(first) || /(?:[^e]se|aanse|ische)(?:$|-)/.test(small) || NAMES.has(head) || /-\p{Lu}/u.test(first))) return entry;
  if (lang === "tr" && (NAMES.has(head) || PLACE_TR.has(head) || /'/.test(first))) return entry;
  return first[0].toLocaleLowerCase(lang) + entry.slice(1);
}
