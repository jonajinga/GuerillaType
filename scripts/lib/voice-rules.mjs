/* The voice rules (plans/copy.md), kept in one place so the voice gate and
   the long-facts gate read the same ones. problems(text) lists what a
   sentence breaks; nothing here reads a file. */
export const BRITISH = ["favourite", "favourites", "favourited", "behaviour", "behaviours", "colour", "colours", "coloured", "licence", "licences",
  "centre", "centres", "organise", "organised", "realise", "realised", "recognise", "recognised", "optimise", "optimised", "analyse",
  "analysed", "grey", "travelled", "travelling", "cancelled", "cancelling", "modelling", "labelled", "labelling", "catalogue", "catalogues",
  "programme", "practise", "practised", "metre", "metres", "theatre", "defence", "offence", "judgement", "enrol", "fulfil", "whilst",
  "amongst", "learnt", "spelt", "full stop", "full stops", "personalised", "customise", "customised", "summarise", "minimise", "maximise",
  "prioritise", "categorise", "apologise", "emphasise", "visualise", "normalise", "normalised", "sanitised", "utilise"];
const HYPE = ["world-class", "best-in-class", "seamless", "seamlessly", "blazing", "supercharge", "supercharged", "magic", "magical",
  "ultimate", "effortless", "effortlessly", "lightning-fast", "game-changer", "game-changing", "revolutionary", "next-level"];
const NEVER = [
  [/\bsessions?\b/i, "\"session\": a run or a test (the glossary keeps \"session\" for signing in)"],
  [/\bcarets?\b/i, "\"caret\": the cursor"],
  [/\bcustom texts?\b/i, "\"custom text\": your texts"],
  [/\bWPM\b/, "\"WPM\" in capitals: wpm after a number, speed otherwise"],
  [/\bdashboard\b/i, "\"dashboard\": stats"],
  [/\binsights\b/i, "\"insights\": stats"],
  [/\b(?:practice|typing) surface\b/i, "\"practice surface\": the practice page"],
  [/\bwipe[sd]?\b|\bwiping\b/i, "\"wipe\": delete"],
  [/\b(?:lifetime|mode) bests?\b/i, "\"lifetime best\": personal best"],
  [/\bcorpus\b/i, "\"corpus\": the library"],
];

/* Exact phrases that look like a broken rule and are not one. Each is
   removed from the text before the rules run, so the rest of the same
   sentence is still checked. Keep this list short and exact: a phrase
   goes here only when it is a sign-in session, a proper name, or a
   real file name, never to excuse copy that should be rewritten. */
const ALLOWED = [
  // "session" in the one sense the glossary keeps: being signed in.
  "one cookie holds your session",           // guide, privacy (the cookie)
  "one first-party cookie holds your session", // privacy
  "per session, when it started",             // privacy: what is stored per sign-in
  "A session lasts 30 days at most",          // privacy: how long a sign-in lasts
  "an expired session's record",              // privacy
  "Sessions may be ended",                    // terms: sign-ins may be ended
  "No cookies for tracking, sessions, or",    // guide, privacy (no session cookie when signed out)
  "every profile copy, every session, every link", // privacy: what deleting an account deletes
  "could not be reached to confirm this session", // account panel: the sign-in could not be checked
  "Ends your session on every device",        // account panel: Sign out everywhere
  // An analytics visit, in Umami's own words, on the privacy page.
  "Umami uses anonymous hash-based session keys",
  // Proper names and real file names, spelled as their owners spell them.
  "Revolutionary",                            // a grade of gear, the owner's own name for it (plans/guerrilla-theme.md)
  "Ubuntu Font Licence",                      // the license's own title
  "O Pioneers!",                              // Willa Cather's novel, a lesson title
  "Kipling: If—",                             // Kipling's poem is titled "If—", a lesson title
];

/* The serial comma (plans/copy.md): "a, b, and c". Two shapes are plainly
   lists: four items or more, a word each ("a, b, c and d"), and three with
   the same small word before each ("your a, your b and your c"). Three
   bare words are not looked at, since "every key, right or wrong" has the
   same shape. */
