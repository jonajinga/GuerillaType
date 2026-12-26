/* The picture stories (art/stories/): for the shelf (src/picture-stories.njk),
   the page that plays one (src/picture-story.njk), and each one's file of
   data (src/picture-stories-data.njk). A story's shape is in
   art/stories/README.md. */
import { STORIES } from "../../art/stories/index.mjs";
import { countWords, draw, linesOf } from "../../art/stories/shape.mjs";
import { pictureOf } from "../../lib/drawings.js";

export default STORIES.map(({ story, scene }, i) => ({
  id: story.id,
  title: story.title,
  after: story.after || story.from?.work || "",
  about: story.about,
  ages: story.ages,
  /* The lesson it stands after on the lessons page, when it is typed with
     the keys taught by then (npm run story-keys). */
  lesson: story.lesson || null,
  words: countWords(story),
  lines: linesOf(story),
  /* What a child's page says of a picture book, by the verses done, and
     the words at each verse's end (src/child.njk). */
  wants: story.wants || null,
  ends: story.pages.reduce((a, p) => [...a, (a[a.length - 1] || 0) + countWords({ pages: [p] })], []),
  href: `/picture-stories/play/?s=${story.id}`,
  css: scene.css,
  cover: pictureOf(`story-${story.id}`, "story"),
  first: draw(scene, story.start.set, { box: "wide", uid: `first-${story.id}` }),
  /* The story after it on the shelf, for its last page. */
  data: JSON.stringify({ story, scene, next: STORIES[i + 1] ? { title: STORIES[i + 1].story.title, href: `/picture-stories/play/?s=${STORIES[i + 1].story.id}` } : null }),
}));
