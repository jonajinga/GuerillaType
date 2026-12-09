/* Checks the gorilla in the room's own view (body-iso.mjs), with node alone: every pose is drawn in every heading; the G
   board shows in each heading that faces the viewer, and the face shows there and only there; no shape leaves the pose's
   box, and the gorilla stands on the ground; its only colors are the page's (ink, paper, bandana); and each picture stays
   small enough to bake. scripts/check-world.mjs runs it too. Usage: node art/avatars/iso-check.mjs */

import { isoPicture, ISO_POSE_NAMES, HEADINGS, BOX } from "./body-iso.mjs";

export const WANT_POSES = ["idle", "walk1", "walk2", "type", "carry"];
const BUDGET = 24 * 1024;
const FRONT = new Set(["front", "frontTurned"]);

export function isoChecks() {
  const out = [];
  const chk = (ok, what, detail = "") => out.push({ ok: !!ok, what, detail });
  chk(WANT_POSES.every((p) => ISO_POSE_NAMES.includes(p)), "the five poses are there: idle, walk1, walk2, type and carry", ISO_POSE_NAMES.join(" "));
  chk(Object.keys(HEADINGS).length === 4, "four headings", Object.keys(HEADINGS).join(" "));
  for (const pose of ISO_POSE_NAMES) for (const facing of Object.keys(HEADINGS)) {
    const p = isoPicture(pose, facing), at = `${pose} ${facing}`;
    chk(p.svg.length > 500 && !/NaN|undefined|Infinity/.test(p.svg) && p.view.every(Number.isFinite), `${at}: drawn`);
    if (FRONT.has(facing)) chk(p.board, `${at}: the G board shows`);
    chk(p.forms.includes("face") === FRONT.has(facing), `${at}: the face shows ${FRONT.has(facing) ? "toward the viewer" : "only toward the viewer"}`);
    chk(p.svg.includes("__BAND__"), `${at}: the bandana shows`);
    const out = p.points.filter(([x, y, z]) => x < BOX.x[0] || x > BOX.x[1] || y < BOX.y[0] || y > BOX.y[1] || z < BOX.z[0] - 1e-9 || z > BOX.z[1]);
    chk(!out.length, `${at}: no shape leaves the pose's box`, out.length ? `${out.length} points, the first ${out[0].map((v) => v.toFixed(3))}` : "");
    const low = Math.min(...p.points.map((q) => q[2]));
    chk(low >= 0 && low < 0.01, `${at}: it stands on the ground`, `lowest ${low.toFixed(4)}`);
    const colors = (p.svg.match(/#[0-9a-fA-F]{3,8}\b/g) || []).filter((c) => !/^#gi-/.test(c));
    chk(!colors.length, `${at}: every color is the page's (ink, paper, bandana)`, colors.slice(0, 3).join(" "));
    /* from behind, typing or carrying, the hands reach forward and down: none shows above the near shoulder (the coordinator,
       December 9, 2026: raised above the shoulders, they read as a wave) */
    if (!FRONT.has(facing) && (pose === "type" || pose === "carry")) {
      const near = p.arms.reduce((a, b) => (b.near > a.near ? b : a)), high = p.arms.filter((a) => a.handY < near.shoulderY - 0.5);
      chk(!high.length, `${at}: no hand is higher on the screen than the near shoulder`, high.length ? `hand at ${high[0].handY.toFixed(1)}, near shoulder at ${near.shoulderY.toFixed(1)}` : "");
    }
    chk(p.svg.length <= BUDGET, `${at}: under ${BUDGET / 1024} KB`, `${(p.svg.length / 1024).toFixed(1)} KB`);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = isoChecks(), bad = res.filter((r) => !r.ok);
  for (const r of bad) console.log(`FAIL ${r.what}${r.detail ? ` (${r.detail})` : ""}`);
  console.log(`${res.length - bad.length} of ${res.length} passed`);
  process.exit(bad.length ? 1 : 0);
}
