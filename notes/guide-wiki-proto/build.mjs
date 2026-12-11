// Prototype of the guide as a wiki, for the board only. It writes pages
// into the two built sites under /guide-proto/, inside the real page
// shell (header, menus, footer, the site's own CSS), so a screenshot
// shows the real site. Nothing in src/ is changed.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { REWARDS } from "/home/user/GuerillaType/src/assets/js/engine/depot.js";
import prices from "/home/user/GuerillaType/src/_data/depotPrices.js";
import { CATEGORIES } from "./registry.mjs";
import { flow } from "./flow.mjs";

const BUILDS = { off: "/home/user/GuerillaType/_site", on: "/home/user/gt-on/_site" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const num = (n) => n.toLocaleString("en-US");
const chev = `<svg height=24 viewBox="0 0 24 24" width=24 class="icon icon--chevron-right" focusable=false aria-hidden=true fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=2><path d="m9 18 6-6-6-6"/></svg>`;
const slug = (s) => s.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

const CSS = readFileSync(new URL("./proto.css", import.meta.url), "utf8");
const JS = readFileSync(new URL("./proto.js", import.meta.url), "utf8");

function shell(dir, title, body, { toc = true, trail = null } = {}) {
  let h = readFileSync(`${dir}/guide/index.html`, "utf8");
  const a = h.indexOf("<article class=article-body>");
  const b = h.indexOf("</article>", a);
  let head = h.slice(0, a), tail = h.slice(b);
  head = head.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} | GuerillaType</title>`);
  if (!toc) head = head.replace(/<aside aria-label="On this page" class=article-toc>[\s\S]*?<\/aside>/, "").replace("<div class=article-layout>", "<div class=\"article-layout gw-plain\">");
  if (trail) head = head.replace(/<main class=site-main id=main>/, crumbs(trail, !toc) + "<main class=site-main id=main>");
  return head + `<article class=article-body><style>${CSS}</style>` + body + `<script type=module>${JS}</script>` + tail;
}

const crumbs = (trail, plain) => `<nav class="gw-crumbs${plain ? " gw-plain-crumbs" : ""}" aria-label=Breadcrumb><ol>${trail.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ol></nav>`;
const title = (t) => `<header class="ap-title article-head page-title"><h1 class=page-title__heading>${esc(t)}</h1></header>`;
const rows = (items) => `<div class="glist"><div class=glist__group><ul class=glist__rows>${items.map(([t, u]) => `<li><a class=glist__row href="${u}"><span class=glist__label>${esc(t)}</span><span class=glist__chevron aria-hidden=true>${chev}</span></a></li>`).join("")}</ul></div></div>`;

/* A screenshot block: one picture for each theme, only the one for the
   theme in use is fetched (the other has no box, so a lazy picture never
   loads). */
const shot = (name, size, w, h, alt, caption) => `<figure class="gw-shot gw-shot--${size}"><div class=gw-shot__frame>` +
  ["light", "dark"].map((t) => `<img class="gw-shot__img gw-shot__img--${t}" src="/guide-proto/media/${name}-${size}-${t}.webp" width=${w} height=${h} loading=lazy decoding=async alt="${esc(alt)}">`).join("") +
  `</div><figcaption>${caption}</figcaption></figure>`;

let tabN = 0;
const tabs = (label, panels) => { const k = ++tabN; return `<div class=gw-tabs data-gw-tabs><div class="seg gw-tabs__list" role=tablist aria-label="${esc(label)}">` +
  panels.map(([t], i) => `<button type=button class=seg__opt role=tab id=gw-tab-${k}-${i} aria-controls=gw-panel-${k}-${i} aria-selected=${i ? "false" : "true"}${i ? " tabindex=-1" : ""}>${esc(t)}</button>`).join("") + `</div>` +
  panels.map(([t, html], i) => `<section class=gw-tabs__panel role=tabpanel id=gw-panel-${k}-${i} aria-labelledby=gw-tab-${k}-${i} data-help-label="${esc(t)}"><h3 class=gw-tabs__name>${esc(t)}</h3>${html}</section>`).join("") + `</div>`; };

/* A bar chart drawn here from the site's own numbers. */
function bars(titleText, data, unit) {
  const W = 340, rowH = 34, labelW = 136, max = Math.max(...data.map((d) => d[1]));
  const H = data.length * rowH + 8;
  const body = data.map(([l, v], i) => { const y = i * rowH + 6, w = Math.max(3, Math.round((W - labelW - 58) * v / max));
    return `<text x=0 y=${y + 16} class=gw-chart__label>${esc(l)}</text><rect x=${labelW} y=${y + 2} width=${w} height=20 rx=3 class=gw-chart__bar /><text x=${labelW + w + 8} y=${y + 16} class=gw-chart__value>${num(v)}</text>`; }).join("");
  return `<figure class=gw-chart><svg viewBox="0 0 ${W} ${H}" width=${W} height=${H} role=img aria-label="${esc(titleText)}">${body}</svg><figcaption>${esc(titleText)}, in ${unit}.</figcaption>` +
    `<details class=gw-alt><summary>Read this chart as a table</summary><table><thead><tr><th>What you finish<th>Coins<tbody>${data.map(([l, v]) => `<tr><td>${esc(l)}<td>${num(v)}`).join("")}</table></details></figure>`;
}

function article(build) {
  const on = build === "on";
  const dir = BUILDS[build];
  const earn = [["A daily mission", REWARDS.daily], ["A weekly mission", REWARDS.weekly], ["A week's campaign", REWARDS.campaign], ["A monthly mission", REWARDS.monthly], ["The year's mission", REWARDS.annual]];
  const fl = flow({
    nodes: [
      { id: "earn", lines: ["Missions and campaigns", "Achievements", "Service milestones", "Supply drops"], kind: "group" },
      { id: "coins", lines: ["Your coins"], kind: "strong" },
      { id: "buy", lines: ["Buy in the", "Supply Depot"] },
      { id: "cache", lines: ["Your cache"] },
      { id: "wear", lines: ["Wear it or", "place it"] },
      { id: "sell", lines: ["Sell back", "for half"] },
      ...(on ? [{ id: "trade", lines: ["List at the", "Trading Post"] }] : []),
    ],
    edges: [["earn", "coins"], ["coins", "buy"], ["buy", "cache"], ["cache", "wear"], ["cache", "sell"], ...(on ? [["cache", "trade"]] : []), ["sell", "coins", "back"]],
    label: "How a coin is earned and spent",
  });
  const steps = [
    "Missions, campaigns, achievements, service milestones and supply drops earn coins.",
    "The coins you earned, less the coins you spent, are your coins.",
    "Buy spends coins in the Supply Depot at once.",
    "What you buy goes to your cache.",
    "From your cache, wear a piece of gear or place a thing in your quarters.",
    "Or sell back what you bought for half its price, and the coins return.",
    ...(on ? ["Or list it at the Trading Post for another item or for coins."] : []),
  ];
  const body = title("GuerillaCoin") +
    `<p class=gw-lede>GuerillaCoin is what the site pays you for practice. Coins are earned, never bought, and nothing they buy changes how the site works.</p>` +
    `<div class="glist gw-goto"><div class=glist__group><ul class=glist__rows><li><a class=glist__row href=/you/depot/><span class=glist__label>Open the Supply Depot</span><span class=glist__chevron aria-hidden=true>${chev}</span></a></li><li><a class=glist__row href=/you/missions/><span class=glist__label>Open your missions</span><span class=glist__chevron aria-hidden=true>${chev}</span></a></li></ul></div></div>` +
    `<h2 id=earning>Earning coins</h2><p>Missions, campaigns, achievements, <a href=/guide-proto/>Service</a> milestones and supply drops earn coins. Each mission counts once. Each achievement earns ${num(REWARDS.achievement)} coins, once, and the ones you earned before count too.</p>` +
    bars("What each mission pays", earn, "coins") +
    `<h2 id=supply-drops>Supply drops</h2><p>Now and then after a good run, a crate on the results card holds 5 to 25 coins, at most once a day. A good run is a personal best, or a run at your usual speed or faster at 96% accuracy or better, of at least 20 words.${on ? " If two of your devices each find a crate on the same day, the larger one is kept." : ""}</p>` +
    `<h2 id=where-coins-go>Where a coin goes</h2>` + fl +
    `<details class=gw-alt><summary>Read this chart as steps</summary><ol>${steps.map((s) => `<li>${s}`).join("")}</ol></details>` +
    `<h2 id=open-the-depot>Open the Supply Depot</h2>` +
    tabs("Device", [
      ["On a phone", `<ol><li>Press <strong>You</strong> in the bar at the bottom.<li>Press <strong>Supply Depot</strong>.<li>Choose <strong>You</strong>, <strong>Keyboards</strong> or <strong>Quarters</strong> at the top.</ol>` + shot("depot", "phone", 390, 844, "The Supply Depot on a phone: your character, your coins, and the shelves under the switch.", "The Supply Depot on a phone.")],
      ["On a computer", `<ol><li>Press your picture at the top right.<li>Press <strong>Supply Depot</strong>.<li>Choose <strong>You</strong>, <strong>Keyboards</strong> or <strong>Quarters</strong> at the top.</ol>` + shot("depot", "computer", 1440, 900, "The Supply Depot on a computer: your character at the left, the shelves at the right.", "The Supply Depot on a computer.")],
    ]) +
    `<h2 id=buying>Buying and selling back</h2><p>Standard gear costs ${num(prices.standard)} coins, Rare gear ${num(prices.rare)}, and Unique gear ${num(prices.unique)}. Sell back an item you own for half of what you paid: ${num(prices.back.standard)}, ${num(prices.back.rare)} and ${num(prices.back.unique)} coins.</p>` +
    `<div class=gw-table><table><thead><tr><th>Grade<th>Price<th>Sell back<tbody><tr><td>Standard<td>${num(prices.standard)}<td>${num(prices.back.standard)}<tr><td>Rare<td>${num(prices.rare)}<td>${num(prices.back.rare)}<tr><td>Unique<td>${num(prices.unique)}<td>${num(prices.back.unique)}</table></div>` +
    `<h2 id=your-cache>Your cache</h2><p><a href=/you/cache/>Your cache</a> holds everything you own, with the same switch and groups as the Supply Depot.</p>` +
    shot("cache", "computer", 1440, 900, "Your cache on a computer, before anything is bought.", "Your cache, before you own anything.") +
    `<nav class=gw-also aria-labelledby=gw-also-title><h2 id=gw-also-title>See also</h2>${rows([["Missions", "/guide-proto/"], ["Supply Depot", "/guide-proto/"], ["Your quarters", "/guide-proto/"], ...(on ? [["Trading Post", "/guide-proto/"]] : []), ["Achievements", "/guide-proto/"]]).replace('<div class="glist">', '<div class="glist gw-also__list">')}</nav>`;
  return shell(dir, "GuerillaCoin", body, { trail: [["Guide", "/guide-proto/"], ["Progress and rewards", "/guide-proto/topics/progress-and-rewards/"]] });
}

function hub(build) {
  const cats = CATEGORIES.filter((c) => build === "on" || !c.accounts);
  const body = title("Guide") +
    `<div class=guide-search><span class=guide-search__icon aria-hidden=true><svg height=24 viewBox="0 0 24 24" width=24 class="icon" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=2><circle cx=11 cy=11 r=8 /><path d="m21 21-4.3-4.3"/></svg></span><input type=search class=guide-search__input placeholder="Search the guide" aria-label="Search the guide" autocomplete=off></div>` +
    rows([["Take the tour", "/?tour"]]) +
    `<h2 class=gw-group>Topics</h2>` + rows(cats.map((c) => [c.title, `/guide-proto/topics/${slug(c.title)}/`])) +
    `<h2 class=gw-group>The whole guide</h2>` + rows([["A to Z", "/guide-proto/a-z/"], ["Everything on one page", "/guide-proto/"]]);
  return shell(BUILDS[build], "Guide", body, { toc: false });
}

function category(build) {
  const c = CATEGORIES.find((x) => x.title === "Progress and rewards");
  const body = title(c.title) + `<p class=gw-lede>${esc(c.line)}</p>` +
    c.groups.map((g) => `<h2 class=gw-group>${esc(g.title)}</h2>` + rows(g.articles.filter((a) => build === "on" || !a.accounts).map((a) => [a.title, a.title === "GuerillaCoin" ? "/guide-proto/coin/" : "/guide-proto/"]))).join("");
  return shell(BUILDS[build], c.title, body, { toc: false, trail: [["Guide", "/guide-proto/"]] });
}

function az(build) {
  const all = CATEGORIES.filter((c) => build === "on" || !c.accounts).flatMap((c) => c.groups.flatMap((g) => g.articles.filter((a) => build === "on" || !a.accounts).map((a) => a.title)));
  const by = new Map();
  const key = (t) => t.replace(/^(A|An|The|My) /, "");
  for (const t of [...new Set(all)].sort((a, b) => key(a).localeCompare(key(b), "en", { numeric: true }))) { const k = /^[a-z]/i.test(key(t)) ? key(t)[0].toUpperCase() : "0 to 9"; if (!by.has(k)) by.set(k, []); by.get(k).push(t); }
  const body = title("A to Z") +
    `<nav class=gw-letters aria-label="Jump to a letter">${[...by.keys()].map((k) => `<a href="#az-${slug(k)}">${k}</a>`).join("")}</nav>` +
    [...by].map(([k, list]) => `<h2 class=gw-group id="az-${slug(k)}">${k}</h2>` + rows(list.map((t) => [t, t === "GuerillaCoin" ? "/guide-proto/coin/" : "/guide-proto/"]))).join("");
  return { html: shell(BUILDS[build], "A to Z", body, { toc: false, trail: [["Guide", "/guide-proto/"]] }), count: all.length };
}

for (const build of Object.keys(BUILDS)) {
  const out = (p, html) => { mkdirSync(`${BUILDS[build]}/guide-proto/${p}`, { recursive: true }); writeFileSync(`${BUILDS[build]}/guide-proto/${p}index.html`, html); };
  out("coin/", article(build));
  out("", hub(build));
  out("topics/progress-and-rewards/", category(build));
  const a = az(build); out("a-z/", a.html);
  console.log(build, "articles in the A to Z:", a.count);
}
