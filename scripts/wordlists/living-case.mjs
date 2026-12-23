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
import { HAND_NAMES, PLANT_NAMES } from "./living-names.mjs";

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
/* The plants read some words their own way: herbs and trees that are also
   places ("dill", "elm"), and names no animal list asks for. */
const PLANT_CLASH = words(`dill elm taro yam udo mat muck mustang confederate touch tuba strand host lamb koa cork damar cutch gia burgan bunya
  salina sari pes biber amba cava ohm soana mors kola coro copa chaya cure tara una uva era habanero nera brava caudal sally
  camas bahia monte saba miller lehua romero gambier rangpur cresta mauna geno spaniard`);
const PLANTS = new Set([...NAMES, ...PLANT_NAMES].filter((w) => !PLANT_CLASH.has(w)));
/* Possessives that are a thing's and no person's, in a plant's name
   ("bird's-foot", "lady's slipper"); "Jacob's" and "Solomon's" stay large. */
const PLANT_THINGS = words(`adder's angel's baby's bear's bird's bishop's bride's bull's cardinal's cat's cliffdweller's cow's crab's cuckoo's
  deer's devil's dog's doll's dragon's dyer's elephant's emperor's enchanter's florist's fool's goat's governor's hare's hawk's hen's
  hog's hound's horsefly's ladies' lady's lion's lizard's madwoman's man's mare's miner's mule's nun's owl's pheasant's pig's poet's
  poorman's prince's queen's ram's rat's scorpion's shepherd's snake's soldier's spinster's stork's tiger's traveler's viper's
  widow's witch's witchdoctor's`);
const PLANT_WHOLE = { "papilionanthe 'miss joaquim'": "papilionanthe 'Miss Joaquim'", "gum arabic": "gum arabic", "yerba santa": "yerba santa", "california yerba santa": "California yerba santa", "lompoc yerba santa": "Lompoc yerba santa", "thickleaf yerba santa": "thickleaf yerba santa", "woolly yerba santa": "woolly yerba santa", "pacific yerba santa": "Pacific yerba santa", "hairy yerba santa": "hairy yerba santa", "wolf's milk": "wolf's milk", "king's-cureall": "king's-cureall", "lady bird's centaury": "Lady Bird's centaury", "good king henry": "good King Henry", "muster john henry": "muster John Henry" };
/* Wikidata's names of several words that are only words in a plant's. */
/* A place's own word after its name ("Kern County", "Apache Pass"). */
const PLANT_HEADS = words("county creek canyon river pass peak hills gorge mesa range falls basin");
const NOT_PLANT_PHRASES = new Set(["purple mountain", "prickly pear", "the valley", "river bush", "river dodder", "three sisters", "diamond head", "cork oak"]);
/* The persons and places the plants name without a sign of it. */
const PLANT_PHRASES = `Brewer spruce|Parry sedge|Parry rush|Bailey sedge|Walker Pass|Fisher milkvetch|Hall crab|Hall rush|Ross sedge|Smith melic|Parish flatsedge|Parish spikerush|
  Chiricahua Mountain|Chisos Mountain|Mogollon Mountain|Panamint Mountain|Huachuca Mountain|Guadalupe Mountain|Pinaleno Mountain|Dubakella Mountain|Tushar Mountain|Uinta Mountain|Waianae Mountain|Wahiawa Mountain|Panaluu Mountain|Kathul Mountain|Kates Mountain|Cobb Mountain|Davis Mountain|Siskiyou Mountain|Ouachita Mountain|Charleston Mountain|Allegheny Mountain|Klamath Mountain|Olympic Mountain|Kingston Mountain|Rita Mountain|Bruno Mountain|Bernardino Mountain|Sacramento Mountain|Patagonia Mountain|Kohala Mountain|Luquillo Mountain|Providence Mountain|Ainahou Valley|Kalalau Valley|Limahuli Valley|Makaha Valley|Mapulehu Valley|Okanagan Valley|Olokele Valley|Palolo Valley|Tygh Valley|Waikane Valley|Waioli Valley|Waipio Valley|Blue Ridge|Coast Range|Battle Creek|Black Canyon|Clear Creek|Comb Wash|Cottonwood Springs|Cow Spring|Coyote Valley|Crystal Springs|Eureka Springs|Fish Creek|Fish Lake|Funeral Mountain|Goose Creek|Grand Canyon|Grants Pass|Great Valley|Grouse Creek|Hearst Ranch|Heliograph Peak|Hood River|Kettle Falls|Kings Mountain|Lake County|Last Chance|Lost Creek|Lost River|Meadow Valley|Mono Lake|Mona Island|Oak Creek|Oak Ridge|Organ Mountain|Peach Springs|Pine Valley|Priest Valley|Rabbit Valley|Railroad Canyon|Ramshaw Meadows|Red Hills|Rogue Canyon|Ruby Mountain|Saddle Mountain|Salmon Creek|Sexton Mountain|Smoky Mountain|Smoky Mountains|Snow Mountain|Soldier Meadow|Star Peak|Sulfur Springs|Tanners Canyon|Trout Creek|Vail Lake|Warm Springs|White River|Ash Meadows|Ash Creek|Bear Valley|Butte County|Cape Sable|Del Mar|Canary Island|Mesa Verde|Laguna Beach|Snow Mountain|Donner Lake|Pinos Altos|Needle Mountains|Great Smoky|Ajo Mountain|Yolla Bolly|Cedar Breaks|Churchill Narrows|Little Kern|Roosevelt Dam|Alpine Lake|Sierra Ancha|Red Bluff|Edwards Plateau|Barrier Range|Sleeping Ute|Host sedge|Lane Mountain|Roan Mountain|Flint Mountain|Trinity Mountain|Temblor Range|John Day|John Ball's|John Charles|Mineral King|Rawhide Hill|Vine Hill|Pine Hill`
  .split("|").map((x) => x.trim().split(/[ -]/));

