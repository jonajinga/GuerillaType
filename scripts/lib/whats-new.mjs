/* All of What's new as it is built, in one string: the page itself, which
   holds the newest day, and then each week's page (/changelog/<Monday>/),
   where an older entry lives. A gate that looks for an entry reads this,
   since an entry leaves the page itself as newer days come. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function whatsNew(site) {
  const at = join(site, "changelog");
  if (!existsSync(at)) return "";
  const weeks = readdirSync(at).filter((f) => /^\d{4}-\d\d-\d\d$/.test(f)).sort().reverse();
  return [join(at, "index.html"), ...weeks.map((w) => join(at, w, "index.html"))].filter((f) => existsSync(f)).map((f) => readFileSync(f, "utf8")).join("\n");
}
