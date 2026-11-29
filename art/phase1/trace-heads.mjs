/* Today's ten heads (art/primates), rebuilt as our own point lists on
   the 96 grid, as the mark was (art/parts/trace.mjs). Writes
   art/phase1/head-points.mjs. Run: node art/phase1/trace-heads.mjs */
import { writeFileSync } from "node:fs";
import { segments, rebuild, deviation } from "../parts/trace.mjs";
import { path } from "../parts/geom.mjs";
import { CHARACTERS } from "../primates/draw.mjs";
import { faceParts } from "../../lib/og/picture.js";

const M = (p) => [(p[0] - 40.5) * (2 / 9), (p[1] - 40) * (2 / 9)];
const out = {};
let worst = 0;
const tr = ([id, cls, d]) => {
  const subs = segments(d).map((sb) => rebuild(sb, M, 0.2));
  worst = Math.max(worst, deviation(d, M, subs.map((sp) => path(sp)).join(" ")));
  return { id, cls, subs };
};
for (const [k, ch] of Object.entries(CHARACTERS)) {
  if (k.endsWith("-warm")) continue;   // the same paths as their plain heads
  out[k] = { head: ch.head.map(tr), face: ch.face.map(tr), under: (ch.under || []).map(tr), over: (ch.over || []).map(tr) };
}
const mouth = faceParts("original").filter(([id]) => ["smile", "lip"].includes(id)).map(tr);
writeFileSync(new URL("./head-points.mjs", import.meta.url), `/* Today's heads rebuilt as point lists (written by trace-heads.mjs). */\nexport const HEADS = ${JSON.stringify(out)};\nexport const MOUTH = ${JSON.stringify(mouth)};\n`);
console.log("heads", Object.keys(out).join(" "), "worst deviation", worst.toFixed(2));
