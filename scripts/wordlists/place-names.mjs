/* The rules for the names of places, language by language (themes/places.mjs).
   Found when samples of the lists were read, December 23, 2026: each rule
   mends or leaves out a cause, not a slip. */

/* The word for the kind of place, small before the name in the languages
   that write it so ("río Ebro", "lac Léman", "пролив Босфор"). The rest write
   it large, or, as Polish does, by a rule of grammar no list can hold. */
const kind = (words) => new RegExp(`^(?:${words.trim().replace(/\s*\n\s*/g, "|")})(?= \\p{L}| d')`, "iu");
const SMALL = {
  es: kind(`río|lago|lagos|laguna|lagunas|embalse|ibón|bahía|golfo|estrecho|estrechos|mar|canal|fiordo|ensenada|caleta|cala|océano|paso|pasaje|estuario|limán
    monte|montes|montaña|montañas|volcán|pico|cerro|cerros|macizo|sierra|sierras|serranía|cordillera|cordilleras|cadena|colinas|meseta|altiplano|llanura|valle|bosque|grupo
    isla|islas|islote|islotes|cayo|cayos|atolón|arrecife|archipiélago|península|cabo|punta|promontorio|desierto|arenas|dunas|parque nacional natural|parque nacional
    catarata|cataratas|cascada|cascadas|salto|saltos`),
  fr: kind(`rivière|fleuve|lac|lacs|lagune|étang|réservoir|baie|golfe|détroit|mer|océan|canal|chenal|passage|passe|fjord|anse|crique|bassin|estuaire
    mont|monts|montagne|montagnes|pic|pointe|aiguille|aiguilles|dôme|piton|puy|volcan|massif|chaîne|chaînon|chaînons|cordillère|plateau|hauts plateaux|haut plateau|colline|collines|dorsale|groupe|forêt|vallée
    île|îles|îlot|îlots|atoll|récif|banc|caye|archipel|péninsule|presqu'île|cap|désert|dunes|parc national|cascade|cascades|chute|chutes|saut`),
  it: kind(`fiume|lago|laghi|laguna|baia|stretto|stretti|golfo|insenatura|canale|passaggio|mar|mare|oceano|fiordo|bacino
    monte|monti|montagna|montagne|vulcano|picco|catena|massiccio|gruppo|dorsale|altopiano|altopiani|alture|colline|cordigliera|foresta|valle
    isola|isole|atollo|scoglio|arcipelago|penisola|promontorio|capo|deserto|dune|parco nazionale|cascata|cascate`),
  pt: kind(`rio|lago|lagos|lagoa|laguna|baía|estreito|estreitos|golfo|mar|oceano|canal|fiorde|enseada|passagem|estuário|bacia
    monte|montes|montanha|montanhas|pico|vulcão|serra|serras|cordilheira|cordilheiras|maciço|planalto|colinas|linha|grupo|floresta|vale
    ilha|ilhas|ilhéu|ilhéus|atol|arquipélago|península|cabo|ponta|deserto|dunas|parque nacional|catarata|cataratas|cachoeira|cachoeiras|cascata|cascatas|quedas`),
  ru: kind(`река|озеро|озёра|пролив|залив|бухта|море|канал|лагуна|водохранилище|гора|горы|пик|вулкан|хребет|плато|массив|холмы|долина|ледник
    остров|острова|архипелаг|полуостров|мыс|пустыня|национальный парк|водопад|водопады`),
};
/* Names that are a country's, or a whole of their own, though they begin so. */
const WHOLE = /^(?:Cabo Verde|Sierra Leona|Serra Leoa|Puerto Rico|Cap-Vert)$/u;
/* Where the word for the kind is written large, it is large in every entry. */
const LARGE = {
  en: / (?:waterfalls?|falls|mountain range|mountains?|range|desert|river|lake|bay|sea|strait|gulf|island|islands|archipelago|peninsula|national park|volcano|hills|plateau|canal|channel|lagoon)$/u,
  nl: /^nationaal park(?= )| nationaal park$/iu,
  pl: /^(?:park narodowy|jezioro|morze|zatoka|cieśnina|góry|półwysep|przylądek|pustynia|wodospad)(?= )/iu,
  tr: / (?:ulusal parkı|mill[iî] parkı|adası|adaları|takımadaları|göl|gölü|nehri|çayı|dağı|dağlar|dağları|sıradağları|körfezi|denizi|boğazı|yarımadası|burnu|çölü|şelalesi|şelaleleri|yanardağı|platosu|koyu|tepesi|tepeleri|zirvesi)$/iu,
  id: /^(?:air terjun|gunung berapi|taman nasional|gunung|danau|sungai|pulau|kepulauan|teluk|selat|laut|tanjung|semenanjung|pegunungan|gurun)(?= )/iu,
};
const large = (words, lang) => words.replace(/(^| )(\p{L})/gu, (_, gap, c) => gap + c.toLocaleUpperCase(lang));

