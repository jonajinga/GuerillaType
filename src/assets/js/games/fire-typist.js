/* A scripted typist for Keep the Fire's balance (scripts/
   check-keep-the-fire.mjs), in Node only; no page loads it. It types the
   creature that is most urgent for it, a key every 12 / wpm seconds with
   a hand's spread, with a look between words and one wrong key in 30,
   saves its flare for a crowd, and takes a card at random. */

export function typist(game, wpm, rand, { err = 1 / 30, prefer = null } = {}) {
  const s = game.state, key = 12 / wpm;
  const gap = () => key * (0.75 + rand() * 0.5);
  let t = 0.3;
  const need = (c) => (c.gnats ? new Set(c.gnats).size * 1.5 : c.text.length - c.done) * key;
  const left = (c) => c.p / (game.speedOf(c) || c.speed * 0.7) + Math.max(0, c.stop) - need(c);
  function act() {
    if (s.phase === "rest") {
      if (!s.card && s.t - (act.at || (act.at = s.t)) < 1.1) return 0.1;
      const want = s.card || (prefer && s.cards.includes(prefer) ? prefer : s.cards[Math.floor(rand() * s.cards.length)]);
      game.key(want[s.card ? s.cardAt : 0]);
      return gap();
    }
    act.at = 0;
    if (s.phase !== "wave") return 0.1;
    if (s.target || s.flareAt) {
      if (rand() < err) { game.key("0"); return gap() * 1.5; }
      game.key(s.flareAt ? "flare"[s.flareAt] : s.target.text[s.target.done]);
      return s.target || s.flareAt ? gap() : gap() * 2 + key * 0.35 + 0.06;
    }
    if (!s.creatures.length) return 0.08;
    const near = s.creatures.filter((c) => c.p <= game.light()).length, by = s.creatures.slice().sort((a, b) => left(a) - left(b)), c = by[0];
    if (s.flares > 0 && near >= 2 && left(c) < key * 4 && (near >= 3 || s.logs <= 2)) { game.key("f"); return gap(); }
    if (rand() < err) { game.key("0"); return gap() * 1.5; }
    game.key(c.gnats ? c.gnats[0] : c.text[c.done]);
    return c.gnats ? gap() * 1.5 : gap();
  }
  return (dt) => { t -= dt; for (let i = 0; t <= 0 && i < 9; i++) t += act(); };
}
