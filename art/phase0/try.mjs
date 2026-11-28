// A scratch view while drawing: node art/phase0/try.mjs out.html
import { writeFileSync } from "node:fs";
import { mark, today, overlay, SIZES } from "./mark.mjs";
import { theme } from "../tokens.mjs";
const out = process.argv[2];
let h = `<body style="margin:0;font:12px sans-serif">`;
h += `<div style="background:#fff;padding:10px;display:flex;gap:16px;align-items:end">${overlay("light", { cut: "whole", refine: 1, size: 512 })}${overlay("light", { cut: "head", refine: 2, size: 512 })}</div>`;
for (const th of ["light", "dark-swap"]) {
  const t = theme(th);
  for (const cut of ["whole", "head"]) {
    h += `<div style="background:${t.ground};padding:10px;display:flex;gap:12px;align-items:end">`;
    h += SIZES.map((s) => today(th, { cut, size: s })).join("");
    for (const r of [1, 2, 3]) h += `<span style="width:20px"></span>` + SIZES.map((s) => mark(th, { cut, refine: r, size: s })).join("");
    h += `</div>`;
  }
}
writeFileSync(out, h);
