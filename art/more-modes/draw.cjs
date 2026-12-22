/* The More modes design board (the owner, 24 November 2026): every mode
   in the home page's typing area, the More modes list in grouped rows,
   the Practice menu brought forward, and the addresses. Not served.

   Each frame is a built page of the site (its header, footer, tab bar,
   fonts and theme), with its main part replaced by a mock drawn with
   the site's own tokens, so a frame looks as the page would. The boards
   put the frames side by side, at 1440 and 390 px, light and dark.

   Run, with a built site served on 8871 and Lucide's icons unpacked
   (the lucide-static package, its icons/ folder):
     python3 -m http.server 8871 -d _site
     LUCIDE_ICONS=/path/to/lucide-static/icons OUT=/tmp/mm node art/more-modes/draw.cjs
   It writes the frames into OUT and the boards into art/more-modes/. */
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../..");
const BASE = process.env.BASE_URL || "http://127.0.0.1:8871";
const OUT = process.env.OUT || "/tmp/more-modes-frames";
const ICONS = process.env.LUCIDE_ICONS;
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
fs.mkdirSync(OUT, { recursive: true });

/* ---------- Icons (Lucide) ---------- */
const icon = (name, size = 20) => {
  let s = fs.readFileSync(path.join(ICONS, `${name}.svg`), "utf8");
  s = s.replace(/<!--[\s\S]*?-->/g, "").replace(/class="[^"]*"/, `class="mm-ic" aria-hidden="true"`)
    .replace(/width="24"/, `width="${size}"`).replace(/height="24"/, `height="${size}"`);
  return s.trim();
};

/* ---------- Data, read from the site's own files ---------- */
const readJSON = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const DIG = Object.fromEntries(["pi", "e", "phi", "sqrt2"].map((k) => [k, readJSON(`src/data/digits/${k}-00.json`)]));
const COUNTS = {
  proverb: readJSON("src/data/proverbs.json").proverbs.length,
  riddle: readJSON("src/data/riddles.json").riddles.length,
  capitals: readJSON("src/data/quiz/capitals.json").countries.length,
  elements: readJSON("src/data/quiz/elements.json").elements.length,
};
const num = (n) => n.toLocaleString("en-US");
let SEQ = {};

