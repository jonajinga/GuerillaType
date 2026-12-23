/* The names of the past (themes/history.mjs): the word for the kind is small
   before the name in the languages that write it so ("batalla de Waterloo",
   "dynastie Ming", "битва при Ватерлоо"), and a people is small in Spanish,
   Italian, Portuguese, and Russian. A name is otherwise as its language's
   sources write it. */
const kind = (words) => new RegExp(`^(?:${words})(?=[ -]\\p{L}| d')`, "iu");
const SMALL = {
  es: kind("batalla|batallas|guerra|guerras|sitio|asedio|combate|campaña|conflicto|conquista|invasión|rebelión|revuelta|revolución|tratado|tratados|paz|acuerdo|acuerdos|pacto|convención|convenio|protocolo|armisticio|concordato|dinastía|casa|cultura|civilización|período|periodo|época|era|reino|imperio|república|principado|ducado|condado|califato|sultanato|emirato|kanato|confederación|gobernación|virreinato|capitanía|colonia|margraviato|familia|complejo|toma|ocupación|unificación|reinado|expedición|operación|cruzada|califato|provincia|horizonte|fase|tradición|liga|federación|capitulación|declaración|tregua|unión|señorío|regencia|landgraviato|clan|ataque|ataques|ofensiva|marquesado|despotado|dominio|mancomunidad|territorio|comuna|monarquía|caída|captura|defensa|combates|escaramuza|levantamiento|insurrección|taifa|banato|sunanato|reglas|gobierno|independencia|ciclo|crisis|voivodato|beylicato|jedivato|exarcado"),
  fr: kind("bataille|batailles|guerre|guerres|siège|combat|campagne|conflit|conquête|invasion|rébellion|révolte|révolution|traité|traités|paix|accord|accords|pacte|convention|protocole|armistice|concordat|dynastie|maison|culture|civilisation|période|époque|ère|royaume|empire|république|principauté|duché|comté|califat|sultanat|émirat|khanat|confédération|ligue|âge|interrègne|dictature|démocratie|directoire|croisade|expédition|occupation|colonie|province|prise|chute|trêve|union|déclaration|famille|maison|horizon|complexe|marquisat|margraviat|comté|cité|territoire|judicat|khaganat|clan|marche|despotat|seigneurie|landgraviat|électorat|dominion|offensive|attaque|raid|défense|combats|insurrection|soulèvement|taïfa|banat|gouvernement|voïvodat|beylicat|khédivat|exarchat"),
  it: kind("battaglia|battaglie|guerra|guerre|assedio|campagna|conflitto|conquista|invasione|ribellione|rivolta|rivoluzione|trattato|trattati|pace|accordo|accordi|patto|convenzione|protocollo|armistizio|concordato|dinastia|casa|casato|cultura|civiltà|periodo|epoca|era|età|regno|repubblica|principato|ducato|granducato|gran principato|contea|marchesato|margraviato|impero|califfato|sultanato|emirato|khanato|canato|confederazione|conflitti|crociata|crociate|colonia|provincia|presa|caduta|spedizione|operazione|occupazione|unificazione|lega|unione|tregua|dichiarazione|famiglia|giogo|sessennio|risveglio|battaglia|combattimento|despotato|dominion|sceiccato|clan|signoria|patriarcato|giudicato|langraviato|elettorato|territorio|offensiva|attacco|difesa|insurrezione|monarchia|taifa|banato|governo|indipendenza|voivodato|beilicato|chedivato|esarcato"),
  pt: kind("batalha|batalhas|guerra|guerras|cerco|combate|campanha|conflito|conquista|invasão|rebelião|revolta|revolução|tratado|tratados|paz|acordo|acordos|pacto|convenção|protocolo|armistício|concordata|dinastia|casa|cultura|civilização|período|época|era|reino|império|república|principado|ducado|condado|califado|sultanato|emirado|canato|czarado|grão-ducado|grão-principado|margraviato|marquesado|família|complexo|tomada|queda|expedição|operação|ocupação|colonização|unificação|reinado|principados|renascimento|cruzada|colônia|colónia|província|liga|união|trégua|declaração|capitulação|confederação|emirato|monarquia|comuna|eleitorado|clã|tradição|ofensiva|ataque|ataques|senhorio|território|defesa|insurreição|levante|despotado|landgraviato|taifa|banato|sunanato|governo|independência|ciclo|arranjo|voivodato|beilhique|quedivato|exarcado"),
  pl: kind("bitwa|bitwy|wojna|wojny|oblężenie|traktat|traktaty|pokój|układ|układy|pakt|konwencja|porozumienie|dynastia|kultura|okres|epoka|powstanie|rozejm|unia|protokół|deklaracja|konflikt|rebelia|era|ród|dom|insurekcja|najazd|kampania|krucjata|kongres|ugoda|sojusz|odsiecz|obrona|zdobycie|klan|cywilizacja|tradycja|grupa|atak|ofensywa|operacja|oblężenie|obrona|potyczka|starcie|lądowanie"),
  ru: kind("битва|сражение|бой|осада|война|войны|договор|мир|соглашение|пакт|конвенция|протокол|перемирие|династия|культура|период|эпоха|восстание|королевство|княжество|герцогство|графство|империя|республика|ханство|султанат|халифат|эмират|государство|революция|распад|завоевание|конфликт|поход|крестовый поход|оборона|штурм|взятие|блокада|операция|кампания|унификация|союз|уния|конгресс|мирный договор|дом|род|земля|область|провинция|колония|протекторат|улус|орда|бейлики|цивилизация|защита|наступление|атака|набег|династии"),
};
const PEOPLE_SMALL = /^(?:es|it|pt|ru)$/;
/* Names that are large in all their words, though they begin like a kind. */
const WHOLE = /^(?:Unión Soviética|União Soviética|Unione Sovietica|Union soviétique|União Sul-Africana|Unión Sudafricana|Unión Malaya|União Malaia|União Indiana|Unión India|Union sud-africaine|Union indienne|Estado Novo|Estado da Índia|Provincias Unidas|Imperio Nuevo|Reino Antiguo|Reino Medio|Reino Nuevo|Reino Unido.*|Union Jack|Dom Pedro.*)$/u;
/* The ordinal of a war: Spanish and Italian write all of it small ("tercera
   guerra púnica", "prima guerra mondiale"), Portuguese large. */
