/* The scripted typist the balance gate plays each game with. Its hands
   are the ones the games were judged with (plans/games.md, section 1):
   keys at its speed, a pause to see anything new, one wrong key in 30,
   and twice the time for a key that needs Shift.

   `lapse` is a guess, and is named so that nobody takes it for a
   measurement: how often a person looks up at something sudden and
   freezes for half a second or more. The gate plays with it and
   without, so that no game's balance can rest on it unseen. */
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function typist({ wpm, rand, lapse = 0.15, slip = 1 / 30 }) {
  const see = 800 * Math.pow(20 / wpm, 0.48);
  const bell = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  return {
    wpm,
    /* One key to the next: uneven, as hands are. */
    gap: (shifted = false) => (12000 / wpm) * Math.exp(0.25 * bell() - 0.031) * (shifted ? 2 : 1),
    /* To see something new; to go on to a word already in view. */
    see: () => see * (0.75 + 0.5 * rand()),
    on: () => Math.max(12000 / wpm, see * 0.6) * (0.75 + 0.5 * rand()),
    slips: () => rand() < slip,
    freezes: () => (rand() < lapse ? 500 + 800 * rand() : 0),
  };
}
