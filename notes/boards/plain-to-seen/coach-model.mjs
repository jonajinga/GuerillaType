/* The Coach page as plans/plain-to-seen.md proposes it, drawn over the built
   page for the boards. It reads what the page itself worked out
   (window.gtCoach) and writes no figure of its own. Direction "a": the week
   first, and each finding a drawing that opens. Direction "b": the strongest
   finding large, and the rest as rows. */
import * as P from "./pieces.mjs";
const { esc } = P;
const num = (s) => Number((/-?\d[\d,]*(?:\.\d+)?/.exec(String(s)) || ["0"])[0].replace(/,/g, ""));
const nums = (s) => (String(s).match(/\d[\d,]*(?:\.\d+)?/g) || []).map((x) => Number(x.replace(/,/g, "")));
const fact = (f, i) => (f.facts[i] || ["", ""])[1];

/* Each finding's drawing: `small` on the closed card, `large` once open. */
export function drawing(f, ctx) {
  const F = (i) => fact(f, i), n = (i) => num(F(i)), two = (a, b, ia, ib, gap) => P.against([{ name: a, v: n(ia), text: F(ia) }, { name: b, v: n(ib), text: F(ib) }], { gap, words: f.sub });
  switch (f.id) {
    case "mistakes-cost": return { small: two("Before", "After", 0, 1, "gap") };
    case "weak-keys": {
      const ks = f.facts.slice(0, -1).map(([a, b]) => ({ k: a.replace("Key ", ""), acc: num(b) })), usual = num(f.facts.at(-1)[1]);
      return { small: P.keys(ks, usual, f.sub), large: P.board(Object.fromEntries(ks.map((x, i) => [x.k, 3 - i]))) };
    }
    case "hesitation": {
      const ks = f.facts.slice(0, -1).map(([a, b]) => ({ k: a.replace("Key ", ""), every: nums(b)[1] })), own = nums(f.facts.at(-1)[1])[1];
      return { small: P.against([...ks.map((x) => ({ html: P.cap(x.k), v: 1 / x.every, text: `1 in ${x.every}` })), { name: "All keys", v: 1 / own, text: `1 in ${own}`, soft: true }], { words: f.sub }), large: P.board(Object.fromEntries(ks.map((x, i) => [x.k, 3 - i]))) };
    }
    case "weak-pairs": {
      const ps = f.facts.slice(0, -1).map(([a, b]) => ({ p: a.replace("Pair ", ""), ms: num(b) })), usual = num(f.facts.at(-1)[1]);
      return { small: P.against([...ps.map((x) => ({ html: Array.from(x.p).map((c) => P.cap(c)).join(""), v: x.ms, text: `${x.ms} ms` })), { name: "Usual", v: usual, text: `${usual} ms`, soft: true }], { words: f.sub }), large: P.board({}, ps.map((x) => [x.p[0], x.p[1], 5])) };
    }
    case "mix-ups": {
      const it = f.facts.slice(0, -1).map(([a, b]) => ({ typed: a[0], want: a.at(-1), n: /once/.test(b) ? 1 : num(b) }));
      return { small: P.pairs(it, f.sub), large: P.board(Object.fromEntries(it.map((x) => [x.want, 1])), it.map((x) => [x.want, x.typed, x.n])) };
    }
    case "kind-of-mistake": return { small: P.part(n(0), f.title.replace(/ are your.*/, ""), "All others", f.sub) };
    case "late-mistakes": return { small: P.against([{ name: "First half", v: 1 / nums(F(1))[1], text: `1 in ${nums(F(1))[1]}`, soft: true }, { name: "Second half", v: 1 / nums(F(0))[1], text: `1 in ${nums(F(0))[1]}` }], { words: f.sub }) };
    case "notice-late": return { small: P.against([{ name: "Seeing it", v: n(0), text: F(0) }, { name: "Fixing it", v: n(1), text: F(1), soft: true }], { words: f.sub }) };
     /* The mean of each quarter, or of each split of a long run, from the runs themselves. */
    case "fades": case "fatigue": return { small: P.line(f.id === "fades" ? ctx.quarters : ctx.splits, { from: String(n(0)), to: F(1), words: f.sub }) };
    case "mode-gap": return { small: P.against([{ name: f.facts[0][0], v: n(0), text: F(0).replace(/ over.*/, ""), soft: true }, { name: f.facts[1][0], v: n(1), text: F(1).replace(/ over.*/, "") }], { gap: "gap", words: f.sub }) };
    case "new-layout": return { small: P.against([{ name: f.facts[0][0], v: n(0), text: F(0) }, { name: f.facts[1][0], v: n(1), text: F(1), soft: true }], { gap: "gap", words: f.sub }) };
    case "plateau": return { small: P.line(ctx.weeks(num(F(1))), { from: `${n(1)} weeks`, to: F(0), words: f.sub }) };
    case "rising": case "slipping": return { small: P.line(ctx.trend, { from: `${n(1)} weeks`, to: `${f.id === "rising" ? "+" : "\u2212"}${F(0).replace(/^(up|down) /, "")}`, words: f.sub }) };
    case "unsteady": return { small: P.against([{ name: "Yours", v: n(0), text: F(0) }, { name: "Steady", v: 60, text: "60%", soft: true }], { gap: "gap", words: f.sub }) };
    case "short-runs": return { small: P.part(n(1), "Under 30 seconds", "Longer", f.sub) };
    case "few-days": return { small: P.marks(ctx.days14, 14, { row: 7, big: true, words: f.sub }) };
    case "review-due": return { small: P.marks(0, n(0), { words: f.sub, row: Math.max(6, n(0)), big: true }) };
    case "next-lesson": { const [a, b] = nums(F(2)); return { small: P.against([{ name: "Passed", v: a, text: `${a}/${b}` }, { name: "", v: b, text: "", soft: true }].slice(0, 1), { words: f.sub }).replace("width:100%", `width:${(a / b) * 100}%`).replace('class="ps-bar"', 'class="ps-bar" style="background:var(--bg-3)"') }; }
    case "welcome-back": return { small: `<div class="cm-big">${P.say(f.sub)}<b aria-hidden="true">${n(1)}</b><span aria-hidden="true">${esc(F(1).replace(/^\S+ /, ""))} before the break</span></div>` };
    default: return { small: "" };
  }
}