const ORDINAL = { es: /^(?:primera?|segund[ao]|tercera?|cuart[ao]|quint[ao]|sext[ao]|séptim[ao]|octav[ao]) (?:guerra|batalla|cruzada|campaña|tratado|dinastía|paz|coalición)/iu, it: /^(?:prim[ao]|second[ao]|terz[ao]|quart[ao]|quint[ao]|sest[ao]|settim[ao]|ottav[ao]) (?:guerra|battaglia|crociata|campagna|trattato|dinastia|pace|coalizione)/iu, pt: /^(?:primeir[ao]|segund[ao]|terceir[ao]|quart[ao]|quint[ao]|sext[ao]) (?:guerra|batalha|cruzada|campanha)/iu };
/* An adjective, by its ending, that the kind before it makes small. */
const ADJECTIVE = {
  es: /^(?:Popular|Imperial|Real|Libre|\p{Lu}[\p{L}-]*(?:ano|ana|anos|anas|ino|ina|ense|enses|és|esa|ico|ica|icos|icas|ista|al|ales|ar|ario|aria|ado|ada|ida|ío|ía|eo|ea|ita|í|vo|va|or|ble|ente|ante))$/u,
  it: /^(?:Popolare|Libero|\p{Lu}[\p{L}-]*(?:ano|ana|ani|ane|ino|ina|ese|esi|ico|ica|ici|iche|ista|isti|ale|ali|are|ari|ario|aria|ato|ata|ito|ita|eo|ea|ivo|iva|bile|ente|ante))$/u,
  pt: /^(?:Popular|Imperial|Real|Livre|\p{Lu}[\p{L}-]*(?:ano|ana|anos|anas|ão|ino|ina|ense|ês|esa|eses|ico|ica|icos|icas|ista|al|ais|ar|ário|ária|ado|ada|ida|eu|eia|ita|vo|va|or|vel|ente|ante))$/u,
};
/* What is always an adjective in a state's name, and the lake or the bridge
   of a battle. */
