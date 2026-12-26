#!/usr/bin/env node
/* check-company: the site's own company (plans/good-company.md): pacers
   in a race, each named for what it is, giving way to people.

     A. The hand, in node (live/pacer-hand.js): it imports nothing and
        gives out only a pace, five places a second; the time a pacer
        promises is the time it takes; the same text and seed give the
        same pace, and another seed another; every pace ends with the
        whole text right and never runs backward; each manner can be
        told from Moss's; a hundred words are made in a few
        milliseconds.
     B. The rule of stepping aside, in node (live/fill-seats.js): a
        pacer takes only a seat that nobody and no recording fills,
        never more than three, never beside another person, and never
        in a room a person made; Lichen is a little ahead and Moss at
        the person's own speed; speeds stay between 10 and 150, and
        Acorn's under 30; the switch turns all of it off.

     C. The pacers of one race, in node (live/pacers.js): each carries
        a flag of its own and never a recording's, sits in a seat
        numbered apart, finishes at the speed beside its name, and
        reaches no service.

     D. The finish, in node (engine/places.js, placeRace): with one
        person in a race nobody has a place and nobody won; a pacer
        never has a place and takes no number from anyone; two people
        are placed exactly as before.

   The parts that open a browser (every seat signed wherever it shows,
   and counts that count people) join this gate with the pages.

   Usage: node scripts/check-company.mjs   (npm run company) */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let pass = 0, fail = 0;
const ok = (cond, name, why = "") => { if (cond) { pass++; console.log(`  PASS  ${name}`); } else { fail++; console.log(`  FAIL  ${name}${why ? `: ${why}` : ""}`); } };

const WORDS = "the of and to a in is it you that was for on are with as they be at one have this from or had by but what all were we when your can said there use each which do how their if will up other about out many then them water river morning garden quiet yellow window letter branch thunder question journey bright simple between because through another picture mountain remember together".split(" ");
const textOf = (seed, words) => { let h = (seed + 1) * 2654435761 >>> 0; const out = []; for (let i = 0; i < words; i++) { h = (Math.imul(h ^ (h >>> 13), 0x5bd1e995) + i) >>> 0; out.push(WORDS[h % WORDS.length]); } return out.join(" "); };

