/* node notes/boards/crew-game/page.mjs <out folder>: gathers the trial, the
   sounds page and the boards' pictures into one folder that stands alone,
   with a first page that holds them. The folder is what the owner's
   private page is published from. Nothing here is served by the site. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL("./", import.meta.url)), root = fileURLToPath(new URL("../../../", import.meta.url));
const out = process.argv[2]; if (!out) throw new Error("name the folder to write to");
mkdirSync(out + "/fonts", { recursive: true }); mkdirSync(out + "/shots", { recursive: true });
for (const f of ["trial.html", "crew.js", "crew-rules.js", "crew-mates.js", "crew-words.js", "crew-scene.js", "crew-faces.js", "crew-sounds.js", "audio.js", "scene.css", "sounds-demo.html"]) copyFileSync(here + f, `${out}/${f}`);
const fonts = "src/assets/fonts/site/";
writeFileSync(out + "/trial.css", readFileSync(here + "trial.css", "utf8").replaceAll("../../../" + fonts, "fonts/"));
for (const f of readdirSync(root + fonts).filter((f) => /^(inter-latin-(400|500|600|700)|jetbrains-mono-latin-(400|500))-normal\.woff2$/.test(f))) copyFileSync(root + fonts + f, `${out}/fonts/${f}`);
const shots = readdirSync(here + "shots").filter((f) => /^board-.*\.png$/.test(f) || /^scene-(raft|truck)-gorillas-box-85\.png$/.test(f) || /^scene-airship-(gorillas|marks)-box-(85|8)\.png$/.test(f) || /^scene-event-(lost|camp|hands)-box\.png$/.test(f));
for (const f of shots) copyFileSync(here + "shots/" + f, `${out}/shots/${f}`);

const BOARDS = [
  ["start", "The start screen", "The rule line, the modes, the pace, the sound switch. The dashed box is for the trial only."],
  ["play", "The first leg", "The stage, the line, your order, your panel. The first two orders carry a hint."],
  ["rough", "A rough call", "A wrong key, and the wind took the word. The panel holds two controls that share a word, so the crew must guess."],
  ["words", "Your own lost word", "The caller sees which word the wind took: a dotted line and a wind mark."],
  ["waiting", "Finished calls that wait", "The next order comes the moment a call is finished. Up to two wait behind it."],
  ["hands", "All hands", "Everything waits and every seat types the same word."],
  ["fog", "Fog", "No call rings in fog. The crew reads."],
  ["rest", "Between legs", "The leg made, and what the next one brings."],
  ["pause", "Pause", ""],
  ["lobby", "The lobby, in the trial", "Seats with a shape, a pace and a ready mark. In the site this is the one lobby every game shares."],
  ["drop", "A seat that dropped", "Drawn dashed and marked. The game plays it until the person returns."],
  ["say", "Set phrases", "No free text anywhere. On a phone they sit behind one button."],
  ["keyboard", "A phone with its keyboard up", "390 by 480: the line, the order and the panel are all in view."],
  ["watch", "Two seats side by side", "What a second seat sees, to follow a call from one panel to another."],
  ["made", "The end card: the mail is in", "The score, the round's speed, the crew and who typed."],
  ["down", "The end card: down in the treetops", ""],
  ["marks", "Drawn the other way: seat marks, no gorillas", "What the stage is if the mascot may not act in this game."],
  ["still", "With motion off", "The ship stands at its height and moves in steps."],
  ["direct", "The other way of calling", "Nothing shows until a call is finished. Built to compare, and not recommended."],
];
const has = (f) => existsSync(`${out}/shots/${f}`);
const fig = (f, cap, cls = "") => (has(f) ? `<figure class="${cls}"><img loading="lazy" src="shots/${f}" alt="${cap}"><figcaption>${cap}</figcaption></figure>` : "");
const board = ([id, title, note]) => `<section class="b" id="b-${id}"><h3>${title}</h3>${note ? `<p>${note}</p>` : ""}<div class="row">${["light", "dark"].map((t) => fig(`board-${id}-390-${t}.png`, `390 px, ${t}`, "ph")).join("")}${["light", "dark"].map((t) => fig(`board-${id}-1440-${t}.png`, `1440 px, ${t}`, "wd")).join("")}</div></section>`;
const D = [
  ["The name", "All Hands. The others: The Mail Run, The Patchwork, Kettle Aloft, Over the Treetops. None was searched for other uses."],
  ["A wrong key takes the word, not the letter", "The word. A letter is kinder and never leaves a guess."],
  ["The mascot acts in this game", "Yes, never with motion off. Both ways are drawn below."],
  ["Seat colors on the stage, beside its five", "Yes. The shape still tells seats apart without color."],
  ["Each seat has its own pace", "Yes, as the raid has it, and the end card names each."],
  ["A run together is three legs, five as the long run", "Yes, for the service's cost and for a round a crew plays twice."],
  ["Strangers", "Friends, links and camps first; strangers when the shared Play now ships."],
  ["A board", "None at first. Later one for Today's run, alone. None for crews."],
  ["The engine's quiet putter under a run", "Off."],
  ["How steep a run is", "Leave it until people have played."],
  ["A person's own figure at a window", "Yes, by the one shared figure the Keep the Fire plan drafts."],
];
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>The crew game: trial and boards</title>
<meta name="claude:search" content="A private design page for a cooperative typing game about a gorilla crew that keeps a patched airship in the air. It holds a trial that can be played alone or with stand-in crew, the sounds, pictures of every screen at phone and desktop widths in light and dark, the measured figures, and the decisions that wait on the owner.">
<style>
@font-face{font-family:Inter;font-weight:400;src:url(fonts/inter-latin-400-normal.woff2)}@font-face{font-family:Inter;font-weight:600;src:url(fonts/inter-latin-600-normal.woff2)}@font-face{font-family:Inter;font-weight:700;src:url(fonts/inter-latin-700-normal.woff2)}
:root{--bg:#fff;--bg1:#F4F4F3;--bg2:#EBEBE9;--fg:#111;--fg2:#3A3A3F;--rule:#5E5E63;--sep:rgba(94,94,99,.3);color-scheme:light dark}
@media(prefers-color-scheme:dark){:root{--bg:#111;--bg1:#1B1B1B;--bg2:#242424;--fg:#EDEDED;--fg2:#C8C8CC;--rule:#8E8E93;--sep:rgba(142,142,147,.3)}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 Inter,system-ui,sans-serif}
main{max-width:1180px;margin:0 auto;padding:28px 16px 80px}h1{font-size:34px;line-height:1.15;margin:0 0 8px}h2{font-size:22px;margin:44px 0 10px;padding-top:16px;border-top:1px solid var(--sep)}h3{font-size:17px;margin:0 0 4px}
p{margin:0 0 10px;max-width:70ch}.muted{color:var(--fg2)}ol,ul{padding-left:22px;max-width:74ch}li{margin:6px 0}
.play{border:1px solid var(--sep);border-radius:12px;overflow:hidden;background:var(--bg1)}.play iframe{display:block;width:100%;height:860px;border:0;margin:0 auto}.play.phone iframe{width:390px;height:760px}
.seg{display:inline-flex;gap:4px;padding:3px;border-radius:10px;background:var(--bg2);margin:8px 0}.seg button{min-height:44px;padding:0 16px;border:0;border-radius:7px;background:none;color:inherit;font:inherit;font-weight:600;cursor:pointer}.seg button[aria-pressed=true]{background:var(--bg);box-shadow:0 1px 3px rgba(0,0,0,.2)}
.b{margin:26px 0}.row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}figure{margin:0}figure img{display:block;width:100%;border:1px solid var(--sep);border-radius:8px}figcaption{font-size:13px;color:var(--fg2);padding:4px 2px}
.ph{flex:0 0 190px}.wd{flex:1 1 360px;min-width:280px}.three{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
table{border-collapse:collapse;margin:8px 0 14px}th,td{text-align:left;padding:6px 14px 6px 0;border-bottom:1px solid var(--sep);vertical-align:top}th{font-weight:600}
.d li b{display:block}.snd{width:100%;height:420px;border:1px solid var(--sep);border-radius:12px;background:#fff}
</style></head><body><main>
<h1>The crew game: trial and boards</h1>
<p class="muted">December 23, 2026. Working title. Nothing here is built in the site. The plan is plans/crew-game.md on the branch task/plan-crew-game.</p>
<p>A gorilla crew keeps a patched airship, The Patchwork, in the air on a mail run. Each seat holds a panel of oddly named controls, and most of the orders a seat is handed are for someone else's panel. Typing is the calling: you type your order and the crew reads it on the line as you type. A wrong key, and the wind takes that word. A clean call rings the control on its holder's panel. The holder types the control's name and the setting to work it.</p>

<h2>Play it</h2>
<p>Click inside, choose a mode, and press Start. The first key you type picks your order or one of your controls; Backspace lets go. Alone is the game with three crew the game plays. Crew of four and Two put stand-ins in the other seats, who are late, make rough calls, drop and leave. The dashed box on the start screen switches the things that wait on you: the way of calling, the crew drawn as gorillas or as marks, and motion.</p>
<div class="seg" role="group" aria-label="Size"><button type="button" aria-pressed="true" data-w="wide">Computer</button><button type="button" aria-pressed="false" data-w="phone">Phone width</button></div>
<div class="play" id="play"><iframe src="trial.html" title="The trial" allow="autoplay"></iframe></div>
<p class="muted">The trial plays the first three legs of five. No person has yet played it or heard it: every figure below comes from scripted typists.</p>

<h2>What waits on you</h2>
<p>The setting and the way of calling are settled (December 23). Each of these has a recommended answer.</p>
<ol class="d">${D.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join("")}</ol>

<h2>The sounds</h2>
<p>Seventeen, made in code, starting on and low. None has been heard by a person. The three their maker trusts least are the lost word, the order running out, and the gust.</p>
<iframe class="snd" src="sounds-demo.html" title="The sounds"></iframe>

<h2>What was measured</h2>
<table><tr><th>Crew</th><th>At 0.85 of the pace</th><th>At the pace</th><th>At 1.15</th><th>A leg</th></tr>
<tr><td>Alone, with three game crew</td><td>2%</td><td>47%</td><td>92%</td><td>70 s</td></tr><tr><td>Two</td><td>6%</td><td>51%</td><td>88%</td><td>62 s</td></tr><tr><td>Four</td><td>0%</td><td>53%</td><td>99%</td><td>67 s</td></tr><tr><td>Eight</td><td>0%</td><td>53%</td><td>100%</td><td>67 s</td></tr></table>
<p>Runs of five legs that bring the mail in. The curve is steep, which makes Pace a true ladder and gives a crew a little under its pace small hope; hands should settle it.</p>
<ul><li>A mixed crew of 25, 50 and 90 wpm, each at their own pace, brings the mail in 39 runs in 100 on the open line, and none on the direct line. Their share of time with nothing to do: 5, 6 and 29 percent.</li>
<li>At one wrong key in 15, 25 and 40, a crew of four rings 12, 26 and 40 percent of its calls and makes 13, 40 and 57 percent of its runs.</li>
<li>The first rules failed a reviewer's play in four ways, and each changed the game: the ship no longer sinks by itself; the next order comes when a call is finished; the wind takes a word, not a letter, and names that share a word are dealt, so a rough call leaves a guess; and alone, most of the crew's orders are for your panel.</li>
<li>A full run of eight sends about 2,250 messages and keeps its room awake about six minutes, twice a raid's cost. This is why a run together is proposed at three legs.</li></ul>

<h2>The three settings</h2>
<div class="three">${fig("scene-airship-gorillas-box-85.png", "The Patchwork (chosen)")}${fig("scene-raft-gorillas-box-85.png", "The Driftwood, a river raft (picture only)")}${fig("scene-truck-gorillas-box-85.png", "Old Rattler, a supply truck (picture only)")}</div>
<h3 style="margin-top:18px">The ship in trouble, the camp, and the gentle end</h3>
<div class="three">${fig("scene-airship-marks-box-8.png", "Near the treetops, a crew of eight as marks")}${fig("scene-event-camp-box.png", "A camp ends a leg")}${fig("scene-event-lost-box.png", "Down in the treetops")}</div>

<h2>Every screen, at 390 and 1440 px, in both themes</h2>
${BOARDS.map(board).join("\n")}
</main>
<script>
for (const b of document.querySelectorAll("[data-w]")) b.addEventListener("click", () => { for (const o of document.querySelectorAll("[data-w]")) o.setAttribute("aria-pressed", String(o === b)); document.getElementById("play").classList.toggle("phone", b.dataset.w === "phone"); });
</script>
</body></html>`;
writeFileSync(out + "/index.html", html);
console.log("wrote", out, shots.length, "pictures");
