import { readFileSync } from "node:fs";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
export { chromium };
const D = new URL(".", import.meta.url).pathname;
const rd = (f) => readFileSync(D + f, "utf8");
export const VARIANTS = {
  today: { css: "", js: "" },
  a: { css: rd("shared.css") + rd("a.css"), js: "" },
  b: { css: rd("shared.css") + rd("b.css"), js: "" },
  b0: { css: rd("shared.css") + rd("b0.css"), js: "" },
  c: { css: rd("c.css"), js: rd("motion.js") + ";" + rd("c.js") },
};
export async function applyVariant(context, name) {
  const v = VARIANTS[name];
  if (v.css) await context.route(/\/assets\/css\/global\.css/, async (route) => {
    const r = await route.fetch();
    await route.fulfill({ response: r, body: (await r.text()) + "\n" + v.css });
  });
  if (v.js) await context.addInitScript(v.js);
}
