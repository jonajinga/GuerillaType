/* Capitals in the names of the things people make (themes/arts.mjs and
   food.mjs), in every language but English. The sources begin a label large
   or small for no reason of the language's; the English entry, which was read,
   says whether there is a name in it at all. Found when samples were read,
   December 23, 2026. */
/* The adjectives of a place or a people that Dutch and Turkish write large. */
const LARGE = {
  nl: /^(?:noord|zuid|oost|west|centraal|midden)-\p{Lu}|^(?:tsjechi|bosni|boheem|ween|aziati|seltsjoek|bergen|rus|frans|duits|engel|ital|spaan|portug|nederland|holland|vlaam|brits|schot|ier|zweed|noor|deen|fin|pool|hongaar|griek|turk|arabi|perzi|ind|chin|japan|kore|viet|thai|amerik|mexic|brazil|argentijn|cuba|afrik|egypt|marok|israel|joods|europ|slavi|balti|roemeen|bulgaar|servi|kroati|sloveen|slowaak|oekraïn|georgi|armeen|venetia|toscaan|florentijn|romein|byzantijn|karoling|merovingi|ottoon|angelsaks|keltisch|berlijn|parij|londen|antwerp|haag|delft|zeeuw|fries|brabant|limburg|gronin|utrecht|amsterdam|baskisch|catala|siciliaan|napolita|australi|canad|hawaï|tibet|mongool|filipijn|indones|javaan|bali|osmaan)\p{L}*(?:s|se|sche|isch|ische|er|e|n)$/iu,
  tr: /^(?:rus|türk|kürt|azeri|bulgar|italyan(?:vari)?|irlanda|iskoç|bizans|karolenj|merovenj|babür|ahameniş|frig|aleut|çeçen|iyon|aiol|dor|korint|george|siena|vardar|japon|çin|kore|tayvan|fransız|alman|ingiliz|yunan|roma|ermeni|gürcü|arap|fars|osmanlı|selçuklu|hint|hollanda|flaman|belçika|isviçre|avusturya|viyana|macar|çek|polonya|leh|ukrayna|sırp|hırvat|boşnak|arnavut|makedon|romen|ispanyol|portekiz|bask|katalan|meksika|küba|brezilya|arjantin|amerikan|afrika|avrupa|asya|mısır|cezayir|fas|tunus|yahudi|musevi|ibrani|kelt|galler|norveç|isveç|danimarka|fin|moğol|tibet|endonezya|cava|bali|filipin|tay|vietnam|avustralya|yeni zelanda|hawaii|inka|maya|aztek|floransa|venedik|napoli|toskana|paris|londra|berlin|new york|chicago|harlem|anadolu|balkan|kafkas|karadeniz|ege|trakya|incil|kuran)$/iu,
};
/* German city adjectives end in -er and are large ("Wiener Walzer"); an
   ordinary adjective in -er has one of these before it. */
const DE_PLAIN = /(?:isch|lich|ig|iv|al|ell|ent|ant|är|os|iert|haft|bar|sam|eiß|arz|rot|roß|lau|rün|elb|raun|rau|ein|eu|oh|alt|ang|urz|att|och|ief|art|eich|roh|pitz|und|ach|eit|chmal|hell|unkl|frei|voll|leer|erst|oger|eckt|ohl|nd|gt|ht)er$/iu;
const flat = (w) => w.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/* `was` is the source's label, `now` the one the rules for terms made of it,
   `en` the English entry, and `small` the words this language writes small. */
export function madeName(was, now, en, lang, small, slug) {
  /* A cheese by its bare name is small in every language but English and
     German ("brie"), unless a saint is in it. */
  if (slug === "cheeses" && lang !== "de" && !/ |^(?:saint|san|são|sankt)/iu.test(now)) return now.toLocaleLowerCase(lang).replace(/i\u0307/g, lang === "tr" ? "i\u0307" : "i");
  const named = /\p{Lu}/u.test(en || "X");
  if (lang === "de") {
    const [first, next] = now.split(" ");
    return next && /^\p{Ll}{3,}er$/u.test(first) && /^\p{Lu}/u.test(was) && !DE_PLAIN.test(first) && named ? now[0].toUpperCase() + now.slice(1) : now;
  }
  const words = now.split(" ");
  const low = (w) => w.toLocaleLowerCase(lang).replace(/i\u0307/g, "i"), up = (w) => w[0].toLocaleUpperCase(lang) + w.slice(1);
  const whole = new Set((en || "").split(/[ -]/).filter((w) => /^\p{Lu}/u.test(w)).map(flat));
  const out = words.map((w) => {
    if (LARGE[lang] && LARGE[lang].test(w) && named) return up(w);
    if (!/\p{Lu}/u.test(w)) return w;
    if (!named) return low(w);
    /* The very word the English writes large ("Bauhaus"), an acronym, or a
       word this language never writes small, keeps its capital. */
    return whole.has(flat(w)) || /^\p{Lu}{2,}$/u.test(w) || !small.has(low(w)) ? w : low(w);
  });
  /* A Turkish capital made small has a dot too many elsewhere. */
  return out.join(" ").replace(/i\u0307/g, "i");
}
