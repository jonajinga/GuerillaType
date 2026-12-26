/* Paints the craft and the people of Off the Earth (models.mjs), each on
   nothing: node art/off-the-earth/cast.mjs [names] */
import { save } from "./save.mjs"; import { paint } from "./solid.mjs"; import { SPRITES as ONE } from "./models.mjs"; import { TWO } from "./models-two.mjs"; import { snapshot } from "./snapshot.mjs";
const SPRITES = { ...ONE, ...TWO };
const only = process.argv[2], k = Number(process.env.SMALL || 1);   // SMALL=0.5, for a quick look
for (const [name, [model, how]] of Object.entries(SPRITES)) { if (only && !only.split(",").includes(name)) continue; const t = Date.now(), [w, h] = how.size.map((v) => Math.round(v * k)); await save(name, paint(model, { ...how, size: [w, h], aa: k < 1 ? 1 : 2 }), w, h, 4); console.log(name, Date.now() - t); }
if (!only || only.split(",").includes("photo")) { const [px, w, h] = snapshot(k); await save("photo", px, w, h, 4); console.log("photo"); }