const STATS = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M4 20V11M10 20V5M16 20v-6M21 20H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DOWN = '<svg viewBox="0 0 24 24" class="icon cm-down" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NEXT = '<svg viewBox="0 0 24 24" class="icon cm-next" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* What each finding's rows said beyond its drawing. */
const rest = (f) => ({ "mistakes-cost": [2, 3], "kind-of-mistake": [1, 2], "late-mistakes": f.facts[2] && f.facts[2][0].startsWith("First q") ? [2, 3] : [2], "notice-late": [2, 3], fades: [2], fatigue: [2], plateau: [2], unsteady: [1], "short-runs": [0, 2], "few-days": [1, 2], "new-layout": [2], "next-lesson": [0, 1], "welcome-back": [0, 2], "review-due": [1] }[f.id] || []).map((i) => f.facts[i]).filter(Boolean);
const acts = (f) => `<div class="cm-acts">${f.go ? `<a class="btn" href="${esc(f.go.href)}">${esc(f.go.label)}</a>` : ""}${f.stats ? `<a class="btn cm-stats" href="${esc(f.stats.href)}" aria-label="${esc(f.stats.label)}" data-tip="${esc(f.stats.label)}">${STATS}${f.go ? "" : "<span>Stats</span>"}</a>` : ""}</div>`;

const card = (f, ctx, open) => {
  const d = drawing(f, ctx), r = rest(f);
  return `<li><details class="cm-card" data-finding="${f.id}"${open ? " open" : ""}><summary><span class="cm-card__title">${esc(f.title)}</span>${DOWN}<span class="cm-card__draw">${d.small}</span></summary><div class="cm-card__more">${d.large || ""}${r.length ? `<dl class="cm-figs">${r.map(([a, b]) => `<div><dd>${esc(b)}</dd><dt>${esc(a)}</dt></div>`).join("")}</dl>` : ""}${acts(f)}</div></details></li>`;
};

