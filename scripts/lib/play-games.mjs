/* What a person would type next in each game, read from the round: for the
   games' gate (check-games.mjs) and for the loops of the games page
   (record-games.mjs). */
export function nextText(s) {
  if (!s) return "";
  if (s.game === "race") return (s.text || "").slice(s.cursor, s.cursor + 24);
  /* The guard word once it is begun, else the word in hand; none as the
     round ends. */
  if (s.game === "boss") return s.between || s.word == null ? "" : s.target === "guard" ? s.guard.slice(s.guarded) : s.word.slice(s.typed);
  if (s.game === "catch") {
    if (s.target) { const w = s.words.find((x) => x.text === s.target); return w ? w.text.slice(s.buffer.length) : ""; }
    const w = s.words.filter((x) => !x.power).sort((a, b) => b.p - a.p)[0] || s.words[0];
    return w ? w.text : "";
  }
  if (s.game === "stars") {
    if (s.target) { const r = s.rocks.find((x) => x.text === s.target); return r ? r.text.slice(s.buffer.length) : ""; }
    const r = s.rocks.slice().sort((a, b) => b.p - a.p)[0];
    return r ? r.text : "";
  }
  if (s.game === "skyline") {
    if (s.target) { const w = s.words.find((x) => x.text === s.target); return w ? w.text.slice(s.buffer.length) : ""; }
    const w = s.words.slice().sort((a, b) => b.p - a.p)[0];
    return w ? w.text : "";
  }
  /* Ciphers: the keys left in the dispatch, hidden letters too. */
  if (s.game === "ciphers") return s.between ? "" : (s.rest || "").slice(0, 12);   // no rest once the round is over
  if (s.game === "golf") return s.between || s.error !== null ? "" : s.text.slice(s.pos, s.pos + 12).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
  if (s.game === "fireworks") return s.word ? (s.gap ? " " : "") + s.word.slice(s.gap ? 0 : s.at) : "";
  if (s.game === "fire") {
    if (s.phase === "rest") return s.card ? s.card.slice(s.cardAt) : s.cards[0];
    const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0];
    return !c ? "" : c.gnats ? c.gnats[0] : c.text.slice(c.done);
  }
  /* A little at a time: a day's story can be short, and once it is whole there is no round left to quit. */
  if (s.game === "comingtolight") return s.done ? "" : s.text.slice(s.at, s.at + 30).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (s.game === "starbystar" || s.game === "worldbyworld" || s.game === "offtheearth") return s.done ? "" : s.text.slice(s.at).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  /* All Hands: the word for all hands, or the order in hand, called. */
  if (s.game === "crew") {
    if (s.hands && !s.hands.landed) return s.hands.word.slice(s.hands.typed);
    if (s.target && s.target.kind === "control") return "";
    return s.order ? s.order.text.slice(s.order.typed, s.order.typed + 12) : "";
  }
  if (s.game === "storm") {
    const f = s.fragments.slice().sort((a, b) => b.p - a.p)[0];
    return f ? f.text.slice(s.buffer && f.text.startsWith(s.buffer) ? s.buffer.length : 0) : "";
  }
  return "";
}