/* ---------- The mock's styles, on the site's tokens ---------- */
const CSS = `
.mm{max-width:var(--max-width);margin:0 auto;padding:40px var(--gutter) 40px;min-height:calc(100vh - 57px);font-family:var(--font-sans);color:var(--fg-0);position:relative}
.mm-ic{flex:none;display:block}
.mm-bar{display:flex;align-items:center;gap:2px;height:44px;font-size:15px;color:var(--fg-1);position:relative}
.mm-bar .b{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 9px;border-radius:8px;white-space:nowrap}
.mm-bar .on{background:var(--bg-2);color:var(--fg-0);font-weight:500}
.mm-bar .sep{width:1px;height:18px;background:var(--rule-soft);margin:0 8px;flex:none}
.mm-bar .mode{background:var(--bg-2);color:var(--fg-0);font-weight:600;height:40px;padding:0 10px 0 12px;gap:8px}
.mm-bar .mode .mm-ic:last-child{color:var(--fg-2)}
.mm-bar .grow{flex:1}
.mm-bar .opt{background:var(--bg-2);color:var(--fg-0);font-weight:500}
.mm-bar .opt i{font-style:normal;font-weight:400;color:var(--fg-2)}
.mm-bar .ib{width:44px;height:44px;justify-content:center;padding:0;color:var(--fg-1)}
.mm-bar .open{outline:2px solid var(--fg-0);outline-offset:1px}
.mm-live{display:flex;gap:22px;align-items:baseline;margin:56px 0 10px;font-size:15px;color:var(--fg-2);min-height:30px}
.mm-live b{font-size:22px;font-weight:600;color:var(--fg-1);margin-right:5px;font-variant-numeric:tabular-nums}
.mm-text{font-family:var(--font-mono);font-size:32px;line-height:51px;height:153px;overflow:hidden;color:var(--fg-2);-webkit-mask-image:linear-gradient(to bottom,#000 64%,rgba(0,0,0,.3) 100%);mask-image:linear-gradient(to bottom,#000 64%,rgba(0,0,0,.3) 100%);overflow-wrap:normal}
.mm-text.short{-webkit-mask-image:none;mask-image:none;height:auto;max-height:153px}
.mm-text .w{display:inline-block;margin-right:.6em;white-space:pre}
.mm-text .t{color:var(--fg-0)}
.mm-text .x{color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,transparent)}
.mm-text .c{position:relative}
.mm-text .c::before{content:"";position:absolute;left:-1px;top:.2em;height:1.15em;width:2px;background:var(--fg-0)}
.mm-text .slot{display:inline-block;border-bottom:2px solid var(--fg-2);min-width:4ch;line-height:1.15;color:var(--fg-0)}
.mm-text .gap{display:inline-block;width:0}
.mm-keys{margin-top:64px;text-align:center;font-size:14px;color:var(--fg-2);display:flex;gap:22px;justify-content:center}
.mm-keys kbd{font-family:var(--font-sans);font-size:13px;background:var(--bg-2);color:var(--fg-1);border-radius:4px;padding:1px 6px;margin-right:4px}
.mm-credit{margin-top:22px;font-size:15px;color:var(--fg-2)}
.mm-credit cite{font-style:italic}
.mm-prompt{text-align:center;margin:44px 0 0}
.mm-prompt .lab{font-size:15px;color:var(--fg-2)}
.mm-prompt .big{font-size:68px;font-weight:700;letter-spacing:-.01em;line-height:1.1;margin-top:4px;font-variant-numeric:tabular-nums}
.mm-prompt .mid{font-size:44px;font-weight:700;line-height:1.15;margin-top:6px}
.mm-prompt .verse{font-size:21px;line-height:1.45;margin-top:8px}
.mm-prompt .last{display:inline-flex;gap:6px;align-items:center;font-size:15px;color:var(--fg-2);margin-top:10px}
.mm-prompt .last .mm-ic{color:var(--good)}
.mm-prompt .act{display:inline-flex;min-height:44px;align-items:center;gap:8px;padding:0 16px;border-radius:10px;background:var(--bg-1);font-size:15px;font-weight:500;color:var(--fg-1);margin-top:10px}
.mm-prompt .say{display:inline-flex;min-height:56px;align-items:center;gap:10px;padding:0 22px;border-radius:14px;background:var(--bg-2);font-size:19px;font-weight:600;margin-top:12px}
.mm-prompt .tile{display:inline-flex;width:84px;height:84px;align-items:center;justify-content:center;border-radius:18px;background:var(--bg-2);font-size:52px;font-weight:700;margin-top:10px}
.mm-chain{display:flex;flex-wrap:wrap;gap:4px 8px;justify-content:center;font-size:16px;color:var(--fg-2);margin-top:8px}
.mm-chain span.k{color:var(--fg-1)}
.mm-chain i{font-style:normal;color:var(--fg-3);opacity:.6}
.mm-morse{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 30px;margin-top:12px}
.mm-morse .mw{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:8px}
.mm-morse .mw.now{background:var(--bg-2)}
.mm-morse .ml{display:flex;gap:4px;align-items:center}
.mm-morse .d{width:7px;height:7px;border-radius:50%;background:var(--fg-0)}
.mm-morse .h{width:20px;height:7px;border-radius:4px;background:var(--fg-0)}
.mm-morse .mw.done .d,.mm-morse .mw.done .h{background:var(--fg-2);opacity:.5}
.mm-prompt + .mm-live{margin-top:28px}
.mm-end{font-size:16px;color:var(--bad);margin-top:14px;display:flex;gap:8px;align-items:center}
/* the results card */
.mm-card{background:var(--bg-1);border-radius:16px;padding:30px 32px 26px;text-align:center;margin-top:30px}
.mm-card .meta{font-size:15px;color:var(--fg-1)}
.mm-card .head{font-size:112px;font-weight:700;line-height:1;letter-spacing:-.03em;margin:14px 0 18px;font-variant-numeric:tabular-nums}
.mm-card .head small{font-size:28px;font-weight:400;color:var(--fg-1);letter-spacing:0;margin-left:10px}
.mm-card .trio{display:flex;justify-content:center;gap:52px}
.mm-card .trio div{display:flex;flex-direction:column}
.mm-card .trio b{font-size:34px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.2}
.mm-card .trio span{font-size:15px;color:var(--fg-1)}
.mm-card .line{font-size:15px;color:var(--fg-1);margin-top:18px}
.mm-card .mm-chart{margin:18px auto 0;max-width:900px}
.mm-card .mm-chart svg{width:100%;height:auto;display:block}
.mm-card .btns{display:flex;justify-content:center;gap:8px;margin-top:22px}
.mm-card .mm-btn{height:48px;min-width:218px;padding:0 20px;border-radius:10px;font-size:18px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:10px}
.mm-card .pri{background:var(--fg-0);color:var(--bg-0)}
.mm-card .pri kbd{font-family:var(--font-sans);font-size:12px;font-weight:500;background:color-mix(in srgb,var(--bg-0) 22%,transparent);border-radius:4px;padding:2px 6px}
.mm-card .sec{background:var(--bg-2)}
.mm-card .links{display:flex;justify-content:center;gap:28px;font-size:15px;font-weight:500;color:var(--fg-1);margin-top:6px}
.mm-card .links span{min-height:44px;display:inline-flex;align-items:center}
.mm-card .rows{max-width:520px;margin:18px auto 0;text-align:left;background:var(--bg-0);border-radius:12px;overflow:hidden}
.mm-card .rows div{display:flex;justify-content:space-between;gap:12px;min-height:44px;align-items:center;padding:6px 16px;font-size:15px;border-top:1px solid var(--rule-soft)}
.mm-card .rows div:first-child{border-top:0}
.mm-card .rows span{color:var(--fg-2)}
.mm-card .verse{font-family:var(--font-serif);font-size:20px;line-height:1.45;margin-top:18px}
.mm-acc{display:inline-block;font-size:12px;font-weight:600;color:var(--fg-2);border:1px solid var(--rule-soft);border-radius:999px;padding:1px 8px;margin-left:6px;vertical-align:2px}
/* sheets, dialogs and the mode panel */
.mm-scrim{position:fixed;inset:0;background:rgba(0,0,0,.34);z-index:60}
.mm-sheet{position:fixed;z-index:61;background:var(--bg-0);color:var(--fg-0);box-shadow:var(--shadow-2);font-family:var(--font-sans);display:flex;flex-direction:column}
.mm-sheet.dlg{left:50%;top:96px;transform:translateX(-50%);width:520px;border-radius:16px;padding:8px 20px 22px}
.mm-sheet.btm{left:0;right:0;bottom:0;border-radius:16px 16px 0 0;padding:6px 16px 26px;max-height:92vh}
.mm-sheet .grab{width:36px;height:5px;border-radius:3px;background:var(--bg-3);margin:2px auto 2px}
.mm-sheet .top{display:flex;align-items:center;justify-content:space-between;min-height:52px}
.mm-sheet .top h2{font-size:17px;font-weight:600;margin:0}
.mm-sheet .top .x{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;color:var(--fg-1);margin-right:-10px}
.mm-sheet .top .bk{min-width:44px;height:44px;display:inline-flex;align-items:center;color:var(--fg-1);margin-left:-8px}
.mm-sheet .glist{display:flex;flex-direction:column;gap:18px}
.mm-sheet .glist__rows{background:var(--bg-1)}
.mm-sheet .glist__row{justify-content:space-between;border-top:1px solid var(--rule-soft)}
.mm-sheet li:first-child .glist__row,.mm-sheet .glist__rows > .glist__row:first-child{border-top:0}
.mm-sheet .glist__value{margin-left:auto;color:var(--fg-2)}
.mm-sheet .glist__sub{display:block;font-size:13px;color:var(--fg-2);line-height:1.35}
.mm-sheet .chk{color:var(--fg-0)}
.mm-sheet .radio{width:22px;height:22px;border-radius:50%;border:1.5px solid var(--rule);flex:none;position:relative}
.mm-sheet .radio.on{border-color:var(--fg-0)}
.mm-sheet .radio.on::after{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--fg-0)}
.mm-seg{display:flex;background:var(--bg-2);border-radius:10px;padding:3px;gap:2px;margin-left:auto}
.mm-seg span{min-width:44px;height:38px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;font-size:15px;color:var(--fg-1);white-space:nowrap}
.mm-seg span.on{background:var(--bg-0);color:var(--fg-0);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.mm-ops{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px}
.mm-ops span{min-height:52px;border-radius:10px;background:var(--bg-0);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;font-weight:600;color:var(--fg-1);border:1.5px solid transparent}
.mm-ops span small{font-size:12px;font-weight:500;color:var(--fg-2)}
.mm-ops span.on{border-color:var(--fg-0);color:var(--fg-0)}
.mm-pop{position:absolute;z-index:61;top:54px;left:0;right:0;background:var(--bg-0);border:1px solid var(--rule-soft);border-radius:16px;box-shadow:var(--shadow-2);padding:22px 26px 18px;display:grid;grid-template-columns:repeat(5,1fr);gap:8px 22px;font-size:15px}
.mm-pop h3{font-size:13px;font-weight:600;color:var(--fg-2);margin:0 0 2px}
.mm-pop .col{display:flex;flex-direction:column}
.mm-pop .col h3 + a{margin-top:0}
.mm-pop a{min-height:40px;display:flex;align-items:center;gap:10px;color:var(--fg-0);text-decoration:none;border-radius:8px;padding:0 8px;margin:0 -8px}
.mm-pop a .mm-ic{color:var(--fg-2)}
.mm-pop a.on{background:var(--bg-2);font-weight:600}
.mm-pop .col h3:not(:first-child){margin-top:14px}
.mm-pop .foot{grid-column:1/-1;border-top:1px solid var(--rule-soft);padding-top:10px;margin-top:4px;color:var(--fg-2);font-size:14px;display:flex;justify-content:space-between}
/* the list page */
.mm-list .glist__row{gap:14px;min-height:60px}
.mm-tile{width:34px;height:34px;border-radius:9px;background:var(--bg-2);color:var(--fg-0);display:inline-flex;align-items:center;justify-content:center;flex:none}
.mm-tx{display:flex;flex-direction:column;min-width:0;flex:1}
.mm-tx .glist__label{font-size:17px;font-weight:600;line-height:1.3}
.mm-tx .ln{font-size:14px;color:var(--fg-2);line-height:1.35}
.mm-list .glist__value{color:var(--fg-2);font-size:15px;white-space:nowrap;font-variant-numeric:tabular-nums}
.mm-list .glist__chevron{color:var(--fg-2);opacity:.6}
.mm-list .glist__rows li + li .glist__row{border-top:1px solid var(--rule-soft)}
.mm-list .glist__rows li + li .glist__row{border-image:linear-gradient(to right,transparent 64px,var(--rule-soft) 64px) 1}
.mm-list{max-width:var(--col-list);margin:0 auto}
.mm-list .glist{display:flex;flex-direction:column;gap:26px;margin-top:26px}
@media (max-width:767px){
  .mm{padding-top:20px}
  .mm-bar{display:none}
  .mm-live{margin-top:44px}
  .mm-text{font-size:22px;line-height:36px;height:144px}
  .mm-text.short{max-height:144px}
  .mm-keys{display:none}
  .mm-prompt{margin-top:28px}
  .mm-prompt .big{font-size:52px}
  .mm-prompt .mid{font-size:34px}
  .mm-prompt .verse{font-size:18px}
  .mm-prompt + .mm-live{margin-top:22px}
  .mm-morse{gap:8px 14px}
  .mm-morse .mw{gap:7px;padding:6px 6px}
  .mm-morse .d{width:6px;height:6px}.mm-morse .h{width:15px;height:6px}
  .mm-card{padding:24px 18px 18px;margin-top:20px}
  .mm-card .head{font-size:84px}
  .mm-card .head small{font-size:22px}
  .mm-card .head small.long{display:block;margin:6px 0 0}
  .mm-card .trio{gap:26px}
  .mm-card .trio b{font-size:28px}
  .mm-card .btns{flex-direction:column}
  .mm-card .mm-btn{width:100%}
  .mm-card .links{gap:20px}
  .mm-list .glist{margin-top:20px}
}
@media (min-width:1024px){.mm-list{max-width:none}.mm-list .glist{display:block;columns:2;column-gap:40px}.mm-list .glist__group{break-inside:avoid;margin-bottom:26px}}
`;

/* ---------- Pieces ---------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const chars = (s, cls) => [...s].map((ch) => `<span class="${cls}">${esc(ch)}</span>`).join("");

/* A text in the area: `tokens` are the words (each a string), `pos` the
   count of characters typed (spaces between words count as one each,
   unless `nosep`), `wrong` a wrong key held at the cursor, `memory` to
   show nothing past the cursor. Returns the area's inner HTML. */
function area(tokens, pos, { wrong = "", memory = false, nosep = false } = {}) {
  let i = 0, out = [];
  for (let k = 0; k < tokens.length; k++) {
    const tok = tokens[k];
    let html = "";
    for (const ch of tok) {
      if (i < pos) html += `<span class="t">${esc(ch)}</span>`;
      else if (i === pos) html += wrong ? `<span class="x c">${esc(wrong)}</span>` + (memory ? "" : `<span>${esc(ch)}</span>`) : `<span class="c">${memory ? "&nbsp;" : esc(ch)}</span>`;
      else if (!memory) html += `<span>${esc(ch)}</span>`;
      i++;
    }
    if (!nosep) {
      if (i === pos && !wrong) html += `<span class="c"></span>`;
      i++;
    }
    if (html) out.push(`<span class="w">${html}</span>`);
    if (memory && i > pos + 1) break;
  }
  return out.join("");
}
/* The digits of a constant: the lead ("3.") and groups of ten, typed
   as one run (no spaces are typed; the gaps are only drawn). */
