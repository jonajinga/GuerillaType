/* node art/quarters/iso/check.mjs : the checks for the isometric kit. Prints PASS or the failures. */
import { STEPS, buildRoom } from "./room.mjs";
import { render, order, rbb, sep, screenOverlap } from "./kit.mjs";
import { THINGS, lowBookcase } from "./things.mjs";

const fails = [];
const hexRe = /#[0-9a-fA-F]{3,8}\b/;
const count = (svg) => (svg.match(/<(?!\/)[a-zA-Z]/g) || []).length;
const look = (name, svg) => {
  if (/NaN|undefined|Infinity/.test(svg)) fails.push(`${name}: NaN or undefined in the output`);
  for (const m of svg.matchAll(/ d="([^"]*)"/g)) if (!/^[MmLlHhVvAaZz0-9 .,-]*$/.test(m[1])) fails.push(`${name}: bad path data`);
  if (hexRe.test(svg)) fails.push(`${name}: a typed hex color`);
  if ((svg.match(/(fill|stroke)="([^"]*)"/g) || []).some((a) => !/="(var\(--[\w-]+\)|none|url\(#[\w-]+\))"$/.test(a))) fails.push(`${name}: a color that is not var(...)`);
  // a gradient (the occlusion bands) is defined in the drawing, and its stops are var(...) too
  for (const m of svg.matchAll(/url\(#([\w-]+)\)/g)) if (!svg.includes(`id="${m[1]}"`)) fails.push(`${name}: url(#${m[1]}) has no definition`);
  if ((svg.match(/stop-color="([^"]*)"/g) || []).some((a) => !/="var\(--[\w-]+\)"$/.test(a))) fails.push(`${name}: a gradient stop that is not var(...)`);
};
const scene = (id, o) => buildRoom(id, o);
/* The draw order of a list of solids, in the camera's frame, must respect every pair a plane separates
   one way only (and a group's items likewise). A cycle would break this. */
function depth(name, items, view, W, D) {
  if (items.length > 1) {
    const ord = order(items, view, W, D), pos = new Map(ord.map((i, k) => [i, k])), bb = items.map((s) => rbb(s, view, W, D));
    for (let i = 0; i < items.length; i++) for (let j = 0; j < items.length; j++) {
      if (i !== j && screenOverlap(bb[i], bb[j]) && sep(bb[i], bb[j]) && !sep(bb[j], bb[i]) && pos.get(i) > pos.get(j)) fails.push(`${name}: solid ${items[i].id} should be drawn before ${items[j].id}`);
    }
  }
  for (const s of items) if (s.items) depth(name + " > " + s.id, s.items, view, W, D);
}

for (const st of STEPS) for (const mode of ["inside", "outside"]) for (const view of [0, 1, 2, 3]) {
  const name = `${st.id} ${mode} view ${view}`, r = render(scene(st.id, { mode, view }), { view, S: 32 });
  look(name, r.svg);
  const rooms = Math.max(1, st.rooms.length), limit = Math.min(400 * rooms, 1600); // 400 a room, 1,600 a house
  if (r.elements >= limit) fails.push(`${name}: ${r.elements} elements (limit ${limit})`);
  if (st.tent && r.elements >= 400) fails.push(`${name}: ${r.elements} elements (limit 400)`);
  const sc = scene(st.id, { mode, view });
  depth(name + " (ground)", sc.ground, view, sc.W, sc.D); depth(name, sc.solids, view, sc.W, sc.D);
  // the same scene twice gives the same order and the same drawing
  const r2 = render(scene(st.id, { mode, view }), { view, S: 32 });
  if (r.order.join() !== r2.order.join()) fails.push(`${name}: sort order differs between two draws`);
  if (r.svg !== r2.svg) fails.push(`${name}: drawing differs between two draws`);
}
// things alone, every view and turn, under 6 KB
const solo = { desk: THINGS.desk.draw(0, 0, 0), bookcase: THINGS.bookcase.draw(0, 0, 0), rug: THINGS.rug.draw(0, 0, 0), lowBookcase: lowBookcase(0, 0, 0) };
for (const [k, s] of Object.entries(solo)) for (const view of [0, 1, 2, 3]) {
  const r = render({ W: 4, D: 4, floor: [], ground: s.layer === "ground" ? [s] : [], solids: s.layer === "ground" ? [] : [s] }, { view, S: 32 });
  look(`${k} view ${view}`, r.svg);
  if (r.bytes >= 6144) fails.push(`${k} view ${view}: ${r.bytes} bytes (limit 6144)`);
}
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
