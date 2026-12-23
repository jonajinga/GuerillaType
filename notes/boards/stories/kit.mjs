/* The pieces every board shares. A board is { file, title, body, nav, w, css, script }. */
import { readFileSync } from "node:fs";
const fam = JSON.parse(readFileSync(new URL("./icons-family.json", import.meta.url), "utf8"));
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* An icon of the family at a size it was drawn for: 16, 20, 24 or 48; on = filled. */
export function icon(name, size = 20, on = false) {
  const f = fam[name]; if (!f) throw new Error("No icon " + name);
  return `<svg class="i" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><path fill-rule="evenodd" d="${f.d[size + (on ? "on" : "")]}"/></svg>`;
}
/* A face: heads gorilla tess tuft chimp orang flange mandrill; colors red orange gold green teal blue purple pink. */
export const face = (head = "gorilla", color = "red", s = 40) => `<span class="face" style="--s:${s}px"><img data-face="${head}-${color}" alt=""></span>`;
export const faces = (list, s = 32) => `<span class="stack">${list.map(([h, c]) => face(h, c, s)).join("")}</span>`;
/* A row: { icon, face, label, sub, value, go (chevron), on (switch), btn, href } */
export function row(o) {
  const tag = o.on !== undefined || o.btn ? "div" : "a";
  return `<${tag} class="row"${tag === "a" ? ' href="#"' : ""}>${o.icon ? icon(o.icon, 20) : ""}${o.face ? face(...o.face) : ""}<span class="l">${o.label}${o.sub ? `<small>${o.sub}</small>` : ""}</span>${o.value ? `<span class="v">${o.value}</span>` : ""}${o.btn || ""}${o.on !== undefined ? `<span class="sw${o.on ? " on" : ""}" role="switch" aria-checked="${!!o.on}" aria-label="${esc(o.label)}" tabindex="0"></span>` : ""}${tag === "a" && o.go !== false ? icon("chevron-right", 16) : ""}</${tag}>`;
}
export const rows = (list, title, note) => `<section class="g">${title ? `<h2>${title}</h2>` : ""}<div class="rows">${list.map((r) => (typeof r === "string" ? r : row(r))).join("")}</div>${note ? `<p class="note">${note}</p>` : ""}</section>`;
export const btn = (label, o = {}) => `<button type="button" class="btn ${o.cls || ""}">${o.icon ? icon(o.icon, 20) : ""}${label}</button>`;
export const seg = (items, on = 0) => `<span class="seg">${items.map((t, i) => `<button type="button" aria-pressed="${i === on}">${t}</button>`).join("")}</span>`;
export const info = (label = "How this works") => `<button type="button" class="info" aria-label="${label}">${icon("info", 20)}</button>`;
export const title = (t, back = "Together", i = true) => `${back ? `<a class="back" href="#">${icon("chevron-left", 16)}${back}</a>` : ""}<div class="title"><h1>${t}</h1>${i ? info() : ""}</div>`;
const NAV = [["Practice", "practice"], ["Compete", "compete"], ["Library", "library"], ["Learn", "learn"]];
/* chrome: "site" (header and bar), "child" or "none" (a full screen, such as the projector's). */
export function html(b) {
  const you = b.nav === "You";
  const head = `<header class="top"><div><a class="logo" href="#"><img data-mark alt=""><span>GuerillaType<small>Power to the typists</small></span></a><nav class="nav">${NAV.map(([n]) => `<a href="#"${b.nav === n ? " aria-current" : ""}>${n}</a>`).join("")}</nav><div class="r"><span class="find">${icon("search", 20)}<span>Search</span></span>${face(...(b.me || ["gorilla", "red"]), 28)}</div></div></header>`;
  const bar = `<nav class="bar">${NAV.map(([n, i]) => `<a href="#"${b.nav === n ? " aria-current" : ""}>${icon(i, 24, b.nav === n)}<span class="sr">${n}</span></a>`).join("")}<a href="#"${you ? " aria-current" : ""}>${face(...(b.me || ["gorilla", "red"]), 30)}<span class="sr">You</span></a></nav>`;
  const chrome = b.chrome || "site";
  return `<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(b.title)}</title><link rel="stylesheet" href="kit.css"><style>${b.w ? `:root{--w:${b.w}px}` : ""}${b.css || ""}</style></head><body>${chrome === "site" ? head : ""}<main class="${chrome === "none" ? "" : "page"}">${b.body}</main>${chrome === "site" ? bar : ""}<script>{const t=new URLSearchParams(location.search).get("theme")||(location.hash==="#dark"?"dark":"light");document.documentElement.dataset.theme=t;for(const i of document.querySelectorAll("[data-face]"))i.src="faces/"+i.dataset.face+"-"+t+".svg";for(const i of document.querySelectorAll("[data-mark]"))i.src="mark-"+t+".svg"}${b.script || ""}</script></body></html>`;
}
