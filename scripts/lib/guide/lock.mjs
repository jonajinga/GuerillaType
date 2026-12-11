/* The lock of the guide's pictures (shots.lock.json): for each picture
   the file, its size, its hash and the fingerprint of the page it shows,
   so the maker (scripts/guide-shots.mjs), the build (shortcodes.mjs) and
   the gate (scripts/check-guide-media.mjs) read one record. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const LOCK_PATH = join(ROOT, "scripts", "lib", "guide", "shots.lock.json");
export const SHOT_DIR = join(ROOT, "src", "assets", "guide", "shots");
export const SHOT_URL = "/assets/guide/shots/";
export const THEMES = ["light", "dark"];
export const CEILING = { phone: 60 * 1024, computer: 95 * 1024 };
export const keyOf = (name, size, theme) => `${name}-${size}-${theme}`;

export function readLock() {
  if (!existsSync(LOCK_PATH)) return {};
  return JSON.parse(readFileSync(LOCK_PATH, "utf8"));
}
export function writeLock(lock) {
  const sorted = Object.fromEntries(Object.keys(lock).sort().map((k) => [k, lock[k]]));
  writeFileSync(LOCK_PATH, JSON.stringify(sorted, null, 2) + "\n");
}
