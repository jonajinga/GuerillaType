#!/usr/bin/env node
/* Build the themed word lists from their Wikidata snapshots
   (plans/word-lists.md, sections 5 and 7). No network: every list is made
   from scripts/wordlists/snapshots/<slug>.json, so anyone can rerun this
   and get the same bytes, and check-wordlist-themes does exactly that.

   For each theme and each language in themes.mjs (LANGS):
     1. take each item's label in the language, or else its "mul" label,
        the name Wikidata gives in every language (none: it is left out);
     2. normalize: NFC, the typographic apostrophe to the plain one, one
        space between words;
     3. drop a label with a digit or a mark other than a space, hyphen or
        apostrophe, a letter outside the language's script, more than 4
        words or 40 characters, or fewer than 2 letters;
     4. drop a Latin name standing in for a common one, and an English
        one of several words standing in for a translation (section 5.4);
     5. drop what the word filter blocks (engine/wordfilter.js, and the
        language's own set in wordfilter-langs.js) and what hold/ holds;
     6. keep the first of any two that differ only by case;
     7. even the capitals of words (evenCase), and order by the theme's fixed order, or by sitelinks, most first;
     8. keep at most `max`; write the list only if it is long enough
        (MIN, or for a closed set all of it in English and CLOSED_SHARE of
        it elsewhere).

   It writes src/data/words/<lang>-<slug>.json (and element-symbols.json),
   lib/wordlist-themes.json (the catalog the registry reads),
   lib/og/theme-labels.js (the names on link previews),
   src/assets/js/engine/theme-names.js (the names in the browser) and
   notes/data/wordlist-report.json (what each step dropped, and how far
   each theme's labels reach in every language of src/_data/languages.js).

   Usage: node scripts/wordlists/build-themes.mjs [--check]
          --check writes nothing and exits 1 if any file would change. */
import { readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { THEMES, SYMBOLS, SCIENTIFIC, FAMILIES, DEEP, TOP, LANGS, LANG_NAMES, MIN, CLOSED_MIN, CLOSED_SHARE, WIKIDATA_CODE } from "./themes.mjs";
import { isBlocked } from "../../src/assets/js/engine/wordfilter.js";
import { BLOCKED_BY_LANG } from "../../src/assets/js/engine/wordfilter-langs.js";
import LANGUAGES from "../../src/_data/languages.js";
import PLANT_THEMES from "./themes/plants.mjs";
import { livingCase, livingFirst } from "./living-case.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const SCRIPT_RE = { Latn: /^[\p{Script=Latin} '-]+$/u, Cyrl: /^[\p{Script=Cyrillic} '-]+$/u, Grek: /^[\p{Script=Greek} '-]+$/u, Arab: /^[\p{Script=Arabic}\u200c '-]+$/u, Hebr: /^[\p{Script=Hebrew} '-]+$/u };
const SCRIPT_OF = Object.fromEntries([["en", "Latn"], ...LANGUAGES.map((l) => [l.code, l.script])]);
const sha = (s) => createHash("sha256").update(s).digest("hex");
export const itemsHash = (items) => sha(JSON.stringify(items));

const snapshots = new Map();
export function loadSnapshot(slug) {
  if (snapshots.has(slug)) return snapshots.get(slug);
  const plain = join(HERE, "snapshots", `${slug}.json`);
  const read = JSON.parse(existsSync(plain) ? readFileSync(plain, "utf8") : gunzipSync(readFileSync(plain + ".gz")).toString("utf8"));
  snapshots.set(slug, read);
  return read;
}
/* The held entries: hold/<file>.json, one beside each file of themes/. */
export const HOLD = Object.assign({}, ...readdirSync(join(HERE, "hold")).filter((f) => f.endsWith(".json")).sort()
  .map((f) => JSON.parse(readFileSync(join(HERE, "hold", f), "utf8"))));

/* What readers mended, one file a language: { theme: { "as the label
   comes out of the rules": "as it should be", or "" to leave it out } },
   and under "*" what is mended in every theme that has it.
   The rules above it mend a cause; this holds the single slips a person
   found by reading a list from end to end. */
export const MEND = Object.fromEntries(readdirSync(join(HERE, "mend")).filter((f) => f.endsWith(".json")).sort()
  .map((f) => [f.replace(".json", ""), JSON.parse(readFileSync(join(HERE, "mend", f), "utf8"))]));

/* A theme's Wikidata items with ITIS's common names joined to them, by the
   species' scientific name: an ITIS name fills an item that has none of
   its own in a language, and a species Wikidata's query did not return
   follows the rest, in the order of its scientific name. */
const joined = new Map();
export function withItis(theme, snap) {
  if (!theme.itis) return snap;
  if (joined.has(theme.slug)) return joined.get(theme.slug);
  const itis = loadSnapshot(`itis-${theme.slug}`);
  if (itis.sha256 !== itemsHash(itis.items)) throw new Error(`itis-${theme.slug}: the snapshot's items do not match its sha256`);
  const byTaxon = new Map(itis.items.map((i) => [i.taxon.toLowerCase(), i]));
  const used = new Set();
  const items = snap.items.map((it) => {
    const more = it.taxon && byTaxon.get(it.taxon.toLowerCase());
    if (!more) return it;
    used.add(more.id);
    const labels = { ...it.labels };
    for (const [l, name] of Object.entries(more.labels)) if (!labels[l] || labels[l].toLowerCase() === it.taxon.toLowerCase()) labels[l] = name;
    return { ...it, labels };
  });
  const rest = itis.items.filter((i) => !used.has(i.id)).sort((a, b) => (a.taxon < b.taxon ? -1 : 1)).map((i) => ({ ...i, sitelinks: 0 }));
  const all = { ...snap, items: [...items, ...rest], itis };
  joined.set(theme.slug, all);
  return all;
}
const orderKey = (id) => (id.startsWith("ITIS") ? Infinity : Number(id.slice(1)));
const byKnown = (a, b) => b.sitelinks - a.sitelinks || (orderKey(a.id) === orderKey(b.id) ? 0 : orderKey(a.id) - orderKey(b.id));

/* Its file, from the repository's root. */
export const snapshotPath = (slug) => `scripts/wordlists/snapshots/${slug}.json${existsSync(join(HERE, "snapshots", `${slug}.json`)) ? "" : ".gz"}`;

/* An item's label in a language, or its "mul" label: the name Wikidata
   gives an item that is written the same in every language ("Python",
   "C++"), which often stands in for a label of the language's own. */
export const labelOf = (it, wd) => it.labels[wd] || it.labels.mul;

/* A kind of animal: a word that ends five or more English names. */
let kinds = null;
function kindOfAnimal(word) {
  if (!kinds) {
    const n = new Map();
    for (const t of THEMES.filter((x) => x.common)) for (const i of loadSnapshot(t.slug).items) {
      const last = (i.labels.en || "").toLowerCase().split(/[ -]/).at(-1);
      n.set(last, (n.get(last) || 0) + 1);
    }
    kinds = new Set([...n].filter(([, c]) => c >= 5).map(([w]) => w));
  }
  return kinds.has(word);
}
/* Entries of the English lists that are no English name: a Spanish one
   ("rana picuda"), or a Latin one led by its own genus, with no English
   word and no kind of animal in it ("Plagiotremus laudandus"). */
function notEnglish(s, item) {
  const [first, ...rest] = s.toLowerCase().split(" ");
  if (/(?:^| )(?:de la|de las|de los|con|sin) /.test(s.toLowerCase()) || /^(?:sapito|tlaconete|lagrimas|bao li|culebra|hierba|yerba mala|flor|palo|pez) /.test(s.toLowerCase() + " ")) return "another language";
  if (s.toLowerCase() === "golden shower") return "unfit for a classroom";
  if (!rest.length) return null;
  if (/^(?:anil|bejuco|limoncillo|uvero|paralejo|zarzabacoa|flor|helecho|cascabelillo|manazanilla|tibey|amor|wahini) |(?<!monito) del? (?:monte|san juan|santiago|pasto|cresta|ramón|hoz)$|^(?:palo de|yerba de|achicoria|capim|retama prieta|maçã|castanha|amêndoa|citrinos|ananás|maracujá)/i.test(s)) return "another language";
  if (/^(?:arnoglossum|sauteur|casia|loto|rana|salamandra|bagre|sardina)$/.test(first)) return "another language";
  const genus = (item.taxon || "").split(" ")[0].toLowerCase();
  if (first === genus && !ENGLISH.has(first) && rest.every((w) => !ENGLISH.has(w) && !kindOfAnimal(w))) return "the Latin name";
  return null;
}

const PLANTS = new Set(PLANT_THEMES.map((t) => t.slug));

/* The Latin name, in two words, of every living thing here. */
let latin = null;
function latinNames() {
  if (!latin) latin = new Set(THEMES.filter((x) => x.common).flatMap((t) => loadSnapshot(t.slug).items.map((i) => (i.taxon || "").toLowerCase().split(" ").slice(0, 2).join(" ")).filter((n) => n.includes(" "))));
  return latin;
}

/* Any genus and any species word of the themes walked genus by genus: a
   label made of one of each is a Latin name, whichever species it was once
   given to ("Ceratothoa novae-zelandiae"). */
let latinParts = null;
function looksLatin(s) {
  if (!latinParts) {
    latinParts = { genera: new Set(), species: new Set() };
    for (const t of THEMES.filter((x) => x.clade)) for (const i of withItis(t, loadSnapshot(t.slug)).items) {
      const [g, ...rest] = (i.taxon || "").toLowerCase().split(" ");
      latinParts.genera.add(g);
      for (const w of rest) latinParts.species.add(w);
    }
  }
  const [g, w, ...rest] = s.toLowerCase().split(" ");
  /* "Pandora sphinx" and "sphinx gorgon" are names of moths. */
  if (g === "sphinx" || (w && (kindOfAnimal(w) || /[^a-z-]/.test(w)))) return false;
  return !rest.length && (w ? latinParts.genera.has(g) && (latinParts.species.has(w) || /(?:us|um|is|ae|ii|ensis|oides|ata|atus|orum)$/.test(w)) : /(?:idae|inae|oidea)$/.test(g));
}

/* Words for a people, or for a person's body, that are hurtful and still
   stand in the common names of animals and plants (found December 22, 2026,
   when the Dutch lists were read whole). An entry with one is left out in
   every language. The scientific names are fixed by a code and stay. */
export const HURTFUL = /leprech?aun|лепр[еи]кон|leporin(?!us)|заячь|zajęcz[ae] warg|eunuch|евнух|eunuc|kaffer|kafir(?!i)|(?<![\p{L}])caf(?:re|fre)s?(?![\p{L}])|кафрск|hott?entot|hotentot|готтентот|(?<!stej|[cs]e)neger|joo?denvis|judenfisch|jewfish|eskimo|esquimau|esquim[oó](?![\p{L}])|gyps(?:y|ies)|zigeuner|(?<![\p{L}])gitan[oa](?![\p{L}])|(?<![\p{L}])mohren(?!heim)|moriaan|mulat[oa]s?(?![\p{L}])|mulâtre|squaw|harelip|bec-de-lièvre|kannib|mongolo[iï]d|mongolism|монголизм|mental(?:e|er)? retard/iu;
/* One label, cleaned, or the reason it is dropped. */
export function clean(label, lang, item, theme) {
  if (!label) return { why: "no label" };
  let s = label.normalize("NFC").replace(/[\u2019\u02bc]/g, "'").replace(/\s+/g, " ").trim();
  /* Arabic script: no vowel marks (harakat, the dagger alef) and no
     tatweel, the stretching stroke; the forms of alef and hamza are
     spelling and stay (plans/word-lists.md, section 5.6). */
  if (SCRIPT_OF[lang] === "Arab") s = s.replace(/ ?- ?/g, "-").replace(/[\u064b-\u065f\u0670\u0640]/g, "").replace(/\s+/g, " ").trim();
  if (theme.strip && theme.strip[lang]) s = s.replace(new RegExp(theme.strip[lang], "iu"), "");
  /* The theme's own rule for what belongs in it, by the English name. */
  const inEnglish = item.labels.en || item.labels.mul || "";
  if (inEnglish && ((theme.keep && !theme.keep.test(inEnglish)) || [theme.drop].flat().some((d) => d && d.test(inEnglish)))) return { why: "not of the theme" };
  if (HURTFUL.test(s)) return { why: "a hurtful word" };
  /* An acronym alone ("MORB") is a code to a reader, not a name. */
  if (theme.terms && /^[\p{Lu}-]{2,}$/u.test(s)) return { why: "an acronym alone" };
  const marks = theme.marks || "";
  const bare = [...s].filter((ch) => !marks.includes(ch)).join("");
  if (/\p{N}/u.test(s)) return { why: "a digit" };
  if (/[^\p{L}\p{M}\u200c '-]/u.test(bare)) return { why: "a mark" };
  if (!(SCRIPT_RE[SCRIPT_OF[lang]] || SCRIPT_RE.Latn).test(bare.replace(/^[ '-]+|[ '-]+$/g, "") || "x")) return { why: "another script" };
  if (theme.noNumerals && /(?:^| )[IVXLCDM]+(?: |$)/.test(s)) return { why: "a number" };
  if (s.split(" ").length > 4 || s.length > 40) return { why: "too long" };
  if ([...bare.replace(/[ '-]/g, "")].length < (theme.minLetters || 2)) return { why: "too short" };
  if (theme.common && item.taxon) {
    /* The Latin name, or an older one that shares its genus or its
       species word, standing in for a common one. */
    const low = s.toLowerCase(), latin = item.taxon.toLowerCase().split(" ");
    const shaped = /^\p{Lu}\p{Ll}+ \p{Ll}+$/u.test(s), two = low.split(" ");
    if (low === item.taxon.toLowerCase() || (latin.length > 1 && shaped && (two[0] === latin[0] || two[1] === latin[1]))) return { why: "the Latin name" };
  }
  if (theme.common && lang === "en") {
    const why = notEnglish(s, item);
    if (why) return { why };
  }
  /* A genus or a family alone, standing in for the species' name in
     another language ("Nechamandra", "Cephalotaceae"). */
  if (theme.common && lang !== "en" && item.taxon && (/^\p{Lu}\p{Ll}+aceae$/u.test(s) || s.toLowerCase() === item.taxon.split(" ")[0].toLowerCase())) return { why: "the Latin name" };
  /* Another Latin name of the species, under an older genus, or English
     left standing in a language that has its own word. */
  if (theme.common && lang !== "en") {
    const parts = s.toLowerCase().split(" ");
    if (parts.length > 1 && latinNames().has(parts.slice(0, 2).join(" "))) return { why: "the Latin name" };
    if (s.toLowerCase() === (item.labels.en || "").toLowerCase() && /(?:root|wort|fish|bird|grass|weed|berry|flower|vine|bush|tail|cistern|devil)$/i.test(s)) return { why: "the English name" };
  }
  /* An English label left in a language that spells the term its own way:
     Indonesian and Turkish write "f", "t" and "k" for "ph", "th" and a hard
     "c", and Dutch ends a medicine in "-ine" or "-aat". */
  if (theme.terms && lang !== "en" && s.toLowerCase() === (item.labels.en || "").toLowerCase()) {
    const foreign = { id: /ph|th|x|q|y[lnr]|c(?=[aouklrt]|$)|amide$|ine$|ide$|ate$/i, tr: /ph|th|x|q|w|[aeiou]c[aou]|c[lrkt]|y[st]|ous$|ate$|ide$/i, nl: theme.slug === "medicines" ? /(?:in|ate)$/i : /(?:ary|ies|ous|ic) |drome$/i }[lang];
    if (foreign && foreign.test(s)) return { why: "the English name" };
  }
  if ((theme.common || theme.terms) && lang !== "en" && /[ ]/.test(s) && item.labels.en && s.toLowerCase() === item.labels.en.toLowerCase()) return { why: "the English name" };
  if (theme.family === "places" && REGION.test(s)) return { why: "not of the theme" };
  if (theme.family === "places" && lang !== "en" && s === (item.labels.en || "").normalize("NFC").replace(/[\u2019\u02bc]/g, "'") && ENGLISH_PLACE.test(s)) return { why: "the English name" };
  if (theme.clade && looksLatin(s)) return { why: "the Latin name" };
  const code = lang === "no" ? "no" : lang;
  if (lang === "en" ? isBlocked(s) : isBlocked(s, BLOCKED_BY_LANG[code] || new Set())) return { why: "the word filter" };
  if ((HOLD[theme.slug] || []).some((h) => h.id === item.id && (!h.lang || h.lang === lang))) return { why: "held" };
  return { word: s };
}

/* Wikidata begins one label with a capital and the next without, for no
   reason of the language's ("Tulang" beside "tulang belakang"). Where a
   theme's names are words (terms, common names), a first word loses its
   capital when the same list also writes that word small, so a name keeps
   its own ("Alzheimer"). German nouns keep theirs. English medical terms
   keep a few words that are also a place capital. */
const PLACES = new Set(["cape", "china", "java", "jersey", "polish", "manila", "mandarin", "guinea", "reunion", "ascension", "christmas", "easter", "canary", "solomon", "society"]);
/* British spellings to American ones: VarCon's words, as the site's own
   British spelling setting has them, and the medical roots. */
const VARCON = new Map(Object.entries(JSON.parse(readFileSync(join(ROOT, "src/data/spelling/en-gb.json"), "utf8")).words).map(([us, gb]) => [gb, us]));
const ROOTS = [[/oedem/, "edem"], [/(?<![a-np-z])oesoph/, "esoph"], [/oestr/, "estr"], [/haem/, "hem"], [/aemi/, "emi"], [/anaesth/, "anesth"], [/paed(?!er)/, "ped"], [/gynaec/, "gynec"], [/leucoc/, "leukoc"], [/leukaem/, "leukem"], [/rrhoea/, "rrhea"], [/tumour/, "tumor"], [/goitre/, "goiter"], [/colour/, "color"], [/labour/, "labor"], [/caec/, "cec"], [/faec/, "fec"], [/foet/, "fet"], [/manoeuvr/, "maneuver"], [/maneuvere$/, "maneuver"], [/sulph/, "sulf"], [/^aluminium$/, "aluminum"], [/algaemia/, "algemia"], [/^grey(ing)?$/, "gray$1"], [/humour$/, "humor"], [/orrhoe/, "orrhe"], [/smoulder/, "smolder"], [/behaviour/, "behavior"], [/^moustache$/, "mustache"], [/^hypocalcemia$/, "hypocalcemia"]];
const american = (low) => { let w = VARCON.get(low) || low; for (const [a, b] of ROOTS) w = w.replace(a, b); return w; };
/* An ending no name has, in the sciences: "Omentopexy", "Cerebral". */
const TERM = /(?:tomy|stomy|plasty|pexy|scopy|graphy|metry|ology|lysis|desis|esis|osis|itis|oma|emia|uria|therapy|al|ic|ar|ous|ive|ase|ation|sion|ing|ity|ment|ectasia|algia|pathy|gram|scope|tome|meter|cyte|blast|ite)$/;
const EPONYM = /^(?:sign|signs|reflex|syndrome|disease|triad|test|procedure|operation|maneuver|technique|forceps|catheter|scissors|knife|spots?|bodies|body|line|law|phenomenon|clamp|drain|tube|splint|brace|needle|retractor|cell|cells|space|fossa|ligament|nucleus|canal|gland|glands)$/;
/* The words of science a name stands before ("Euler function"). */
const SCIENCE_EPONYM = /^(?:theorem|theorems|inequality|lemma|identity|identities|conjecture|formula|equation|equations|algebra|space|spaces|group|groups|number|numbers|function|functions|constant|paradox|transform|integral|series|polynomial|polynomials|matrix|curve|problem|axiom|axioms|effect|distribution|process|graph|surface|tensor|tiling|polyhedron|pentagon|triangle|circle|sphere|solid|scale|unit|units|steel|gold|bronze|alloy|metal|silver|temperature|length|radius|energy|time|law|flask|burner|dish|funnel|tube|apparatus|viscometer|thermometer|calorimeter|crucible|bottle|blue|green|red|violet|yellow|sign|signs|reflex|syndrome|disease|triad|test|procedure|operation|maneuver|technique|forceps|catheter|scissors|knife|spots?|bodies|body|line|law|phenomenon|clamp|drain|tube|splint|brace|needle|retractor|cell|cells|space|fossa|ligament|nucleus|canal|gland|glands)$/;
/* Terms of medicine that are no one's name, found with a false capital
   when the lists were read (release 615), and whole entries written in
   title case. English only; they win over the rules below. */
const SMALL_TERMS = new Set(`
  acrodynia acrogeria adducted adenoma agalactia agger akinete alacrima amazia amiodarone amphistomiasis
  amyoplasia anetoderma angiomatoid angor anisomastia annulate anosodiaphoria anotia aortoiliac apolipoprotein
  arrhinia auxospore azygos bili bionator bipennate blepharo-cheilo-odontic bowenoid bronchoscopic bruit
  camptocormia captopril caput cardiogeriatrics catlin chandelier chloroquine chyloderma claustrum comedone
  coracoid cordis cranio-corpography craniotabes cribriforme cryoextraction cryomassage denticulate diploë
  drawer dystelephalangy ebullism endoscopically epignathus epipterygoid excimer falciform fascia fimbria
  flurona fundiform ghost gigantiform glabella goblet gonion guidepost helicotrema hemihypertrophy
  hemoglobinopathy hemolacria heterophile hindgut histoid hydrodissection hyperchlorhydria hyperlocomotion
  hypopyon ideophrenia ignipuncture iliopsoas indeterminate infraglenoid infrahyoid interspinales
  intertransversarii intertransverse intrapulmonary jackstone keratoglobus kuru labile laminaria latrodectism
  leishmanin leptoid leukedema levocardia lift livedoid lomilomi lymphatic macrocephaly-capillary
  menometrorrhagia mesomark metacarpalia microcoria microfracture microneedles microspherophakia milium
  morcellator myodisc myrtiformis necropsy neuromusculoskeletal nonstress obex odonto-onycho-dermal
  onychoatrophy opisthion opisthocranion opsismodysplasia oscillopsia ossa overdenture pachygyria pagetoid
  palilalia paradidymis paraganglion peau phlegmasia phocomelia photophthalmia pilon pisohamate platybasia
  pole polydendrocytes polymenorrhagia polymetatarsia porta portopulmonary poxviridae precapillary predentary
  princeps probang pseudo-goiter pseudopelade pseudosubarachnoid quadriga retiform rhinovirus risus salicylate
  sardonicus secretin secretin-cholecystokinin serrefine sessile sestamibi sinus slump spica
  spondyloenchondrodysplasia sternopericardiac strabismus subserosa syngnathia taenia taktil taurodontism
  tourniquet trichomegaly trismus-pseudocamptodactyly tumid unipennate ventriculo-peritoneal warfarin
  wristbrace zygoma`.split(/\s+/).filter(Boolean));
/* The same for the sciences: words that are no one's name. */
const SCIENCE_SMALL = new Set(`lithophysa hypersolvus pozzolan coralline orthoceras veiki sphagnetalia oxycocco-sphagnetea intra-arc lee roaring lake-effect cyclonic roof edition feminist shell loop collage tameness scallop omega-categorical corona crank disc pivot seesaw spherical generalized inverse virtually measurable multivariate restricted cocycle equidistribution matrix analytic mixture-space angle-angle optional continuous endemic nominal global endless vapour recoil encircled median discrete semi-thue quadratic round symmetric contracted hidden scatterplot equidissection rectified floret kisrhombille pseudo-deltoidal centroidal tetrahemihexacron hexahemioctacron planigon perfect inline electro-biochemical wetted-wall pill thermal autosampler homogenizer alumina carbene spinel anthochlor perylene fluorone acetocarmine diarylide azin chlorobactene nigrosene arylide indicaxanthin kumkum turnsole sap phosphor bismuth gum linear deoxidized nephelometric livestock standard metr`.split(" ").filter(Boolean));
/* A kind of thing, small wherever it stands but first ("Horsham stone"). */
const KIND_TERMS = new Set("marble stone sandstone slate granite travertine conglomerate breccia quartzite limestone schist phyllite roach measures member grit tuff chert wind winds jet wave gloom glory cloud tomb sinkhole face theorem theorems law conjecture inequality equation equations complexity functions transform summation similarity decomposition invertibility limit central mapping master trace unit units scale pressure deficit size rate stratigraphic age crystal rectangle triangle yellow blue green black brown red white earth steel metal bronze babbitt stellations dodecahedron coefficient number numbers constant".split(" "));
/* The sources begin some ordinary names of food plants with a capital. A
   fruit's or a vegetable's variety keeps the one it is written with
   ("Discovery", "Beauty of Kent"); these are no variety. */
const ORDINARY = new Set(("banana|navel orange|chocolate navel orange|exotic fruit|genetically modified tomato|heirloom tomato|pear tomato|black grape|white raisins|traditional dried fruit|sun-dried banana|"
  + "napa cabbage|spaghetti squash|ornamental kales and cabbages|potatoes of chiloé|quelite|red leaf lettuce|baby napa cabbage|yellow summer squash|russet potato|open field cucumber|radicchio of verona|radicchio di chioggia|"
  + "melon de guadeloupe|winter greens|arrow-shaft cabbage|melon du quercy|kintoki carrot|napa|orange bell peppers|herbes de provence|banana pepper|chicory from goriška|cherry pepper|paprika of szeged|paprika of kalocsa|lettuce leaf basil|sacred herbs|taco seasoning").split("|"));
const AS_WRITTEN = {
  "chandrasekhar limit": "Chandrasekhar limit",
  "hermite constant": "Hermite constant",
  "hill tetrahedron": "Hill tetrahedron",
  "Ferrouranium": "ferrouranium",
  "Silumin": "silumin",
  "Morning glory cloud": "morning glory cloud",
  "chlorophyll A": "chlorophyll a",
  "chlorophyll B": "chlorophyll b",
  "chlorophyll C": "chlorophyll c",
  "chlorophyll D": "chlorophyll d",
  "chlorophyll F": "chlorophyll f",
  "Meso-zeaxanthin": "meso-zeaxanthin",
  "Actinoform cloud": "actinoform cloud",
  "Casparian strip": "Casparian strip",
  "casparian strip": "Casparian strip",
  "Lady of the lake": "Lady of the Lake",
  "Flower of the town": "Flower of the Town",
  "Beauty of bath": "Beauty of Bath",
  "Court of wick": "Court of Wick",
  "Beauty of stoke": "Beauty of Stoke",
  "Kienbock's disease": "Kienböck's disease",
  "peptidyl-asp metalloendopeptidase": "peptidyl-Asp metalloendopeptidase",
  "Von Willebrand factor": "von Willebrand factor",
  "Birt-Hogg-Dube syndrome": "Birt-Hogg-Dubé syndrome",
  "Emergency Bandage": "emergency bandage",
  "Surgical Stapler": "surgical stapler",
  "Middle Ear Implant": "middle ear implant",
  "Zygoma Implant": "zygoma implant",
  "Digital Hearing Aid": "digital hearing aid",
  "Throat Cancer": "throat cancer",
  "Pratt Test": "Pratt test",
  "Holly Leaf sign": "holly leaf sign",
  "Sinus Lift": "sinus lift",
  "Maylard Incision": "Maylard incision",
  "Modified Gibson Incision": "modified Gibson incision",
  "Parallel Walk Test": "parallel walk test",
  "Esalen Massage": "Esalen massage",
  "Harvard Step Test": "Harvard step test",
  "Facial Autologous Muscular Injection": "facial autologous muscular injection",
  "Bronchoscopic Lung Volume Reduction": "bronchoscopic lung volume reduction",
  "Surround Optical Fiber Immunoassay": "surround optical fiber immunoassay",
  "Emergency Preservation and Resuscitation": "emergency preservation and resuscitation",
  "Heidelberg Retinal Tomography": "Heidelberg retinal tomography",
  "Brunner Syndrome": "Brunner syndrome",
  "Handigodu Syndrome": "Handigodu syndrome",
  "Upshaw Schulman Syndrome": "Upshaw-Schulman syndrome",
  "Bainbridge Ropers Syndrome": "Bainbridge-Ropers syndrome",
  "Highlander Syndrome": "Highlander syndrome",
  "Warfarin Embryopathy": "warfarin embryopathy",
  "Lymphatic Malformation": "lymphatic malformation",
  "Green Tobacco Sickness": "green tobacco sickness",
  "Meningococcal Group B disease": "meningococcal group B disease",
  "Musicians' Medicine": "musicians' medicine",
  "Neuromusculoskeletal Medicine": "neuromusculoskeletal medicine",
  "Migraine Disability Assessment Test": "migraine disability assessment test",
  "Taylor Spatial Frame": "Taylor spatial frame",
  "Goldmann Applanation Tonometer": "Goldmann applanation tonometer",
  "Quad Helix": "quad helix",
  "Patient Specific Talus Spacer": "patient-specific talus spacer",
  "Morgan Lens": "Morgan lens",
  "Fakir's Crutch": "fakir's crutch",
  "Yergason's Test": "Yergason's test",
  "Post-Intensive Care Unit Rehabilitation": "post-intensive care unit rehabilitation",
  "OCT Biomicroscopy": "OCT biomicroscopy",
  "Pre-Descemet's Endothelial Keratoplasty": "pre-Descemet's endothelial keratoplasty",
  "hayling and Brixton tests": "Hayling and Brixton tests",
  "Cribriforme Fascia": "cribriform fascia",
  "Debakey forceps": "DeBakey forceps",
  "Japanese Meridian Therapy": "Japanese meridian therapy"
};
const ENGLISH = new Set(JSON.parse(readFileSync(join(ROOT, "src/data/words/en-50k.json"), "utf8")).words);
/* The names in medicine's terms, small letters: a word the English lists
   write with a capital once they are even ("Gilbert's syndrome"), or one
   that follows "of" in a language that puts the name last ("síndrome de
   Harboyan"). In every other language but German a term begins small
   unless it begins with one of them. Wikidata begins most labels with a
   capital in Spanish, Turkish or Russian, which none of them does. */
/* Each family of themes by itself: "red" is a word in one and a name in
   another. */
const familyNames = new Map();
function namesInTerms(family) {
  if (familyNames.has(family)) return familyNames.get(family);
  const termNames = new Set();
  familyNames.set(family, termNames);
  for (const t of THEMES.filter((x) => x.terms && x.family === family)) {
    const snap = loadSnapshot(t.slug);
    for (const { word } of entries({ ...t, max: Infinity, varieties: false, lower: t.slug === "plant-parts" ? undefined : t.lower }, snap, "en").kept) for (const w of word.split(/[ -]/)) if (/^\p{Lu}\p{Ll}/u.test(w)) termNames.add(w.replace(/'s?$/, "").toLowerCase());
    for (const i of snap.items) for (const l of ["es", "fr", "it", "pt"]) for (const m of (i.labels[l] || "").matchAll(/ (?:de|di|du|da|do|von|van) (\p{Lu}\p{Ll}+)/gu)) termNames.add(m[1].toLowerCase());
  }
  /* Common words that some label writes large after "of". */
  for (const w of "anemia edema test sulcus nevo doença syndrome post pre corpo costa disease arhinia celosomia blok kapur tissue la human hantavirus couvade resistência mesocardia camera pompe malate fruttosio ferro glucosio".split(" ")) termNames.delete(w);
  return termNames;
}
/* Inside a term, a word this language writes small in two other terms or
   more is small here too: "efor testi", "hernia inguinalis". */
const termWords = new Map();
function smallInTerms(lang, family) {
  const key = `${lang} ${family}`;
  if (termWords.has(key)) return termWords.get(key);
  const n = new Map();
  for (const t of THEMES.filter((x) => x.terms && x.family === family)) for (const i of loadSnapshot(t.slug).items) for (const w of new Set((i.labels[lang] || "").split(" ").slice(1))) if (/^\p{Ll}{3,}$/u.test(w)) n.set(w, (n.get(w) || 0) + 1);
  const out = new Set([...n].filter(([, k]) => k >= 2).map(([w]) => w));
  termWords.set(key, out);
  return out;
}
const insideSmall = (word, lang, family) => word.split(" ").map((w, i, all) => {
  const low = w.toLocaleLowerCase(lang);
  return i && /^\p{Lu}\p{Ll}{2,}$/u.test(w) && smallInTerms(lang, family).has(low) && !namesInTerms(family).has(low) && !/^(?:de|del|des|di|du|da|do|von|van)$/.test(all[i - 1]) ? low : w;
}).join(" ");
/* German writes its nouns large and an adjective small, unless it is made
   from a person's or a place's name ("Henlesche Schleife"). A first word
   with an adjective's ending before a noun is one; these are not. */
const DE_KEEP = new Set("aldolase carboxypeptidase computer culture dyschondrosteose exekutive foster germacren glutathiontransferase muskeldystrophie phospholipase platter proteinkinase reverse ribonukleasen sandifer stibophen tyrosinkinase upper achondrogenesie afrikanische amerikanische australische brasilianische boettcherische deutsche europäische japanische norwegische omsker pacchionische siamesische spanisches spanische südamerikanischen südamerikanische venezolanische".split(" "));
const DE_NAMED = /[^i]sche[rsn]?$/;
function germanFirst(word, family, slug) {
  const [first, next, ...rest] = word.split(" ");
  const adjectives = /^\p{Ll}[\p{Ll}-]+(?:e|er|es|en)$/u.test(next || "") && rest.some((w) => /^\p{Lu}/u.test(w));
  if (!next || !(adjectives || /^\p{Lu}/u.test(next)) || !/^\p{Lu}[\p{Ll}-]+(?:e|er|es|en)$/u.test(first)) return word;
  const person = /^(.+?)(?:i?sch)(?:e|er|es|en)$/.exec(first.toLowerCase());
  /* "Cetechowitzer Marmor": a stone by its place. */
  if ((slug === "rocks" && /er$/.test(first) && !/^(?:grauer|roter|gelber|weißer|schwarzer|grüner|blauer|brauner|harter|weicher|.*(?:isch|ig|lich|iert)er)$/i.test(first)) || /(?:meter|liter|kilogramm)$/i.test(first)) return word;
  if (DE_KEEP.has(first.toLowerCase()) || DE_NAMED.test(first) || (family === "science" && person && [person[1], person[1] + "i", person[1] + "e"].some((w) => namesInTerms(family).has(w)))) return word;
  return first[0].toLowerCase() + word.slice(1);
}
const beginsSmall = (word, lang, family) => {
  const [first] = word.split(" "), parts = first.split("-");
  if (!/^\p{Lu}\p{Ll}/u.test(first) || /\p{Lu}.*\p{Lu}/u.test(parts[0]) || parts.some((w) => /^\p{Lu}\p{Ll}+/u.test(w) && !/\p{Lu}$/u.test(w) && namesInTerms(family).has(w.toLowerCase().replace(/'\p{L}*$/u, "")))) return word;
  return first[0].toLocaleLowerCase(lang) + word.slice(1);
};
/* The words a language writes small in the names of living things, and
   those it also writes with a capital, marked "^". */
/* The themes walked genus by genus are judged on all the names; the rest on
   their own, so a list of moths never moves a capital in a list of birds. */
const evidence = (walked) => THEMES.filter((x) => x.common && (walked || !x.clade));
const smallWords = new Map();
function smallIn(lang, walked = false) {
  const key = lang + walked;
  if (smallWords.has(key)) return smallWords.get(key);
  const small = new Map(), out = new Set();
  for (const t of evidence(walked)) for (const i of loadSnapshot(t.slug).items) for (const w of (i.labels[lang] || "").split(" ").slice(1)) {
    if (/^\p{Ll}{3,}$/u.test(w)) small.set(w, (small.get(w) || 0) + 1);
    else if (/^\p{Lu}\p{Ll}{2,}$/u.test(w)) { const k = "^" + w.toLocaleLowerCase(lang); small.set(k, (small.get(k) || 0) + 1); }
  }
  for (const [w, n] of small) if (n >= 2 && (w.startsWith("^") || (n >= 3 || n >= (small.get("^" + w) || 0)))) out.add(w);
  smallWords.set(key, out);
  return out;
}
/* The kinds of fruit, vegetable and spice: the first word of a label whose
   English is an ordinary word written small. */
const foods = new Map();
function kindsOfFood(lang) {
  if (!foods.has(lang)) foods.set(lang, new Set(THEMES.filter((x) => x.varieties).flatMap((t) => loadSnapshot(t.slug).items.filter((i) => /^\p{Ll}/u.test(i.labels.en || "") || ENGLISH.has((i.labels.en || "").toLowerCase())).map((i) => (i.labels[lang] || "").split(" ")[0].toLocaleLowerCase(lang)))));
  return foods.get(lang);
}
/* The people in the English names of living things: "Wallace's". */
const people = new Map();
function peopleOfNames(walked = false) {
  if (!people.has(walked)) people.set(walked, new Set(evidence(walked).flatMap((t) => loadSnapshot(t.slug).items.flatMap((i) => [...(i.labels.en || "").matchAll(/(\p{Lu}[\p{L}]{2,})'s?(?= |$)/gu)].map((m) => m[1].toLowerCase())))));
  return people.get(walked);
}
/* The sciences' own habits, language by language, found when the lists were
   read (December 22, 2026). */
const FIRST_SMALL = { fr: /^(?:Programme|Pierre|Station|Sonde|Satellite|Navette|Mission|Marbre) (?=\p{L})/u, it: /^(?:Marmo|Pietra|Programma|Stazione|Missione|Sonda) (?=\p{L})/u, pt: /^(?:Missão|Programa|Estação|Sonda|Satélite) (?=\p{L})/u };
const UNIT_NAMES = /^(?:Einstein|Darcy|Rayleigh|Clausius|Lambert|Poiseuille|Langmuir|Kelvin|Fresnel|Rydberg|Hartree|Pascal|Curie|Gauss|Debye|Gilbert|Newton|Henry|Prony)$/;
function ofScience(word, theme, lang) {
  if (theme.family !== "science") return word;
  /* Dutch minerals and rocks end in "-iet". */
  if (lang === "nl" && /^(?:minerals|rocks)$/.test(theme.slug)) word = word.replace(/(\p{L}{3,})ite(?=$| )/gu, "$1iet").replace(/^\p{Lu}(?=\p{Ll}+iet$)/u, (c) => c.toLowerCase());
  /* Polish writes an age small ("lochkow", "późna kreda"). */
  if (lang === "pl" && theme.slug === "geologic-time") word = word.toLowerCase();
  if (theme.slug === "units" && lang !== "de" && UNIT_NAMES.test(word)) word = word.toLowerCase();
  if (lang === "fr") word = word.replace(/(^| )de (?=[aeiouàâéèêëîïôûAEIOUÉÈÎÔ])(?!onz)/gu, "$1d'");
  const first = FIRST_SMALL[lang];
  return first && first.test(word) ? word[0].toLowerCase() + word.slice(1) : word;
}
/* The word for the kind of place, small before the name in the languages that
   write it so ("río Ebro", "lac Léman", "пролив Босфор"). The rest write it
   large, or, as Polish does, by a rule of grammar no list of words can hold. */
const KIND = (words) => new RegExp(`^(?:${words})(?= \\p{L}| d')`, "iu");
const PLACE_KIND = {
  es: KIND("río|lago|laguna|embalse|bahía|golfo|estrecho|mar|canal|fiordo|ensenada|océano|monte|montes|volcán|pico|cerro|isla|islas|archipiélago|península|cabo|desierto|parque nacional|sierra|cordillera|montañas|catarata|cataratas|cascada|cascadas|salto|saltos|punta"),
  fr: KIND("rivière|fleuve|lac|lagune|étang|réservoir|baie|golfe|détroit|mer|océan|canal|fjord|anse|mont|monts|montagnes|pic|pointe|aiguille|volcan|île|îles|archipel|péninsule|presqu'île|cap|désert|parc national|massif|chaîne|cascade|cascades|chute|chutes"),
  it: KIND("fiume|lago|laguna|baia|stretto|golfo|insenatura|canale|mar|mare|oceano|fiordo|monte|monti|vulcano|picco|isola|isole|arcipelago|penisola|capo|deserto|parco nazionale|catena|massiccio|cascata|cascate"),
  pt: KIND("rio|lago|lagoa|laguna|baía|estreito|golfo|mar|oceano|canal|fiorde|enseada|monte|montes|montanhas|pico|vulcão|ilha|ilhas|arquipélago|península|cabo|deserto|parque nacional|serra|cordilheira|catarata|cataratas|cachoeira|cascata|quedas"),
  ru: KIND("река|озеро|пролив|залив|бухта|море|гора|горы|пик|вулкан|остров|острова|архипелаг|полуостров|мыс|пустыня|национальный парк|хребет|водопад|водопады|водохранилище|лагуна"),
};
/* Names that are a country's or a whole of their own, though they begin so. */
const PLACE_WHOLE = /^(?:Cabo Verde|Sierra Leona|Serra Leoa|Costa Rica|Cap-Vert)$/u;
/* Where the word for the kind is written large, it is large in every entry
   ("Socorro Adası", "Nationaal Park Muddus", "Atysh Waterfall"). */
const PLACE_LARGE = {
  en: / (?:waterfalls?|falls|mountain range|mountains?|range|desert|river|lake|bay|sea|strait|gulf|island|islands|archipelago|peninsula|national park|volcano|hills|plateau|canal|channel|lagoon)$/u,
  nl: /^nationaal park(?= )| nationaal park$/iu,
  pl: /^(?:park narodowy|jezioro|morze|zatoka|cieśnina|góry|półwysep|przylądek|pustynia|wodospad)(?= )/iu,
  tr: / (?:ulusal parkı|mill[iî] parkı|adası|adaları|takımadaları|gölü|nehri|çayı|dağı|dağları|körfezi|denizi|boğazı|yarımadası|burnu|çölü|şelalesi|yanardağı|platosu)$/iu,
  id: /^(?:air terjun|gunung berapi|taman nasional|gunung|danau|sungai|pulau|kepulauan|teluk|selat|laut|tanjung|semenanjung|pegunungan|gurun)(?= )/iu,
};
/* A label that is of the region, not the place. */
const REGION = /^(?:provincia|prefettura|prefectura|préfecture|province|provinz|provincie|distrito|district|distretto|distrik|distrikt|kabupaten|gemeente|comune|municipio|município|municipality|municipalité|prowincja|prefektura|gmina|powiat|prowincja|провинция|район|округ|городской округ|محافظة|مقاطعة|بلدية|ولاية|исторический центр|centro storico|centro histórico) /iu;
const large = (words, lang) => words.replace(/(^| )(\p{L})/gu, (_, gap, c) => gap + c.toLocaleUpperCase(lang));
function ofPlaces(word, lang) {
  if (PLACE_WHOLE.test(word)) return word;
  if (PLACE_LARGE[lang]) word = word.replace(PLACE_LARGE[lang], (m) => large(m.toLocaleLowerCase(lang), lang));
  const kind = PLACE_KIND[lang] && PLACE_KIND[lang].exec(word);
  if (kind) return kind[0].toLocaleLowerCase(lang) + word.slice(kind[0].length);
  /* A place's name begins large in every language that has large letters,
     but for a small word of its own ("'s-Hertogenbosch", "ʻEua"). */
  return /^\p{Ll}{2}/u.test(word) ? word[0].toLocaleUpperCase(lang) + word.slice(1) : word;
}
/* An English name left standing in another language: it is the English one,
   and holds the English word for the kind of place. */
const ENGLISH_PLACE = /(?:^| )(?:River|Lake|Lakes|Mount|Mountain|Mountains|Bay|Sea|Ocean|Strait|Straits|Island|Islands|Isle|Park|Falls|Waterfall|Cape|Peninsula|Range|Hills?|Gulf|Desert|City|Channel|Sound|Harbou?r|Reservoir|Volcano|Peak|Point|Creek|Lagoon|Of|of|the|and)(?: |$)/;
/* The word for the animal is small before a breed's name, though the sources
   begin most of them with a capital ("koń huculski", "cheval mongol"). */
export const HORSE = { pl: /^(?:Koń|Kuc|Walijski kuc)(?= )/u, es: /^Caballo(?= )/u, fr: /^(?:Cheval|Poney|Trotteur)(?= )/u, it: /^(?:Cavallo|Trottatore)(?= )/u };
export function evenCase(out, theme, lang) {
  /* A variety is a name in any language ("Spartan", "Kalterer Böhmer"), and
     so is a family of plants. A fruit that the language writes small in the
     names of other plants is no variety. */
  if (theme.varieties && lang !== "en") return lang === "de" ? out : out.map((e) => { const [w] = e.word.split(" "), low = w.toLocaleLowerCase(lang); return smallIn(lang).has(low) || kindsOfFood(lang).has(low) ? { ...e, word: low + e.word.slice(w.length) } : e; });
  if (theme.slug === "plant-families") return out.map((e) => ({ ...e, word: e.word[0].toLocaleUpperCase(lang) + e.word.slice(1) }));
  if (lang === "de" && theme.terms) return out.map((e) => ({ ...e, word: germanFirst(e.word, theme.family, theme.slug) }));
  if (theme.family === "places") return out.map((e) => ({ ...e, word: ofPlaces(e.word, lang) }));
  if (!(theme.terms || theme.common) || lang === "de") return out;
  const small = new Set();
  for (const { word } of out) for (const w of word.split(/[ -]/)) if (w && w === w.toLocaleLowerCase(lang)) small.add(w);
  /* English terms: American spelling, a word small unless it is a name,
     and a letter after a name ("penicillin G") in capitals. */
  if (lang === "en" && theme.terms) {
    const word = (w) => { const low = w.toLowerCase(), us = american(low); return us === low ? w : /^\p{Lu}/u.test(w) ? us[0].toUpperCase() + us.slice(1) : us; };
    const plain = (w) => { const low = w.toLowerCase(); return /^\p{Lu}\p{Ll}+$/u.test(w) && !PLACES.has(low) && (ENGLISH.has(low) || small.has(low) || TERM.test(low)); };
    const settled = (whole, w = whole.replace(/^Von (?=\p{Lu})/u, "von ")) => AS_WRITTEN[w] || (theme.oneSmall && /^\p{Lu}\p{Ll}+$/u.test(w) && w.toLowerCase())
      || w.split(" ").map((x, i) => (SMALL_TERMS.has(x.toLowerCase()) || (theme.family === "science" && (SCIENCE_SMALL.has(x.toLowerCase()) || (i && KIND_TERMS.has(x.toLowerCase())))) ? x.toLowerCase() : x)).join(" ");
    return out.map((e) => {
      const src = e.word.split(/([ -])/);
      /* A capital before another name is a name's ("Grey Turner's sign"),
         and so is one before the word a discoverer's name goes with
         ("Cushing reflex"), unless its ending says otherwise. */
      const named = /^\p{Lu}\p{Ll}/u.test(src[2] || "") || ((theme.family === "science" ? SCIENCE_EPONYM : EPONYM).test(src[2] || "") && !small.has(src[0].toLowerCase()) && !TERM.test(src[0].toLowerCase()));
      const parts = src.map((w, i) => (i === 0 && named && /^\p{Lu}/u.test(w) ? w : word(w)));
      if ((plain(parts[0]) && !named) || (theme.lower && /^\p{Lu}\p{Ll}+$/u.test(parts[0]) && !theme.lower.test(parts[0]))) parts[0] = parts[0].toLowerCase();
      for (let i = 2; i < parts.length; i++) if (plain(parts[i]) && !/^\p{Lu}/u.test(parts[0])) parts[i] = parts[i].toLowerCase();
      if (parts.length > 2 && /^[a-z]$/.test(parts.at(-1)) && parts.at(-2) === " ") parts[parts.length - 1] = parts.at(-1).toUpperCase();
      let done = parts.join("");
      if (theme.varieties && /^\p{Lu}/u.test(e.word) && !ORDINARY.has(done.toLowerCase())) done = done[0].toUpperCase() + done.slice(1);
      return { ...e, word: settled(done) };
    });
  }
  if (theme.terms && lang !== "en") {
    const even = out.map((e) => ({ ...e, word: insideSmall(beginsSmall(e.word, lang, theme.family), lang, theme.family) }));
    /* Portuguese says whose syndrome it is: "síndrome de Omenn". */
    if (lang === "pt") return even.map((e) => ({ ...e, word: e.word.replace(/^síndrome (?=\p{Lu}\p{Ll}+(?:[ -]|$))(?!Micro$)/u, "síndrome de ") }));
    /* Indonesian and Turkish labels are often in title case. One that still
       has a capital inside, on no name we know, is left out. */
    return lang === "id" || lang === "tr" ? even.filter((e) => !e.word.split(" ").slice(1).some((w) => /^\p{Lu}\p{Ll}+$/u.test(w) && !namesInTerms(theme.family).has(w.toLowerCase()))) : even;
  }
  /* English common names of living things: living-case.mjs. */
  if (lang === "en" && theme.common) return out.map((e) => ({ ...e, word: livingCase(e.word, american, PLANTS.has(theme.slug)) }));
  if (theme.common) return out.map((e) => ({ ...e, word: livingFirst(e.word, lang, smallIn(lang, !!theme.clade), lang === "id" || lang === "tr" ? peopleOfNames(!!theme.clade) : null) })).filter((e) => e.word);
  return out.map((e) => {
    const [first] = e.word.split(/[ -]/), low = first.toLocaleLowerCase(lang);
    if (first === low || !/^\p{Lu}\p{Ll}+$/u.test(first) || !small.has(low)) return e;
    const rest = e.word.slice(first.length);
    if (lang === "en" && /\p{Lu}/u.test(rest)) return e;
    return { ...e, word: low + rest };
  });
}

/* The ordered, deduplicated entries of one theme in one language, and
   what was dropped and why. */
export function entries(theme, snap, lang) {
  const wd = WIKIDATA_CODE[lang] || lang;
  const items = [...snap.items].sort(theme.order === "fixed"
    ? (a, b) => a.n - b.n
    : byKnown);
  const seen = new Set(), out = [], dropped = {};
  /* By its number, and by its scientific name, which ITIS gives too. */
  const elsewhere = new Set((theme.notIn || []).flatMap((slug) => withItis(THEMES.find((t) => t.slug === slug), loadSnapshot(slug)).items.flatMap((i) => [i.id, i.taxon])));
  for (const it of items) {
    if (elsewhere.has(it.id) || (it.taxon && elsewhere.has(it.taxon))) { dropped["in another list"] = (dropped["in another list"] || 0) + 1; continue; }
    const r = clean(labelOf(it, wd), lang, it, theme);
    if (r.why) { dropped[r.why] = (dropped[r.why] || 0) + 1; continue; }
    const key = r.word.toLocaleLowerCase(lang);
    if (seen.has(key)) { dropped["a duplicate"] = (dropped["a duplicate"] || 0) + 1; continue; }
    seen.add(key);
    out.push({ word: r.word, id: it.id });
  }
  /* Two spellings of one word are one entry once they are made even. */
  const once = new Set();
  /* Found without regard to case, since a capital the rules give may move
     when another entry goes. */
  const mends = new Map([(MEND[lang] || {})["*"], (MEND[lang] || {})[theme.slug]].flatMap((m) => Object.entries(m || {})).map(([was, right]) => [was.toLocaleLowerCase(lang), right]));
  /* A variety that keeps its English name keeps that name's capital
     ("Topaz"), and a dinosaur is its genus alone. */
  const bodies = /^(?:asteroids|moon-craters)$/.test(theme.slug);
  const inEnglish = (theme.varieties || bodies) && lang !== "en" ? new Map(entries(theme, snap, "en").kept.map((e) => [e.id, e.word])) : null;
  const evened = evenCase(out, theme, lang).map((x) => ({ ...x, word: ofScience(x.word, theme, lang) })).map((e) => {
    if (theme.slug === "dinosaurs" && /^\p{Lu}\p{Ll}+ \p{Ll}{3,}$/u.test(e.word)) return { ...e, word: e.word.split(" ")[0] };
    const name = inEnglish && inEnglish.get(e.id);
    /* A body in space that lost its accents takes them back ("Capek" is
       "Čapek"), and an Arabic word has no Persian letters. */
    if (bodies && name && name.normalize("NFD").replace(/\p{M}/gu, "") === e.word) return { ...e, word: name };
    if (lang === "ar") return { ...e, word: e.word.replace(/ی/g, "ي").replace(/ک/g, "ك") };
    return name && /^\p{Lu}/u.test(name) && name.toLowerCase() === e.word.toLowerCase() ? { ...e, word: name } : e;
  });
  const mended = evened.flatMap((e) => {
    /* A mended form that a later reader mended again goes on to the last. */
    let right = mends.get(e.word.toLocaleLowerCase(lang));
    for (let hops = 0; right && hops < 4; hops += 1) { const next = mends.get(right.toLocaleLowerCase(lang)); if (next === undefined || next === right) break; right = next; }
    if (right === "") { dropped["left out by a reader"] = (dropped["left out by a reader"] || 0) + 1; return []; }
    return right ? [{ ...e, word: right }] : [e];
  });
  if (theme.slug === "horse-breeds" && HORSE[lang]) for (const e of mended) if (HORSE[lang].test(e.word)) e.word = e.word[0].toLowerCase() + e.word.slice(1);
  const even = mended.filter((e) => { const k = e.word.toLocaleLowerCase(lang); return !once.has(k) && once.add(k); });
  const kept = even.slice(0, theme.max);
  if (even.length > kept.length) dropped["past the maximum"] = even.length - kept.length;
  return { kept, dropped };
}

/* A theme's scientific names: the binomials of its taxa, best known
   first. A held item is held here too, unless the hold names a language. */
export function scientificNames(theme, snap) {
  const held = new Set((HOLD[theme.slug] || []).filter((h) => !h.lang || h.lang === SCIENTIFIC.code).map((h) => h.id));
  const items = [...snap.items].sort(byKnown);
  const out = [], seen = new Set();
  for (const it of items) {
    const n = (it.taxon || "").normalize("NFC").trim();
    if (!/^\p{Lu}\p{Ll}+ \p{Ll}[\p{Ll}-]+$/u.test(n) || n.length > 40 || held.has(it.id) || seen.has(n) || isBlocked(n)) continue;
    seen.add(n);
    out.push(n);
  }
  return out.slice(0, SCIENTIFIC.max);
}

/* The languages a theme is built in. */
export const langsOf = (theme) => LANGS.filter((l) => l === "en" || !theme.langs || theme.langs.includes(l));

/* The member a list must hold: named for each language, or once in
   English, and then the same item's entry in this language. */
export function factFor(theme, snap, lang, kept) {
  const has = theme.facts && theme.facts.has;
  if (!has) return undefined;
  const inEnglish = typeof has === "object" ? has.en : has;
  if (typeof has === "object" && has[lang]) return has[lang];
  if (lang === "en") return inEnglish;
  const en = entries(theme, snap, "en").kept.find((k) => k.word === inEnglish);
  const here = en && kept.find((k) => k.id === en.id);
  return here ? here.word : undefined;
}

export function floorOf(theme, lang) {
  if (!theme.closed) return MIN;
  return lang === "en" ? theme.closed : Math.max(CLOSED_MIN, Math.ceil(theme.closed * CLOSED_SHARE));
}

/* Every file this script writes, as { path: text }. */
export function build() {
  const files = {}, catalog = [], report = { themes: {} };
  for (const t of THEMES) {
    const own = loadSnapshot(t.slug);
    if (own.sha256 !== itemsHash(own.items)) throw new Error(`${t.slug}: the snapshot's items do not match its sha256`);
    const snap = withItis(t, own);
    const r = { retrieved: snap.retrieved, items: snap.items.length, lists: {}, coverage: {} };
    const base = entries(t, snap, "en").kept;
    const byItem = new Map(snap.items.map((x) => [x.id, x]));
    for (const lang of langsOf(t)) {
      const { kept, dropped } = entries(t, snap, lang);
      const floor = floorOf(t, lang);
      const id = `${lang}-${t.slug}`;
      r.lists[id] = { count: kept.length, floor, dropped, shipped: kept.length >= floor };
      if (kept.length < floor) continue;
      const words = kept.map((k) => k.word);
      files[`src/data/words/${id}.json`] = JSON.stringify(words) + "\n";
      catalog.push({
        id, theme: t.slug, family: t.family, lang, name: lang === "en" ? t.name : `${t.name} in ${LANG_NAMES[lang]}`,
        short: lang === "en" ? t.short : `${t.short} (${lang})`, about: t.about, count: words.length,
        closed: t.closed || null, order: t.order === "fixed" ? "fixed" : "sitelinks",
        retrieved: snap.retrieved, snapshot: snapshotPath(t.slug), snapshotSha256: snap.sha256, ...(snap.itis ? { also: { type: "itis", retrieved: snap.itis.retrieved, released: snap.itis.released, snapshot: snapshotPath(`itis-${t.slug}`), sha256: snap.itis.sha256 } } : {}),
        facts: t.facts ? { has: factFor(t, snap, lang, kept), not: t.facts.not } : null,
      });
    }
    if (t.scientific) {
      const words = scientificNames(t, snap);
      const id = `${SCIENTIFIC.code}-${t.slug}`;
      r.lists[id] = { count: words.length, floor: MIN, shipped: words.length >= MIN };
      if (words.length >= MIN) {
        files[`src/data/words/${id}.json`] = JSON.stringify(words) + "\n";
        catalog.push({
          id, theme: t.slug, family: t.family, lang: SCIENTIFIC.code, name: `${t.name}, ${SCIENTIFIC.name.toLowerCase()}`,
          short: `${t.short} (Latin)`, about: t.about, count: words.length, closed: null, order: "sitelinks",
          retrieved: snap.retrieved, snapshot: snapshotPath(t.slug), snapshotSha256: snap.sha256, ...(snap.itis ? { also: { type: "itis", retrieved: snap.itis.retrieved, released: snap.itis.released, snapshot: snapshotPath(`itis-${t.slug}`), sha256: snap.itis.sha256 } } : {}), facts: null,
        });
      }
    }
    /* How far the labels reach: of the items in the English list, how
       many carry a label in each language that passes steps 2 to 5, and
       how many of those are the English label unchanged. */
    for (const l of [{ code: "en" }, ...LANGUAGES].filter((x) => !snap.langs || snap.langs.includes(WIKIDATA_CODE[x.code] || x.code))) {
      const wd = WIKIDATA_CODE[l.code] || l.code;
      let ok = 0, same = 0, mul = 0;
      for (const b of base) {
        const it = byItem.get(b.id);
        const own = it.labels[wd];
        const c = clean(labelOf(it, wd), l.code, it, t);
        if (c.word) { ok++; if (!own) mul++; else if (l.code !== "en" && c.word === it.labels.en) same++; }
      }
      r.coverage[l.code] = { labels: ok, of: base.length, sharedName: mul, sameAsEnglish: same };
    }
    report.themes[t.slug] = r;
  }
  /* Element symbols, from the elements snapshot. */
  {
    const snap = loadSnapshot(SYMBOLS.from);
    const syms = [...snap.items].sort((a, b) => a.n - b.n).map((i) => i.symbol).filter(Boolean);
    if (new Set(syms).size !== SYMBOLS.closed || syms.length !== SYMBOLS.closed) throw new Error(`element symbols: ${syms.length}, not ${SYMBOLS.closed}`);
    files[`src/data/words/${SYMBOLS.id}.json`] = JSON.stringify(syms) + "\n";
    catalog.push({
      id: SYMBOLS.id, theme: SYMBOLS.id, family: "science", lang: null, name: SYMBOLS.name, short: SYMBOLS.short, about: "chemical element symbols", count: syms.length,
      closed: SYMBOLS.closed, order: "fixed", retrieved: snap.retrieved, snapshot: snapshotPath(SYMBOLS.from), snapshotSha256: snap.sha256,
      facts: { has: "O", not: "Kr2" },
    });
  }
  files["lib/wordlist-themes.json"] = "[\n" + catalog.map((c) => JSON.stringify(c)).join(",\n") + "\n]\n";
  /* The browser's table: each theme's name, its family and the languages
     it comes in (engine/themed-lists.js reads it), so a page names any
     themed list without carrying them all. */
  const bySlug = new Map();
  for (const c of catalog) {
    if (c.id === SYMBOLS.id) { bySlug.set(c.id, { name: c.name, short: c.short, family: c.family, langs: [] }); continue; }
    const t = THEMES.find((x) => x.slug === c.theme);
    const e = bySlug.get(c.theme) || { name: t.name, short: t.short, family: t.family, langs: [], deep: [] };
    e.langs.push(c.lang);
    if (c.count > DEEP) e.deep.push(c.lang);
    bySlug.set(c.theme, e);
  }
  const table = (f) => [...bySlug].map(([slug, e]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(f(e))},`).join("\n");
  files["src/assets/js/engine/theme-names.js"] = "/* Written by scripts/wordlists/build-themes.mjs. Do not edit by hand.\n   Each themed word list: its name, its family and the languages it comes\n   in, then the languages whose list is deep enough to be offered by its\n   best known too (engine/themed-lists.js). */\n"
    + `export const TOP = ${TOP};\n`
    + `export const FAMILIES = ${JSON.stringify(FAMILIES)};\n`
    + `export const LIST_LANGS = ${JSON.stringify({ ...LANG_NAMES, [SCIENTIFIC.code]: SCIENTIFIC.name })};\n`
    + `export const THEMES = {\n${table((e) => [e.name, e.family, e.langs.join(" "), ...(e.deep && e.deep.length ? [e.deep.join(" ")] : [])])}\n};\n`;
  files["lib/og/theme-labels.js"] = "/* Written by scripts/wordlists/build-themes.mjs: the name of each themed\n   word list on a link preview's chip, and the languages it comes in. Do\n   not edit by hand. */\n"
    + `const SHORT = {\n${table((e) => [e.short, e.langs.join(" "), ...(e.deep && e.deep.length ? [e.deep.join(" ")] : [])])}\n};\n`
    + "export const THEME_LABELS = {};\nfor (const [slug, [short, langs, deep = \"\"]] of Object.entries(SHORT)) {\n  if (!langs) THEME_LABELS[slug] = short;\n  for (const l of langs ? langs.split(\" \") : []) THEME_LABELS[`${l}-${slug}`] = l === \"en\" ? short : `${short} (${l === \"sci\" ? \"Latin\" : l})`;\n  for (const l of deep ? deep.split(\" \") : []) THEME_LABELS[`${l}-${slug}-top`] = THEME_LABELS[`${l}-${slug}`];\n}\n";
  /* The notices name every theme, between two marks. */
  const notices = readFileSync(join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");
  if (!/<!-- themes -->/.test(notices)) throw new Error("THIRD-PARTY-NOTICES.md has lost its <!-- themes --> marks");
  files["THIRD-PARTY-NOTICES.md"] = notices.replace(/<!-- themes -->[\s\S]*?<!-- \/themes -->/, `<!-- themes -->${[...bySlug.keys()].map((x) => "`" + x + "`").join(", ")}<!-- /themes -->`);
  files["notes/data/wordlist-report.json"] = JSON.stringify(report, null, 1) + "\n";
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  const files = build();
  /* A list no theme makes any more goes with it. */
  const gone = existsSync(join(ROOT, "lib/wordlist-themes.json"))
    ? JSON.parse(readFileSync(join(ROOT, "lib/wordlist-themes.json"), "utf8")).map((c) => `src/data/words/${c.id}.json`).filter((p) => !files[p] && existsSync(join(ROOT, p))) : [];
  for (const p of gone) { console.log(`${check ? "would remove" : "removed"}: ${p}`); if (!check) rmSync(join(ROOT, p)); }
  let changed = 0;
  for (const [p, text] of Object.entries(files)) {
    const full = join(ROOT, p);
    const was = existsSync(full) ? readFileSync(full, "utf8") : null;
    if (was === text) continue;
    changed++;
    if (check) console.log(`would change: ${p}`); else writeFileSync(full, text);
  }
  const cat = JSON.parse(files["lib/wordlist-themes.json"]);
  console.log(`${cat.length} lists, ${changed} file(s) ${check ? "would change" : "written"}`);
  if (check && changed) process.exit(1);
}
