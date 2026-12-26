/* Joins the figures of Star by Star. Each constellation that can be typed is
   one file, src/assets/js/games/figures/<its short name>.js: its story and
   its picture. This writes the three files that know them all:

     constellations-index.js     for the page: how many stars each has, where
                                 its file is, and the lines that take the most
                                 room. Small, since every visit reads it.
     constellations-lines.js     every story, for the build, the account
                                 service and the gate; never for a page
     constellations-pictures.js  every picture, for the gate and the art

     node art/constellations/index.mjs          write them
     node art/constellations/index.mjs --check  say whether they are right

   ORDER is the order the game offers them in. A new one goes at the end, and
   into the day's deck (constellations-day.js). */
import { readFileSync, writeFileSync } from "node:fs";
const ORDER = ["Ori", "UMa", "Leo", "Cru", "Sco", "Lyr", "Cyg", "Del", "CMa", "Tau", "And", "Per", "Cas", "Peg", "Gem", "Aql", "CrB", "Ari", "Sgr", "Cen", "Boo", "Vir", "Her", "Aur", "Dra", "UMi", "Cep", "Cet", "Aqr", "Car", "Psc", "Cnc", "Cap", "Lib", "Oph", "Ser", "CMi", "Com", "Tri", "Crv"];
const GAMES = new URL("../../src/assets/js/games/", import.meta.url), file = (con) => `figures/${con.toLowerCase()}.js`;
const stories = []; for (const con of ORDER) { const { story, draw } = await import(new URL(file(con), GAMES)); if (story.con !== con || typeof draw !== "function") throw new Error(`${file(con)} is not the figure ${con}`); stories.push(story); }

/* The few lines that take the most rows at every width there is, so that a
   night can keep room for any story without holding them all. */
const rows = (text, wide) => { let n = 1, at = 0; for (const word of text.split(" ")) { const need = (at ? at + 1 : 0) + word.length; if (need > wide && at) { n++; at = word.length; } else at = need; } return n; };
function longest(lines) {
  const keep = []; for (let wide = 12; wide <= 120; wide++) { const most = Math.max(...lines.map((l) => rows(l, wide))); if (!keep.some((l) => rows(l, wide) === most)) keep.push(lines.filter((l) => rows(l, wide) === most).sort((a, b) => b.length - a.length)[0]); }
  return keep;
}
const all = stories.flatMap((s) => s.lines.map((l) => l[1])), after = stories.flatMap((s) => s.lines.slice(1).map((l) => l[1]));
const made = "Written by art/constellations/index.mjs; do not edit by hand.", id = (con) => con.toLowerCase();
const out = {
  "constellations-index.js": `/* The constellations that can be typed in Star by Star, in the order they are
   offered: how many stars each has, and its file, which holds its story and
   its picture and is fetched when it is wanted (constellations-figures.js).
   LONG is the lines that take the most room, and LONG_NEXT the same of those
   that can stand second. ${made} */
export const COUNTS = Object.freeze({ ${stories.map((s) => `${s.con}: ${s.lines.length}`).join(", ")} });
export const FILES = Object.freeze({
${ORDER.map((con) => `  ${con}: () => import("./${file(con)}"),`).join("\n")}
});
export const LONG = Object.freeze(${JSON.stringify(longest(all), null, 2)});
export const LONG_NEXT = Object.freeze(${JSON.stringify(longest(after), null, 2)});
`,
  "constellations-lines.js": `/* Every story of Star by Star, for the build, the account service and the
   gate. A page never reads this: it would bring all of them at once
   (constellations-figures.js). Where each line's facts were read, and by whom
   a second time, is in art/constellations/sources.json, which the gate
   (scripts/check-star-by-star.mjs) holds to the stories line for line.
   ${made} */
${ORDER.map((con) => `import { story as ${id(con)} } from "./${file(con)}";`).join("\n")}
export const STORIES = Object.freeze([${ORDER.map(id).join(", ")}]);
`,
  "constellations-pictures.js": `/* Every picture of Star by Star, for the gate and the art's own tools. A page
   never reads this (constellations-figures.js). ${made} */
${ORDER.map((con) => `import { draw as ${id(con)} } from "./${file(con)}";`).join("\n")}
export const PICTURES = Object.freeze({ ${ORDER.map((con) => `${con}: ${id(con)}`).join(", ")} });
`,
};
let wrong = 0;
for (const [name, text] of Object.entries(out)) {
  const at = new URL(name, GAMES);
  if (process.argv.includes("--check")) { if (readFileSync(at, "utf8") !== text) { wrong++; console.log(`${name} is not what art/constellations/index.mjs writes`); } } else writeFileSync(at, text);
}
if (process.argv.includes("--check")) { if (!wrong) console.log("the figures' index is right"); process.exit(wrong ? 1 : 0); }
