/* Copied unchanged from src/assets/js/story/shape.js. Only this comment is added. */
/* The shape of a picture story, for whatever reads one: the build, the player in the browser
   (story/player.js), the gates, and print. art/stories/README.md gives the shape in words.
   Pure functions, no page and no files. */

export const linesOf = (story) => story.pages.flatMap((p) => p.lines);
export const wordsOf = (line) => line.split(" ");
export const countWords = (story) => linesOf(story).reduce((n, l) => n + wordsOf(l).length, 0);

/* Every beat with the count of words it waits for, in order. */
export function beatsOf(story) {
  const out = [];
  let n = 0;
  for (const p of story.pages) {
    const starts = p.lines.map((l) => { const at = n; n += wordsOf(l).length; return at; });
    for (const b of p.beats) out.push({ ...b, after: starts[b.at[0]] + b.at[1] + 1 });
  }
  return out.sort((a, b) => a.after - b.after);
}

/* The picture after so many words: a function of the count and nothing else, so that Backspace,
   a story taken up again and a printed page all ask the same thing.
     set    the names and values on the drawing's root
     say    what happened last, in a sentence
     look   the whole picture: as last told, and what has happened since */
export function stateAt(story, done) {
  const st = { set: { ...story.start.set }, say: "", look: story.start.look };
  for (const b of beatsOf(story)) {
    if (b.after > done) break;
    Object.assign(st.set, b.set);
    if (b.say) st.say = b.say;
    if (b.look) st.look = b.look;
    else if (b.say) st.look += ` ${b.say}`;
  }
  return st;
}

/* The drawing as markup, in a state, for a place (one of scene.boxes). `uid` makes its ids its own. */
export function draw(scene, set, { box = "wide", uid = "s", day = false } = {}) {
  const attrs = Object.entries(set).map(([k, v]) => `data-${k}="${v}"`).join(" ");
  return scene.svg.replaceAll("~", `${uid}-`)
    .replace(/viewBox="[^"]*"/, `viewBox="${scene.boxes[box]}"`)
    .replace("<svg ", `<svg data-box="${box}" ${attrs}${day ? ' data-by="day"' : ""} `);
}
