/* Typing Race's text on a phone and its drawing on the end card (games/
   race.js; plans/games.md, section 4). Pure, so the gate reads both in
   Node. */

/* The text broken into lines of whole words, each `cols` characters or
   fewer with the space that ends it: where each line starts. A word
   longer than a line stands alone on one. */
export function linesOf(text, cols) {
  const starts = [0];
  let from = 0, at = 0;
  for (const word of String(text).split(" ")) {
    const end = at + word.length + 1;
    if (end - from > cols && at > from) { starts.push(at); from = at; }
    at = end;
  }
  return starts;
}

const some = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/* race: { places: [[ms, characters]], ms, N, ghostPerMs, ghost, rival, won, quit, whole }
   `whole`: the text was typed to its end. `ghost` is a recorded run's own places, in the form `places` has, and
   then `ghostPerMs` is not read; `rival` is what the ghost is called in a sentence, "the toad".
   -> { you, ghost: [[x, y]], each 0 to 1 of the time and the text,
        line, say } or null when there is nothing to draw. */
export function chase({ places = [], ms = 0, N = 0, ghostPerMs = 0, ghost: run = null, rival = "the ghost", won = false, quit = false, whole = false }) {
  if (!(ms >= 3000) || !(N > 0) || places.length < 10) return null;
  const at = (n) => Math.min(1, n / N);
  /* A point for each sixtieth of the race is as fine as the drawing shows. */
  const drawn = (list) => {
    const out = [[0, 0]];
    let next = 0;
    for (const [t, n] of list) if (t >= next && t <= ms) { out.push([t / ms, at(n)]); next = t + ms / 60; }
    return out;
  };
  const you = drawn(places);
  const last = places[places.length - 1][1];
  you.push([1, at(last)]);
  const done = run ? run[run.length - 1][0] : N / ghostPerMs;
  const ghostEnd = run ? run.reduce((n, [t, c]) => (t <= ms ? c : n), 0) : Math.min(N, ghostPerMs * ms);
  const ghost = run ? [...drawn(run), ...(done < ms ? [[done / ms, 1]] : []), [1, at(ghostEnd)]]
    : done < ms ? [[0, 0], [done / ms, 1], [1, 1]] : [[0, 0], [1, at(ghostEnd)]];
  let line;
  if (won) line = `${((done - ms) / 1000).toFixed(1)} seconds ahead`;
  else if (whole && done < ms) line = `${((ms - done) / 1000).toFixed(1)} seconds behind`;
  else {
    const gap = Math.round(last - ghostEnd);
    line = gap === 0 ? "Level at the end" : `${some(Math.abs(gap), "character", "characters")} ${gap > 0 ? "ahead" : "behind"}`;
  }
  const say = `Your place in the race and ${rival}'s, start to end. ${won ? `You finished ${line} of ${rival}.` : line.endsWith("seconds behind") ? `You finished ${line} ${rival}.` : line === "Level at the end" ? "You were level at the end." : `You were ${line}${line.endsWith("ahead") ? ` of ${rival}` : ` ${rival}`} ${quit ? "when it ended" : "at the end"}.`}`;
  return { you, ghost, line, say };
}
