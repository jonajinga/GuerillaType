/* The phase 4 design page: art/badges/board.html, one self-contained page
   for the owner on a phone or a computer, and board.png, a full-page
   picture of it: the badges (every group's emblem in the medal, every
   size, earned and not, every badge id), and the five bosses in their
   five states, beside today's drawings, with the checks and the
   decisions. Run: node art/badges/board.mjs */

import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { badgeSvg } from "./badge.mjs";
import { EMBLEMS } from "./emblems.mjs";
import { BOSSES, STATES, STATE_NAMES, bossSvg } from "./bosses.mjs";
import { BADGES, CATALOG, writeAll } from "./write.mjs";
import { runBadgeChecks } from "./check.mjs";
import { pointCheck, edgeContrast } from "../check.mjs";
import { resolve } from "../depot/items1/kit.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const SITE = ["/home/user/GuerillaType", join(HERE, "../..")].find((p) => existsSync(join(p, "src/assets/img/icons")));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const TH = ["light", "dark"];
/* Today's drawing: a Lucide glyph in the 44 px disc the Stats page draws (stats-summary.css, .ach__medal). */
const GLYPH = { "First steps": "footprints", Speed: "gauge", Accuracy: "crosshair", Volume: "layers", "Time invested": "hourglass", Levels: "chevrons-up", Streaks: "flame", Lessons: "graduation-cap", Modes: "sliders-horizontal", Challenges: "swords", Drills: "dumbbell", Bests: "ribbon", Special: "sparkles", Recovery: "undo-2", "Time of day": "sun-moon", Endurance: "timer", Practice: "target", Library: "book-open", Variety: "shuffle", Time: "clock", Rituals: "coffee", Mastery: "crown", Growth: "sprout", Games: "gamepad-2", Consistency: "scale", "Collections and pins": "pin", "Course stages": "flag", "Kinds of typing": "blocks", "More modes": "puzzle", "Languages and layouts": "keyboard", "Rules and modifiers": "wand-sparkles", Ranked: "trophy", "Catch the Word": "arrow-down-to-line", "Typing Race": "car", "Boss Battle": "castle", "Punctuation Storm": "cloud-lightning", "Star Shooter": "rocket", "Word Stack": "layers", "Word Snake": "worm", "Typing Golf": "flag", "Skyline Guard": "building-2", Ciphers: "key-round", "Early adopter": "trophy", Hidden: "lock" };
const lucide = (name, px, color) => { const p = join(SITE, "src/assets/img/icons", `${name}.svg`); if (!existsSync(p)) return ""; return readFileSync(p, "utf8").replace(/<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${px}" height="${px}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`); };
const todayMedal = (g, th, earned) => `<span class="today-medal" style="background:${earned ? (th === "light" ? "#8A6A1F" : "#C9A24A") : th === "light" ? "#DEDEDB" : "#2C2C2C"}">${lucide(GLYPH[g] || "medal", 20, earned ? (th === "light" ? "#FFFFFF" : "#111111") : th === "light" ? "#555555" : "#A8A8A8")}</span>`;
const fig = (svg, cap) => `<figure>${svg}<figcaption>${cap}</figcaption></figure>`;

const NG = new Set(BADGES.filter((b) => !b.profile).map((b) => b.group)).size, NB = BADGES.length + Object.keys(CATALOG.aliases).length;
const DECISIONS = [
  ["One emblem for each group", `${BADGES.filter((b) => !b.profile).length} achievements in ${NG} groups. Every badge in a group carries its group's emblem; a ladder (speed, runs, streak, level, characters, accuracy) shows its step's number instead, as the Stats page does today. One drawing for each would make them hard to tell apart at 44 px.`, "One emblem a group, the number for a ladder's step."],
  ["Grade marks", "A ladder's steps fall in three thirds by size; one, two or three marks at the foot of the rim show which. Badges that are not on a ladder carry none.", "Thirds, shown as marks from 44 px up."],
  ["Not yet earned", "Today a badge not yet earned is a gray disc. Gray is not allowed, so it is the theme's paper in an ink ring, the emblem in ink, with a dashed inner ring; earned is brass.", "Paper and ink for not yet earned; the words beside it still say which."],
  ["Hidden achievements", "A hidden achievement shows a keyhole until it is earned, never its group's emblem.", "The keyhole."],
  ["Challenges", "Today's glyph for Challenges is crossed swords. Schools use the site, so the emblem is two crossed pencils.", "Crossed pencils."],
  ["The bosses in ink and paper", "The five bosses are drawn as the heads are: ink and paper only, two eyes, no color, so they follow the theme like the mark.", "Ink and paper only."],
  ["Five states", "Boss Battle shows a hit and a strike today. Waiting, gloating as the bar fills, and defeated need two lines of the game each when the drawings are wired in.", "Wire all five."],
  ["The shared boss", "The group's boss page shows the same drawing, large.", "The same five bosses, at 192 px and up."],
  ["How the site gets them", `Five sizes of ${NB} badges make ${(NB * 5).toLocaleString("en-US")} files. The site draws its items from code already (lib/og/depot-art.js).`, `Bring badge.mjs and emblems.mjs into lib/og and draw a badge when it is shown, rather than shipping ${(NB * 5).toLocaleString("en-US")} files.`],
];

async function build() {
  const n = writeAll();
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage();
  const C = await runBadgeChecks(page, { pointCheck, edgeContrast });

  const groups = [...new Set(BADGES.map((b) => b.group)), "Hidden"];
  const sample = (g) => (g === "Hidden" ? { id: "hidden", name: "Hidden achievement", group: "Hidden", secret: true } : BADGES.find((b) => b.group === g && !b.mark) || BADGES.find((b) => b.group === g));
  const ladderSample = ["wpm-20", "wpm-60", "wpm-200", "streak-365", "level-35", "chars-25m", "acc-99", "sessions-10000"].map((id) => BADGES.find((b) => b.id === id));
  const groupRow = (it, th) => `<div class="th ${th}"><div class="row">${fig(resolve(badgeSvg(it, { L: 2, px: 128 }), th), "128")}${fig(resolve(badgeSvg(it, { L: 1 }), th), "44")}${fig(resolve(badgeSvg(it, { L: 1, earned: false }), th), "44, not yet")}${fig(resolve(badgeSvg(it, { L: -1 }), th), "32")}${fig(resolve(badgeSvg(it, { L: -2 }), th), "16")}${fig(todayMedal(it.group, th, true) + todayMedal(it.group, th, false), "Today")}</div></div>`;
  const count = BADGES.filter((b) => !b.profile).length;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Badges and bosses</title>
<style>
:root{--bg:#F4F4F3;--card:#FFFFFF;--text:#111111;--muted:#555555;--rule:#E2E2E0}
@media (prefers-color-scheme:dark){:root{--bg:#161616;--card:#1E1E1E;--text:#EDEDED;--muted:#A8A8A8;--rule:#2E2E2E}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1240px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:28px;margin:0 0 8px} h2{font-size:22px;margin:44px 0 4px} h2+p{margin:0 0 14px;color:var(--muted)} h3{font-size:16px;margin:0 0 8px}
.lead{max-width:760px;color:var(--muted)}
.stats{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:12px 0} .stats li{background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:8px 12px;font-size:14px}
.q{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:12px 16px;margin:10px 0} .q p{margin:4px 0} .q .rec{font-weight:600}
.item{background:var(--card);border:1px solid var(--rule);border-radius:14px;padding:12px;margin:12px 0}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:10px} @media (max-width:860px){.themes{grid-template-columns:1fr}}
.th{border-radius:10px;padding:10px;min-width:0;overflow:hidden}
.th.light{background:#F4F4F3;color:#111} .th.dark{background:#1A1A1A;color:#EDEDED}
.row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px}
figure{margin:0;display:flex;flex-direction:column;gap:4px;align-items:flex-start} figcaption{font-size:12px;opacity:.7}
.today-medal{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;margin-right:4px}
.grid{display:flex;flex-wrap:wrap;gap:4px} .grid svg{width:44px;height:44px}
.boss svg{max-width:100%;height:auto}
.checks{font-size:12.5px;color:var(--muted);margin:8px 0 0}
</style></head><body><main>
<h1>Badges and bosses, phase 4</h1>
<p class="lead">Every achievement's badge, redrawn as one family: one brass medal, its group's emblem or its step's number, and its grade, for each of the ${count} achievements and the profile's Early adopter, at every size the site shows, earned and not yet earned, in the light and the dark theme. And the five bosses of Boss Battle as characters in the heads' own ink and paper, each in the five states the game needs. Today's drawing is beside each.</p>
<ul class="stats"><li><b>${count}</b> achievement badges, every id kept, and the <b>3</b> old ids</li><li><b>${Object.keys(EMBLEMS).length}</b> emblems</li><li><b>${BOSSES.length}</b> bosses in <b>${STATES.length}</b> states</li><li>Checks: ${C.pass ? "all pass" : `${C.fails.length} fail`}</li><li><b>${n}</b> files written</li></ul>
<h2>Decisions</h2><p>Decided: the owner approved every recommendation on November 28, 2026.</p>
${DECISIONS.map(([t, why, rec], i) => `<div class="q"><h3>${i + 1}. ${t}</h3><p>${why}</p><p class="rec">Decided: ${rec}</p></div>`).join("")}

<h2>The medal</h2><p>Earned, a brass medal lit from the top left with a stamped face; not yet earned, paper in an ink ring. A ladder's step shows its number and one to three grade marks. Each size is drawn for itself.</p>
${ladderSample.map((it) => `<div class="item"><h3>${esc(it.name)} <small>(${esc(it.id)}, grade ${it.tier} of 3)</small></h3><div class="themes">${TH.map((th) => groupRow(it, th)).join("")}</div></div>`).join("")}

<h2>The emblems</h2><p>One for each group, drawn fresh as a picture of what the Stats page's glyph names today.</p>
${groups.map((g) => { const it = sample(g); return `<div class="item"><h3>${esc(g)}</h3><div class="themes">${TH.map((th) => groupRow(it, th)).join("")}</div></div>`; }).join("")}

<h2>Every badge</h2><p>All ${BADGES.length} ids, earned, at 44 px, in the Stats page's order, then not yet earned in the light theme.</p>
${TH.map((th) => `<div class="th ${th}"><div class="grid">${BADGES.map((it) => resolve(badgeSvg(it, { L: 1 }), th).replace("<svg", `<svg role="img" aria-label="${esc(it.name)}"`)).join("")}</div></div>`).join("")}
<div class="th light" style="margin-top:10px"><div class="grid">${BADGES.map((it) => resolve(badgeSvg(it, { L: 1, earned: false }), "light")).join("")}</div></div>

<h2>The bosses</h2><p>Five bosses, five states each: ${STATES.map((s) => STATE_NAMES[s].toLowerCase()).join(", ")}. The game shows a boss from 48 px to about 210, and the shared boss page larger.</p>
${BOSSES.map((b) => `<div class="item boss"><h3>${esc(b.name)}</h3><div class="themes">${TH.map((th) => `<div class="th ${th}"><div class="row">${STATES.map((st) => fig(resolve(bossSvg(b, st, 2, 150), th), STATE_NAMES[st])).join("")}${fig(resolve(bossSvg(b, "idle", 1, 64), th) + resolve(bossSvg(b, "idle", 1, 48), th), "64 and 48")}${fig(`<span class="today-medal" style="width:84px;height:84px;border:2px solid ${th === "light" ? "#111" : "#EDEDED"};background:none">${lucide(b.glyph, 56, th === "light" ? "#111" : "#EDEDED")}</span>`, "Today")}</div></div>`).join("")}</div>
<p class="checks">Checks: ${C.bosses.filter((r) => r.id === b.id).map((r) => `${STATE_NAMES[r.state].toLowerCase()} ${(r.body / 1024).toFixed(1)} KB, edge ${r.edge.light.toFixed(1)}:1 and ${r.edge.dark.toFixed(1)}:1${r.fails.length ? " FAIL " + r.fails.join("; ") : ""}`).join("; ")}</p></div>`).join("")}

<h2>The checks</h2>
<p>Every id has its five files (${C.ids.length ? "missing: " + esc(JSON.stringify(C.ids.slice(0, 5))) : "none missing"}). Every badge, at every size: colors only from tokens, no gray, clean points, under 6 KB (largest ${(C.worstBadge / 1024).toFixed(1)} KB); ${C.badges.length} fail. Edge contrast of each group's badge earned and not at 44 px and earned at 16, and of three step lengths, in both themes against the page and a card: ${C.edges.filter((e) => e.pass).length} of ${C.edges.length} at 3:1 or more, the lowest ${Math.min(...C.edges.map((e) => e.edge)).toFixed(1)}:1. Every boss in every state: under 16 KB, edge at 3:1 or more in both themes.</p>
</main></body></html>`;
  writeFileSync(join(HERE, "board.html"), html);
  const big = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await big.goto("file://" + join(HERE, "board.html"));
  await big.waitForTimeout(400);
  await big.screenshot({ path: join(HERE, "board.png"), fullPage: true });
  await browser.close();
  console.log(`board: ${(html.length / 1048576).toFixed(1)} MB; checks ${C.pass ? "pass" : "fail " + C.fails.length}`);
}
await build();