console.log("\nA. the hand");
{
  const file = "src/assets/js/live/pacer-hand.js", src = readFileSync(resolve(ROOT, file), "utf8");
  const H = await mod(file);
  ok(!/^\s*import\b|\bimport\s*\(|\brequire\s*\(|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|document\./m.test(src), "the hand imports nothing and reaches nothing");
  ok(JSON.stringify(Object.keys(H).sort()) === JSON.stringify(["EVERY", "MANNER_IDS", "finishMs", "pace", "where"]), "it gives out a pace, where a pace stands, and the time it takes, and nothing else", Object.keys(H).join(", "));
  ok(H.EVERY === 200, "a pace is a place five times a second");
  let time = true, shape = true, ends = true, order = true, label = 0;
  for (let s = 0; s < 120; s++) {
    const text = textOf(s, 20 + (s % 5) * 10), wpm = 10 + (s % 15) * 10, manner = H.MANNER_IDS[s % H.MANNER_IDS.length];
    const p = H.pace(text, { wpm, manner, seed: s });
    if (p.ms !== H.finishMs(text, wpm, manner, s)) time = false;
    label = Math.max(label, Math.abs((text.length / 5) / (p.ms / 60000) / wpm - 1));
    if (Object.keys(p).sort().join() !== "acc,ms,samples" || !(p.acc >= 80 && p.acc <= 100) || p.samples.some((x) => x.length !== 3 || x.some((v) => !Number.isInteger(v)))) shape = false;
    if (p.samples.length !== Math.ceil(p.ms / H.EVERY) + 1 || p.samples.some((x, i) => i < p.samples.length - 1 && x[0] !== i * H.EVERY)) shape = false;
    const last = p.samples[p.samples.length - 1];
    if (last[0] !== p.ms || last[1] !== text.length || last[2] !== text.length || H.where(p.samples, p.ms).good !== text.length || H.where(p.samples, p.ms + 5000).good !== text.length) ends = false;
    let g = -1;
    for (let t = 0; t <= p.ms; t += 41) { const w = H.where(p.samples, t).good; if (w < g - 1e-9 || w > text.length) order = false; g = w; }
    if (p.samples.some((x) => x[1] > x[2] || x[2] > text.length + 4)) order = false;
  }
  ok(time, "the time a pacer promises is the time it takes, to the millisecond");
  ok(label <= 0.035, "the speed on the label is the speed typed, within 3.5 in a hundred", `off by ${(label * 100).toFixed(1)}`);
  ok(shape, "a pace is whole numbers, one place each fifth of a second and one at the end");
  ok(ends, "every pace ends with the whole text right, and stays there");
  ok(order, "a pace never runs backward, and never past the text");
  const t = textOf(7, 40), a = JSON.stringify(H.pace(t, { wpm: 47, manner: "quick", seed: 3 })), b = JSON.stringify(H.pace(t, { wpm: 47, manner: "quick", seed: 3 })), c = JSON.stringify(H.pace(t, { wpm: 47, manner: "quick", seed: 4 }));
  ok(a === b && a !== c, "the same text and seed give the same pace, and another seed another");
  /* The same in every browser the gates run: a sum of one pace, held here. */
  let sum = 0x811c9dc5; for (let i = 0; i < a.length; i++) sum = Math.imul(sum ^ a.charCodeAt(i), 0x01000193) >>> 0;
  ok(sum === PACE_SUM(), "one pace, summed, is the number this gate holds", `it is ${sum}`);
  /* Moss holds its speed with no swing; the others can be told from it. */
  const moss = H.pace(t, { wpm: 50, manner: "steady", seed: 1 });
  ok(moss.ms === Math.round(12000 * t.length / 50), "Moss takes exactly the time its speed gives");
  /* Over forty races, how far each manner is a third of the way through. */
  const far = (manner) => { let sum = 0; for (let k = 0; k < 40; k++) { const p = H.pace(t, { wpm: 50, manner, seed: k }); sum += H.where(p.samples, p.ms * 0.3).good / t.length; } return sum / 40; };
  const m0 = far("steady"), quick = far("quick"), late = far("late"), careful = far("careful");
  ok(quick > m0 + 0.03, "Thistle is ahead of Moss a third of the way through", `${quick.toFixed(3)} against ${m0.toFixed(3)}`);
  ok(late < m0 - 0.04, "Bramble is behind Moss a third of the way through", `${late.toFixed(3)} against ${m0.toFixed(3)}`);
  ok(careful < m0 - 0.015, "Pebble starts slower than Moss", `${careful.toFixed(3)} against ${m0.toFixed(3)}`);
  const long = textOf(99, 100), t0 = performance.now();
  for (let i = 0; i < 200; i++) H.pace(long, { wpm: 60, manner: "lead", seed: i });
  const each = (performance.now() - t0) / 200;
  ok(each < 5, "a hundred words are made in a few milliseconds", `${each.toFixed(2)} ms`);
}
function PACE_SUM() { return 370667051; }

console.log("\nB. the rule of stepping aside");
{
  const F = await mod("src/assets/js/live/fill-seats.js"), H = await mod("src/assets/js/live/pacer-hand.js");
  ok(Object.values(F.CAST).every((c) => H.MANNER_IDS.includes(c.manner)) && Object.keys(F.CAST).length === 6, "the cast is six, each with a manner the hand knows");
  ok(Object.values(F.CAST).every((c) => /^[A-Z][a-z]+$/.test(c.name)), "a name of the cast is one word, as no codename is");
  {
    const { parseBody } = await mod("lib/og/body-record.js"), { bodyFigureSvgWith } = await mod("lib/og/body-figure.js"), { outfitSvg } = await mod("lib/og/outfit.js");
    let drawn = true, why = "";
    for (const c of Object.values(F.CAST)) for (const dark of [false, true]) { try { const r = bodyFigureSvgWith(outfitSvg, { who: c.look.who, band: c.look.band, worn: [], body: c.look.body, size: 120, dark, ink: dark ? "#ededed" : "#111111", paper: dark ? "#111111" : "#ffffff" }); if (!parseBody(c.look.body) || !/^<svg/.test(r.svg)) { drawn = false; why = c.id; } } catch (e) { drawn = false; why = `${c.id}: ${e.message}`; } }
    ok(drawn, "each of the six is drawn by the body system, on a light ground and a dark", why);
    ok(new Set(Object.values(F.CAST).map((c) => c.look.band)).size === 6, "no two of the cast wear one bandana");
    const { parsePicture } = await mod("lib/og/picture.js");
    ok(Object.values(F.CAST).every((c) => { const pic = parsePicture(c.pic); return pic && pic.kind === "mark" && pic.who === c.look.who && pic.band === c.look.band && pic.face === c.look.face; }), "each has a picture a list can draw, of the same character");
  }
  ok([0, 1, 2, 3].map((r) => F.emptySeats({ seats: 4, recordings: r })).join() === "3,2,1,0", "in a race of four, pacers take what recordings leave: 3, 2, 1, none");
  ok(F.emptySeats({ seats: 8, recordings: 0 }) === 3 && F.emptySeats({ seats: 8, recordings: 6 }) === 1 && F.emptySeats({ seats: 8, recordings: 7 }) === 0, "never more than three, in a race of eight too");
  ok(F.emptySeats({ seats: 4, recordings: 1, own: true }) === 1, "the person's own earlier run comes before a pacer");
  ok(F.emptySeats({ seats: 4, others: 1 }) === 0 && F.fillSeats({ seats: 4, others: 2, speed: 50 }).length === 0, "beside another person there is no pacer");
  ok(F.emptySeats({ seats: 4, made: true }) === 0, "a room a person made holds people only");
  ok(F.emptySeats({ seats: 4, on: false }) === 0, "the switch turns it off");
  ok(F.emptySeats({ seats: 4, recordings: 9 }) === 0 && F.emptySeats({ seats: 1 }) === 0, "a full race, or a race of one seat, takes none");
  const two = F.fillSeats({ seats: 4, recordings: 1, speed: 44, seed: 5 });
  ok(two.map((p) => p.id).join() === "lichen,moss" && two[1].wpm === 44 && two[0].wpm === 46, "two seats: Lichen a little ahead, Moss at the person's own speed", JSON.stringify(two));
  ok(F.fillSeats({ seats: 2, speed: 60 }).map((p) => p.id).join() === "lichen", "one seat: Lichen");
  let bounds = true, lead = true, third = new Set();
  for (let v = 1; v <= 260; v += 3) for (let seed = 0; seed < 3; seed++) {
    const all = F.fillSeats({ seats: 4, speed: v, seed });
    for (const p of all) if (p.wpm < F.SLOWEST || p.wpm > F.FASTEST || (p.id === "acorn" && p.wpm > F.ACORN_TOP) || !Number.isInteger(p.wpm)) bounds = false;
    const mine = Math.max(F.SLOWEST, Math.min(F.FASTEST, Math.round(v)));
    if (all[1].wpm !== mine || all[0].wpm < mine || all[0].wpm > Math.max(mine + 1, mine * 1.08)) lead = false;
    third.add(all[2].id);
  }
  ok(bounds, "every speed is a whole number from 10 to 150, and Acorn's 30 at most");
  ok(lead, "Moss is at the person's speed and Lichen ahead by no more than eight in a hundred");
  ok(["acorn", "pebble", "thistle", "bramble"].every((id) => third.has(id)), "the third seat goes to Acorn beside a slow person, and to Pebble, Thistle, or Bramble by the seed");
  const first = F.fillSeats({ seats: 4 });
  ok(first.map((p) => `${p.id} ${p.wpm}`).join() === "lichen 50,moss 35,acorn 20", "a first visit, with no speed yet: Lichen at 50, Moss at 35, Acorn at 20", JSON.stringify(first));
  ok(JSON.stringify(F.fillSeats({ seats: 4, speed: 70, seed: 2 })) === JSON.stringify(F.fillSeats({ seats: 4, speed: 70, seed: 2 })), "the same race, the same pacers");
}

console.log("\nC. the pacers of one race");
{
  const P = await mod("src/assets/js/live/pacers.js"), text = textOf(3, 25);
  const three = P.pacersOf(text, { seats: 4, speed: 44, seed: 9 });
  ok(three.length === 3 && three.every((r) => r.pacer === true && r.rec === undefined && r.tr.pacer === true && r.tr.rec === undefined), "each carries a flag of its own, and never a recording's");
  ok(three.every((r, k) => r.n === P.PACER_N + k) && P.PACER_N >= 400, "their seats are numbered apart from people's and recordings'");
  const seats = P.seatsOf({ seats: 4, speed: 44, seed: 9 });
  ok(seats.length === 3 && seats.every((r, k) => r.n === three[k].n && r.id === three[k].id && r.wpm === three[k].wpm && r.tr === undefined && r.pacer === true && r.handle === r.name), "the seats of a lobby are the racers of the race, before the text is known");
  ok(three.every((r) => r.tr.fin === r.ms && r.tr.samples[r.tr.samples.length - 1].i === text.length && r.tr.samples.every((x, i, all) => !i || (x.ms > all[i - 1].ms && x.i >= all[i - 1].i))), "a track ends with the whole text, in order of time");
  ok(three.every((r) => Math.abs((text.length / 5) / (r.ms / 60000) / r.wpm - 1) <= 0.035), "each finishes at the speed beside its name");
  ok(P.pacersOf(text, { seats: 4, others: 1, speed: 44 }).length === 0 && P.pacersOf(text, { seats: 4, recordings: 3, speed: 44 }).length === 0 && P.pacersOf("", { seats: 4 }).length === 0, "none beside a person, none in a full race, none with no text");
  ok(JSON.stringify(P.pacersOf(text, { seats: 4, speed: 44, seed: 9 })) === JSON.stringify(three) && JSON.stringify(P.pacersOf(text, { seats: 4, speed: 44, seed: 10 })) !== JSON.stringify(three), "the same race, the same pacers; another race, others");
  const src = readFileSync(resolve(ROOT, "src/assets/js/live/pacers.js"), "utf8") + readFileSync(resolve(ROOT, "src/assets/js/live/fill-seats.js"), "utf8");
  ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|share\/|codec|api\b/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), "a pacer can post nothing: these files reach no service and no code that sends");
}

