/* Joins the worlds of World by World. Each is one file,
   src/assets/js/games/worlds/<name>.js: its story and what is drawn. This
   writes the two files that know them all:

     worlds-index.js   for the page: each world's name, how many lines it has,
                       and where its file is. Small, since every visit reads it.
     worlds-lines.js   every story, for the build and the gate; never a page

     node art/worlds/index.mjs          write them
     node art/worlds/index.mjs --check  say whether they are right

   ORDER is the order out from the Sun, and the order the game offers. After
   the long way out come the walks on the Moon. */
import { readFileSync, writeFileSync } from "node:fs";
const ORDER = [["sun", "The Sun"], ["mercury", "Mercury"], ["venus", "Venus"], ["earth", "Earth"], ["moon", "The Moon"], ["mars", "Mars"], ["jupiter", "Jupiter"], ["io", "Io"], ["europa", "Europa"], ["ganymede", "Ganymede"], ["saturn", "Saturn"], ["enceladus", "Enceladus"], ["titan", "Titan"], ["uranus", "Uranus"], ["neptune", "Neptune"], ["triton", "Triton"], ["pluto", "Pluto"], ["outward", "The long way out"], ["seas", "The seas"], ["craters", "The craters"], ["heights", "The mountains"], ["landings", "The landing places"], ["poles", "The poles"], ["farside", "The far side"]];
const GAMES = new URL("../../src/assets/js/games/", import.meta.url), made = "Written by art/worlds/index.mjs; do not edit by hand.";
const stories = []; for (const [id] of ORDER) { const { story, scene, trip, walk } = await import(new URL(`worlds/${id}.js`, GAMES)); if (story.con !== id || (scene ? scene.things : trip || walk.stills).length !== story.lines.length) throw new Error(`${id}.js does not bring a thing for each line`); stories.push(story); }
const out = {
  "worlds-index.js": `/* The worlds that can be typed in World by World, in the order they are
   offered: the name of each, how many lines it has, and its file, which is
   fetched when it is wanted (worlds.js). ${made} */
export const NAMES = Object.freeze({ ${ORDER.map(([id, name]) => `${id}: "${name}"`).join(", ")} });
export const COUNTS = Object.freeze({ ${stories.map((s) => `${s.con}: ${s.lines.length}`).join(", ")} });
export const FILES = Object.freeze({
${ORDER.map(([id]) => `  ${id}: () => import("./worlds/${id}.js"),`).join("\n")}
});
`,
  "worlds-lines.js": `/* Every story of World by World, for the build and the gate. A page never reads
   this. Where each line's facts were read, and by whom a second time, is in
   art/worlds/sources.json, which the gate (scripts/check-world-by-world.mjs)
   holds to the stories line for line. ${made} */
${ORDER.map(([id]) => `import { story as ${id} } from "./worlds/${id}.js";`).join("\n")}
export const STORIES = Object.freeze([${ORDER.map(([id]) => id).join(", ")}]);
`,
};
let wrong = 0;
for (const [name, text] of Object.entries(out)) {
  const at = new URL(name, GAMES); let was = ""; try { was = readFileSync(at, "utf8"); } catch {}
  if (was === text) continue;
  if (process.argv.includes("--check")) { wrong++; console.log(`${name} is not what the worlds make: run node art/worlds/index.mjs`); } else writeFileSync(at, text);
}
process.exit(wrong ? 1 : 0);
