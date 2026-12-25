/* The welcome's picture story (pages/welcome-rooms.js; plans/home-page.md,
   W4), for Type a story and For a child: the picture stories' own file of
   data, drawing, and rule for what each word shows (story/shape.js,
   story/scene.js). The lines are the story's, in the page, in its order. A
   word is done at its last letter, as the story's player has it. There are
   no sounds here. */
import { linesOf, stateAt, wordsOf } from "../story/shape.js";
import { mountScene } from "../story/scene.js";

/* A change is played only where there is a mouse, as the keyboard's keys are
   (pages/welcome.css): on the slowed phone it cost every key 13 ms at the
   median. Elsewhere the picture takes its new state at once. */
const eased = matchMedia("(hover: hover) and (pointer: fine)");

export default async function story(stage) {
  const got = await fetch(stage.dataset.story);
  if (!got.ok) throw new Error(`${got.status}`);
  const { story: tale, scene } = await got.json(), lines = linesOf(tale);
  const host = document.createElement("div");
  host.className = "welcome-story";
  stage.append(host);
  const picture = mountScene(host, scene, { set: stateAt(tale, 0).set });
  let before = 0, ends = [], done = 0;
  function show(n) {
    if (n === done) return;
    picture.show(stateAt(tale, n).set, { live: n > done && eased.matches });
    done = n;
  }
  return {
    reset(text) {
      const i = Math.max(0, lines.indexOf(text));
      before = lines.slice(0, i).reduce((n, l) => n + wordsOf(l).length, 0);
      let at = 0;
      ends = wordsOf(text).map((w) => { at += Array.from(w).length + 1; return at - 1; });
      show(before);
    },
    progress(past, count, part, k, at) { show(before + ends.filter((e) => e <= at).length); },
    finish() { show(before + ends.length); },
    leave() {},
  };
}
