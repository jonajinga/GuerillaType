// Which shelves a poem stands on: its form, read from its shape and its name, and its subjects, read
// from how often its words speak of them. A rule of thumb, not a scholar's judgment; a poem may stand on none.

export const FORMS = ["Other", "Sonnets", "Limericks", "Ballads", "Hymns and Carols", "Odes", "Nursery Rhymes", "Very Short"];

const linesOf = (/** @type {any} */ p) => p.body.flatMap((/** @type {any} */ b) => (Array.isArray(b) ? b : []));
export function formOf(/** @type {any} */ p) {
  const lines = linesOf(p), t = p.title.toLowerCase();
  if (lines.length === 14 && p.words >= 85 && p.words <= 150 && lines.every((/** @type {string} */ l) => l.trim().split(/\s+/).length >= 4)) return 1;
  if (/^\t*There (was|is) (an?|once)\b/.test(lines[0] || "") && lines.length >= 3 && lines.length <= 5) return 2;
  if (p.poet === "goose") return 6;
  if (p.poet === "ballads" || /\bballad\b(?!e)/.test(t)) return 3;
  if (p.poet === "newton" || /\b(hymn|carol|psalm)\b/.test(t)) return 4;
  if (/^(ode\b|.*\bode( to| on)?\b)/.test(t)) return 5;
  if (lines.length && lines.length <= 8 && p.words <= 60) return 7;
  return 0;
}

/** @type {[string, RegExp][]} */
export const SUBJECTS = [
  ["Spring", /\b(spring(?!s|ing)|springtime|april|may-?day|daffodils?|primroses?|blossoms?|cuckoo|bluebells?|crocus\w*|violets?)\b/gi],
  ["Summer", /\b(summer\w*|june|july|roses?|bees?|haymak\w*|hay|butterfl\w+|strawberr\w+)\b/gi],
  ["Autumn", /\b(autumn\w*|october|november|september|harvest\w*|fallen leaves|pumpkins?|sheaves|apples?|frost|thanksgiving)\b/gi],
  ["Winter", /\b(winter\w*|snow\w*|ice|icicles?|december|january|frost\w*|sleigh\w*)\b/gi],
  ["Christmas", /\b(christmas|noel|bethlehem|manger|yule\w*|santa claus|st\. nicholas|magi|holly|mistletoe)\b/gi],
  ["Night and Stars", /\b(night\w*|stars?|moon\w*|moonlight|midnight|starlight|twilight|dreams?|sleep\w*|lullaby)\b/gi],
  ["The Sea", /\b(seas?|ocean|ships?|sail\w*|waves?|shore|tides?|foam|mermaids?|captain|harbou?r|anchor|mast)\b/gi],
  ["Birds", /\b(birds?|larks?|skylark|nightingales?|robins?|swallows?|thrush\w*|sparrows?|owls?|crows?|eagles?|blackbirds?|wrens?|nests?|swans?|doves?|linnets?)\b/gi],
  ["Animals", /\b(dogs?|cats?|kittens?|horses?|pony|cows?|lambs?|sheep|mouse|mice|tigers?|lions?|bears?|fox\w*|rabbits?|hares?|squirrels?|donkey|elephants?|frogs?|beasts?|puppy|pussy|goats?|pigs?|hounds?)\b/gi],
  ["Flowers and Trees", /\b(flowers?|roses?|gardens?|lil(?:y|ies)|dais(?:y|ies)|trees?|oaks?|pines?|willows?|blossoms?|buds?|leaves|petals?|woods?|forest)\b/gi],
  ["Love", /\b(love[sd]?|lovers?|beloved|kiss\w*|sweetheart|darling|bride|wed|woo\w*|heart'?s)\b/gi],
  ["Loss", /\b(dead|death|grave|tomb|die[sd]?|dying|mourn\w*|weep\w*|tears?|sorrow\w*|grief|farewell|buried)\b/gi],
  ["Faith", /\b(god|lord|christ|jesus|heaven\w*|pray\w*|soul|angels?|saints?|holy|thee|church|bless\w*)\b/gi],
  ["War", /\b(war|wars|battles?|soldiers?|guns?|swords?|fight\w*|army|armies|flags?|trench\w*|troops?|regiment|victory|slain)\b/gi],
  ["Home and Family", /\b(mother|father|child(?:ren)?|baby|babe|home|sister|brother|cradle|hearth|son|daughter|grandm\w+|grandf\w+|fireside|kitchen)\b/gi],
  ["Fairies and Magic", /\b(fair(?:y|ies)|elf|elves|elfin|goblins?|witch\w*|magic\w*|enchant\w*|dwarfs?|giants?|dragons?|pixies?|gnomes?|spells?|ghosts?|wizard)\b/gi],
  ["Journeys", /\b(roads?|journey\w*|travel\w*|wander\w*|trails?|roam\w*|train|voyage\w*|gypsy|gypsies|highway|pilgrim\w*|camp\w*|saddle)\b/gi],
];
const THIN = new Set(["Night and Stars", "Love", "Loss", "Faith", "Home and Family", "Flowers and Trees", "The Sea"]);

/** At most three subjects: a word of the title counts for much, and the rest by how thick the words stand. */
export function subjectsOf(/** @type {any} */ p) {
  const text = p.body.map((/** @type {any} */ b) => (Array.isArray(b) ? b.join(" ") : b.p || "")).join(" ");
  const found = [];
  for (const [i, [name, re]] of SUBJECTS.entries()) {
    const named = (p.title.match(re) || []).length, n = (text.match(re) || []).length;
    const rate = n / Math.max(60, p.words), need = THIN.has(name) ? 0.035 : 0.02;
    const score = (named ? 0.03 : 0) + rate;
    if (score >= need && (n > 1 || named)) found.push([i, score / need]);
  }
  return found.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i]) => i).sort((a, b) => a - b);
}
