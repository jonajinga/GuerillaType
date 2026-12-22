/* The frozen texts a board may need, loaded when a page meets it (rating
   plan, P5 and P6). A race on a quote, on the Weekly's passage (Race now
   draws them) or on a dialogue passage is typed and replayed on the live page, which has only the
   English words: this registers the quotes or the passages the same way
   the ranked run does (pages/ranked-run.js), once. Any other board needs
   nothing and answers at once. */
import { boardSpec, hasRankedDialogue, hasRankedPassages, hasRankedQuotes, hasRankedFacts, hasRankedSongs, QUOTE_BOARD_RE, useRankedDialogue, useRankedFacts, useRankedPassages, useRankedQuotes, useRankedSongs } from "./ranked.js";

let quotes = null, passages = null, dialogue = null, songs = null;
const facts = {};

/* A quote's own board is not known to boardSpec until the quotes are
   registered, so it is told by its id. */
const needs = (board) => {
  if (typeof board === "string" && QUOTE_BOARD_RE.test(board)) return "quote";
  const spec = boardSpec(board);
  return spec && (spec.list === "quote" || spec.list === "passage" || spec.list === "dialogue" || spec.list === "song" || spec.list === "fact") ? spec.list : null;
};

/* Are the board's texts here, so rankedText can answer? */
export function boardTextsReady(board) {
  const n = needs(board);
  return n === "quote" ? hasRankedQuotes() : n === "passage" ? hasRankedPassages() : n === "dialogue" ? hasRankedDialogue() : n === "song" ? hasRankedSongs() : n === "fact" ? hasRankedFacts(boardSpec(board).batch) : true;
}

export function ensureBoardTexts(board) {
  const n = needs(board);
  if (n === "quote" && !hasRankedQuotes()) {
    return (quotes = quotes || import("./ranked-quotes.js").then((m) => useRankedQuotes(m.default)));
  }
  if (n === "passage" && !hasRankedPassages()) {
    return (passages = passages || import("./ranked-passages.js").then((m) => useRankedPassages(m.default)));
  }
  if (n === "dialogue" && !hasRankedDialogue()) {
    return (dialogue = dialogue || import("./ranked-dialogue.js").then((m) => useRankedDialogue(m.default)));
  }
  if (n === "song" && !hasRankedSongs()) {
    return (songs = songs || import("./ranked-songs.js").then((m) => useRankedSongs(m.default)));
  }
  /* A long facts board's batch, loaded once for its own board. */
  if (n === "fact") {
    const batch = boardSpec(board).batch;
    if (!hasRankedFacts(batch)) return (facts[batch] = facts[batch] || import(`./ranked-facts/${batch}.js`).then((m) => useRankedFacts(batch, m.default)));
  }
  return Promise.resolve();
}
