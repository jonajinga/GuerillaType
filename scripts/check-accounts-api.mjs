/* check-accounts-api: docs/accounts-api.md lists every route of the
   account service, and only those (plans/open-source.md, angle 8).

   Node only; reads the repository, never the built site. It runs the
   same extraction as the page's generator (scripts/lib/accounts-routes.mjs),
   so the two cannot disagree.

   A. Every route in workers/api/src is a row of the page.
   B. Every row of the page is a route the code still has.
   C. The rows say what they do: none is empty.

   Usage: npm run accounts-api */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { extractRoutes, keysInPage, ROOT } from "./lib/accounts-routes.mjs";
import { describe } from "./accounts-api-doc.mjs";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`);
};

const routes = extractRoutes();
const page = readFileSync(join(ROOT, "docs/accounts-api.md"), "utf8");
const listed = keysInPage(page);
chk(listed !== null, "docs/accounts-api.md has its route markers", "It needs <!-- routes:start --> and <!-- routes:end -->.");
if (listed) {
  const inCode = new Set(routes.map((r) => r.key));
  const inPage = new Set(listed);
  const missing = [...inCode].filter((k) => !inPage.has(k));
  const gone = [...inPage].filter((k) => !inCode.has(k));
  const twice = listed.filter((k, i) => listed.indexOf(k) !== i);
  chk(missing.length === 0, `every route in the code is on the page (${inCode.size} routes)`, `Missing: ${missing.join(", ")}`);
  chk(gone.length === 0, "every route on the page is still in the code", `Gone: ${gone.join(", ")}`);
  chk(twice.length === 0, "no route is listed twice", twice.join(", "));
  const blank = routes.filter((r) => !describe(r));
  chk(blank.length === 0, "every route has a line saying what it does", `${blank.map((r) => r.key).join(", ")}: add a line to DESCRIBE in scripts/accounts-api-doc.mjs.`);
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) {
  console.log("run node scripts/accounts-api-doc.mjs and commit the page");
  process.exit(1);
}
