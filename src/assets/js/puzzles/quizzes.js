/* The quiz modes on /modes/ (release quizzes, the owner's word of 24
   November 2026): Capitals, Element symbols and Spelling bee, and Word
   chain (puzzles/chain.js). Since release 183 each runs in the typing
   test (pages/quiz-mode.js), its answer judged whole when Space is
   pressed, so a common other spelling can count.

   As Riddles and Morse code hide their text, a quiz shows a prompt (a
   country, a capital, a symbol, an element's name, a spoken word) and
   the answer stays hidden until it is typed. Their two assists hold:
   capitals do not count and punctuation is passed over (answerKey), and
   so are accents, "the" at the start and "&" for "and".

   A run is 10 or 20 questions, or 1 or 2 minutes. Its results are the
   answers right, the time, and the accuracy (the share of answers given
   that were right). Each quiz keeps a best of its own for each choice
   and length (profile.puzzleBests, by kinds.js bestKey), the more
   answers right, then the quicker (or, in a timed run, the more
   accurate). A quiz is not a typing test: its runs are not saved to
   stats. Word chain keeps a best too, the longest chain, and with
   accounts has a board (games/game-boards.js, "chain"); so does Word
   ladder (release 263), the fewest steps, and today's ladder a board.

   Pure: no page, so the gate runs it. */

import { bestKey } from "./kinds.js";
import { seeded } from "./numbers.js";
import { isBlocked } from "../engine/wordfilter.js";

export const QUIZZES = Object.freeze({
  capitals: {
    id: "capitals", name: "Capitals", noun: "capital", data: "/data/quiz/capitals.json",
    picks: [
      { id: "capital", label: "Country to capital", ask: "Country", answer: "capital", line: "Type its capital." },
      { id: "country", label: "Capital to country", ask: "Capital", answer: "country", line: "Type its country." },
    ],
  },
  elements: {
    id: "elements", name: "Element symbols", noun: "element", data: "/data/quiz/elements.json",
    picks: [
      { id: "name", label: "Symbol to name", ask: "Symbol", answer: "name", line: "Type the element’s name." },
      { id: "symbol", label: "Name to symbol", ask: "Element", answer: "symbol", line: "Type its symbol." },
    ],
  },
  spelling: {
    id: "spelling", name: "Spelling bee", noun: "word", voice: true,
    picks: [
      { id: "common", label: "Common words", ask: "Word", answer: "word", line: "Type the word you hear.", list: "/data/words/en-1k.json" },
      { id: "harder", label: "Harder words", ask: "Word", answer: "word", line: "Type the word you hear.", list: "/data/words/en-10k.json" },
      { id: "hardest", label: "Hardest words", ask: "Word", answer: "word", line: "Type the word you hear.", list: "/data/words/en-advanced.json" },
    ],
  },
  chain: {
    id: "chain", name: "Word chain", noun: "word", data: "/data/quiz/chain-words.json", board: "chain",
    picks: [{ id: "chain", label: "Word chain" }],
  },
  /* Word ladder (release 263; puzzles/ladder.js): the chain's words, and
     the ladders made from them. Today's ladder has a board. */
  ladder: {
    id: "ladder", name: "Word ladder", noun: "word", data: "/data/quiz/chain-words.json", ladders: "/data/quiz/ladders.json", board: "ladder",
    picks: [
      { id: "daily", label: "Today’s ladder" },
      { id: "any", label: "Any ladder" },
    ],
  },
});
export const QUIZ_IDS = Object.freeze(Object.keys(QUIZZES));
export const quizOf = (id) => (typeof id === "string" && Object.prototype.hasOwnProperty.call(QUIZZES, id) ? QUIZZES[id] : null);
export const pickOf = (quiz, id) => {
  const q = quizOf(quiz);
  return q ? q.picks.find((p) => p.id === id) || q.picks[0] : null;
};

/* A run's length: a number of questions or a time. */
export const LENGTHS = Object.freeze([
  { id: "q10", label: "10 questions", n: 10 },
  { id: "q20", label: "20 questions", n: 20 },
  { id: "t60", label: "1 minute", ms: 60000 },
  { id: "t120", label: "2 minutes", ms: 120000 },
]);
export const lengthOf = (id) => LENGTHS.find((l) => l.id === id) || LENGTHS[0];