function digits(key, typed, opts = {}) {
  const d = { ...DIG[key], lead: { pi: "3.", e: "2.", phi: "1.", sqrt2: "1." }[key] };
  const all = d.digits.slice(0, Math.max(600, typed + 300));
  const groups = [d.lead + all.slice(0, 10)];
  for (let k = 10; k < all.length; k += 10) groups.push(all.slice(k, k + 10));
  const inner = area(groups, typed ? typed + d.lead.length : 0, { ...opts, nosep: true });
  return opts.memory ? inner + `<span style="display:block;height:4em"></span>` : inner;
}
const bar = (parts) => `<div class="mm-bar">${parts.join("")}</div>`;
const B = {
  mode: (ic, name, open) => `<span class="b mode${open ? " open" : ""}">${icon(ic, 18)}${esc(name)}${icon("chevron-down", 16)}</span>`,
  seg: (items, on) => items.map((t, k) => `<span class="b${(Array.isArray(on) ? on.includes(k) : on === k) ? " on" : ""}">${t}</span>`).join(""),
  sep: `<span class="sep"></span>`,
  grow: `<span class="grow"></span>`,
  opt: (val) => `<span class="b opt">${icon("sliders-horizontal", 16)}Options${val ? ` <i>${esc(val)}</i>` : ""}</span>`,
  tail: `<span class="b ib">${icon("rotate-ccw", 18)}</span><span class="b ib">${icon("volume-x", 18)}</span>`,
};
const live = (pairs) => `<div class="mm-live">${pairs.map(([n, l]) => `<span><b>${esc(n)}</b>${esc(l || "")}</span>`).join("")}</div>`;
const text = (inner, cls = "") => `<div class="mm-text ${cls}" data-scroll>${inner}</div>`;
const keys = (pairs) => `<div class="mm-keys">${pairs.map(([k, l]) => `<span>${k.map((x) => `<kbd>${x}</kbd>`).join("")} ${l}</span>`).join("")}</div>`;
const KEYS_RUN = keys([[["Esc"], "ends the run"], [["Tab"], "starts again"]]);
const KEYS_TEST = keys([[["Tab", "Enter"], "restart"], [["Esc"], "end the test"]]);
const wrap = (...p) => `<div class="mm">${p.join("")}</div>`;

/* ---------- The Lucide icon of each mode ---------- */
const MODES = {
  proverb: ["scroll-text", "Proverbs"], riddle: ["circle-help", "Riddles"], blank: ["text-cursor-input", "Fill in the blank"], morse: ["radio", "Morse code"],
  numbers: ["hash", "Numbers and dates"], math: ["calculator", "Mental math"],
  capitals: ["landmark", "Capitals"], elements: ["flask-conical", "Element symbols"],
  pi: ["pi", "Pi"], e: ["sigma", "e"], phi: ["ratio", "The golden ratio"], sqrt2: ["square-radical", "The square root of 2"],
  count: ["list-ordered", "Count up"], primes: ["diamond", "Primes"], powers: ["chevrons-up", "Powers of two"], fibonacci: ["shell", "Fibonacci numbers"],
  roman: ["milestone", "Roman numerals"], binary: ["binary", "Count in binary"], hex: ["hexagon", "Count in hexadecimal"],
  alphabet: ["case-lower", "The alphabet"], phonetic: ["mic", "The phonetic alphabet"], rows: ["keyboard", "The keyboard’s rows"], pangram: ["type", "The pangram"],
  periodic: ["atom", "The periodic table"], countries: ["globe", "Countries A to Z"],
  spelling: ["ear", "Spelling bee"], chain: ["link", "Word chain"],
};
const modeBtn = (id, open) => B.mode(MODES[id][0], MODES[id][1], open);
const SHOWN = (memory) => B.seg(["Shown", "From memory"], memory ? 1 : 0);

