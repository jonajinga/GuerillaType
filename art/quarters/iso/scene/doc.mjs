/* Writing a scene's body as a standalone SVG: its tokens for one theme and one time, the state rules, and the
   classes that pick the time and the switches. */
import { tokens, cssDecl, usedNames, PAGES } from "./lib.mjs";
import { STATE_CSS } from "./paint.mjs";

export function svgDoc(body, vb, { mode = "light", time = "day", on = [], width, extra = "", cls = "" } = {}) {
  const t = tokens(mode, time), names = usedNames(body + extra).filter((n) => t[n] != null);
  const w = width || vb[2];
  const classes = ["sx", `t-${time}`, ...on.map((s) => `s-${s}`), cls].filter(Boolean).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${classes}" viewBox="${vb.join(" ")}" width="${Math.round(w)}" height="${Math.round((w * vb[3]) / vb[2])}"><style>.sx{${cssDecl(t, names)}}${STATE_CSS}${extra}</style>${body}</svg>`;
}
export { PAGES };