/* An answer as it is compared: no accents, no capitals, "&" as "and",
   no "the" at the start, and nothing but letters and digits. */
export function answerKey(s) {
  return String(s || "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/^\s*the\s+/, "")
    .replace(/[^a-z0-9]/g, "");
}
/* Whether a typed answer is one of a question's. */
export const accepts = (q, typed) => !!q && !!answerKey(typed) && q.accept.includes(answerKey(typed));

const keys = (list) => [...new Set(list.filter(Boolean).map(answerKey).filter(Boolean))];

/* A symbol as a screen reader is told it, letter by letter: "Symbol:
   capital F e". Left whole, a voice reads "Fe" as a word. */
export const saidSymbol = (sym) => `Symbol: ${Array.from(String(sym)).map((c) => (c === c.toUpperCase() ? `capital ${c}` : c)).join(" ")}`;

/* One question: { id, prompt, said, answer, accept, note? }. `prompt`
   is shown (none for a spoken word), `said` is the prompt in words for
   a screen reader, `answer` the answer as the card shows it, `accept`
   the keys (answerKey) that count. */
export function capitalQuestion(row, pick) {
  if (pick === "country") {
    return { id: row.id, prompt: row.capital, said: `Capital: ${row.capital}`, answer: row.country, accept: keys([row.country, ...(row.countryAlso || [])]) };
  }
  return {
    id: row.id, prompt: row.country, said: `Country: ${row.country}`, answer: row.capital,
    accept: keys([row.capital, ...(row.capitalAlso || []), ...(row.otherCapitals || [])]),
    ...(row.note ? { note: row.note } : {}),
  };
}
export function elementQuestion(row, pick) {
  if (pick === "symbol") return { id: row.symbol, prompt: cap(row.name), said: `Element: ${row.name}`, answer: row.symbol, accept: keys([row.symbol]) };
  return { id: row.symbol, prompt: row.symbol, said: saidSymbol(row.symbol), answer: row.name, accept: keys([row.name, ...(row.also || [])]) };
}
export function spellingQuestion(word, i) {
  return { id: word, prompt: "", said: `Word ${i + 1}`, answer: word, accept: [answerKey(word)], spoken: word };
}
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/* Words a voice says the same as another word, so a speller cannot
   know which is meant: left out of Spelling bee. Written for this site. */
export const SOUNDALIKES = new Set(`
there their theyre to too two for four fore know no knew new right write rite rights rites hear here see sea seas sees seize
by buy bye its whose whos your youre one won sun son read red reed blue blew wait weight weak week meet meat mete piece peace
plain plane rain reign rein road rode rowed sail sale sell cell cent scent sent tail tale threw through way weigh ways weighs
wear where ware wares whole hole hour our flour flower bear bare deer dear eye made maid mail male night knight not knot
pair pear pare principal principle stationary stationery steal steel waist waste which witch wood would aloud allowed brake
break capital capitol cereal serial coarse course complement compliment council counsel dew due die dye ate eight fair fare
feat feet find fined flew flu flue genes jeans grate great groan grown hair hare heal heel hymn him idle idol inn lead led
lessen lesson loan lone mind mined morning mourning naval navel none nun oar ore pain pane passed past patience patients
pause paws peak peek pique plum plumb pole poll pray prey rap wrap ring wring root route sight site cite sew sow sole soul
some sum stair stare suite sweet tea tee team teem tide tied toe tow vain vein vane weather whether whine wine yoke yolk
accept except affect effect berth birth boarder border bolder boulder ceiling sealing cord chord dual duel guessed guest heard
herd hire higher hoarse horse holy wholly kernel colonel lie lye manner manor medal meddle metal mettle missed mist muscle
mussel pedal peddle pier peer populace populous presence presents profit prophet rays raise raze residence residents rose rows
scene seen seam seem shone shown sore soar sword soared straight strait tacks tax tears tiers throne thrown vial vile wail
whale whacks aisle isle ail ale altar alter ball bawl band banned baron barren beat beet beach beech bell belle berry bury
billed build board bored bough bow brews bruise bred bread bridal bridle cache cash chews choose clause claws close clothes
cue queue dam days daze dense dents descent dissent discreet discrete earn urn fir fur flea flee foul fowl friar fryer gait
gate gilt guilt gorilla guerrilla hail hale hall haul hay hey heir air hew hue hoes hose lain lane leak leek links lynx loot
lute mall maul marshal martial mode mowed moose mousse need knead pail pale pea per purr pour pore poor praise prays preys
rack rapped rapt wrapped reek wreak rest wrest rung wrung ruff rough scull skull sear seer shear sheer side sighed slay sleigh
sought sort stake steak storey story tense tents thyme time toad towed told tolled troop troupe vary very whet wet wit whit
woe whoa yore cents sense sents sun sons suns pause paws all awl allowed aloud bald bawled bald baled bases basis bite byte
bolt bolted borough burrow burro buy cell sell cellar seller check cheque chili chilly cite colonel draft draught ewe yew
you hi high hoard horde knot lacks lax lead links loan meter metre miner minor oh owe one won patience plaid played rote
wrote rote sole son stationary tare tear tier to wade weighed war wore wears wee we weave weed we'd whine wood would yolk
`.split(/\s+/).filter(Boolean));

/* Spelling bee's words for a level, from the word list it names, which
   the word filter has passed (scripts/filter-words.mjs); filtered again
   here, as the filter applies to games. Common: English 1k, four letters
   or more. Harder: English 10k past its 3,000 most common, seven letters
   or more. Hardest: the advanced words. Never a word that sounds like
   another, nor one with a capital or a mark. */
export function spellingPool(level, list) {
  const words = Array.isArray(list) ? list : [];
  const from = level === "harder" ? words.slice(3000) : words;
  const min = level === "common" ? 4 : level === "harder" ? 7 : 3;
  return [...new Set(from.filter((w) => typeof w === "string" && /^[a-z]+$/.test(w) && w.length >= min && !isBlocked(w) && !SOUNDALIKES.has(w)))];
}

/* The run's questions, drawn from a seed, every one once before any
   comes again (a timed run can outlast the list). */
export function drawQuestions(all, count, seed) {
  const rand = seeded(seed);
  const out = [];
  if (!Array.isArray(all) || !all.length) return out;
  let deck = [];
  while (out.length < count) {
    if (!deck.length) {
      deck = all.slice();
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      /* Never the same question twice running across a reshuffle. */
      if (out.length && deck.length > 1 && deck[deck.length - 1] === out[out.length - 1]) deck.unshift(deck.pop());
    }
    out.push(deck.pop());
  }
  return out;
}

/* A run's figures. accuracy: the share of the answers given that were
   right, in percent to a tenth; a pass counts as an answer given. */
export function quizFigures({ right, answered, ms }) {
  const r = Math.max(0, right | 0), a = Math.max(0, answered | 0);
  return { right: r, answered: a, ms: Math.max(0, Math.round(ms || 0)), acc: a ? Math.round((r / a) * 1000) / 10 : 0 };
}

/* A best as one number, for sync/merge.js, which keeps the higher: more
   answers right first; then, in a run of questions, the quicker, and in
   a timed run, the more accurate. */
export function quizScore({ right, ms, acc }, timed) {
  const tie = timed ? Math.round((Number(acc) || 0) * 10) : Math.max(0, 99999 - Math.round((Number(ms) || 0) / 100));
  return (right | 0) * 100000 + tie;
}

/* The key a quiz's best is kept under: "capitals:capital-q10:standard". */
export const quizBestKey = (quiz, pick, length) => (quiz === "chain" ? bestKey("chain") : quiz === "ladder" ? bestKey("ladder", pick || "daily") : bestKey(quiz, `${pick}-${length}`));

/* "1:05", "0:09". */
export function clockText(ms) {
  const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/* "42 seconds", "1 minute 5 seconds". */
export function timeWords(ms) {
  const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const m = Math.floor(s / 60), r = s % 60;
  const part = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (!m) return part(r, "second");
  return r ? `${part(m, "minute")} ${part(r, "second")}` : part(m, "minute");
}

export default { QUIZZES, QUIZ_IDS, LENGTHS, quizOf, pickOf, lengthOf, answerKey, accepts, drawQuestions, quizFigures, quizScore, quizBestKey, spellingPool };
