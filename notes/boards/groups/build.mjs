/* node notes/boards/groups/build.mjs [part ...]: writes each board's page beside this file. */
import { writeFileSync, existsSync } from "node:fs";
import { html } from "./kit.mjs";
const parts = process.argv.slice(2).length ? process.argv.slice(2) : ["together", "camps", "classes", "families"];
for (const p of parts) {
  const at = new URL(`./${p}.mjs`, import.meta.url); if (!existsSync(at)) continue;
  for (const b of (await import(at)).default) { writeFileSync(new URL(`./${b.file}.html`, import.meta.url), html(b)); console.log(b.file); }
}