/* ---------- Mode mocks ---------- */
const tokens = (id) => SEQ[id].split(" ");
function constant(key, id, typed, { memory = false, time = "0:00", wrong = "" } = {}) {
  return wrap(
    bar([modeBtn(id), B.sep, SHOWN(memory), B.grow, B.opt("Stop on error"), B.tail]),
    live([[num(typed), " digits"], [time, ""]]),
    text(digits(key, typed, { memory, wrong })),
    KEYS_RUN,
  );
}
function counting(id, seqId, typedItems, label, time, { memory = false, extra = null } = {}) {
  const toks = tokens(seqId);
  const pos = toks.slice(0, typedItems).join(" ").length + 1 + Math.min(2, (toks[typedItems] || "").length - 1);
  return wrap(
    bar([modeBtn(id), B.sep, ...(extra ? [extra] : []), B.grow, B.opt("Stop on error"), B.tail]),
    live([[num(typedItems), ` ${label}`], [time, ""]]),
    text(area(toks, pos, { memory }) + (memory ? `<span style="display:block;height:4em"></span>` : "")),
    KEYS_RUN,
  );
}
function sprint(id, seqId, typedItems, of, label, time) {
  const toks = tokens(seqId);
  const nosep = seqId.startsWith("alphabet");
  const pos = nosep ? typedItems : toks.slice(0, typedItems).join(" ").length + 1 + 1;
  const back = ["alphabet", "phonetic"].includes(id) ? [B.seg(["Forward", "Backward"], 0)] : [];
  return wrap(
    bar([modeBtn(id), ...(back.length ? [B.sep, ...back] : []), B.grow, B.opt("Stop on error"), B.tail]),
    live([[`${typedItems} of ${of}`, ` ${label}`], [time, ""]]),
    text(nosep ? area([toks[0]], pos, { nosep: true }) : area(toks, pos), nosep ? "short" : ""),
    KEYS_RUN,
  );
}
const OPS = ["+", "−", "×", "÷", "x²", "√", "%"];
function math(phone) {
  const past = ["104", "85", "42", "156", "9", "63", "128", "37", "18", "212", "7", "96", "51", "144"];
  const inner = past.map((a) => `<span class="w">${chars(a, "t")}</span>`).join("") + `<span class="w"><span class="slot"><span class="t">1</span><span class="t">0</span><span class="c"></span></span></span>`;
  return wrap(
    bar([modeBtn("math"), B.sep, B.seg(OPS, [0, 1, 2]), B.sep, B.seg(["30 s", "60 s", "120 s"], 1), B.grow, B.opt("Two digits"), B.tail]),
    `<div class="mm-prompt"><div class="lab">Problem 15</div><div class="big">17 × 6</div><div class="act">Show the answer</div></div>`,
    live([["14", " right"], ["0:41", " left"]]),
    text(inner, "short"),
    keys([[["Space"], "next problem"], [["Esc"], "end the test"]]),
  );
}
function quiz(kind, phone) {
  const Q = {
    capitals: { id: "capitals", lab: "Country", n: 8, big: "Georgia", last: "Gambia, Banjul", seg: 0, past: ["paris", "libreville", "banjul", "berlin", "accra", "athens", "kingston"], now: "tbil", right: 7 },
    country: { id: "capitals", lab: "Capital", n: 8, big: "Tbilisi", last: "Banjul, Gambia", seg: 1, past: ["france", "gabon", "gambia", "germany", "ghana", "greece", "jamaica"], now: "geor", right: 7 },
    elements: { id: "elements", lab: "Symbol", n: 12, big: "Co", last: "Fe, iron", seg: 0, past: ["hydrogen", "helium", "carbon", "oxygen", "neon", "sodium", "chlorine", "argon", "calcium", "zinc", "iron"], now: "cob", right: 11 },
    symbol: { id: "elements", lab: "Element", n: 12, big: "Nickel", last: "Cobalt, Co", seg: 1, past: ["h", "he", "c", "o", "ne", "na", "cl", "ar", "ca", "zn", "fe", "co"], now: "n", right: 11 },
  }[kind];
  const dirs = Q.id === "capitals" ? ["Country to capital", "Capital to country"] : ["Symbol to name", "Name to symbol"];
  const inner = Q.past.map((a) => `<span class="w">${chars(a, "t")}</span>`).join("") + `<span class="w">${chars(Q.now, "t")}<span class="c">&nbsp;</span></span>`;
  return wrap(
    bar([modeBtn(Q.id), B.sep, B.seg(dirs, Q.seg), B.sep, B.seg(["10", "20", "1 min", "2 min"], 1), B.grow, B.opt(), B.tail]),
    `<div class="mm-prompt"><div class="lab">${Q.lab} · ${Q.n} of 20</div><div class="big">${esc(Q.big)}</div><div class="last">${icon("check", 16)}${esc(Q.last)}</div></div>`,
    live([[String(Q.right), " right"], ["0", " missed"]]),
    text(inner, "short"),
    keys([[["Space"], "next question"], [["Esc"], "end the test"]]),
  );
}
function spelling() {
  const past = ["because", "different", "probably", "certain", "language", "believe", "question"];
  const inner = past.map((a) => `<span class="w">${chars(a, "t")}</span>`).join("") + `<span class="w">${chars("thro", "t")}<span class="c">&nbsp;</span></span>`;
  return wrap(
    bar([modeBtn("spelling"), B.sep, B.seg(["Common", "Harder", "Hardest"], 0), B.sep, B.seg(["10", "20", "1 min", "2 min"], 1), B.grow, B.opt(), B.tail]),
    `<div class="mm-prompt"><div class="lab">Word 8 of 20</div><div class="say">${icon("volume-2", 22)}Say it again</div></div>`,
    live([["7", " right"], ["0", " missed"]]),
    text(inner, "short"),
    keys([[["Space"], "next word"], [["Esc"], "end the test"]]),
  );
}
const CHAIN = ["apple", "egg", "garden", "night", "tiger", "rabbit", "tent", "thunder", "rain"];
function chain(phone) {
  const shown = phone ? CHAIN.slice(-4) : CHAIN;
  const ch = (phone ? `<i>…</i>` : "") + shown.map((w, k) => `<span class="${k === shown.length - 1 ? "k" : ""}">${w}</span>${k < shown.length - 1 ? "<i>→</i>" : ""}`).join("");
  return wrap(
    bar([modeBtn("chain"), B.grow, B.opt(), B.tail]),
    `<div class="mm-prompt"><div class="lab">Chain of 9 · starts with</div><div class="tile">N</div><div class="mm-chain">${ch}</div></div>`,
    live([["9", " words"], ["2:13", ""]]),
    text(`<span class="w">${chars("nort", "t")}<span class="c">h</span></span>`.replace('<span class="c">h</span>', '<span class="c">&nbsp;</span>'), "short"),
    keys([[["Space"], "add the word"], [["Esc"], "end the chain"]]),
  );
}
function proverb() {
  const toks = "A bad day never hath a good night.".split(" ");
  return wrap(
    bar([modeBtn("proverb"), B.grow, B.opt(), B.tail]),
    live([["3 of 8", " words"]]),
    text(area(toks, 13), "short"),
    `<p class="mm-credit">From Thomas Preston’s <cite>A Dictionary of English Proverbs</cite> (1880).</p>`,
    KEYS_TEST,
  );
}
function riddle() {
  const verse = "As I went over Lincoln bridge<br>I met mister Rusticap;<br>Pins and needles on his back,<br>A going to Thorney fair.";
  return wrap(
    bar([modeBtn("riddle"), B.grow, B.opt(), B.tail]),
    `<div class="mm-prompt"><div class="lab">Riddle</div><div class="verse">${verse}</div><div class="act">Show the answer</div></div>`,
    live([["0:14", ""]]),
    text(`<span class="w"><span class="slot" style="min-width:8ch">${chars("hedg", "t")}<span class="c"></span></span></span>`, "short"),
    KEYS_TEST,
  );
}
const MORSE = { a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--.." };
const morseWord = (w, cls) => `<span class="mw ${cls}">${[...w].map((ch) => `<span class="ml">${[...MORSE[ch]].map((s) => `<span class="${s === "." ? "d" : "h"}"></span>`).join("")}</span>`).join("")}</span>`;
function morse() {
  const words = ["house", "water", "light", "green", "small"];
  const code = words.map((w, k) => morseWord(w, k < 2 ? "done" : k === 2 ? "now" : "")).join("");
  const inner = `<span class="w">${chars("house", "t")}</span><span class="w">${chars("water", "t")}</span><span class="w"><span class="slot" style="min-width:5ch">${chars("li", "t")}<span class="c"></span></span></span><span class="w"><span class="slot" style="min-width:5ch"></span></span><span class="w"><span class="slot" style="min-width:5ch"></span></span>`;
  return wrap(
    bar([modeBtn("morse"), B.sep, B.seg(["Words", "Letters"], 0), B.sep, B.seg(["Show", "Show and play", "Play"], 0), B.grow, B.opt("10 wpm"), B.tail]),
    `<div class="mm-prompt"><div class="lab">Morse code</div><div class="mm-morse">${code}</div><div class="act">Show the word</div></div>`,
    live([["2 of 5", " words"]]),
    text(inner, "short"),
    KEYS_TEST,
  );
}
function blank() {
  const toks = "There is no ancient gentleman but gardeners, ditchers, and grave-makers: they hold up Adam’s profession.".split(" ");
  const before = "There is no ".length;
  let html = area(toks, before + 4);
  html = html.replace(/<span class="w">(<span class="t">a<\/span><span class="t">n<\/span><span class="t">c<\/span><span class="t">i<\/span>)<span class="c">e<\/span><span>n<\/span><span>t<\/span><\/span>/, `<span class="w"><span class="slot" style="min-width:7ch">$1<span class="c"></span></span></span>`);
  return wrap(
    bar([modeBtn("blank"), B.grow, B.opt(), B.tail]),
    `<div class="mm-prompt" style="margin-top:28px"><div class="act">Show the word</div></div>`,
    live([["3 of 16", " words"]]),
    text(html),
    `<p class="mm-credit">From <cite>Hamlet</cite>, by William Shakespeare.</p>`,
    KEYS_TEST,
  );
}

/* ---------- The results card ---------- */
function chartSvg(dark, seed = 1, n = 30) {
  let y = 60, pts = [];
  for (let i = 0; i < n; i++) { y += Math.sin(i * 0.9 + seed) * 7 + (i < 4 ? -6 : 0); y = Math.max(22, Math.min(86, y)); pts.push(`${40 + i * (944 / (n - 1))},${y.toFixed(1)}`); }
  return `<div class="mm-chart"><svg viewBox="0 0 1024 120" aria-hidden="true"><line x1="40" x2="984" y1="104" y2="104" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2,4"/><line x1="40" x2="984" y1="54" y2="54" stroke="currentColor" stroke-opacity=".15" stroke-dasharray="2,4"/><polyline points="${pts.join(" ")}" fill="none" stroke="var(--fg-0)" stroke-width="2.5" stroke-linejoin="round"/></svg></div>`;
}
function card({ meta, head, unit, trio, line = "", extra = "", chart = true, links = ["Repeat", "More"] }) {
  return `<div class="mm-card"><div class="meta">${meta}</div><div class="head">${head}<small class="${unit.length > 10 ? "long" : ""}">${unit}</small></div><div class="trio">${trio.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>${line ? `<div class="line">${line}</div>` : ""}${extra}${chart ? chartSvg() : ""}<div class="btns"><span class="mm-btn pri">${icon("arrow-right", 20)}Next test <kbd>Enter</kbd></span><span class="mm-btn sec">${icon("share-2", 20)}Share</span></div><div class="links">${links.map((l) => `<span>${l}</span>`).join("")}</div></div>`;
}
const RESULTS = {
  pi: (acc) => wrap(bar([modeBtn("pi"), B.sep, SHOWN(false), B.grow, B.opt("Stop on error"), B.tail]), card({ meta: "Pi · Shown · Stop on error", head: "412", unit: "digits", trio: [["2:41", "time"], ["31", "wpm"], ["3", "corrections"]], line: acc ? `Your best is 506 digits. This week you are 14th on the Pi board.` : "Your best is 506 digits." })),
  math: () => wrap(bar([modeBtn("math"), B.sep, B.seg(OPS, [0, 1, 2]), B.sep, B.seg(["30 s", "60 s", "120 s"], 1), B.grow, B.opt("Two digits"), B.tail]), card({ meta: "Mental math · + − × · Two digits · 60 seconds", head: "16", unit: "problems a minute", trio: [["19", "right"], ["1", "wrong"], ["38", "wpm"]], line: "Your best is 18 problems a minute." })),
  capitals: () => wrap(bar([modeBtn("capitals"), B.sep, B.seg(["Country to capital", "Capital to country"], 0), B.sep, B.seg(["10", "20", "1 min", "2 min"], 1), B.grow, B.opt(), B.tail]), card({ meta: "Capitals · Country to capital · 20 questions", head: "17", unit: "of 20 right", trio: [["1:12", "time"], ["41", "wpm"], ["4", "corrections"]], chart: false, extra: `<div class="rows"><div>Gabon <span>Libreville</span></div><div>Bhutan <span>Thimphu</span></div><div>Malawi <span>Lilongwe</span></div></div>` })),
  chain: () => wrap(bar([modeBtn("chain"), B.grow, B.opt(), B.tail]), card({ meta: "Word chain", head: "23", unit: "words in the chain", trio: [["4:06", "time"], ["44", "wpm"], ["31", "your best"]], chart: false, line: "apple, egg, garden, night, tiger, rabbit, tent, thunder, rain, north, heron, nest, trout, tower, river, road, dust, tide, eagle, elm, moss, salt, thorn" })),
  alphabet: () => wrap(bar([modeBtn("alphabet"), B.sep, B.seg(["Forward", "Backward"], 0), B.grow, B.opt("Stop on error"), B.tail]), card({ meta: "The alphabet · Forward · Stop on error", head: "6.84", unit: "seconds", trio: [["26", "letters"], ["46", "wpm"], ["0", "corrections"]], line: "A new personal best. The last was 7.12 seconds." })),
  riddle: () => wrap(bar([modeBtn("riddle"), B.grow, B.opt(), B.tail]), card({ meta: "Riddles", head: "34", unit: "wpm", trio: [["100%", "accuracy"], ["0:14", "time"], ["0", "corrections"]], chart: false, extra: `<div class="verse">As I went over Lincoln bridge<br>I met mister Rusticap;<br>Pins and needles on his back,<br>A going to Thorney fair.</div><div class="line">The answer: A Hedgehog. From <cite>The Nursery Rhymes of England</cite>.</div>` })),
};

/* ---------- The More modes list ---------- */
const row = (id, line, value = "") => `<li><a class="glist__row"><span class="mm-tile">${icon(MODES[id][0], 20)}</span><span class="mm-tx"><span class="glist__label">${esc(MODES[id][1])}</span><span class="ln">${line}</span></span>${value ? `<span class="glist__value">${value}</span>` : ""}<span class="glist__chevron">${icon("chevron-right", 18)}</span></a></li>`;
const group = (title, rows, foot = "") => `<section class="glist__group"><h2 class="glist__title">${title}</h2><ul class="glist__rows">${rows.join("")}</ul>${foot ? `<p class="glist__footnote">${foot}</p>` : ""}</section>`;
function listPage() {
  return `<div class="mm" style="min-height:0"><div class="mm-list"><header class="page-title ap-title"><h1 class="page-title__heading">More modes</h1><div class="page-title__actions"><a class="info-btn">${icon("info", 20)}</a></div><p class="page-title__lede">Short runs with a twist, each with a best of its own. Each opens in the typing test.</p></header><div class="glist">${[
    group("Words and sayings", [row("proverb", "Type an old proverb.", num(COUNTS.proverb)), row("riddle", "Read a riddle and type its answer.", num(COUNTS.riddle)), row("blank", "A quote with one word missing.", "837"), row("morse", "Read or hear the code, and type the letters.")]),
    group("Numbers", [row("numbers", "See figures, and type them in words."), row("math", "Type the answer, and the next problem follows.")]),
    group("Quizzes", [row("capitals", "A country, and you type its capital.", num(COUNTS.capitals)), row("elements", "A symbol, and you type the element.", num(COUNTS.elements))]),
    group("Endless runs", [row("pi", "As many digits as you can keep right.", "Best 412"), row("e", "The base of natural logarithms."), row("phi", "One point six one eight, and on."), row("sqrt2", "One point four one four, and on.")], `${num(DIG.pi.total)} digits of each. Type them shown or from memory.`),
    group("Counting", [row("count", "One, two, three, as far as you go."), row("primes", "2, 3, 5, 7, 11, and on."), row("powers", "1, 2, 4, 8, 16, and on."), row("fibonacci", "Each the sum of the two before."), row("roman", "I to MMMCMXCIX."), row("binary", "0, 1, 10, 11, 100, and on."), row("hex", "0 to F, then 10, and on.")]),
    group("Sprints", [row("alphabet", "a to z, as fast as you can.", "Best 6.84 s"), row("phonetic", "Alfa, Bravo, Charlie, to Zulu."), row("rows", "Each row of your keyboard."), row("pangram", "The quick brown fox."), row("periodic", "All 118 elements, in order."), row("countries", `All ${num(SEQ.countriesCount)}, from A to Z.`)], "Each has a finish, and the fastest finish is the best."),
    group("Games of words", [row("spelling", "Hear a word, and type it."), row("chain", "Each word starts with the last letter of the one before.")]),
  ].join("")}</div></div></div>`;
}

/* ---------- Sheets and panels over the test ---------- */
const radioRow = (label, sub, on) => `<li><label class="glist__row"><span class="glist__label">${label}${sub ? `<span class="glist__sub">${sub}</span>` : ""}</span><span class="radio${on ? " on" : ""}"></span></label></li>`;
const checkRow = (label, on) => `<li><label class="glist__row"><span class="glist__label">${label}</span>${on ? `<span class="chk">${icon("check", 20)}</span>` : ""}</label></li>`;
const navRow = (label, value) => `<li><a class="glist__row"><span class="glist__label">${label}</span><span class="glist__value">${value}</span><span class="glist__chevron">${icon("chevron-right", 18)}</span></a></li>`;
const switchRow = (label, on) => `<li><label class="glist__row"><span class="glist__label">${label}</span><span class="switch"><input type="checkbox"${on ? " checked" : ""}><span class="switch__track"></span></span></label></li>`;
const segRow = (label, items, on) => `<li><div class="glist__row"><span class="glist__label">${label}</span><span class="mm-seg">${items.map((t, k) => `<span class="${k === on ? "on" : ""}">${t}</span>`).join("")}</span></div></li>`;
const sheet = (title, body, { phone, back = false } = {}) => `<div class="mm-scrim"></div><div class="mm-sheet ${phone ? "btm" : "dlg"}">${phone ? `<div class="grab"></div>` : ""}<div class="top">${back ? `<span class="bk">${icon("chevron-left", 22)}</span>` : `<span style="width:34px"></span>`}<h2>${title}</h2><span class="x">${icon("x", 20)}</span></div><div class="glist">${body}</div></div>`;
const sg = (title, rows, foot = "") => `<section class="glist__group">${title ? `<h3 class="glist__title">${title}</h3>` : ""}<ul class="glist__rows">${rows.join("")}</ul>${foot ? `<p class="glist__footnote">${foot}</p>` : ""}</section>`;

function rulesSheet(phone) {
  return sheet("Test rules", sg("", [radioRow("Stop on error", "A wrong key holds the run until you put it right.", true), radioRow("Sudden death", "The first wrong key ends the run.", false)], "Each keeps its own personal best.") + sg("", [switchRow("Ghost of your best", true)]) + sg("", [navRow("Customize", "")], "The other levels (Standard to Master) are for tests with a length; an endless run has these two."), { phone });
}
function mathSheet(phone) {
  const ops = `<li><div class="mm-ops">${[["+", "Add"], ["−", "Subtract"], ["×", "Multiply"], ["÷", "Divide"], ["x²", "Squares"], ["√", "Roots"], ["%", "Percent"]].map(([s, l], k) => `<span class="${k < 3 ? "on" : ""}">${s}<small>${l}</small></span>`).join("")}</div></li>`;
  return sheet("Mental math", sg("", [navRow("Mode", "Mental math")]) + sg("Operations", [ops], "Choose one or more; more than one are mixed.") + sg("Numbers", [segRow("Size", ["1", "2", "3"], 1), switchRow("Below zero", false)], "Size is the digits in each number.") + sg("Length", [segRow("Seconds", ["30", "60", "120"], 1), segRow("Problems", ["10", "20", "50"], -1)]), { phone });
}
function capitalsSheet(phone) {
  return sheet("Capitals", sg("", [navRow("Mode", "Capitals")]) + sg("Ask", [checkRow("Country to capital", true), checkRow("Capital to country", false)]) + sg("Length", [checkRow("10 questions", false), checkRow("20 questions", true), checkRow("1 minute", false), checkRow("2 minutes", false)]) + sg("", [navRow("Test rules", "Standard")]), { phone });
}
function mathOptions() {
  return sheet("Options", sg("Mental math", [segRow("Size of the numbers", ["One digit", "Two", "Three"], 1), switchRow("Numbers below zero", false), segRow("Length in problems", ["10", "20", "50"], -1)], "A length in problems takes the place of the seconds.") + sg("This test", [navRow("Test rules", "Standard"), navRow("Modifiers", "None"), navRow("Settings", "")], "The operations and the seconds are in the test bar."), { phone: false });
}
const popLink = (id, on) => `<a class="${on ? "on" : ""}">${icon(MODES[id][0], 18)}${esc(MODES[id][1])}</a>`;
const popPlain = (t, ic) => `<a>${icon(ic, 18)}${t}</a>`;
function modePanel(current) {
  const col = (...parts) => `<div class="col">${parts.join("")}</div>`;
  const h = (t) => `<h3>${t}</h3>`;
  return `<div class="mm-pop">${[
    col(h("Tests"), popPlain("Time", "timer"), popPlain("Words", "whole-word"), popPlain("Quote", "quote"), popPlain("Dialogue", "message-square-quote"), popPlain("Dictionary", "book-a"), popPlain("Zen", "infinity"), popPlain("Adaptive", "brain"), popPlain("Letters", "a-large-small")),
    col(h("Words and sayings"), ...["proverb", "riddle", "blank", "morse"].map((m) => popLink(m, m === current)), h("Numbers"), ...["numbers", "math"].map((m) => popLink(m, m === current))),
    col(h("Quizzes"), ...["capitals", "elements"].map((m) => popLink(m, m === current)), h("Games of words"), ...["spelling", "chain"].map((m) => popLink(m, m === current)), h("Endless runs"), ...["pi", "e", "phi", "sqrt2"].map((m) => popLink(m, m === current))),
    col(h("Counting"), ...["count", "primes", "powers", "fibonacci", "roman", "binary", "hex"].map((m) => popLink(m, m === current))),
    col(h("Sprints"), ...["alphabet", "phonetic", "rows", "pangram", "periodic", "countries"].map((m) => popLink(m, m === current))),
    `<div class="foot"><span>Each opens here, in the test. Its choices then sit in this bar.</span><span>Every mode, as a list ›</span></div>`,
  ].join("")}</div>`;
}

/* ---------- The Practice menu, brought forward ---------- */
const PMENU = [
  { label: "Other ways to type", items: [["Endurance", "/endurance/"], ["Dictation", "/dictation/"]] },
  { label: "Endless runs", items: [["Pi", "pi"], ["Count up", "count"], ["Primes", "primes"], ["Roman numerals", "roman"], ["The alphabet", "alphabet"], ["The periodic table", "periodic"]] },
  { label: "Numbers", items: [["Mental math", "math"], ["Numbers and dates", "numbers"]] },
  { label: "Quizzes", items: [["Capitals", "capitals"], ["Element symbols", "elements"], ["Spelling bee", "spelling"], ["Word chain", "chain"]] },
  { label: "Words and sayings", items: [["Proverbs", "proverb"], ["Riddles", "riddle"], ["Fill in the blank", "blank"], ["Morse code", "morse"]] },
];
const BIG = ["Start typing", "Today’s quote", "Your texts", "Dialogue"];
function panelInner() {
  return `<div class="section-panel__inner"><div class="section-panel__lead"><p class="section-panel__label">Type a test</p><ul class="section-panel__list">${BIG.map((b) => `<li class="section-panel__row section-panel__row--big"><a class="section-panel__link">${b}</a></li>`).join("")}<li class="section-panel__row section-panel__row--under"><a class="section-panel__link">Every mode</a></li></ul></div><div class="section-panel__groups">${PMENU.map((g) => `<div class="section-panel__group"><p class="section-panel__label">${g.label}</p><ul class="section-panel__list">${g.items.map(([l]) => `<li class="section-panel__row section-panel__row--small"><a class="section-panel__link">${l}</a></li>`).join("")}</ul></div>`).join("")}</div></div>`;
}
function menuPage() {
  const cols = [1, 2, 1, 1, 2];
  return `<div class="section-page section-page--places" data-mm><header class="ap-title page-title"><h1 class="page-title__heading">Practice</h1></header><div class="places"><section class="places__lead"><h2 class="places__title">Type a test</h2><ul class="places__list">${BIG.map((b) => `<li class="places__item places__item--big"><a class="places__link"><span class="places__label">${b}</span></a></li>`).join("")}<li class="places__item places__item--under"><a class="places__link"><span class="places__label">Every mode</span></a></li></ul></section><div class="places__groups">${PMENU.map((g, k) => `<section class="places__group places__group--c${cols[k]} places__group--n${g.items.length}"><h2 class="places__title">${g.label}</h2><ul class="places__list">${g.items.map(([l]) => `<li class="places__item places__item--small"><a class="places__link"><span class="places__label">${l}</span></a></li>`).join("")}</ul></section>`).join("")}</div></div></div>`;
}

/* ---------- Frames ---------- */
/* Each: base page, the pill on a phone, and the main part (a function
   of { phone, dark }). `prep` runs before the page is replaced. */
const F = {
  list: { base: "/modes/", full: true, main: () => listPage() },
  pi: { pill: "Pi · Shown", main: () => constant("pi", "pi", 412, { time: "2:41" }) },
  piMem: { pill: "Pi · Memory", main: () => constant("pi", "pi", 412, { memory: true, time: "2:58" }) },
  e: { pill: "e · Shown", main: () => constant("e", "e", 128, { time: "0:49" }) },
  phi: { pill: "The golden ratio", main: () => constant("phi", "phi", 57, { time: "0:24" }) },
  sqrt2: { pill: "Square root of 2", main: () => constant("sqrt2", "sqrt2", 33, { time: "0:15" }) },
  eMem: { pill: "e · Memory", main: () => constant("e", "e", 64, { memory: true, time: "0:38" }) },
  primes: { pill: "Primes · Shown", main: () => counting("primes", "primes", 41, "primes", "0:52", { extra: SHOWN(false) }) },
  roman: { pill: "Roman numerals", main: () => counting("roman", "roman", 38, "numerals", "0:47") },
  binary: { pill: "Count in binary", main: () => counting("binary", "binary", 27, "numbers", "0:39") },
  hex: { pill: "Hexadecimal", main: () => counting("hex", "hex", 75, "numbers", "0:44") },
  count: { pill: "Count up", main: () => counting("count", "count", 57, "numbers", "0:31") },
  powers: { pill: "Powers of two", main: () => counting("powers", "powers", 21, "powers", "0:58") },
  fibonacci: { pill: "Fibonacci numbers", main: () => counting("fibonacci", "fibonacci", 24, "numbers", "1:06") },
  primesMem: { pill: "Primes · Memory", main: () => counting("primes", "primes", 19, "primes", "0:33", { memory: true, extra: SHOWN(true) }) },
  alphabet: { pill: "The alphabet", main: () => sprint("alphabet", "alphabet", 15, 26, "letters", "3.2 s") },
  phonetic: { pill: "Phonetic alphabet", main: () => sprint("phonetic", "phonetic", 9, 26, "words", "6.1 s") },
  periodic: { pill: "The periodic table", main: () => sprint("periodic", "elements", 34, 118, "elements", "1:12") },
  countries: { pill: "Countries A to Z", main: () => sprint("countries", "countries", 52, SEQ.countriesCount, "countries", "2:03") },
  math: { pill: "Mental math · 60 s", main: ({ phone }) => math(phone) },
  capitals: { pill: "Capitals · 20", main: () => quiz("capitals") },
  country: { pill: "Capitals · 20", main: () => quiz("country") },
  elements: { pill: "Element symbols · 20", main: () => quiz("elements") },
  symbol: { pill: "Element symbols · 20", main: () => quiz("symbol") },
  spelling: { pill: "Spelling bee · 20", main: () => spelling() },
  chain: { pill: "Word chain", main: ({ phone }) => chain(phone) },
  proverb: { pill: "Proverbs", main: () => proverb() },
  riddle: { pill: "Riddles", main: () => riddle() },
  morse: { pill: "Morse code · Words", main: () => morse() },
  blank: { pill: "Fill in the blank", main: () => blank() },
  rules: { pill: "Pi · Shown", main: ({ phone }) => constant("pi", "pi", 0, { time: "0:00" }).replace("</div>\n", "</div>") + rulesSheet(phone) },
  piWrong: { pill: "Pi · Shown", main: () => constant("pi", "pi", 236, { time: "1:32", wrong: "7" }) },
  piDeath: { pill: "Pi · Sudden death", main: () => wrap(bar([modeBtn("pi"), B.sep, SHOWN(false), B.grow, B.opt("Sudden death"), B.tail]), live([["236", " digits"], ["1:32", ""]]), text(digits("pi", 236, { wrong: "7" })), `<p class="mm-end">${icon("octagon-x", 18)}Sudden death: 7 is not the next digit. The run ends at 236.</p>`) },
  mathSheet: { pill: "Mental math · 60 s", main: ({ phone }) => (phone ? math(true) + mathSheet(true) : math(false) + mathOptions()) },
  modeMenu: { pill: "Capitals · 20", main: ({ phone }) => (phone ? quiz("capitals") + capitalsSheet(true) : quiz("capitals").replace('<span class="b mode">', '<span class="b mode open">').replace("</div><div class=\"mm-prompt\">", modePanel("capitals") + "</div><div class=\"mm-prompt\">")) },
  rPi: { pill: "Pi · Shown", main: () => RESULTS.pi(false) },
  rPiAcc: { pill: "Pi · Shown", main: () => RESULTS.pi(true) },
  rMath: { pill: "Mental math · 60 s", main: () => RESULTS.math() },
  rCapitals: { pill: "Capitals · 20", main: () => RESULTS.capitals() },
  rChain: { pill: "Word chain", main: () => RESULTS.chain() },
  rAlphabet: { pill: "The alphabet", main: () => RESULTS.alphabet() },
  rRiddle: { pill: "Riddles", main: () => RESULTS.riddle() },
  menuDesk: { base: "/", js: true, desk: "panel" },
  menuPhone: { base: "/menu/practice/", full: true, main: () => menuPage() },
};

const VARIANTS = { dl: [1440, 900, false], dd: [1440, 900, true], pl: [390, 844, false], pd: [390, 844, true] };

async function drawFrame(browser, id, v) {
  const spec = F[id];
  const [w, h, dark] = VARIANTS[v];
  const phone = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: dark ? "dark" : "light", isMobile: phone, hasTouch: phone });
  const pg = await ctx.newPage();
  await pg.route(/umami|bunny/, (r) => r.fulfill({ status: 200, body: "" }));
  if (!spec.js) await pg.route(/\/assets\/js\//, (r) => r.fulfill({ status: 200, body: "", contentType: "text/javascript" }));
  await pg.goto(BASE + (spec.base || "/practice/"), { waitUntil: "load" });
  await pg.waitForTimeout(300);
  if (spec.desk === "panel") {
    if (phone) throw new Error("panel is for a computer");
    await pg.locator('header button:has-text("Practice")').first().click();
    await pg.waitForTimeout(500);
    await pg.evaluate((inner) => {
      const p = document.getElementById("section-panel-practice");
      p.innerHTML = inner;
      p.className = p.className.replace(/section-panel--\d/, "section-panel--5");
      document.querySelectorAll(".tour-nudge, [class*=tour]").forEach((e) => e.remove());
    }, panelInner());
    await pg.waitForTimeout(200);
  } else {
    const html = spec.main({ phone, dark });
    await pg.evaluate(({ html, css, pill }) => {
      const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      document.getElementById("main").innerHTML = html;
      const p = document.getElementById("tt-mode-summary-text");
      if (p && pill) p.textContent = pill;
      /* The text scrolls as a long test does: the cursor's line second. */
      document.querySelectorAll("[data-scroll]").forEach((el) => {
        const c = el.querySelector(".c"); if (!c) return;
        const lh = parseFloat(getComputedStyle(el).lineHeight);
        const line = Math.floor((c.offsetTop - el.offsetTop) / lh);
        if (!el.classList.contains("short")) el.scrollTop = Math.max(0, (line - 1) * lh);
      });
    }, { html, css: CSS, pill: spec.pill });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(250);
    if (spec.full) {
      const sh = await pg.evaluate((phone) => Math.ceil(document.getElementById("main").getBoundingClientRect().bottom + window.scrollY) + (phone ? 96 : 48), phone);
      await pg.setViewportSize({ width: w, height: sh });
      await pg.waitForTimeout(200);
    }
  }
  const file = path.join(OUT, `${id}-${v}.png`);
  await pg.screenshot({ path: file });
  /* What a reviewer must see: no sideways scroll. */
  const sideways = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (sideways > 0) console.log(`  ${id}-${v}: scrolls sideways by ${sideways}px`);
  await ctx.close();
  return file;
}