const PLAIN = /^(?:Popular|Popolare|Populares|Soviétic[oa]|Sovietic[oa]|Democrátic[oa]|Democratic[oa]|Socialista|Federal|Federale|Federativa|Árabe|Islámic[oa]|Islâmic[oa]|Islamic[oa]|Autónom[oa]|Autônom[oa]|Autonom[oa]|Bátava|Batava|Somala|Somalí|Flavia|Flávia|Comnena|Normanda|Orientale|Occidentale|Centrale|Orientales|Oriental|Occidental)$/u;
const THING = { es: /^(?:Lago|Puente|Río|Monte|Cabo|Bosque|Golfo|Mar)$/u, pt: /^(?:Lago|Ponte|Rio|Monte|Cabo|Floresta|Golfo|Mar)$/u };
const large = (w, lang) => w.replace(/^\p{Ll}/u, (c) => c.toLocaleUpperCase(lang)), low = (w, lang) => w.toLocaleLowerCase(lang).replace(/i\u0307/g, "i");
const PARTICLE = /^(?:de|del|la|las|el|los|y|da|do|das|dos|e|o|a|em|van|von|bij|op|om|in|het|der|den|te|aan|en|tegen|tussen|voor|ve|ile|dan|di|ke|oleh|pada|untuk|dengan|yang)$/u;
/* `small` is the words the language writes small in these names. */
export function pastName(word, lang, slug, small) {
  if (WHOLE.test(word.replace(/ (?=\p{Ll}{4})/gu, " "))) return word;
  if (lang === "id") word = word.replace(/Perancis/g, "Prancis").replace(/ keduapuluh /gi, " Kedua Puluh ");
  if (lang === "tr") word = word.replace(/ (muharebesi|muharebeleri|savaşı|savaşları|antlaşması|antlaşmaları|anlaşması|hanedanı|krallığı|imparatorluğu|beyliği|sultanlığı|hanlığı|prensliği|cumhuriyeti|şogunluğu|seferi|isyanı|ayaklanması)$/u, (m) => " " + large(m.trim(), lang));
  if (lang === "tr" && / (?:Muharebesi|Savaşı|Savaşları|Antlaşması|Anlaşması|Hanedanı|İmparatorluğu)$/u.test(word)) word = word.split(" ").map((w) => (/^(?:ve|ile)$/.test(w) ? w : large(w, lang))).join(" ");
  if (lang === "nl" && /^(?:battles|wars|treaties)$/.test(slug)) return word.split(" ").map((w, i) => (i && (PARTICLE.test(w) || /^(?:al|el|an|as|ar|pra)-/.test(w)) ? w : large(w, lang))).join(" ");
  if (lang === "id" && slug !== "ancient-peoples") word = word.split(" ").map((w, i) => (i && (PARTICLE.test(w) || /^(?:al|el|an|as|ar|pra)-/.test(w)) ? w : large(w, lang))).join(" ");
  if (lang === "ru" && slug === "ancient-cultures") return / культура(?: \p{Lu})?$|^Культура | цивилизация$/u.test(word) ? word.replace(/^\p{Lu}/u, (c) => c.toLowerCase()) : word;
  if (ORDINAL[lang] && ORDINAL[lang].test(word)) {
    if (lang === "pt") return word.split(" ").map((w, i) => (i && (PARTICLE.test(w) || /^(?:al|el|an|as|ar|pra)-/.test(w)) ? w : large(w, lang))).join(" ");
    return word.split(" ").map((w, i) => (i < 2 || small.has(low(w, lang)) || (ADJECTIVE[lang] && ADJECTIVE[lang].test(w)) ? low(w, lang) : w)).join(" ");
  }
  if (/^(?:es|it|pt|fr)$/.test(lang) && slug === "battles") word = word.replace(/((?:dell'|del |do |della |de l')) ?(Isola|Isla|Ilha|Île)(?= )/gu, (_, a, b) => a + b.toLowerCase());
  const k = SMALL[lang] && SMALL[lang].exec(word);
  if (k) {
    const rest = word.slice(k[0].length).split(/( )/);
    /* An adjective right after the kind, or after another adjective. */
    if (ADJECTIVE[lang]) for (let i = 0, on = true; i < rest.length; i++) { const w = rest[i]; if (!w || w === " ") continue; if (/^\p{Lu}/u.test(w) && on && ADJECTIVE[lang].test(w) && (/-\p{Lu}/u.test(w) || slug !== "historical-states" || small.has(low(w, lang)))) rest[i] = low(w, lang); else on = false; }
    if (/^(?:es|it|pt|fr)$/.test(lang)) for (let i = 0; i < rest.length; i++) if (PLAIN.test(rest[i]) || (lang === "fr" && slug === "dynasties" && /^\p{Lu}\p{Ll}+ide$/u.test(rest[i])) || (slug === "battles" && THING[lang] && THING[lang].test(rest[i]))) rest[i] = low(rest[i], lang);
    if (lang === "pl") for (let i = 0; i < rest.length; i++) if (/^\p{Lu}\p{Ll}+(?:ski|cki|ska|cka|skie|ckie)$/u.test(rest[i])) rest[i] = low(rest[i], lang);
    return low(k[0], lang) + rest.join("");
  }
  if (slug === "ancient-peoples") return PEOPLE_SMALL.test(lang) ? word.replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLocaleLowerCase(lang)) : large(word, lang);
  /* A page's title begins large; a common word does not, in these languages. */
  if (/^(?:fr|it|pl|ru)$/.test(lang) && slug !== "historical-states" && small.has(low(word.split(" ")[0], lang)) && !/ /.test(word.slice(0, 2))) { const [f, ...r] = word.split(" "); if (r.length && !/^(?:Перв|Втор|Трет|Четв|Пят|Premi|Deuxi|Seconde?$|Troisi|Quatri|Prim|Terz|Pierwsz|Drug|Trzeci|Czwart|Велик|Древн|Стар|Нов|Grande?$|Nouve|Ancien|Vieu|Haut|Bas|Nuov|Antic|Alt|Bass|Quart|Quint|Second|Las|La|Wielk|Now|Mał)/u.test(f)) return [low(f, lang), ...r].join(" "); }
  /* English, German, Turkish, and Indonesian begin a name large. */
  return (/^(?:en|de|tr|id)$/.test(lang) || (lang === "nl" && !/^(?:historical-periods|ancient-cultures)$/.test(slug))) && /^\p{Ll}{2}/u.test(word) ? large(word, lang) : word;
}
/* An English title left standing in another language. */
export const ENGLISH_PAST = /(?:^| )(?:of|the|and|Treaty|Battle|Siege|War|Wars|Agreement|Dynasty|Kingdom|Empire|Culture)(?: |$)/;
