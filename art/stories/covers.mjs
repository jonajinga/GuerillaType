/* Every drawing that is also shown small, in the state it is shown in: a
   story's on the shelf of picture stories, and a unit's on Subjects. The
   pictures made from them are lib/drawings.js's. */
import { SUBJECTS } from "../subjects/index.mjs";
import { STORIES } from "./index.mjs";
import { draw } from "./shape.mjs";

/* A unit's is small, so it carries no words and no tags for them: the names and their numbers would be under 12 px. */
export const COVERS = [
  ...STORIES.map(({ story, scene }) => ({ key: `story-${story.id}`, kind: "story", css: scene.css, svg: draw(scene, story.cover, { box: "cover", uid: "c" }) })),
  ...SUBJECTS.flatMap((s) => s.units).map((u) => ({ key: u.id, kind: "unit", css: u.scene.css, svg: draw(u.scene, { ...u.story.cover, names: "off" }, { box: "cover", uid: "c" }).replace(/<text[^>]*>.*?<\/text>/gs, "") })),
];
