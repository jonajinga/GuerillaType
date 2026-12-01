/* The quizzes and Word chain as modes of the typing test (release 183;
   art/more-modes/plan.md, decisions 1, 10, 11 and 14): Capitals,
   Element symbols, Spelling bee and Word chain open on the practice
   page at /practice/?mode=<id>, and the address names only the choices
   that differ from the mode's start:

     /practice/?mode=capitals                    country to capital, 10
     /practice/?mode=capitals&ask=country        capital to country
     /practice/?mode=elements&ask=symbol         name to symbol
     /practice/?mode=spelling&words=harder       harder words
     /practice/?mode=capitals&length=t60         one minute
     /practice/?mode=chain                       Word chain
     /practice/?mode=ladder                      Word ladder, today's
     /practice/?mode=ladder&ladder=any           Word ladder, any one

   The choices' ids are puzzles/quizzes.js's (picks, LENGTHS), so every
   best keeps its key (quizBestKey). This module imports nothing, so the
   practice page can know these modes without loading a quiz. */

export const QUIZ_MODE_IDS = Object.freeze(["capitals", "elements", "spelling", "chain", "ladder"]);
export const isQuizMode = (mode) => typeof mode === "string" && QUIZ_MODE_IDS.includes(mode);

/* Each quiz's choice: the address's name for it, its values (the first
   is the start), and the lengths (Word chain and Word ladder have none). */
const PICKS = Object.freeze({
  capitals: { param: "ask", values: ["capital", "country"] },
  elements: { param: "ask", values: ["name", "symbol"] },
  spelling: { param: "words", values: ["common", "harder", "hardest"] },
  chain: { param: "", values: ["chain"] },
  /* Word ladder (release 263): today's ladder, or any one. */
  ladder: { param: "ladder", values: ["daily", "any"] },
});
/* The modes with no length: a run of them ends when it ends. */
export const NO_LENGTH = Object.freeze(["chain", "ladder"]);
export const hasLength = (mode) => isQuizMode(mode) && !NO_LENGTH.includes(mode);
export const QUIZ_LENGTHS = Object.freeze(["q10", "q20", "t60", "t120"]);
export const pickParam = (quiz) => (PICKS[quiz] ? PICKS[quiz].param : "");

/* The choices an address names: { mode, pick, length }, or null. */
export function quizChoicesFromParams(params) {
  const mode = params.get("mode");
  if (!isQuizMode(mode)) return null;
  const p = PICKS[mode];
  const want = p.param ? params.get(p.param) : "";
  const pick = p.values.includes(want) ? want : p.values[0];
  const len = params.get("length");
  const length = !hasLength(mode) ? "" : QUIZ_LENGTHS.includes(len) ? len : QUIZ_LENGTHS[0];
  return { mode, pick, length };
}

/* The practice page's address for a quiz's choices. */
export function quizAddress(mode, pick = "", length = "") {
  if (!isQuizMode(mode)) return "/practice/";
  const p = PICKS[mode];
  const q = new URLSearchParams();
  q.set("mode", mode);
  if (p.param && p.values.includes(pick) && pick !== p.values[0]) q.set(p.param, pick);
  if (hasLength(mode) && QUIZ_LENGTHS.includes(length) && length !== QUIZ_LENGTHS[0]) q.set("length", length);
  return `/practice/?${q}`;
}

/* An old page's address (/modes/capitals/?pick=country&length=t60) as
   its new one: the quiz pages' slugs and their `pick`. */
export const OLD_SLUGS = Object.freeze({ capitals: "capitals", elements: "elements", "spelling-bee": "spelling", "word-chain": "chain" });
export function forwardOf(slug, params) {
  const mode = OLD_SLUGS[slug];
  if (!mode) return "/modes/";
  return quizAddress(mode, params.get("pick") || "", params.get("length") || "");
}

export default { QUIZ_MODE_IDS, isQuizMode, hasLength, quizChoicesFromParams, quizAddress, forwardOf };
