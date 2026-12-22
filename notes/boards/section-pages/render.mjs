// node render.mjs <siteDir>   (GT_ACCOUNTS as the build)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const dir = process.argv[2];
const e = (await import("../../src/_data/everything.js")).default;
const css = readFileSync(new URL("./ev.css", import.meta.url), "utf8");
const icon = (n) => readFileSync(`src/assets/img/icons/${n}.svg`, "utf8").replace(/<!--[\s\S]*?-->\s*/g, "").replace(/class="lucide lucide-([a-z0-9-]+)"/, 'class="icon icon--$1" aria-hidden="true" focusable="false"').replace(/\s*\n\s*/g, " ").trim();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/'/g, "’");
const find = (...a) => esc(a.filter(Boolean).join(" ").toLowerCase());
function groups(p) {
  return `<div class="mc mc--page ev-groups" data-everything-groups>` + p.groups.map((g) => `
<section class="mc-group" id="${g.id}" aria-labelledby="ev-${g.id}"${g.signedIn ? " data-signed-in-only" : ""}>
  <h2 class="mc-group__title" id="ev-${g.id}">${esc(g.label)}</h2>
  <ul class="mc-rows" aria-labelledby="ev-${g.id}">${g.rows.map((r) => `
    <li${r.signedIn ? " data-signed-in-only" : ""} data-find="${find(r.label, r.tip, r.keywords)}"><a class="mc-row" href="${r.href}"${r.tip ? ` data-tip="${esc(r.tip)}"` : ""}>${icon(r.icon)}<span class="mc-row__label">${esc(r.label)}</span>${r.count ? `<span class="mc-row__value">${r.count}</span>` : ""}</a></li>`).join("")}
  </ul>${g.choices.length ? `
  <div class="ev-choices">${g.choices.map((c, n) => `
    <div class="mc-choice" role="group" aria-labelledby="ev-${g.id}-c${n}"><span class="mc-choice__label" id="ev-${g.id}-c${n}">${esc(c.label)}</span><span class="mc-choice__chips">${c.chips.map((x) => `<a class="mc-chip" href="${x.href}" data-find="${find(c.label, x.label)}" aria-label="${esc(c.label)}, ${esc(x.label)}${c.unit && x.label !== "Custom" ? " " + c.unit : ""}">${esc(x.label)}</a>`).join("")}</span></div>`).join("")}
  </div>` : ""}
</section>`).join("") + `</div>`;
}
const SCRIPT = `<script>(function(){var f=document.getElementById("ev-find");if(!f)return;var root=document.querySelector("[data-everything-groups]"),none=document.querySelector(".ev-none");f.addEventListener("input",function(){var q=f.value.trim().toLowerCase(),any=false;root.querySelectorAll(".mc-group").forEach(function(g){var n=0;g.querySelectorAll("[data-find]").forEach(function(el){var ok=!q||el.getAttribute("data-find").indexOf(q)>-1;el.hidden=!ok;if(ok)n++;});g.querySelectorAll(".mc-choice").forEach(function(c){c.hidden=!c.querySelector(".mc-chip:not([hidden])");});var ch=g.querySelector(".ev-choices");if(ch)ch.hidden=!ch.querySelector(".mc-choice:not([hidden])");g.hidden=!n;if(n)any=true;});none.hidden=any;});})();</script>`;
function head(p) {
  return `<header class="ap-title page-title">${p.back ? `<a class="page-title__back" href="${p.back.href}">${icon("chevron-left")}<span>${esc(p.back.label)}</span></a>` : ""}<h1 class="page-title__heading" id="section-page-title">${esc(p.title)}</h1></header>
<div class="ev-find" role="search">${icon("search")}<label class="visually-hidden" for="ev-find">${esc(p.find)}</label><input class="ev-find__field" id="ev-find" type="search" placeholder="${esc(p.find)}" autocomplete="off" enterkeyhint="search"></div>
<ul class="ev-jump" aria-label="Groups">${p.groups.map((g) => `<li><a href="#${g.id}">${esc(g.label)}</a></li>`).join("")}</ul>
<p class="ev-none" hidden>Nothing here by that name. <a href="/search/">Search the whole site</a></p>`;
}
const style = `<style>${css}</style>`;
for (const p of e.pages) {
  const shellPath = p.id === "you" ? "menu/you" : p.id === "site" ? "sitemap" : `menu/${p.id}`;
  let h = readFileSync(`${dir}/${shellPath}/index.html`, "utf8");
  const i = h.indexOf("<main"), j = h.indexOf("</main>");
  const open = h.slice(i, h.indexOf(">", i) + 1);
  let inner;
  if (p.id === "you") {
    const m = h.slice(i, j); const k = m.indexOf('<div class="glist ap-rows"');
    const pre = m.slice(open.length, k).replace(/^<div class="?section-page"?/, '<div class="section-page ev" data-everything="you"');
    inner = pre + head(p).replace(/<header[\s\S]*?<\/header>/, "") + groups(p) + `</div>`;
  } else {
    inner = `<div class="section-page ev" data-everything="${p.id}">${head(p)}${groups(p)}</div>`;
  }
  h = h.slice(0, i) + open + style + inner + SCRIPT + h.slice(j);
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)} | GuerillaType</title>`);
  const out = `${dir}${p.id === "you" ? "/after/you/" : "/after" + p.href}`;
  mkdirSync(out, { recursive: true });
  writeFileSync(out + "index.html", h);
  // the phone's tab page: the Everything row is a link
  if (p.id !== "you" && p.id !== "site") {
    let t = readFileSync(`${dir}/menu/${p.id}/index.html`, "utf8");
    t = t.replace(/<details class="?section-everything"?[\s\S]*?<\/details><script>[\s\S]*?<\/script>/, `<a class="mc-all ev-all" href="${p.href}" style="margin-top:var(--space-4);display:flex;align-items:center;justify-content:space-between;min-height:52px;padding:0 .9rem;border-radius:16px;background:var(--bg-1);color:var(--fg-0);font-size:1rem;font-weight:var(--fw-medium);text-decoration:none"><span>${esc(p.title)}</span>${icon("chevron-right").replace('class="icon', 'style="width:18px;height:18px;color:var(--fg-2)" class="icon')}</a>`);
    mkdirSync(`${dir}/after/tab/${p.id}/`, { recursive: true });
    writeFileSync(`${dir}/after/tab/${p.id}/index.html`, t);
  }
  console.log("wrote", out);
}
