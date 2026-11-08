/* How many vital articles Random article on /wikipedia/ draws from, from
   the list itself (src/data/wikipedia/vital-en.json, built by
   scripts/build-wikipedia-vital.mjs), so the page never states a count
   the data does not have. */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("../data/wikipedia/vital-en.json", import.meta.url));
let count = 0;
try { if (existsSync(FILE)) count = JSON.parse(readFileSync(FILE, "utf8")).length; } catch { count = 0; }
export default { count };
