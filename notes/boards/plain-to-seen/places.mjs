/* The ten places of plans/plain-to-seen.md, before and after, taken from the
   built site. Each `after` runs in the page and draws from the figures the
   page or the profile already holds; it makes up none.

     BASE_URL=http://127.0.0.1:8765 node notes/boards/plain-to-seen/places.mjs <folder> [--only=month] */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
import { heavySeedSource } from "../../../scripts/lib/heavy-profile.mjs";
import { fullerSource } from "./fuller.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), BASE = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), OUT = process.argv[2];
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
mkdirSync(OUT, { recursive: true });
const css = readFileSync(join(HERE, "pieces.css"), "utf8") + readFileSync(join(HERE, "places.css"), "utf8");
const lib = `(() => { ${readFileSync(join(HERE, "pieces.mjs"), "utf8").replace(/^export \{.*$/m, "").replace(/^export const /gm, "const ").replace(/^export function /gm, "function ")}
  const n = (t) => Number((/-?\\d[\\d,]*(?:\\.\\d+)?/.exec(String(t || "")) || ["NaN"])[0].replace(/,/g, ""));
  const mins = (t) => { const h = /(\\d+) h/.exec(t), m = /(\\d+) min/.exec(t); return (h ? h[1] * 60 : 0) + (m ? Number(m[1]) : 0); };
  /* One measure as a bar, with a tick at what it is set against. */
  const tick = ({ name, v, was, top, text, tip }) => { const t = top || Math.max(v, was || 0) * 1.04 || 1; return \`<div class="ps-row">\${say(tip)}<span class="ps-row__name">\${name}</span><span class="ps-bar"><i style="width:\${(v / t) * 100}%"></i>\${was ? \`<u style="left:\${(was / t) * 100}%"></u>\` : ""}</span><span class="ps-row__fig">\${fig(text)}</span></div>\`; };
  const ticks = (rows, key) => \`<div class="ps-against ps-keys pl-card"><div>\${rows.map(tick).join("")}</div>\${key ? \`<p class="pl-key"><i></i>\${esc(key)}</p>\` : ""}</div>\`;
  const profile = async () => (await import("/assets/js/profiles.js")).getActive();
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  window.P = { esc, say, cap, fig, against, keys, board, pairs, line, marks, part, tick, ticks, n, mins, profile, mean };
})();`;
export const PLACES = [
  { id: "month", url: "/stats/#progress", area: "#now", after: async () => {
    const P = window.P, r = (k) => ({ v: document.querySelector(`[data-now="${k}"]`).textContent, was: (document.querySelector(`[data-now="${k}Sub"]`) || {}).textContent || "" });
    const row = (name, k, num, short = (t) => t) => { const x = r(k); return { name, v: num(x.v), was: num(x.was), text: short(x.v), tip: x.was }; };
    const key = document.querySelector("#now-key .key-cap").textContent, miss = P.n(document.querySelector('[data-now="key"]').textContent.replace(key, ""));
    document.querySelector("#now .glist").outerHTML = P.ticks([row("Speed", "wpm", P.n), row("Accuracy", "acc", P.n), row("Time", "hours", P.mins), row("Words", "words", P.n), row("Days", "days", P.n)], "Last month") + `<div class="pl-card pl-miss"><span>Most missed key</span><span>${P.cap(key)}<b>${miss}%</b></span></div>`;
  } },
  { id: "accuracy", url: "/stats/#progress", area: "#accuracy", after: async () => {
    const P = window.P, t = (k) => (document.querySelector(`[data-acc="${k}"]`) || {}).textContent || "";
    const fixed = P.n(t("fixedSub")), left = P.n(t("fixedSub").split(",")[1]), clean = Math.round((P.n(t("clean")) / 100) * 30);
    const slower = (/[\d.]+%/.exec(t("fastSub")) || [""])[0];
    document.querySelector("#accuracy .glist").outerHTML = `<div class="pl-card"><div class="pl-lead"><b>${t("average")}</b><span>${t("errors")} errors in 1,000 keys</span></div>`
      + P.ticks([{ name: "Slower runs", v: P.n(slower), top: 100, text: slower }, { name: "Faster runs", v: P.n(t("fast")), top: 100, text: t("fast") }, { name: "Clean runs", v: clean, top: 30, text: `${clean} of 30` }, { name: "Mistakes fixed", v: fixed, top: Math.max(1, fixed + left), text: `${fixed} of ${fixed + left}` }]) + "</div>";
  } },
  { id: "reports", url: "/stats/", area: "#stats-nav", after: async () => {
    if (innerWidth >= 900) return; /* on a computer the list is a sidebar, and its rows are right */
    const P = window.P, p = await P.profile(), runs = p.sessions.filter((s) => Date.now() - Date.parse(s.at) < 30 * 864e5);
    const text = (k) => ((document.querySelector(`[data-preview="${k}"]`) || {}).textContent || "").trim();
    const byDay = {}; for (const s of runs) (byDay[s.at.slice(0, 10)] = byDay[s.at.slice(0, 10)] || []).push(s.wpm);
    const week = [1, 2, 3, 4, 5, 6, 0].map((d) => runs.filter((s) => new Date(s.at).getDay() === d).length);
    const kinds = {}; for (const s of runs) (kinds[s.mode] = kinds[s.mode] || []).push(s.wpm);
    const ek = [0, 1, 2, 3, 4, 5, 6].map((i) => runs.reduce((a, s) => a + ((s.ek || [])[i] || 0), 0)), all = ek.reduce((a, b) => a + b, 0);
    const cols = (xs) => { const t = Math.max(...xs, 1); return `<span class="pl-cols" aria-hidden="true">${xs.map((x) => `<i style="height:${Math.max(6, (x / t) * 100)}%"></i>`).join("")}</span>`; };
    const spark = (xs) => { const lo = Math.min(...xs), hi = Math.max(...xs), s = hi - lo || 1; return `<svg class="pl-spark" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M${xs.map((x, i) => `${(i / (xs.length - 1)) * 100} ${31 - ((x - lo) / s) * 28}`).join("L")}"/></svg>`; };
    const bar = (v) => `<span class="ps-bar ps-bar--track" aria-hidden="true"><i style="width:${v}%"></i></span>`, big = (t) => `<b class="pl-big">${P.esc(t)}</b>`;
    const D = {
      progress: spark(Object.keys(byDay).sort().map((d) => P.mean(byDay[d]))), "endurance-report": big(text("endurance-report").replace(/^Best minute: | wpm$/g, "")), habits: cols(week),
      "by-kind": cols(Object.values(kinds).map(P.mean)), "keys-and-fingers": text("keys-and-fingers").replace(/^Slowest: /, "").split(", ").map((k) => P.cap(k)).join(""), errors: bar((ek[0] / all) * 100),
      "letters-and-words": big(text("letters-and-words").split(" ")[0]), "runs-and-bests": big(text("runs-and-bests").replace(/^Best: | wpm$/g, "")), achievements: bar((P.n(text("achievements")) / 528) * 100),
    };
    const nav = document.querySelector("#stats-nav");
    nav.querySelector(".stats-nav__summary")?.remove();
    for (const a of nav.querySelectorAll(".glist__group a.glist__row")) { const k = a.getAttribute("href").slice(1); a.innerHTML = `<span class="pl-tile__name">${a.querySelector(".glist__label").innerHTML}</span>${P.say(text(k))}<span class="pl-tile__draw">${D[k] || ""}</span>`; a.classList.add("pl-tile"); if (!D[k]) a.classList.add("is-bare"); }
    for (const u of nav.querySelectorAll(".glist__group ul")) u.classList.add("pl-tiles");
  } },
  { id: "errors", url: "/stats/#errors", area: "#errors", after: async () => {
    const pace = document.querySelector('[data-halves="pace"]').textContent;
    const P = window.P, p = await P.profile(), g = (k) => P.n(document.querySelector(`[data-halves="${k}"]`).textContent), a = g("early"), b = g("late");
    document.querySelector("#error-halves").parentElement.outerHTML = `<div class="pl-card">${P.against([{ name: "First half", v: a, text: a.toFixed(1), soft: true }, { name: "Second half", v: b, text: b.toFixed(1) }], { words: document.querySelector("#error-halves-line").textContent })}<p class="pl-foot">Errors in 1,000 keys. ${pace}.</p></div>`;
    document.querySelector("#error-halves-line").remove();
    const it = Object.entries(p.typedInstead).flatMap(([w, o]) => Object.entries(o).map(([t, n]) => ({ want: w, typed: t, n }))).sort((x, y) => y.n - x.n);
    const lab = [...document.querySelectorAll("#error-kinds *, #errors *")].find((e) => e.children.length === 0 && e.textContent.trim() === "Keys you mix up"), host = lab.parentElement;
    host.outerHTML = `<div class="pl-card pl-mix"><h3>Keys you mix up</h3>${P.pairs(it)}<a class="btn">Practice these keys</a></div>`;
  } },
  { id: "pairs", url: "/stats/#letters-and-words", area: "#bigram-chord-section", after: async () => {
    const P = window.P, host = document.querySelector("#slow-pairs"), usual = 12000 / Number(host.dataset.usual), top = usual * 1.08;
    const rows = [...host.querySelectorAll(".slow-pairs__row")].slice(0, 6);
    host.innerHTML = P.ticks(rows.map((r) => { const v = P.n(r.querySelector(".glist__value").textContent); return { name: Array.from(r.querySelector(".key-cap").textContent).map((c) => P.cap(c)).join(""), v, was: usual, top, text: `${v.toFixed(1)} wpm`, tip: r.querySelector(".glist__sub").textContent }; }), `Your usual, ${usual.toFixed(1)} wpm`) + `<div class="pl-acts"><a class="btn">Practice these pairs</a><a class="btn">Show 4 more</a></div>`;
  } },
  { id: "kinds", url: "/stats/#by-kind", area: "#by-kind-section", after: async () => {
    const P = window.P, rows = [...document.querySelectorAll("#by-kind-list .glist__row")].map((r) => ({ name: r.querySelector(".glist__label").childNodes[0].textContent.trim(), runs: P.n(r.querySelector(".glist__sub").textContent), v: P.n(r.querySelector("b").textContent), acc: r.querySelector(".kind-pair > span:last-child").textContent }));
    const usual = rows.reduce((a, r) => a + r.v * r.runs, 0) / rows.reduce((a, r) => a + r.runs, 0);
    document.querySelector("#by-kind-head").remove();
    document.querySelector("#by-kind-list").parentElement.outerHTML = P.ticks(rows.sort((a, b) => b.v - a.v).map((r) => ({ name: `<span>${P.esc(r.name)}<small>${r.runs} runs, ${r.acc}</small></span>`, v: r.v, was: usual, top: Math.max(...rows.map((x) => x.v)) * 1.04, text: `${r.v.toFixed(1)} wpm` })), `Your average, ${usual.toFixed(1)} wpm`);
  } },
  { id: "endurance", url: "/stats/#endurance-report", area: "#speed-by-length", after: async () => {
    const P = window.P, rows = [...document.querySelectorAll("#endurance-curve-rows .glist__row")].map((r) => ({ name: r.querySelector(".glist__label").childNodes[0].textContent.trim(), v: P.n(r.querySelector(".glist__value").textContent) }));
    const top = Math.max(...rows.map((r) => r.v || 0)), short = (t) => t.replace(" minutes", "").replace(" minute", "").replace("1 hour", "60");
    const next = rows.find((r) => !r.v);
    document.querySelector("#speed-by-length .stats-endurance__chart").remove();
    document.querySelector("#speed-by-length .glist").outerHTML = `<div class="pl-card"><div class="pl-lengths">${rows.map((r) => `<div>${P.say(`${r.name}: ${r.v ? `${r.v} wpm` : "none yet"}`)}<span aria-hidden="true">${r.v ? `<b>${Math.round(r.v)}</b><i style="height:${(r.v / top) * 84}px"></i>` : "<u></u>"}<em>${short(r.name)}</em></span></div>`).join("")}</div><p class="pl-foot">Speed in wpm, by minutes</p>${next ? `<a class="btn btn--block">Type for ${next.name}</a>` : ""}</div>`;
  } },
  { id: "ranks", url: "/ranks/", area: ".ranks-page", after: async () => {
    const P = window.P, rows = [...document.querySelectorAll(".ranks-row")], me = rows.findIndex((r) => r.querySelector("[data-ranks-yours]") && !r.querySelector("[data-ranks-yours]").hidden);
    rows.forEach((r, i) => { r.classList.add("pl-rung"); if (i < me) r.classList.add("is-past"); if (i === me) r.classList.add("is-me"); if (i === me + 1) r.classList.add("is-next"); });
    const from = P.n(rows[me].querySelector(".glist__value").textContent), to = P.n(rows[me + 1].querySelector(".glist__value").textContent), at = P.n(/[\d.]+ wpm/.exec(document.querySelector("[data-ranks-you-level]").textContent)[0]);
    const line = rows[me].querySelector("[data-ranks-yours]");
    line.innerHTML = `${P.say(`Your rank. ${Math.round(to - at)} wpm to the next.`)}<span class="pl-climb" aria-hidden="true"><span class="ps-bar ps-bar--track"><i style="width:${Math.max(4, ((at - from) / (to - from)) * 100)}%"></i></span><small>${Math.round(to - at)} wpm to go</small></span>`;
  } },
  { id: "ranked", url: "/ranked/", area: ".ranked", after: async () => {
    const note = document.querySelector("#ranked-signed-out");
    note.insertAdjacentHTML("afterend", '<a class="btn btn--primary btn--block pl-one">Sign in to get ranked</a>');
    for (const c of document.querySelectorAll(".rk-run")) { const has = [...c.querySelectorAll(".rk-run__figs dd")].some((d) => /\d/.test(d.textContent)); if (!has) c.querySelector(".rk-run__figs").remove(); c.querySelector(".rk-run__go").remove(); c.classList.add("pl-rk"); }
  } },
  { id: "missions", url: "/you/missions/", area: ".missions-page", after: async () => {
    const P = window.P;
    for (const c of document.querySelectorAll(".missions-task__count")) { const m = /^([\d,]+)\/([\d,]+)$/.exec((c.querySelector("[aria-hidden]") || c).textContent.trim()); if (!m) continue; const a = P.n(m[1]), b = P.n(m[2]); c.innerHTML = b <= 7 ? P.marks(a, b, { words: `${a} of ${b}` }) : `<span class="pl-count"><span class="ps-bar ps-bar--track"><i style="width:${(a / b) * 100}%"></i></span><small>${m[0]}</small></span>`; }
  } },
];
const count = (sel) => { const r = document.querySelector(sel); let w = 0; const tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { const p = tw.currentNode.parentElement; if (!p.checkVisibility() || p.closest(".visually-hidden,.sr-only,svg,option")) continue; w += (tw.currentNode.data.match(/[\p{L}\p{N}][^\s]*/gu) || []).length; } const vis = [...r.querySelectorAll("a[href],a.btn,button,summary,select,input")].filter((e) => e.checkVisibility()); const box = r.getBoundingClientRect(); return { words: w, controls: vis.length, black: vis.filter((e) => e.matches(".btn--primary")).length, height: Math.round(box.height), wide: document.documentElement.scrollWidth > innerWidth }; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const browser = await chromium.launch(), c0 = await browser.newContext({ serviceWorkers: "block" }), p0 = await c0.newPage();
  await p0.goto(`${BASE}/privacy/`); await p0.evaluate(`(${heavySeedSource})()`); await p0.evaluate(`(${fullerSource})()`);
  const state = await c0.storageState({ indexedDB: true }), sizes = {};
  const jobs = PLACES.filter((p) => !only.length || only.includes(p.id)).flatMap((p) => [390, 1440].flatMap((w) => ["light", "dark"].map((t) => ({ p, w, t }))));
  const work = async () => { for (let j; (j = jobs.shift());) {
    const phone = j.w === 390, ctx = await browser.newContext({ viewport: { width: j.w, height: phone ? 844 : 900 }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, reducedMotion: "reduce", serviceWorkers: "block", storageState: state });
    await ctx.addInitScript((t) => localStorage.setItem("tt:theme", t), j.t);
    const page = await ctx.newPage(); await page.goto(BASE + j.p.url, { waitUntil: "load" });
    await page.waitForFunction((s) => { const e = document.querySelector(s); return e && e.checkVisibility() && e.innerText.length > 20; }, j.p.area, { timeout: 9000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.evaluate(({ css, lib }) => { const s = document.createElement("style"); s.textContent = `${css}[data-tab-bar],.tab-bar{display:none!important}`; document.head.append(s); (0, eval)(lib); }, { css, lib });
    for (const what of ["before", "after"]) {
      const name = `${j.p.id}-${what}-${j.w}-${j.t}`;
      try {
        if (what === "after") { await page.evaluate(j.p.after); await page.waitForTimeout(200); }
        sizes[name] = await page.evaluate(`(${count})(${JSON.stringify(j.p.area)})`);
        const b = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; }, j.p.area), pad = 16;
        const x = Math.max(0, b.x - pad), clip = { x, y: Math.max(0, b.y - pad), width: Math.min(j.w - x, b.width + pad * 2), height: Math.min(phone ? 1300 : 900, b.height + pad * 2) };
        await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 80, fullPage: true, clip });
      } catch (e) { console.log(name, String(e).slice(0, 260)); break; }
    }
    await ctx.close();
  } };
  await Promise.all([1, 2, 3, 4, 5].map(work)); await browser.close();
  writeFileSync(join(OUT, "sizes.json"), JSON.stringify(sizes, null, 1));
  for (const p of PLACES) for (const w of [390]) { const a = sizes[`${p.id}-before-${w}-light`], b = sizes[`${p.id}-after-${w}-light`]; if (a && b) console.log(p.id, w, JSON.stringify(a), JSON.stringify(b)); }
}
