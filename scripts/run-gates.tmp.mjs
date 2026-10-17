// Temporary runner (not committed): node scripts/run-gates.tmp.mjs <label> gate1 gate2 ...
// Runs each scripts/check-<gate>.mjs in turn, writes its log beside the worktree, prints the tally.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const [label, ...gates] = process.argv.slice(2);
for (const g of gates) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [`scripts/check-${g}.mjs`], { encoding: "utf8", env: process.env, timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || "") + (r.stderr || "");
  writeFileSync(`../g-${label}-${g}.log`, out);
  const lines = out.split(/\r?\n/);
  const tally = lines.filter((l) => /\d+ passed, \d+ failed|^ℹ (pass|fail) /.test(l)).join(" | ") || "(no tally)";
  const fails = lines.filter((l) => /^\s*(FAIL|not ok|✖)/.test(l)).slice(0, 12);
  console.log(`${g}: exit ${r.status}${r.error ? " " + r.error.code : ""} ${tally} (${Math.round((Date.now() - t0) / 1000)}s)`);
  for (const f of fails) console.log("    " + f.trim().slice(0, 300));
}