/* One name, made even. A city is its name alone and is left as it is. */
export function placeName(word, lang, slug) {
  if (WHOLE.test(word)) return word;
  if (lang === "pl") word = word.replace(/ȩ/g, "ę");
  if (lang === "ar") word = word.replace(/(^|[ -])راس(?= )/g, "$1رأس").replace(/ڤ/g, "ف");
  if (lang === "tr") word = word.replace(/ Milli (?=Parkı)/, " Millî ").replace(/^Terör /, "Terror ");
  if (lang === "fr") word = word.replace(/^Presque'île/i, "presqu'île");
  if (lang === "es") word = word.replace(/^Cuidad /, "Ciudad ");
  if (!/^(?:cities|ancient-cities)$/.test(slug)) {
    if (LARGE[lang]) word = word.replace(LARGE[lang], (m) => large(m.toLocaleLowerCase(lang), lang));
    const k = SMALL[lang] && SMALL[lang].exec(word);
    if (k) {
      const rest = word.slice(k[0].length);
      return k[0].toLocaleLowerCase(lang) + (lang === "fr" ? rest.replace(/ (Sainte?) (?=\p{Lu})/gu, " $1-") : rest);
    }
    /* German joins a name to the kind with a hyphen, unless it is an
       adjective ("Genfer See"). */
    if (lang === "de") word = word.replace(/^(\p{Lu}\p{L}*[^e\P{L}](?<!e[rsn])) (Bucht|Insel|Inseln|See|Straße|Golf|Fjord|Halbinsel|Wasserfall|Wasserfälle|Gebirge|Nationalpark|Kanal|Berge|Wüste)$/u, "$1-$2");
  }
  /* A place's name begins large in every language that has large letters,
     but for a small word of its own ("'s-Hertogenbosch"). */
  return /^\p{Ll}{2}/u.test(word) ? word[0].toLocaleUpperCase(lang) + word.slice(1) : word;
}

/* A label of the region, a building, or a page's title, not of the place. */
const NOT_A_PLACE = /^(?:provincia|prefettura|prefectura|préfecture|province|provinz|provincie|distrito|district|distretto|distrik|distrikt|kabupaten|gemeente|comune|municipio|município|municipality|municipalité|prowincja|prefektura|gmina|powiat|провинция|район|округ|городской округ|محافظة|مقاطعة|بلدية|ولاية|исторический центр|centro storico|centro histórico|замок|региональный|castillo de|château de|castello di|zamek|monastère|monasterio|monastero|mosteiro|kloster|oude|wulkan błotny|pupaleh|punto) | Tabiat Anıtı$| Noktası$/iu;
/* The word of one kind of place in the list of another. */
const LAKE = "lac|lago|lake|озеро|jezioro|danau|بحيرة", ISLAND = "isla|isola|île|ilha|остров|wyspa|pulau|جزيرة", DESERT = "desierto|deserto|désert|пустыня|pustynia|gurun|صحراء",
  PARK = "parc national|parque nacional|parco nazionale|park narodowy|taman nasional|nationaal park|национальный парк", LOW = "depresión|depressione|dépression|depressão|valle|vallée|vale|dolina|долина|lembah|وادي";
const wrong = (...words) => new RegExp(`^(?:${words.join("|")}) `, "iu");
const ELSEWHERE = {
  rivers: wrong(LAKE, ISLAND), mountains: wrong(LAKE, ISLAND, DESERT), "mountain-ranges": wrong(LAKE, ISLAND, DESERT, LOW), volcanoes: wrong(LAKE, DESERT, LOW), islands: wrong(PARK, LAKE), peninsulas: wrong(ISLAND, LAKE), deserts: wrong(LAKE, LOW, "cráter|cratère|cratere|cratera|matorral|estepas|meandro|dune di"),
};
/* The same, by the English name: the item is left out in every language. */
export const PLACE_DROP = {
  "ancient-cities": /Monastery|Encampment|\bFort\b|Church|Temple|Cleitor|Kleitor/i, rivers: /^Lake | Lake$/, mountains: /^Lake |Una's/, "mountain-ranges": /Desert$/, islands: /National Park|Castle$/,
  seas: /Quay|Wharf|^Port of/, deserts: /Crater|Diagonal|shrubland|steppe|forests|Meander|woodlands/i, "national-parks": /^Fort |Saba Bank/,
};
/* A kind word of English, or of a third language, left standing. */
const LEFT_ENGLISH = /(?:^|[ -])(?:Peninsula|Peaks|Cove|Bay|Falls?|Waterfalls?|Group|Range|Seamount|Lake|Islands?|Reserve|River|Desert|Mountains?|Reservoir|Harbou?r|Strait|Ridge|Hills|Glacier|Spit|Bowl|Point|Head|Cape)(?:$| )/;
const LEFT_MALAY = /^(?:Pulau|Gunung) /u;
const LEFT_RUSSIAN = /(?:^| )(?:Wodospad|Vodopády?|Ostrow|Ostrov|chriebiet|chrebet|khrebet|Darjacze-je|Nacyjanaĺny|Voelkan|Bolsjoy|Maliy|Bolsjaja)(?: |$)/iu;
const LEFT_IN = {
  ar: /لاجون|سبيت|ستوني|آيلاند|ايلاند|بوينت|(?:^| )ليك(?: |$)|^مدى |(?:^|[ -])ا(?!ل|بن|لل)/,
  ru: /(?:^| )(?:Пойнт|Маунт|Айленд|Лейк|Бей|Кейп)(?: |$)/,
};
/* A national park says that it is one, where the language writes it so. */
const PARKS = { en: /National Park|National Nature/, es: /^parque nacional /i, fr: /^parc national /i, it: /^parco nazionale /i, pt: /^parque nacional /i, de: /nationalpark/i, nl: /nationaal park/i, pl: /^park narodowy /i, tr: / parkı$/i, id: /^taman nasional /i };

/* Why a label is left out of a list of places, or null. */
export function notPlace(s, lang, slug, inEnglish) {
  if (NOT_A_PLACE.test(s)) return "not of the theme";
  if ((PLACE_DROP[slug] && PLACE_DROP[slug].test(inEnglish)) || (ELSEWHERE[slug] && ELSEWHERE[slug].test(s))) return "not of the theme";
  if (slug === "national-parks" && PARKS[lang] && !PARKS[lang].test(s)) return "not of the theme";
  if (lang === "en" || /^(?:cities|ancient-cities)$/.test(slug)) return null;
  if (LEFT_ENGLISH.test(s)) return "the English name";
  if ((lang !== "id" && LEFT_MALAY.test(s)) || LEFT_RUSSIAN.test(s) || (LEFT_IN[lang] && LEFT_IN[lang].test(s))) return "another language";
  return null;
}
