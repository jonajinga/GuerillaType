/* Makes the header in demo.html work as the site's does, for the owner's page only. */
import { wireKeys } from "./keys.js";
const root = document.documentElement, body = document.body, header = document.getElementById("site-header"), items = [...document.querySelectorAll(".section-nav__item")], pic = document.getElementById("section-button-you"), menu = document.getElementById("picture-menu"), dot = pic.querySelector(".notice-dot");
wireKeys(header, ".section-nav__button, .header-button");
const btn = (i) => i.querySelector("button"), panel = (i) => i.querySelector("[data-section-panel]");
const shut = (i) => { if (i.dataset.open !== "true") return; i.dataset.open = "false"; delete i.dataset.hover; panel(i).hidden = true; btn(i).setAttribute("aria-expanded", "false"); };
const open = (i) => { items.forEach((o) => o !== i && shut(o)); i.dataset.open = "true"; panel(i).hidden = false; btn(i).setAttribute("aria-expanded", "true"); };
items.forEach((i) => { let t, c;
  btn(i).addEventListener("click", () => { if (i.dataset.open === "true" && i.dataset.hover) return; i.dataset.open === "true" ? shut(i) : open(i); });
  i.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(c); if (i.dataset.open === "true") return; const go = () => { open(i); i.dataset.hover = "true"; }; if (items.some((o) => o.dataset.open === "true")) go(); else t = setTimeout(go, 120); });
  i.addEventListener("pointerleave", () => { clearTimeout(t); c = setTimeout(() => { if (i.dataset.hover && !i.matches(":hover")) shut(i); }, 250); });
  i.addEventListener("focusout", (e) => { if (e.relatedTarget && !i.contains(e.relatedTarget)) shut(i); }); });
document.addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); items.forEach((i) => { if (!i.contains(e.target)) shut(i); }); if (menu.open && (e.target === menu || e.target.closest("[data-pm-close]"))) menu.close(); });
pic.addEventListener("click", () => { menu.showModal(); pic.setAttribute("aria-expanded", "true"); });
menu.addEventListener("close", () => { pic.setAttribute("aria-expanded", "false"); pic.focus(); });
/* A run: any letter starts it, the mouse wakes the header, Escape ends it. */
let n = 0; const letters = [...document.querySelectorAll("[data-letter]")], caret = document.querySelector(".tt-caret"), view = document.querySelector(".tt-text__view");
const place = () => { const a = letters[n]?.getBoundingClientRect(), b = view.getBoundingClientRect(); if (a && caret) caret.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px)`; };
const stage = document.getElementById("tt-stage"); const stop = () => { stage.dataset.state = "ready"; delete body.dataset.running; header.removeAttribute("data-awake"); letters.forEach((l) => { l.style.color = ""; }); n = 0; place(); };
const type = () => { stage.dataset.state = "running"; body.dataset.running = ""; if (letters[n]) letters[n].style.color = "var(--fg-0)"; n = Math.min(n + 1, letters.length - 1); place(); };
addEventListener("keydown", (e) => { root.removeAttribute("data-pointer"); if (e.key === "Escape") { if (!menu.open) { items.forEach(shut); stop(); } return; } if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || header.contains(document.activeElement) || menu.open) return; e.preventDefault(); header.removeAttribute("data-awake"); delete root.dataset.heldHeader; type(); });
addEventListener("pointerdown", () => { root.dataset.pointer = ""; }, true);
addEventListener("mousemove", () => { if ("running" in body.dataset) { header.dataset.awake = ""; root.dataset.heldHeader = ""; } });
const sheets = [...document.querySelectorAll("style[data-board]")];
let auto; addEventListener("message", (e) => { const m = e.data || {}; if (m.kind !== "header-keys") return;
  if (m.board) sheets.forEach((s) => { s.media = s.dataset.board.split(" ").includes(m.board) ? "all" : "not all"; });
  if (m.theme) { root.dataset.theme = m.theme; document.querySelector("[data-brand-mark]").src = m.theme === "dark" ? "brand-light.png" : "brand.png"; }
  if ("dot" in m) dot.hidden = !m.dot;
  if ("run" in m) { clearInterval(auto); stop(); if (m.run) { document.activeElement?.blur(); delete root.dataset.heldHeader; type(); auto = setInterval(type, 170); } }
  if ("still" in m) root.dataset.motion = m.still ? "off" : ""; });
place(); parent.postMessage({ kind: "header-keys", ready: 1 }, "*");
