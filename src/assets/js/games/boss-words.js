/* Boss Battle's own words: the guard words and The Deadline's
   sentences. Written for the game. The bosses' other words come from
   the person's word list (games/words.js), and so do these two when that
   list is not English (games/boss.js). */

/* Short, plain, and things a person does to keep from being hit. */
export const GUARDS = [
  "hop", "bow", "dip", "low",
  "duck", "hold", "back", "ward", "jump", "hide", "bend", "sway", "lean", "stay", "turn", "step", "mind", "roll",
  "block", "dodge", "guard", "brace", "stand", "cover", "weave", "evade", "parry", "hurry", "leave",
  "shield", "resist", "endure", "crouch", "defend", "outrun", "tumble", "vanish",
  "prepare", "deflect", "survive", "retreat", "protect", "fortify", "outlast", "balance",
];

/* From short to long, so a slow pace has whole sentences too. */
export const SENTENCES = [
  "The clock is loud.", "Shut the gate.", "We leave at noon.", "Bring the lamp.", "The bell has rung.",
  "Send the letter tonight.", "The last bus is here.", "Lock the shed and run.", "The ink is not yet dry.",
  "Put the page in the box by noon.", "The boat goes with the tide.", "Carry the bread up the hill.",
  "One hour is left to cross the river.", "The train will not wait for the mail.", "Wake the baker before the sun is up.",
  "Every loaf must be sold before the church bell rings.", "Finish the wall before the first hard frost comes.",
  "The printer wants the last chapter on his desk by six.", "Tie down the boats, because the wind is turning north.",
  "Nobody left the workshop until the last clock was wound and packed.",
  "Carry the heavy boxes down to the harbor before the last boat leaves.",
  "The whole company stayed late to finish the costumes before the curtain rose.",
  "Our editor wants the full report by sunrise, with every figure checked twice.",
  "The bridge closes at midnight, so load the wagon now and rest on the other side.",
];

const pick = (list, rand) => list[Math.floor(rand() * list.length)];

/* A guard word of `length` letters whose first key `avoid` does not
   refuse; of a length near it when there is none. */
export function guardFor(length, avoid, rand, list = GUARDS) {
  for (const n of [length, length - 1, length + 1]) {
    const ok = list.filter((w) => [...w].length === n && !avoid([...w][0]));
    if (ok.length) return pick(ok, rand);
  }
  return pick(list.filter((w) => !avoid([...w][0])), rand) || pick(list, rand);
}

/* Two sentences or more, of about `keys` keys in all, spaces counted:
   the pair, or the least run of them, that comes nearest. */
export function sentencesFor(keys, rand, bank = SENTENCES) {
  let best = null, off = Infinity;
  for (let i = 0; i < 60; i++) {
    const out = [];
    let n = 0;
    while (out.length < 2 || n < keys * 0.93) {
      const left = bank.filter((x) => !out.includes(x));
      if (!left.length) break;
      /* The long ones first when there is much to fill. */
      const need = keys - n, fit = left.filter((x) => x.length >= Math.min(60, need * 0.3) && x.length + 1 <= need * 1.05);
      const x = pick(fit.length ? fit : [left.reduce((a, c) => (Math.abs(c.length - need) < Math.abs(a.length - need) ? c : a))], rand);
      out.push(x); n += x.length + 1;
    }
    if (Math.abs(n - keys) < off) { off = Math.abs(n - keys); best = out; }
    if (off <= keys * 0.05) break;
  }
  return best;
}
