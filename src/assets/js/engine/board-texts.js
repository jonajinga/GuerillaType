/* The frozen texts a board may need, loaded when a page meets it (rating
   plan, P5). A race on a quote or on the Weekly's passage (Race now draws
   them) is typed and replayed on the live page, which has only the
   English words: this registers the quotes or the passages the same way
   the ranked run does (pages/ranked-run.js), once. Any other board needs
   nothing and answers at once. */
import { boardSpec, hasRankedPassages, hasRankedQuotes, QUOTE_BOARD_RE, useRankedPassages, useRankedQuotes } from "./ranked.js";

let quotes = null, passages = null;

/* A quote's own board is not known to boardSpec until the quotes are
   registered, so it is told by its id. */
const needs = (board) => {
  if (typeof board === "string" && QUOTE_BOARD_RE.test(board)) return "quote";
  const spec = boardSpec(board);
  return spec && (spec.list === "quote" || spec.list === "passage") ? spec.list : null;
};

/* Are the board's texts here, so rankedText can answer? */
export function boardTextsReady(board) {
  const n = needs(board);
  return n === "quote" ? hasRankedQuotes() : n === "passage" ? hasRankedPassages() : true;
}

export function ensureBoardTexts(board) {
  const n = needs(board);
  if (n === "quote" && !hasRankedQuotes()) {
    return (quotes = quotes || import("./ranked-quotes.js").then((m) => useRankedQuotes(m.default)));
  }
  if (n === "passage" && !hasRankedPassages()) {
    return (passages = passages || import("./ranked-passages.js").then((m) => useRankedPassages(m.default)));
  }
  return Promise.resolve();
}
