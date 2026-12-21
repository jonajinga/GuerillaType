/* check-rules: the rules people read and the rules the coding sessions
   read stay the same list (plans/open-source.md, angle 5).

   CLAUDE.md, "Rules that never bend", is the brief the maintainer's
   coding sessions load; docs/rules.md gives the same rules to people,
   each with its reason. Every rule in docs/rules.md's "The owner's
   decisions" names the words its rule starts with in CLAUDE.md, as
   (CLAUDE.md: "Free, with one gift link"). This gate fails when a rule
   in CLAUDE.md is named nowhere in docs/rules.md, or when docs/rules.md
   names words no rule in CLAUDE.md starts with. When a rule changes,
   both files change in the same commit.

   Node only. Usage: npm run rules */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`);
};

const claude = readFileSync(join(ROOT, "CLAUDE.md"), "utf8");
const start = claude.indexOf("## Rules that never bend");
const end = claude.indexOf("\n## ", start + 1);
const section = start < 0 ? "" : claude.slice(start, end < 0 ? undefined : end);
const rules = section.split("\n").filter((l) => /^- /.test(l)).map((l) => l.slice(2).replace(/\*\*/g, "").trim());
chk(rules.length >= 10, `CLAUDE.md has its section "Rules that never bend" (${rules.length} rules)`);

const people = readFileSync(join(ROOT, "docs/rules.md"), "utf8");
const cites = [...people.matchAll(/\(CLAUDE\.md: "([^"]+)"\)/g)].map((m) => m[1]);

const missing = rules.filter((r) => !cites.some((c) => r.startsWith(c)));
chk(missing.length === 0, "every rule in CLAUDE.md is named in docs/rules.md", missing.map((r) => `"${r.slice(0, 60)}"`).join("; "));
const stray = cites.filter((c) => !rules.some((r) => r.startsWith(c)));
chk(stray.length === 0, "every rule docs/rules.md names starts a rule in CLAUDE.md", stray.map((c) => `"${c}"`).join("; "));
const twice = cites.filter((c, i) => cites.indexOf(c) !== i);
chk(twice.length === 0, "docs/rules.md names each rule once", twice.join("; "));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("A rule changed in one file and not the other. Change both in the same commit: CLAUDE.md, \"Rules that never bend\", and docs/rules.md, with the rule's reason and the gate that holds it.");
process.exit(fail ? 1 : 0);