/* ---------- Boards ---------- */
const CAP = { dl: "1440 · light", dd: "1440 · dark", pl: "390 · light", pd: "390 · dark" };
const BOARDS = [
  { file: "a", title: "A. More modes, one grouped list", line: "The page at /modes/ becomes one grouped list: an icon, a name and one line a row, with a count from the data or your best at the right. A row opens its mode straight in the typing test; no form sits on the list. Pi leads Endless runs. The from-memory and backward runs are no longer rows: they are a choice in the test bar. On a computer the groups sit in two columns, so the page is one screen and a little more.", wide: true,
    cells: [["list", "dl"], ["list", "dd"], ["list", "pl"], ["list", "pd"]] },
  { file: "b", title: "B. The Practice menu, brought forward", line: "The owner: “we can definitely expand this menu here.” Six groups, the most the rule allows, and none over six links: Type a test as now, with Every mode in place of More modes under it; Other ways to type; Endless runs; Numbers; Quizzes; and Words and sayings. Each mode link opens the mode in the typing test. Every mode opens the list on board A.",
    rows: [{ title: "The header’s panel on a computer, and /menu/practice/ on a phone", note: "The same groups and links in both, as the gate requires; the phone page lists every link, two presses from the bar.", cells: [["menuDesk", "dl"], ["menuDesk", "dd"], ["menuPhone", "pl"], ["menuPhone", "pd"]] }] },
  { file: "c", title: "C. The choices: in the test bar, and the test’s sheet on a phone", line: "A mode’s own choices live where a test’s lengths live today. On a computer, the bar’s first button names the mode and opens every mode; then come the mode’s choices and its length; the rest is in Options. On a phone the pill opens the test’s sheet with the same choices. One home for each choice: no form on the list page.",
    rows: [
      { title: "Mental math: operations and length in the bar, size in Options; on a phone, all of it in the sheet", note: "The seven operations as toggles (+ − × on), seconds as the length. Options holds the size of the numbers, below zero, and a length in problems. The phone’s sheet starts with Mode, which opens the list of modes in the same sheet.", cells: [["mathSheet", "dl"], ["mathSheet", "dd"], ["mathSheet", "pl"], ["mathSheet", "pd"]] },
      { title: "Capitals: the mode button opens every mode; on a phone, the sheet", note: "The panel is the header’s panel part: tests on the left, then the More modes groups. On a phone the sheet shows the direction and the length as checked rows, and Test rules.", cells: [["modeMenu", "dl"], ["modeMenu", "dd"], ["modeMenu", "pl"], ["modeMenu", "pd"]] },
    ] },
  { file: "d", title: "D. Pi and the numbers that never end", line: "The digits sit in the text area like words, in groups of ten. The gaps are only drawn: no space is typed. The text scrolls a line at a time, as a long test does. The live numbers are the digits typed and the time.",
    rows: [
      { title: "Pi, shown", note: "412 digits in: the cursor’s line is the second, the line above it typed, the line below it to come.", cells: [["pi", "dl"], ["pi", "dd"], ["pi", "pl"], ["pi", "pd"]] },
      { title: "Pi, from memory", note: "Only what you typed, and the cursor. Nothing ahead of it shows.", cells: [["piMem", "dl"], ["piMem", "dd"], ["piMem", "pl"], ["piMem", "pd"]] },
      { title: "e, the golden ratio, the square root of 2", note: "The same area for each: e (1440, light), the golden ratio (1440, dark), the square root of 2 (390, light), e from memory (390, dark).", cells: [["e", "dl"], ["phi", "dd"], ["sqrt2", "pl"], ["eMem", "pd"]] },
    ] },
  { file: "e", title: "E. Counting and sprints", line: "Numbers and words in the area, one space between them, as any test’s words are. Counting has no end; a sprint has a finish, so its live number reads “15 of 26”.",
    rows: [
      { title: "Primes, Roman numerals, binary, hexadecimal", note: "Primes (1440, light), Roman numerals (1440, dark), binary (390, light), hexadecimal (390, dark).", cells: [["primes", "dl"], ["roman", "dd"], ["binary", "pl"], ["hex", "pd"]] },
      { title: "Count up, powers of two, Fibonacci, primes from memory", note: "Count up (1440, light), powers of two (1440, dark), Fibonacci (390, light), primes from memory (390, dark).", cells: [["count", "dl"], ["powers", "dd"], ["fibonacci", "pl"], ["primesMem", "pd"]] },
      { title: "The alphabet, the phonetic alphabet, the periodic table, countries", note: "The alphabet (1440, light), the phonetic alphabet (1440, dark), the periodic table (390, light), countries A to Z (390, dark). Forward or backward is a choice in the bar.", cells: [["alphabet", "dl"], ["phonetic", "dd"], ["periodic", "pl"], ["countries", "pd"]] },
    ] },
  { file: "f", title: "F. Mental math and the quizzes", line: "What you answer sits large above the area; the answer is typed in the area, hidden as a riddle’s is. The answers so far stay in the area, as typed words do, and the next problem or question follows.",
    rows: [
      { title: "Mental math", note: "The problem large, the answer typed in a slot of one width, so its length gives nothing away.", cells: [["math", "dl"], ["math", "dd"], ["math", "pl"], ["math", "pd"]] },
      { title: "Capitals and Element symbols", note: "Country to capital (1440, light), symbol to name (1440, dark), capital to country (390, light), name to symbol (390, dark). The last answer shows under the prompt.", cells: [["capitals", "dl"], ["elements", "dd"], ["country", "pl"], ["symbol", "pd"]] },
      { title: "Spelling bee", note: "Say it again, large, above the area; the word typed in it.", cells: [["spelling", "dl"], ["spelling", "dd"], ["spelling", "pl"], ["spelling", "pd"]] },
    ] },
  { file: "g", title: "G. Word chain, and the four modes as today", line: "Word chain shows the letter to start with and the chain so far above the area. Proverbs, riddles, Morse code and fill in the blank keep today’s layout, tidied: the bar names the mode, and Back to more modes goes.",
    rows: [
      { title: "Word chain", note: "On a phone the chain shows its last four words.", cells: [["chain", "dl"], ["chain", "dd"], ["chain", "pl"], ["chain", "pd"]] },
      { title: "Proverbs and riddles", note: "A proverb (1440, light; 390, dark) and a riddle (1440, dark; 390, light).", cells: [["proverb", "dl"], ["riddle", "dd"], ["riddle", "pl"], ["proverb", "pd"]] },
      { title: "Morse code and fill in the blank", note: "Morse code (1440, light; 390, dark) and fill in the blank (1440, dark; 390, light).", cells: [["morse", "dl"], ["blank", "dd"], ["blank", "pl"], ["morse", "pd"]] },
    ] },
  { file: "h", title: "H. Stop on error and sudden death, as test rules", line: "The rules are in Options, Test rules, where every test’s rules are. An endless run has two: Stop on error, the default, and Sudden death. Options shows which is on.",
    rows: [
      { title: "Test rules for an endless run", note: "On a computer a dialog, on a phone a sheet: the shared sheet.", cells: [["rules", "dl"], ["rules", "dd"], ["rules", "pl"], ["rules", "pd"]] },
      { title: "A wrong key under each rule", note: "Stop on error (1440, light; 390, dark): the wrong key shows in the cursor’s place, and nothing moves until it is right. Sudden death (1440, dark; 390, light): the run ends there, and the card follows.", cells: [["piWrong", "dl"], ["piDeath", "dd"], ["piDeath", "pl"], ["piWrong", "pd"]] },
    ] },
  { file: "i", title: "I. The results card, with each mode’s own headline", line: "The same card as every test: the headline large, three numbers, Next test and Share, Repeat and More. Only the headline changes.",
    rows: [
      { title: "Pi: digits", note: "The 390 dark frame is the build with accounts: one more line names your place on the Pi board.", accounts: "pd", cells: [["rPi", "dl"], ["rPi", "dd"], ["rPi", "pl"], ["rPiAcc", "pd"]] },
      { title: "Mental math: problems a minute", note: "Right, wrong, and the speed.", cells: [["rMath", "dl"], ["rMath", "dd"], ["rMath", "pl"], ["rMath", "pd"]] },
      { title: "Capitals: answers right", note: "The missed questions under the numbers, each with its answer.", cells: [["rCapitals", "dl"], ["rCapitals", "dd"], ["rCapitals", "pl"], ["rCapitals", "pd"]] },
    ] },
  { file: "j", title: "J. The results card, continued", line: "Word chain’s chain length, a sprint’s time, and a riddle as today, with the answer as the book prints it.",
    rows: [
      { title: "Word chain: words in the chain", note: "The chain itself under the numbers.", cells: [["rChain", "dl"], ["rChain", "dd"], ["rChain", "pl"], ["rChain", "pd"]] },
      { title: "The alphabet: seconds", note: "A sprint’s best is its fastest finish.", cells: [["rAlphabet", "dl"], ["rAlphabet", "dd"], ["rAlphabet", "pl"], ["rAlphabet", "pd"]] },
      { title: "Riddles: wpm, and the answer", note: "As today, in the shared card.", cells: [["rRiddle", "dl"], ["rRiddle", "dd"], ["rRiddle", "pl"], ["rRiddle", "pd"]] },
    ] },
];