const FOUR = /([\p{L}'’]+), ([\p{L}'’]+), ([\p{L}'’]+) (and|or) ([\p{L}'’]+)/gu;
const THREE = /\b(an?|the|your|its|their|my|every|each) ([\p{L}'’-]+), (?:an?|\1) ([\p{L}'’-]+) (and|or) (?:an?|\1) ([\p{L}'’-]+)/giu;
/* Names, or a pair inside a list, that have the shape and are right. */
const COMMAS_RIGHT = ["highlights and notes", "Profile and data", "Text and cursor", "Songs and rhymes", "Books and stories", "Kinds and styles",
  "numbers and dates", "fables and parables", "Play and Compete", "authors and sources", "question and exclamation", "owls and their kin", "async and await",
  "symbols and capitals", "Blue and Green", // a ladder's name, and a picture's title
  "distribute and sell"]; // the last from a license quoted word for word
export function serialCommas(text) {
  let t = String(text).replace(/\]\([^)]*\)/g, "").replace(/[*_[\]]/g, "");
  for (const p of COMMAS_RIGHT) t = t.split(p).join("notes");
  return [...t.matchAll(FOUR), ...t.matchAll(THREE)].map((m) => `no comma before the "${m[4]}" of a list: "${m[0]}"`);
}

const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";

/* A four-digit number is a year when BC or AD stands with it, or with the other end of its span: "1300 to 1046 BC",
   "AD 1054". Such a year takes no comma. A year of five digits, "10,000 BC", keeps one. */
const ERA = "(?:BCE?|CE|AD)\\b", SPAN = "(?: (?:to|and|or) (?:about )?\\d{1,4})?";
const eraYear = (t, at) => new RegExp(`^\\d{4}${SPAN} ?${ERA}`).test(t.slice(at)) || new RegExp(`\\b(?:AD|BCE?|CE) (?:\\d{1,4} (?:to|and|or) (?:about )?)?$|\\d ${ERA} (?:to|and|or) (?:about )?$`).test(t.slice(0, at));
const COMMA_YEAR = new RegExp(`(?<![\\d,])\\d,\\d{3}(?: (?:to|and|or) (?:about )?\\d?,?\\d{1,3})? ?${ERA}|\\bAD \\d,\\d{3}(?![\\d,])`);
export function problems(text, { commas = true } = {}) {
  const out = [];
  let t = String(text);
  for (const phrase of ALLOWED) t = t.split(phrase).join(" ");
  if (/[—–]/.test(t)) out.push("dash");
  if (/\s--\s/.test(t)) out.push("\" -- \" as a dash");
  if (/\b(?:we|our|ours|we're|we've|we'll|we'd)\b/i.test(t) || /\bus\b/.test(t)) out.push("\"we\"");
  const low = t.toLowerCase();
  for (const w of HYPE) if (new RegExp(`\\b${w}\\b`).test(low)) out.push(`hype "${w}"`);
  for (const w of BRITISH) if (new RegExp(`\\b${w}\\b`).test(low)) out.push(`British "${w}"`);
  for (const [re, why] of NEVER) if (re.test(t)) out.push(why);
  if (/!(?=\s|$|["')])/.test(t)) out.push("exclamation mark");
  /* Typography (plans/copy.md, November 7, 2026). */
  /* "+" stays in a key combination (Alt + letter, Control + Command +
     F, written as <kbd> or code) and a formula (anything with "="). */
  if (/[A-Za-z0-9)] [+&] [A-Za-z(]/.test(t.replace(/\b(?:Alt|Ctrl|Control|Shift|Cmd|Command|Option|Fn|code) \+ (?=\S)/g, "")) && !/=/.test(t)) out.push("\"+\" or \"&\" for \"and\"");
  if (new RegExp(`\\b\\d{1,2} (?:${MONTHS}) \\d{4}\\b`).test(t)) out.push("date as day month year: write \"November 7, 2026\"");
  for (const m of t.matchAll(/(?<![\d,.#:/x-])\d{4,}(?![\d,.:-]|px|ms|p\b)/g)) {
    const n = Number(m[0]);
    if (m[0].length === 4 && eraYear(t, m.index)) continue;
    if (m[0].length > 4 || n < 1500 || n > 2099) { out.push(`"${m[0]}": a number of four digits or more takes commas`); break; }
  }
  if (COMMA_YEAR.test(t)) out.push("a year takes no comma: write \"1300 BC\"");
  if (/(?<![\d.:/#-])\d{1,3}-\d{1,3}(?![\d-])/.test(t)) out.push("a hyphen for a range: write \"5 to 15\"");
  if (/\bvs\b(?!\.)/.test(t)) out.push("\"vs\" without its period");
  if (/\be\.g\.|\bi\.e\./.test(t)) out.push("\"e.g.\" or \"i.e.\": write \"for example\" or \"that is\"");
  if (/\(c\)\s*\d{4}/i.test(t)) out.push("\"(c)\": write \"©\"");
  if (commas) out.push(...serialCommas(t));
  return out;
}
