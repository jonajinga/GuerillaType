/* The check for the art redraw: node art/quarters/iso/redraw-check.mjs prints PASS or the failures.
   1. Size: no thing is drawn under 18 px tall at S = 64 (room scale S = 32 shown twice as large) unless it is a fine detail,
      and the things that were once too small keep a higher floor.
   2. The desk lamp's arm runs foot, elbow, shade cap and the cap sits on the shade's top disc.
   3. Curtains are drawn one way: the same drawing at room scale and hero scale, in every view. */
import { loadMark } from "../kit.mjs";
import * as hero from "./hero.mjs";
import * as floor from "./floor-things.mjs";
import * as wall from "./wall-things.mjs";
import * as desk from "./desk-things.mjs";

await loadMark();
const fails = [];
const MIN = 18;
/* fine details: small by nature, listed with the reason; none of these is a furnishing or a thing a person looks for */
const FINE = new Set(["desk-compass", "desk-quill", "desk-skull", "desk-halloween-candle", "desk-pencils", "desk-hourglass", "desk-bonsai", "desk-sparklers", "desk-cake"]);
/* things that were too small and now hold a higher floor (px tall at S = 64, in the smallest view) */
const FLOORS = { "season-birthday-balloons": 55, "desk-lamp": 40, "desk-mug": 44, "desk-card": 42, "win-chime": 60, "season-newyear-party": 60, "win-box": 40, "floor-cushion": 55, "season-christmas-tree": 70 };
const mods = { hero, floor, wall, desk };
const REG = { hero: hero.HERO, floor: floor.FLOOR_THINGS, wall: wall.ALL_THINGS, desk: desk.DESK_THINGS };
for (const [m, reg] of Object.entries(REG)) for (const spec of Object.values(reg)) {
  let mn = 1e9;
  for (let v = 0; v < 4; v++) mn = Math.min(mn, mods[m].show(spec, { ...(spec.states ? { screen: "idle" } : {}), surround: false, wall: false }, v, 0).h * 2);
  const id = spec.id, floorPx = FLOORS[id];
  if (floorPx) { if (mn < floorPx) fails.push(`${id}: ${Math.round(mn)} px tall at S = 64, below its floor of ${floorPx}`); }
  else if (mn < MIN && !FINE.has(id)) fails.push(`${id}: ${Math.round(mn)} px tall at S = 64, under ${MIN}`);
}
for (const id of FINE) { /* a fine detail must still be a real size: not under 10 px */
  for (const [m, reg] of Object.entries(REG)) for (const spec of Object.values(reg)) if (spec.id === id) {
    const h = Math.min(...[0, 1, 2, 3].map((v) => mods[m].show(spec, { surround: false, wall: false }, v, 0).h * 2));
    if (h < 10) fails.push(`${id}: a fine detail but only ${Math.round(h)} px tall`);
  }
}
/* the lamp */
{
  const { foot, elbow, cap, shade } = desk.LAMP;
  const r = shade.r0 + (shade.r1 - shade.r0) * ((cap[2] - shade.z0) / (shade.z1 - shade.z0));
  const d = Math.hypot(cap[0] - shade.x, cap[1] - shade.y);
  if (d > 0.012) fails.push(`lamp: the arm's end is ${d.toFixed(3)} off the shade's axis`);
  if (cap[2] < shade.z1 - 0.005 || cap[2] > shade.z1 + 0.03) fails.push(`lamp: the arm's end at z ${cap[2]} does not meet the shade's top at ${shade.z1}`);
  if (!(elbow[2] > cap[2] && elbow[2] > foot[2])) fails.push("lamp: the elbow is not above the foot and the shade");
  if (r <= 0) fails.push("lamp: bad shade");
}
/* curtains: one drawing */
{
  const spec = wall.ALL_THINGS.curtains;
  for (let v = 0; v < 4; v++) {
    const count = (x) => (x.match(/<path/g) || []).length, a = count(wall.show(spec, {}, v, 0).svg), b = count(wall.show(spec, {}, v, 192).svg);
    if (a !== b) fails.push(`curtains view ${v}: room has ${a} shapes, hero has ${b}`);
  }
}
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