console.log("\nD. the finish: a place is between people");
{
  const { placeRows, placeRace, peopleIn } = await mod("src/assets/js/engine/places.js");
  const me = { n: 0, you: true, counted: true, wpm: 44, ms: 21800 }, rec = { n: 100, rec: true, counted: true, wpm: 41, ms: 23400 };
  const moss = { n: 401, pacer: true, counted: true, wpm: 44, ms: 22000 }, lichen = { n: 400, pacer: true, counted: true, wpm: 46, ms: 20900 };
  const alone = placeRace([me, moss, lichen]);
  ok(alone.map((r) => r.n).join() === "400,0,401", "one person and two pacers: the list is in order of time", alone.map((r) => r.n).join());
  ok(alone.every((r) => r.place === 0 && r.won === false && r.tied === false), "nobody has a place, and nobody won");
  const mixed = placeRace([me, rec, moss, lichen]);
  ok(mixed.every((r) => r.place === 0 && !r.won) && mixed.length === 4, "one person, a recording, and pacers: still no place, since one person raced");
  ok(placeRace([me, rec]).every((r) => r.place === 0 && !r.won) && placeRace([me]).every((r) => r.place === 0 && !r.won), "one person and a recording, or one person alone: no place and no win");
  const other = { n: 1, counted: true, wpm: 50, ms: 19000 };
  const two = placeRace([me, other]);
  ok(JSON.stringify(two) === JSON.stringify(placeRows([me, other])), "two people: placed exactly as before");
  const three = placeRace([me, other, rec, moss]);
  ok(three.find((r) => r.n === 1).place === 1 && three.find((r) => r.n === 1).won && three.find((r) => r.n === 0).place === 2 && three.find((r) => r.n === 100).place === 3, "two people and a recording beside a pacer keep the places they would have without it");
  ok(three.find((r) => r.n === 401).place === 0 && !three.find((r) => r.n === 401).won && three.map((r) => r.n).join() === "1,0,401,100", "the pacer stands where its time falls, with no place, and takes no number from anyone", three.map((r) => `${r.n}:${r.place}`).join(" "));
  const dnf = placeRace([me, { n: 2, counted: false, wpm: 0, ms: 0 }, moss]);
  ok(dnf[dnf.length - 1].n === 2 && dnf.every((r) => r.place === 0), "a run that did not count comes last, and is no second person");
  ok(peopleIn([me, other, rec, moss]) === 2 && peopleIn([me, rec, moss]) === 1 && peopleIn([]) === 0, "people are counted without recordings and pacers");
  ok(placeRace([me, moss]).every((r) => !("_k" in r)), "the rows come back as they went in");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