const BOARD_CSS = `
*{box-sizing:border-box}body{margin:0;background:#e9e8e4;font-family:"Inter GT",Inter,system-ui,sans-serif;color:#111}
.board{padding:44px 48px 52px;width:max-content}
.board>header{max-width:1520px;margin-bottom:26px}
.board h1{font-size:34px;letter-spacing:-.01em;margin:0 0 4px}
.board .kick{font-size:14px;color:#5c5c5c;margin:0 0 10px;font-weight:600;letter-spacing:.02em}
.board>header p{font-size:18px;line-height:1.5;margin:0;color:#333}
.row{margin-top:30px}
.row h2{font-size:21px;margin:0 0 2px}
.row .note{font-size:16px;color:#444;margin:0 0 12px;max-width:1520px;line-height:1.45}
.cells{display:flex;gap:22px;align-items:flex-start}
.desk{display:flex;flex-direction:column;gap:18px}
figure{margin:0}
figure img{display:block;border-radius:10px;box-shadow:0 0 0 1px rgba(0,0,0,.12),0 6px 18px rgba(0,0,0,.08);background:#fff}
figcaption{font-size:13px;color:#5c5c5c;margin-top:6px;font-weight:500}
.desk img{width:720px}
.phone img{width:390px}
.wide .desk img{width:1060px}
`;
function boardHtml(b) {
  const fig = ([id, v], cls, acc) => `<figure class="${cls}"><img src="file://${path.join(OUT, `${id}-${v}.png`)}"><figcaption>${CAP[v]}${acc ? " · accounts on" : ""}</figcaption></figure>`;
  const rowHtml = (r) => `<section class="row">${r.title ? `<h2>${r.title}</h2>` : ""}${r.note ? `<p class="note">${r.note}</p>` : ""}<div class="cells"><div class="desk">${fig(r.cells[0], "")}${fig(r.cells[1], "")}</div>${fig(r.cells[2], "phone", r.accounts === "pl")}${fig(r.cells[3], "phone", r.accounts === "pd")}</div></section>`;
  const rows = b.rows || [{ cells: b.cells }];
  return `<!doctype html><meta charset="utf-8"><style>${BOARD_CSS}</style><div class="board${b.wide ? " wide" : ""}"><header><p class="kick">GUERILLATYPE · MORE MODES · DESIGN BOARD ${b.file.toUpperCase()} · 24 NOVEMBER 2026</p><h1>${b.title}</h1><p>${b.line}</p></header>${rows.map(rowHtml).join("")}</div>`;
}

