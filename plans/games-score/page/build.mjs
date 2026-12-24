/* The trial of the score, in one file:
     node plans/games-score/page/build.mjs <where to write it>
   The games' files are used as they stand. The lines below are the only ones
   changed, so that the notes a key makes take the chord the score is on. */
import { build, transform } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import themes from "../../../src/_data/themes.js";
import GAMES from "../../../src/_data/games.js";
const at = (f) => fileURLToPath(new URL(f, import.meta.url)), read = (f) => readFileSync(at(f), "utf8"), ROOT = "../../../src/";
const SCORED = "(globalThis.__score && globalThis.__score.chord() !== null ? globalThis.__score.chord() : chord)";
const CHANGED = {
  "bout/sound.js": [["const PLACES = {", "export const PLACES = {"], ["const chord = () => pl.chords[Math.floor(words / 2) % 4];", "const chord = () => { const n = globalThis.__score ? globalThis.__score.chord() : null; return pl.chords[n === null ? Math.floor(words / 2) % 4 : n]; };"]],
  "course/tunes.js": [["bar(CHORDS[chord][RUN[n++ % RUN.length]]", `bar(CHORDS[${SCORED}][RUN[n++ % RUN.length]]`], ["tone(N(CHORDS[chord][0] - 12)", `tone(N(CHORDS[${SCORED}][0] - 12)`], ["bar(CHORDS[chord][3] + 12", `bar(CHORDS[${SCORED}][3] + 12`]],
};
const plugins = [{ name: "trial", setup(b) {
  b.onResolve({ filter: /^(\.\.\/)+og\// }, (a) => ({ path: at("../../../lib/og/" + a.path.replace(/^(\.\.\/)+og\//, "")) }));
  b.onLoad({ filter: /games\/(bout\/sound|course\/tunes)\.js$/ }, (a) => { let s = readFileSync(a.path, "utf8"); for (const [was, now] of CHANGED[a.path.split("/").slice(-2).join("/")]) { if (s.split(was).length !== 2) throw new Error(`${a.path} has changed: ${was}`); s = s.replace(was, () => now); } return { contents: s, loader: "js" }; });
} }];
const pack = async (f) => (await build({ entryPoints: [at(f)], bundle: true, minify: true, format: "iife", write: false, logLevel: "error", plugins })).outputFiles[0].text.replace(/<\/script/g, "<\\/script");
const part = (f) => read(`${ROOT}assets/css/partials/${f}.css`), css = await transform([part("tokens"), themes.themesCss(), ...["reset", "pages/game", "pages/game-boss"].map(part)].join("\n"), { loader: "css", minify: true });
const words = JSON.parse(read(ROOT + "data/words/en-1k.json")), given = `{const f=globalThis.fetch,w=${JSON.stringify(words.words || words)};globalThis.fetch=(u,o)=>/\\/data\\/words\\/en-1k/.test(String(u))?Promise.resolve(new Response(JSON.stringify(w))):f(u,o)}`;
const race = GAMES.find((g) => g.id === "race"), js = await pack("page.js"), fill = { "/*SITE*/": css.code, "<!--SAID-->": read("said.html"), "/*DATA*/": JSON.stringify({ modes: race.modes }), "/*WORKER*/": await pack("worker.js"), "/*JS*/": given + js };
let page = read("page.html"); for (const [k, v] of Object.entries(fill)) page = page.replace(k, () => v);
writeFileSync(process.argv[2] || "score-page.html", page);
console.log(`${(page.length / 1024).toFixed(0)} KB, ${(js.length / 1024).toFixed(0)} of it the games`);
const own = await build({ stdin: { contents: 'export * from "../score.js"; export * from "../notes.js"', resolveDir: at(".") }, bundle: true, minify: true, format: "esm", write: false }); const { gzipSync } = await import("node:zlib"); console.log(`the score itself: ${(gzipSync(own.outputFiles[0].text).length / 1024).toFixed(1)} KB packed`);
