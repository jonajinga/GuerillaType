/* Copy the country flags the Supply Depot sells into the site
   (plans/guerrilla-theme.md, "Country flags"; release flags).

   The drawings are flag-icons 7.6.0 (MIT; its LICENSE is copied beside
   them, and THIRD-PARTY-NOTICES.md lists it): the 4:3 drawing of each
   code in engine/countries.js, the ISO 3166-1 list, and nothing else.
   Each file is copied as drawn, with only its whitespace between tags,
   its own id and any editor's attributes taken out, which changes
   nothing that shows.

   Writes scripts/lib/flag-drawings/ (one file a flag, kept out of the
   site), then the two sprites the site serves (scripts/flag-sprites.mjs)
   into src/assets/vendor/flags-<version>/, whose name carries the
   version, so a new version is never mixed with a cached old one.
   Run: node scripts/vendor-flags.mjs   (needs the network) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { COUNTRIES } from "../src/assets/js/engine/countries.js";
import { FLAG_VERSION } from "../lib/og/flags.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const FLAGS_OUT = join(ROOT, "scripts", "lib", "flag-drawings");
const SPRITES_OUT = join(ROOT, "src", "assets", "vendor", `flags-${FLAG_VERSION}`);

/* The drawing as served: the same shapes, less whitespace. */
export function tidyFlag(svg) {
  return svg
    .replace(/<\?xml[^>]*>\s*/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(?:id="flag-icons-[^"]*"|(?:inkscape|sodipodi):[\w-]+="[^"]*"|xmlns:(?:inkscape|sodipodi)="[^"]*")/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s+\/>/g, "/>")
    .trim() + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const work = mkdtempSync(join(tmpdir(), "gt-flags-"));
  execFileSync("npm", ["pack", `flag-icons@${FLAG_VERSION}`, "--silent"], { cwd: work, stdio: ["ignore", "pipe", "inherit"] });
  const tgz = readdirSync(work).find((f) => f.endsWith(".tgz"));
  execFileSync("tar", ["xzf", tgz], { cwd: work });
  const pkg = join(work, "package");
  rmSync(FLAGS_OUT, { recursive: true, force: true });
  mkdirSync(FLAGS_OUT, { recursive: true });
  let bytes = 0;
  for (const [cc] of COUNTRIES) {
    const out = tidyFlag(readFileSync(join(pkg, "flags", "4x3", `${cc}.svg`), "utf8"));
    writeFileSync(join(FLAGS_OUT, `${cc}.svg`), out);
    bytes += Buffer.byteLength(out);
  }
  copyFileSync(join(pkg, "LICENSE"), join(FLAGS_OUT, "LICENSE"));
  mkdirSync(SPRITES_OUT, { recursive: true });
  copyFileSync(join(pkg, "LICENSE"), join(SPRITES_OUT, "LICENSE"));
  rmSync(work, { recursive: true, force: true });
  console.log(`wrote ${COUNTRIES.length} flags to ${FLAGS_OUT} (${(bytes / 1024).toFixed(0)} KB in all)`);
  const { writeSprites } = await import("./flag-sprites.mjs");
  const r = writeSprites();
  console.log(`${r.small} flags in ${r.names.s}.svg, ${r.large} in ${r.names.l}.svg`);
}