/* Board K: the addresses (no frames). */
const ADDR = [
  ["Pi, shown", "/practice/?mode=pi"], ["Pi, from memory", "/practice/?mode=pi&memory=1"], ["Pi, sudden death", "/practice/?mode=pi&rule=death"],
  ["Primes", "/practice/?mode=primes"], ["The alphabet, backward", "/practice/?mode=alphabet&back=1"], ["The periodic table", "/practice/?mode=periodic"],
  ["Mental math, add and multiply, three digits", "/practice/?mode=math&ops=add,mul&size=3"], ["Capitals, capital to country", "/practice/?mode=capitals&ask=country&len=q20"],
  ["Element symbols", "/practice/?mode=elements"], ["Spelling bee, harder words", "/practice/?mode=spelling&words=harder"], ["Word chain", "/practice/?mode=chain"],
  ["Morse code, letters, heard", "/practice/?mode=morse&morse=letters&how=hear"], ["Proverbs, riddles, fill in the blank", "/practice/?mode=proverb, riddle, blank (as today)"],
];
const OLD = [
  ["/endless/?seq=pi", "/practice/?mode=pi"], ["/endless/?seq=pi-memory", "/practice/?mode=pi&memory=1"], ["/endless/?seq=pi&rule=death", "/practice/?mode=pi&rule=death"],
  ["/endless/?seq=alphabet-back", "/practice/?mode=alphabet&back=1"], ["/endless/?seq=elements", "/practice/?mode=periodic"], ["/endless/", "/modes/#endless-runs"],
  ["/modes/capitals/?pick=country", "/practice/?mode=capitals&ask=country"], ["/modes/elements/?pick=symbol", "/practice/?mode=elements&ask=symbol"],
  ["/modes/spelling-bee/?pick=harder", "/practice/?mode=spelling&words=harder"], ["/modes/word-chain/", "/practice/?mode=chain"],
];
function addrHtml() {
  const tr = (a, b) => `<tr><td>${esc(a)}</td><td><code>${esc(b)}</code></td></tr>`;
  const tr2 = (a, b) => `<tr><td><code>${esc(a)}</code></td><td class="arr">→</td><td><code>${esc(b)}</code></td></tr>`;
  return `<!doctype html><meta charset="utf-8"><style>${BOARD_CSS}
  .two{display:flex;gap:48px;align-items:flex-start;margin-top:20px}
  .box{background:#fff;border-radius:14px;padding:22px 26px;box-shadow:0 0 0 1px rgba(0,0,0,.1)}
  .box h2{font-size:21px;margin:0 0 4px}.box p{font-size:15px;color:#444;margin:0 0 12px;max-width:640px;line-height:1.45}
  table{border-collapse:collapse;font-size:15px}td{padding:9px 12px 9px 0;border-top:1px solid #e6e6e3;vertical-align:top}tr:first-child td{border-top:0}
  code{font-family:"JetBrains Mono GT","JetBrains Mono",ui-monospace,monospace;font-size:14px;background:#f4f4f3;border-radius:5px;padding:2px 6px;white-space:nowrap}
  .arr{color:#5c5c5c;padding:9px 12px}
  .steps{font-size:15px;line-height:1.55;margin:16px 0 0;padding-left:20px;color:#333;max-width:1500px}
  </style><div class="board"><header><p class="kick">GUERILLATYPE · MORE MODES · DESIGN BOARD K · 24 NOVEMBER 2026</p><h1>K. Addresses: every mode is the practice page</h1><p>Each mode is /practice/ with its mode in the address, and its choices after it. The old pages answer with a small page that sends you on, keeping your choice, so every link anyone kept still works.</p></header>
  <div class="two"><div class="box"><h2>New addresses</h2><p>The mode first; then only the choices that differ from the mode’s own start. A choice made in the bar rewrites the address in place, so Copy link and the back button keep it.</p><table>${ADDR.map(([a, b]) => tr(a, b)).join("")}</table></div>
  <div class="box"><h2>Old addresses, sent on</h2><p>/endless/ and /modes/&lt;quiz&gt;/ stay as small pages that read the address and replace it with the new one (a rule in _redirects cannot read the part after “?”). With no script, a plain link to the new address shows instead.</p><table>${OLD.map(([a, b]) => tr2(a, b)).join("")}</table></div></div>
  <ol class="steps"><li>The periodic table becomes <code>mode=periodic</code>, so that <code>mode=elements</code> stays the Element symbols quiz it is at /modes/elements/ today. The board’s own id stays <code>elements</code>, so no board or best is lost.</li><li>The Pi Day line on the home page links to <code>/practice/?mode=pi</code>. Shared runs, bests and boards keep the ids they have.</li><li>The guide’s sections keep their ids; the anchors gate holds them.</li></ol></div>`;
}