/* A kind of animal when it ends a name ("yellow-naped amazon"). */
const KINDS = words(`doris amazon canary java guinea china goliath mandarin julia pagan derby mocha muscat natal lanai rota apollo
  argentine izak pavon parma blanco arctic goa beira kaluga snaggletooth manu maori catalina`);

/* Wikidata's names of several words that are only words here ("red river
   hog", "giant forest hog"), and the names it has no page for. */
const NOT_PHRASES = new Set(["black forest", "black mountain", "black river", "black sea", "bear lake", "crab cay", "giant forest", "red deer", "red river", "white river", "yellow river", "yellow sea", "blue nile", "star mountains", "middle america", "top end", "free state", "old world", "salt range"]);
const PHRASES = [...snap.items.filter((x) => /[ -]/.test(x)), ...`Free State|Cascade golden|Admiralty Island|Atlantic Forest|Barrier Reef|Great Barrier Reef|Great Basin|Great Lakes|Great Nicobar|Great Plains|Ha Long|Ha Giang|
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
const SLIPS = { frigatebrid: "frigatebird", andian: "andean", northem: "northern", sourthern: "southern", portugese: "portuguese", russel: "russell", "wagnerís": "wagner's", "wallaceís": "wallace's" };
/* Entries no rule of words can write. */
const WHOLE = { "megamouth shark": "megamouth shark", "chuck-will's-widow": "chuck-will's-widow" };

const upper = (w) => (/^\p{Lu}/u.test(w) ? w : w.replace(/\p{L}/u, (c) => c.toUpperCase()));
const possessive = (w) => /(?:'s|s')$/iu.test(w);

/* The phrases by their first word, so a name is held against the few that
   could be in it, in the order they are listed. */
const byFirst = (list) => {
  const m = new Map();
  list.forEach((p, order) => { const at = p.map((w) => w.toLowerCase()); m.set(at[0], [...(m.get(at[0]) || []), { p, at, order }]); });
  return m;
};
const forAnimals = byFirst(PHRASES);
const forPlants = byFirst([...PHRASES.filter((x) => !NOT_PLANT_PHRASES.has(x.join(" ").toLowerCase())), ...PLANT_PHRASES]);

export function livingCase(entry, american, plant) {
  const whole = WHOLE[entry.toLowerCase()] || (plant && PLANT_WHOLE[entry.toLowerCase()]);
  if (whole) return whole;
  const names = plant ? PLANTS : NAMES;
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
  const isName = (i) => names.has(low[i]) && !(i === n - 1 && KINDS.has(low[i]) && !/^(?:of|the)$/.test(low[i - 1] || ""));
  const out = low.map((l, i) => (isName(i) ? capped(i) : l));
  const things = plant ? PLANT_THINGS : NOT_PERSONS;
  for (let i = 0; i < n; i++) {
    if (plant && PLANT_THINGS.has(low[i])) out[i] = low[i];
    if (possessive(low[i]) && !things.has(low[i])) {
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
  const phrases = plant ? forPlants : forAnimals, here = new Set(low);
  for (const { p, at } of [...here].flatMap((w) => phrases.get(w) || []).sort((x, y) => x.order - y.order)) {
    for (let i = 0; i + at.length <= n; i++) if (at.every((w, k) => low[i + k] === w)) at.forEach((w, k) => { out[i + k] = (PARTICLES.has(w) && k) || /^\p{Ll}/u.test(p[k]) ? low[i + k] : capped(i + k); });
  }
  if (plant) for (let i = 1; i < n; i++) if (PLANT_HEADS.has(low[i]) && names.has(low[i - 1])) out[i] = capped(i);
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
const PLACE_TR = new Set("amerika amerikan afrika afrikalı asya avrupa avustralya hindistan hint çin japon şili kıbrıs mısır anadolu akdeniz karadeniz kafkas arap iran suriye türk halep girit rusya sibirya brezilya meksika kanada kaliforniya ispanya italya fransız ingiliz alman macar yunan hazar himalaya filipin filipinler endonezya malezya tayland vietnam kore moğol tibet nepal seylan madagaskar atlas pasifik galapagos hawaii yeni komodo nil kongo gabon kenya somali etiyopya cezayir fas tunus libya sudan arjantin peru bolivya ekvador kolombiya venezuela guyana küba jamaika haiti finike van kızılırmak sumatra java cava borneo bali".split(" "));
/* Turkish words that are also a place: island, walrus. */
const TR_WORDS = new Set(["ada", "mors"]);
/* Words of the language that are also some English name. */
const WORDS_TOO = { id: new Set("batu bukit gunung sungai manta marca major para pampas perak rosa sultan tarbagan vanga hazel dent amazon boke lang".split(" ")), tr: new Set("biber kral lori maki sultan kaplan kakadu saint".split(" ")) };
const PLACE_ID = new Set("enggano ladakh rote indocina etiopia nubia hatinh kerinci krakatau sahul arfak britania inggris belanda jawa sumatera sumatra sulawesi kalimantan maluku papua bali flores timor lombok sumba sumbawa eropa afrika amerika asia australia filipina jepang cina tiongkok india jerman rusia siberia melayu malaya malaysia thailand vietnam kuba jamaika brazil peru chili meksiko madagaskar selandia hawaii halmahera sangihe tanimbar bangka peleng kalao mentawai nias simeulue buru seram aru ambon biak yapen borneo tenggara irian christmas tenasserim assam himalaya nepal tibet kongo gabon kenya tanzania angola ethiopia somalia mesir arab persia turki kaspia mediterania atlantik pasifik kanada alaska kalifornia florida texas kolombia venezuela guyana ekuador bolivia argentina paraguay galapagos lompobattang manchuria korea taiwan formosa hainan kashmir burma myanmar laos kamboja andaman nikobar seychelles komoro karibia haiti bahama georgia".split(" "));
const PLACE_TR_MORE = new Set("seyşeller tasmanya formoza balear gürcü türkmen türkistan hispanyola serrado kap gat nikobar andaman sulavesi seram buru halmahera tanimbar yemen umman mozambik angola zanzibar kanarya azor korsika sardinya sicilya balkan alp karpat ural sahra yeniçağ".split(" "));
/* Dutch adjectives of a place that a source writes small. */
const NL_PLACES = new Set("egeïsche europese aziatische afrikaanse amerikaanse chinese japanse indische australische siberische perzische turkse griekse kaapse westamerikaanse annamitisch australisch aziatisch californisch iberisch indisch kaapverdisch kaspisch kaukasisch polynesisch siberisch spaanse franse duitse engelse italiaanse russische mexicaanse braziliaanse canadese noorse zweedse arabische".split(" "));
export function livingFirst(entry, lang, small = new Set(), people = null) {
  if (lang === "es") entry = entry.replace(/^(\p{L}+)-de /u, "$1 de ");
  if (lang === "de") return entry;
  const words = entry.split(" ");
  const [first] = words;
  let head = first;
  if (/^\p{Lu}/u.test(first) && !/\p{Lu}\p{Lu}/u.test(first)) {
    const low = first.toLocaleLowerCase(lang), plain = lang === "nl" && /^(?:valse|oosterse|westerse|noordse|rosse|inheemse|uitheemse|bosse|losse|trotse|kruise|paarse|grijze)$/.test(low), stem = low.split("-")[0], alone = words.length === 1;
    /* One Dutch word is a kind, a place inside it or not ("canadagans"). */
    const keeps = plain ? false : lang === "nl" ? /-\p{Lu}/u.test(first) || (!alone && (/(?:'s?|s)$/.test(first) || /(?:se|aanse|ische)(?:$|-)/.test(low) || NAMES.has(stem)))
      : lang === "tr" && (NAMES.has(stem) || PLACE_TR.has(stem) || /'/.test(first));
    if (!keeps) head = first[0].toLocaleLowerCase(lang) + first.slice(1);
  } else if (lang === "nl" && words.length > 1 && (NL_PLACES.has(first) || /^\p{Ll}{3,}ese$/u.test(first))) head = upper(first);
  /* Inside a name, a capital only on a name: not one that the same
     language writes small elsewhere, unless "de" and the like come before. */
  if (["es", "pt", "fr", "it", "pl"].includes(lang)) for (let i = 1; i < words.length; i++) {
    const w = words[i], low = w.toLocaleLowerCase(lang), after = /^(?:de|del|des|du|da|do|das|dos|di|la|las|los|san|santa|são|saint|sainte)$/i.test(words[i - 1]);
    if (lang === "es" && /^(?:Sur|Norte|Este|Oeste)$/.test(w) && words[i - 1] === "del") words[i] = low;
    else if (/^\p{Lu}\p{Ll}+$/u.test(w) && !after && small.has(low) && !NAMES.has(low)) words[i] = low;
    else if (/^\p{Ll}{4,}$/u.test(w) && /^(?:de|del|di|do|da)$/.test(words[i - 1]) && NAMES.has(low) && small.has("^" + low)) words[i] = upper(w);
  }
  /* Indonesian and Turkish sources write many places and people small. */
  if (people) {
    const all = [head, ...words.slice(1)];
    const place = (low) => (lang === "id" ? PLACE_ID.has(low) : PLACE_TR.has(low) || PLACE_TR_MORE.has(low));
    let lost = false;
    const out = all.map((w, k) => {
      const low = w.toLocaleLowerCase(lang), large = low[0].toLocaleUpperCase(lang) + low.slice(1);
      const next = (all[k + 1] || "").toLocaleLowerCase(lang), last = (all[k - 1] || "").toLocaleLowerCase(lang);
      if (lang === "tr" && /^(?:kuzey|güney|doğu|batı|orta|yeni)$/.test(low)) return place(next) || NAMES.has(next) ? large : low;
      if (lang === "id" && /^(?:utara|selatan|timur|barat|tengah|baru)$/.test(low)) return place(last) ? large : low;
      if (place(low)) return large;
      const named = people.has(low) || NAMES.has(low);
      if (/^\p{Ll}{4,}$/u.test(w)) return named && !WORDS_TOO[lang].has(low) ? large : w;
      if (k && /^\p{Lu}\p{Ll}+$/u.test(w) && small.has(low)) return low;
      /* A capital on no name we know: a label in title case, or English. */
      if (k && /^\p{Lu}\p{Ll}+$/u.test(w) && !named) lost = true;
      return w;
    }).join(" ");
    return lost ? "" : out;
  }
  return [head, ...words.slice(1)].join(" ");
}
