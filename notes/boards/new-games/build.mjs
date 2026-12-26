#!/usr/bin/env node
/* Builds the boards' page (plans/new-games.md) into out/: index.html and
   the pictures of shots/. urls.json holds the address of each trial's
   private page, by name. The page is shown to the owner privately. */
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
const here = new URL("./", import.meta.url).pathname, OUT = here + "out/"; mkdirSync(OUT, { recursive: true });
const urls = JSON.parse(readFileSync(here + "urls.json", "utf8"));
const B = [
  { id: "eyes", name: "Eyes Ahead", kind: "A new way to play Typing Race", for: "One", nw: 'The eyes must stay a word or more ahead of the hands; every other game lets them rest on the word being typed.', trial: true,
    pitch: "The night road. Only the words ahead are lit, and the word in your hand goes dark as you learn to read ahead of it.",
    round: "One drive of 56 words beside a pacer. After five clean words the light begins one word farther ahead, up to three.",
    ends: "At the last word. The card says how many words were typed in the dark, and how far ahead the light reached.",
    hand: "Types the word it read a moment ago.", choice: "How far ahead to trust the eyes.", teaches: "Reading ahead of the fingers." },
  { id: "byheart", name: "By Heart", kind: "New", for: "One", nw: 'The head must hold a whole line with nothing to copy from.', trial: true,
    pitch: "A messenger at a town's gate. A line is shown, covered at the first key, and typed from memory.",
    round: "Eight lines that grow from three words to ten. Enter gives a look: the first in each line is free, and each one after costs three words.",
    ends: "When the eighth line is carried. The card says how many words were carried, and the longest line typed with no look.",
    hand: "Types from the head, a phrase at a time.", choice: "To look again, or to trust what was read.", teaches: "Typing in phrases, as a person does when the words are their own." },
  { id: "fields", name: "Field by Field", kind: "New", for: "Two to four", nw: 'The head must plan a way across a map while the hands type.', alone: 'Alone today: three pacers the site plays, at paces near your own. They are a mark to beat and hold no place.', trial: true,
    pitch: "A map of small fields. Type the word on a field that borders your land to take it. The mill, the bridge, the well, and the barn count three.",
    round: "Two minutes. Each player's words are sized to their own pace. A field just taken is fenced for six seconds.",
    ends: "At the bell. The most ground wins.",
    hand: "Starts quickly on a word it has chosen.", choice: "Where to go: the near field, the mill, or across a rival's way.", teaches: "Choosing and beginning without a pause." },
  { id: "faircopy", name: "Fair Copy", kind: "New", for: "One", nw: 'The eyes must doubt what they read: the text to copy cannot be trusted.', trial: true,
    pitch: "A clerk's desk. The draft has mistakes in it. Type what should be there, not what is there.",
    round: "One page, four to eight lines by the player's pace. Each mistake mended or copied is shown at once with the right word.",
    ends: "At the last line, with a seal. The card says how many mistakes were mended and lists the ones copied.",
    hand: "Types what is right while the eye sees what is wrong.", choice: "At every word: is this one right?", teaches: "Spelling, proofreading, and reading for sense." },
  { id: "oars", name: "Eight Oars", kind: "New", for: "Two to eight", nw: 'The hands must finish inside a beat that others share, and then rest.', alone: 'Alone today: a crew of three the site plays, at 25, 60, and 110 wpm, and a second boat. It is a whole game alone.', trial: true,
    pitch: "One boat. Every rower has a word sized to their own pace, and an oar lands its stroke when the word is finished before the next catch.",
    round: "A course of about forty strokes beside another boat. Every ten strokes the cox, each rower in turn, calls steady or push by typing the word.",
    ends: "At the line of pennants. The card says which boat is home first and in how many strokes all the oars landed.",
    hand: "Works for two seconds and rests for one, with others, stroke after stroke.", choice: "The cox's call: a slower stroke all can make, or a quicker one that runs farther.", teaches: "A steady effort, and that every pace has a full part." },
  { id: "rally", name: "Back and Forth", kind: "New", for: "Two", nw: "The eyes watch another person type between one's own turns, and the head chooses how hard to hit.", alone: 'Alone today: one pacer at your pace. It could also be played by turns over a day, for friends who are never on at once.', trial: true,
    pitch: "Two banks of a pond and one ball of light. Type a word to send it back before it falls.",
    round: "First to five. On every return there are two words: a short one that is safe, and a long one that leaves the other less time.",
    ends: "At the fifth point.",
    hand: "Types one word at full stretch, then watches the other type.", choice: "Safe or hard.", teaches: "Speed on a single word, and care: a wrong key weakens the return." },
  { id: "pairs", name: "Pairs", kind: "A new way to play Punctuation Storm", for: "One", nw: 'The head must work out what to type: what is on the screen is not what is typed.', trial: false,
    pitch: "The fragments fall open, and the player types what closes them, innermost first.",
    round: "Ninety seconds in the storm's own lanes, with a calm pace to learn at.",
    ends: "As the storm does: when the lamps are out, or the time is kept.",
    hand: "Types closing marks in the right order.", choice: "Which fragment first; the rest is reading the nest.", teaches: "The pairs of prose and of code." },
  { id: "shadow", name: "Your Shadow", kind: "A new way to play Boss Battle", for: "One", nw: "Nothing new for the eyes; what is new is that the game knows this player's own weak letters.", trial: false,
    pitch: "A boss made of the pairs of letters this player types slowest. It strikes at the player's own speed on them.",
    round: "One battle. With too few runs to know the player, the boss is made from the round's first minute.",
    ends: "As a battle does. The card names the pairs and how much quicker they were than last time.",
    hand: "Types words full of its own hard pairs.", choice: "Boss Battle's own: finish the word, or take the guard.", teaches: "Exactly what that person needs, and it weakens as they mend." },
  { id: "whichway", name: "Which Way", kind: "New", for: "One", nw: 'The head must choose by meaning, and the choice is typed.', trial: false,
    pitch: "A tale that forks every two lines. The word you type is the way you take.",
    round: "A walk of nine forks. There are several ends, and a map keeps the ways found.",
    ends: "Where the tale ends. The card shows the way taken on the map.",
    hand: "Types running text, then chooses with a word.", choice: "The story's.", teaches: "Reading for meaning." },
  { id: "week", name: "The Week", kind: "A new way to play Ciphers", for: "Everyone, each alone", nw: 'The head carries a story from one day to the next.', alone: 'Alone today: it is played alone. Everyone has the same seven, and that is all that is shared.', trial: false,
    pitch: "Seven dispatches, Monday to Sunday, the same for everyone, that tell one short mystery.",
    round: "One dispatch a day in a new alphabet. Each day's answer points to the next. Earlier days stay open.",
    ends: "On Sunday, whose dispatch solves it.",
    hand: "Ciphers' own.", choice: "Ciphers' own.", teaches: "What Ciphers teaches, with a reason to come back." },
  { id: "copyhouse", name: "The Copy House", kind: "New", for: "Everyone, over days", nw: 'The hands must be right on a text that will stand in a book others read.', alone: "Alone today: the book grows by one person's passages as well as by a thousand's, and waits between visits. Nothing a person types is ever shown: the book shows only its own printed words, and a passage carries a mark that it is done, so no stranger can read anything as typed by another.", trial: false,
    pitch: "One book from the library, copied out by everyone, a passage each.",
    round: "A person chooses a passage and types it. It joins the book when every word is right. A passage left unfinished is freed.",
    ends: "When the book is whole. Then the next book begins. Closed to a child's place.",
    hand: "Types a passage that matters, once.", choice: "Which passage to take.", teaches: "Care before speed." },
  { id: "night", name: "The Night Run", kind: "A new way to play All Hands", for: "One, and a crew", nw: 'The head must hold a call after it has gone from the screen.', alone: 'Alone today: the crew of three the site plays, as All Hands has now.', trial: false,
    pitch: "A leg flown dark. A call shows for a moment and goes out, and the control is set from memory.",
    round: "One leg of the mail run. The first repeat of a call on each leg is free.",
    ends: "As the mail run does.",
    hand: "All Hands' own, from memory.", choice: "To ask for the call again.", teaches: "Holding a phrase while doing something else." },
  { id: "bench", name: "Two to a Bench", kind: "New", for: "Two at one keyboard", nw: "The eyes must watch a partner's hands and wait for one's own letters.", alone: 'Alone: it is not a game for one. It needs a real keyboard, wide enough for two; on a phone it is not offered, and the page says why.', trial: false,
    pitch: "Two people, one keyboard, one sentence. The left sitter has the left hand's letters and the right sitter the right's.",
    round: "Ten sentences in text that goes from hand to hand. The sitters change sides halfway.",
    ends: "At the tenth sentence.",
    hand: "Waits for its letters and strikes them in turn with a partner.", choice: "Little: it is a game of company.", teaches: "Which hand a letter belongs to. It suits a parent and a child, and needs no account." },
];
const still = { pairs: "Drawn on a photograph of the game's own stage.", shadow: "Drawn on a photograph of the game's own stage.", week: "Drawn on a photograph of the game's own stage.", night: "Drawn on a photograph of the game's own stage.", whichway: "A painted still. Nothing here plays yet.", copyhouse: "A painted still. Nothing here plays yet. The figures in it are made up.", bench: "A painted still. Nothing here plays yet." };
for (const b of B) for (const t of ["key", "1440-dark", "390-light", "390-dark"]) { const f = `${b.id}-${t}.jpg`; if (existsSync(here + "shots/" + f)) copyFileSync(here + "shots/" + f, OUT + f); else console.log("missing", f); }
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const board = (b, i) => `
<section class="board" id="${b.id}">
  <header><p class="no">${String(i + 1).padStart(2, "0")}</p><div><h2>${esc(b.name)}</h2><p class="kind">${esc(b.kind)}. For: ${esc(b.for.toLowerCase())}.</p></div>
  ${b.trial ? (urls[b.id] ? `<a class="play" href="${urls[b.id]}">Play the trial</a>` : `<span class="soon">Trial to come</span>`) : `<span class="soon">Board only</span>`}</header>
  <p class="pitch">${esc(b.pitch)}</p>
  <figure class="key"><img src="${b.id}-key.jpg" alt="${esc(b.name)}: the stage, in the light theme." loading="lazy" width="2304" height="1296"></figure>
  <dl>
    <div><dt>A round</dt><dd>${esc(b.round)}</dd></div>
    <div><dt>It ends</dt><dd>${esc(b.ends)}</dd></div>
    <div><dt>The hand</dt><dd>${esc(b.hand)}</dd></div>
    <div><dt>The choice</dt><dd>${esc(b.choice)}</dd></div>
    <div><dt>It teaches</dt><dd>${esc(b.teaches)}</dd></div>
    <div><dt>New</dt><dd>${esc(b.nw)}</dd></div>${b.alone ? `
    <div><dt>Alone</dt><dd>${esc(b.alone)}</dd></div>` : ""}
  </dl>
  <div class="screens">
    <figure class="wide"><img src="${b.id}-1440-dark.jpg" alt="${esc(b.name)} in play at 1440 pixels, dark." loading="lazy"><figcaption>1440, dark</figcaption></figure>
    <figure><img src="${b.id}-390-light.jpg" alt="${esc(b.name)} in play at 390 pixels, light." loading="lazy"><figcaption>390, light</figcaption></figure>
    <figure><img src="${b.id}-390-dark.jpg" alt="${esc(b.name)} in play at 390 pixels, dark." loading="lazy"><figcaption>390, dark</figcaption></figure>
  </div>
  <p class="how">${b.trial ? "These are pictures of the trial in play, typed by a script at 60 wpm. The keyboard on the page stands in for the site's own." : still[b.id]}</p>
</section>`;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New games boards</title>
<meta name="claude:search" content="Design boards for thirteen new typing games and new ways to play existing ones, best first. Each board has a painted key picture, the screen in play at phone and desktop widths in light and dark, what a round is, and how it ends. Six have playable trials.">
<style>
/* layout: one reading column; each board is a head, a wide key picture, five facts, and three screens */
:root { --paper:#f4f1ea; --ink:#16181c; --soft:#5b606a; --line:#d8d2c5; --card:#fffdf7; --accent:#b23a22; --serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif; --mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --paper:#131518; --ink:#ebe6da; --soft:#a0a5ae; --line:#2e3238; --card:#1b1e23; --accent:#ee7a5c; color-scheme: dark; } }
:root[data-theme="dark"] { --paper:#131518; --ink:#ebe6da; --soft:#a0a5ae; --line:#2e3238; --card:#1b1e23; --accent:#ee7a5c; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.55 var(--serif); }
main { max-width: 1080px; margin: 0 auto; padding: 28px 18px 80px; display: flex; flex-direction: column; gap: 56px; }
h1 { font-size: 2rem; line-height: 1.15; margin: 0 0 10px; font-weight: 600; text-wrap: balance; }
.lead { max-width: 66ch; margin: 0 0 10px; } .lead + .lead { color: var(--soft); }
nav ol { margin: 14px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 4px 18px; font-size: 0.95rem; }
nav li { display: flex; gap: 8px; align-items: baseline; } nav .n { font: 600 0.8rem var(--mono); color: var(--soft); font-variant-numeric: tabular-nums; } nav .t { font-size: 0.78rem; color: var(--accent); }
a { color: inherit; text-underline-offset: 3px; } a:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.board { display: flex; flex-direction: column; gap: 14px; border-top: 1px solid var(--line); padding-top: 22px; }
.board header { display: flex; gap: 14px; align-items: flex-start; flex-wrap: wrap; }
.board header > div { flex: 1 1 240px; }
.no { font: 600 1rem var(--mono); color: var(--soft); margin: 6px 0 0; font-variant-numeric: tabular-nums; }
h2 { font-size: 1.6rem; line-height: 1.2; margin: 0; font-weight: 600; }
.kind { margin: 2px 0 0; color: var(--soft); font-size: 0.95rem; }
.play { font: 600 0.95rem var(--serif); background: var(--ink); color: var(--paper); text-decoration: none; padding: 10px 16px; border-radius: 10px; }
.soon { font-size: 0.9rem; color: var(--soft); border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; }
.pitch { font-size: 1.15rem; max-width: 62ch; margin: 0; text-wrap: pretty; }
figure { margin: 0; } img { display: block; max-width: 100%; height: auto; border-radius: 12px; }
.key img { width: 100%; box-shadow: 0 6px 30px rgba(0,0,0,0.18); }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px 28px; margin: 4px 0; }
dl div { display: grid; grid-template-columns: 6.2em 1fr; gap: 10px; align-items: baseline; }
dt { font: 600 0.78rem var(--mono); color: var(--soft); text-transform: uppercase; letter-spacing: 0.05em; } dd { margin: 0; font-size: 0.98rem; }
.screens { display: grid; grid-template-columns: 2.9fr 1fr 1fr; gap: 12px; align-items: start; }
.screens img { border: 1px solid var(--line); } figcaption { font: 0.78rem var(--mono); color: var(--soft); margin-top: 5px; }
@media (max-width: 640px) { .screens { grid-template-columns: 1fr 1fr; } .screens .wide { grid-column: 1 / -1; } h1 { font-size: 1.6rem; } }
.how { font-size: 0.88rem; color: var(--soft); margin: 0; }
</style>
</head>
<body>
<main>
<div>
  <h1>New games, and new ways to play the ones we have</h1>
  <p class="lead">Thirteen boards, best first. Forty-eight ideas were written and two fresh readers threw out twenty-three; these are what was left, mended as the readers asked. Nothing here is in the site, and nothing will be until you say which go on.</p>
  <p class="lead">Each board has one line on what the eyes or the head must do that no game of ours asks, and, for a game of several, what one person finds there alone today, since few people are on at once. Each has a painted key picture, the screen in play at 1440 and at 390 in both themes, what a round is, and how it ends. Six have a trial that can be played. The plan, with every idea and why each was kept or thrown out, is plans/new-games.md on the branch task/new-games.</p>
  <nav aria-label="The boards"><ol>${B.map((b, i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><a href="#${b.id}">${esc(b.name)}</a>${b.trial ? `<span class="t">trial</span>` : ""}</li>`).join("")}</ol></nav>
</div>
${B.map(board).join("\n")}
</main>
</body>
</html>`;
writeFileSync(OUT + "index.html", html); console.log("built", OUT + "index.html", B.length, "boards");