(async () => {
  /* The sequences' text, from the site's module. */
  const m = await import(path.join(ROOT, "src/assets/js/sequences/sequences.js"));
  for (const id of ["count", "roman", "binary", "hex", "primes", "powers", "fibonacci", "alphabet", "phonetic", "elements", "countries"]) SEQ[id] = m.createStream(id).ensure(1400).text;
  SEQ.countriesCount = m.createStream("countries").itemCount();
  const browser = await chromium.launch();
  const want = new Set();
  for (const b of BOARDS) for (const r of b.rows || [{ cells: b.cells }]) for (const c of r.cells) want.add(c.join("-"));
  for (const key of want) {
    const [id, v] = key.split("-");
    if (ONLY && !ONLY.includes(id)) continue;
    process.stdout.write(`${key} `);
    await drawFrame(browser, id, v);
  }
  console.log();
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const boards = [...BOARDS.map((b) => [b.file, boardHtml(b)]), ["k", addrHtml()]];
  for (const [f, html] of boards) {
    if (process.env.BOARDS && !process.env.BOARDS.split(",").includes(f)) continue;
    const tmp = path.join(OUT, `board-${f}.html`);
    fs.writeFileSync(tmp, html);
    await pg.goto("file://" + tmp, { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    const el = await pg.$(".board");
    await el.screenshot({ path: path.join(__dirname, `more-modes-board-${f}.png`) });
    console.log(`board ${f}`);
  }
  await browser.close();
})();