const steps = (ctx) => `<ol class="cm-steps">${ctx.plan.steps.map((s, i) => { const done = ctx.counts[i] || 0, of = s.count || 1, ok = done >= of; return `<li${ok ? ' class="is-done"' : ""}><a href="${esc(s.href)}"><span class="cm-dot" aria-hidden="true">${ok ? TICK : i + 1}</span>${ok ? P.say("Done. ") : ""}<span class="cm-steps__name">${esc(s.label)}</span>${s.value && !ok ? `<span class="cm-steps__time">${esc(s.value)}</span>` : ""}${of > 1 ? P.marks(done, of, { words: `${done} of ${of} done` }) : ""}${ok ? "" : NEXT}</a></li>`; }).join("")}</ol>`;
const sittings = (ctx) => `<div class="cm-sit"><span class="cm-sit__track">${P.marks(ctx.sit.done, ctx.sit.of, { big: true })}</span><span><b>${ctx.sit.done}</b> of ${ctx.sit.of} sittings</span></div>`;
const aim = (ctx) => `<div class="cm-set"><label class="cm-aim"><span>Working on</span><span class="cm-pop">${esc(ctx.aim)}${DOWN}</span></label><button type="button" class="btn cm-again">New plan</button></div>`;
const week = (ctx) => `<section class="cm-week${ctx.next ? "" : " is-done"}" aria-labelledby="cm-w"><h2 id="cm-w">${ctx.next ? "This week" : "Today\u2019s practice is done"}</h2>${sittings(ctx)}${steps(ctx)}${ctx.next ? `<a class="btn btn--primary btn--block" href="${esc(ctx.next.href)}">Start today\u2019s practice</a>` : ""}${aim(ctx)}</section>`;
const last = (ctx) => (ctx.last ? `<section class="cm-last" aria-labelledby="cm-l"><h2 id="cm-l">Last week</h2><div class="cm-last__row"><span class="cm-last__key">${ctx.last.keys.map((k) => P.cap(k)).join("")}</span><span class="cm-last__move">${P.say(ctx.last.words)}<span aria-hidden="true">${esc(ctx.last.from)}</span><svg viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1.5 21.5 6 16 10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><b aria-hidden="true">${esc(ctx.last.to)}</b></span></div><div class="cm-sit"><span class="cm-sit__track">${P.marks(ctx.last.done, ctx.last.of, { big: true })}</span><span><b>${ctx.last.done}</b> of ${ctx.last.of} sittings</span></div></section>` : "");

export function coachHtml(ctx, { dir = "a", open = false } = {}) {
  if (!ctx.enough) return `<section class="cm-new"><h2>${ctx.have ? `${10 - ctx.have} more ${10 - ctx.have === 1 ? "run" : "runs"}, and the coach can start` : "Ten runs, and the coach can start"}</h2>${P.marks(ctx.have, 10, { big: true, words: `${ctx.have} of 10 runs` })}<a class="btn btn--primary btn--block" href="/">Start typing</a></section>`;
  const fs = ctx.findings, shown = fs.slice(0, 3), more = fs.length - 3;
  const moreBtn = more > 0 ? `<button type="button" class="btn btn--block cm-more">Show ${more} more</button>` : "";
  const none = `<div class="cm-none"><span class="cm-dot" aria-hidden="true">${TICK}</span><p>Nothing stands out in your runs</p></div>`;
  if (dir === "a") return `<div class="cm cm--a">${week(ctx)}<section class="cm-find" aria-labelledby="cm-f"><h2 id="cm-f">What your stats say</h2>${fs.length ? `<ul>${shown.map((f) => card(f, ctx, open)).join("")}</ul>${moreBtn}` : none}</section>${last(ctx)}</div>`;
  const f = fs[0];
  const hero = f ? (() => { const d = drawing(f, ctx), r = rest(f); return `<section class="cm-hero"><h2>${esc(f.title)}</h2>${d.small}${d.large || ""}${r.length ? `<dl class="cm-figs">${r.map(([a, b]) => `<div><dd>${esc(b)}</dd><dt>${esc(a)}</dt></div>`).join("")}</dl>` : ""}<div class="cm-acts">${f.go ? `<a class="btn btn--primary" href="${esc(f.go.href)}">${esc(f.go.label)}</a>` : ""}<a class="btn cm-stats" href="${esc(f.stats.href)}" aria-label="${esc(f.stats.label)}">${STATS}</a></div></section>`; })() : none;
  return `<div class="cm cm--b">${hero}${fs.length > 1 ? `<section class="cm-find"><h2>Also</h2><ul>${fs.slice(1, 3).map((x) => card(x, ctx, open)).join("")}</ul>${moreBtn}</section>` : ""}<section class="cm-week cm-week--strip${ctx.next ? "" : " is-done"}"><h2>${ctx.next ? "This week" : "Today\u2019s practice is done"}</h2>${sittings(ctx)}${steps(ctx)}${aim(ctx)}</section>${last(ctx)}</div>`;
}
