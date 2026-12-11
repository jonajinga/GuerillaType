/* What a page looks like once it has loaded, read from the page
   (notes/audit-2026-12-11.md, parts 5 and 7): sideways scroll, text that
   is clipped, controls under 44 px (and under 24 px) on a phone, text
   whose contrast against what is behind it is under 4.5 to 1 (3 to 1 for
   large text), images with no size kept for them, animations that still
   run with reduced motion asked for, focus that is not on the page.
   node static.mjs --base= --pages= --device=390|1440 --tag= --out= [--state=] [--scheme=dark] [--shard=i/n] */
import { readFileSync, appendFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "playwright";
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : (process.argv.includes(`--${n}`) ? true : d); };
const base = arg("base"), dev = arg("device"), tag = arg("tag"), out = arg("out");
let pages = JSON.parse(readFileSync(arg("pages"), "utf8"));
const [si, sn] = String(arg("shard", "0/1")).split("/").map(Number);
pages = pages.filter((_, i) => i % sn === si);
const state = arg("state") ? JSON.parse(readFileSync(arg("state"), "utf8")) : null;
mkdirSync(out, { recursive: true });
const file = join(out, `static-${tag}-${dev}.jsonl`);
const done = new Set(existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).path) : []);
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: ["--ignore-certificate-errors"] });

const READ = () => {
  const name = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += "#" + el.id; const c = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".") : ""; if (c) s += "." + c; return s; };
  const visible = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return false; for (let n = el; n; n = n.parentElement) { if (n.hidden || n.getAttribute("aria-hidden") === "true" && n !== el) return false; const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden") return false; if (n.tagName === "DETAILS" && !n.open && el !== n && !(el.closest("summary") && el.closest("summary").parentElement === n)) return false; if (n.tagName === "DIALOG" && !n.open) return false; } return true; };
  const out = { sideways: document.documentElement.scrollWidth - innerWidth, small44: [], small24: [], clipped: [], contrast: [], unsized: [], offscreen: [] };
  /* controls */
  for (const el of document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=menuitem], [role=switch], [role=checkbox]")) {
    if (!visible(el) || el.disabled) continue;
    let r = el.getBoundingClientRect();
    /* a checkbox or radio inside its label takes the label's size; a link stretched over its row takes the row's */
    const lab = el.closest("label"); if (lab && /^(checkbox|radio)$/.test(el.type || "")) r = lab.getBoundingClientRect();
    const after = getComputedStyle(el, "::after"); if (after.position === "absolute" && after.content !== "none") { const p = el.offsetParent || el.parentElement; let q = el; for (; q && getComputedStyle(q).position === "static"; q = q.parentElement); if (q && q !== el) { const pr = q.getBoundingClientRect(); if (pr.width > r.width || pr.height > r.height) r = pr; } }
    /* a link in a sentence is exempt (WCAG 2.5.8, inline) */
    const inline = el.tagName === "A" && getComputedStyle(el).display === "inline" && el.parentElement && /^(P|LI|SPAN|EM|TD|DD|SMALL|CITE|FIGCAPTION|BLOCKQUOTE)$/.test(el.parentElement.tagName) && el.parentElement.textContent.trim().length > el.textContent.trim().length + 12;
    if (inline) continue;
    if (r.right < 0 || r.left > innerWidth) { continue; }
    const w = Math.round(r.width), h = Math.round(r.height);
    if (w < 24 || h < 24) out.small24.push(`${name(el)} ${w}x${h} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 24)}"`);
    else if (w < 44 || h < 44) out.small44.push(`${name(el)} ${w}x${h} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 24)}"`);
  }
  /* text that is clipped: an element that hides overflow and holds more than it shows, or says ellipsis */
  for (const el of document.querySelectorAll("main *, header *, nav *")) {
    if (!el.firstChild || !visible(el)) continue;
    const cs = getComputedStyle(el);
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!hasText) continue;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) continue;
    const clipX = /hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
    const clipY = /hidden|clip/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2 && cs.display !== "inline";
    const ell = cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1;
    const clamp = cs.webkitLineClamp && cs.webkitLineClamp !== "none" && el.scrollHeight > el.clientHeight + 2;
    if (clipX || clipY || ell || clamp) out.clipped.push(`${name(el)} ${clipX ? "x" : ""}${clipY ? "y" : ""}${ell ? " ellipsis" : ""}${clamp ? " clamp" : ""} ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight} "${el.textContent.trim().slice(0, 30)}"`);
    /* text running off the right edge of the window */
    const r = el.getBoundingClientRect();
    if (r.right > innerWidth + 2 && r.left < innerWidth && cs.position !== "fixed") out.offscreen.push(`${name(el)} right ${Math.round(r.right)} of ${innerWidth} "${el.textContent.trim().slice(0, 30)}"`);
  }
  /* contrast of text against the nearest solid background (a color with alpha is laid over what is under it) */
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) { const k = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/); return k ? [k[1] * 255, k[2] * 255, k[3] * 255, k[4] == null ? 1 : +k[4]] : null; } const p = m[1].split(/[ ,\/]+/).map(Number); return [p[0], p[1], p[2], p[3] == null || isNaN(p[3]) ? 1 : p[3]]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const bgOf = (el) => { const stack = []; let picture = false; for (let n = el; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage && cs.backgroundImage !== "none") picture = true; const c = parse(cs.backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } let base = [255, 255, 255, 1]; const root = parse(getComputedStyle(document.documentElement).backgroundColor); if (root && root[3] > 0) base = root; let cur = stack.length && stack[stack.length - 1][3] >= 1 ? stack.pop() : base; while (stack.length) cur = over(stack.pop(), cur); return { c: cur, picture }; };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim(); if (t.length < 2) continue;
    const el = n.parentElement; if (!el || seen.has(el) || !visible(el)) continue; seen.add(el);
    if (el.closest("svg, [aria-hidden=true], .sr-only, .visually-hidden, script, style, noscript")) continue;
    const cs = getComputedStyle(el); const fg0 = parse(cs.color); if (!fg0) continue;
    const { c: bg, picture } = bgOf(el); if (picture) continue;
    let op = 1; for (let p = el; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
    const fg = over([fg0[0], fg0[1], fg0[2], fg0[3] * op], bg);
    const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700; const large = px >= 24 || (px >= 18.66 && bold);
    const dis = el.closest("[disabled], [aria-disabled=true]");
    if (!dis && ratio < (large ? 3 : 4.5)) out.contrast.push(`${ratio.toFixed(2)} ${name(el)} ${Math.round(px)}px "${t.slice(0, 26)}"`);
  }
  for (const i of document.images) { if (!visible(i)) continue; if (!(i.getAttribute("width") && i.getAttribute("height")) && getComputedStyle(i).aspectRatio === "auto") out.unsized.push((i.currentSrc || i.src).replace(location.origin, "").slice(0, 80)); }
  /* animations still running */
  out.animations = (document.getAnimations ? document.getAnimations() : []).filter((a) => a.playState === "running").map((a) => { const t = a.effect && a.effect.target; let it = 1, d = 0; try { const tm = a.effect.getComputedTiming(); it = tm.iterations; d = tm.duration; } catch {} return `${a.animationName || a.transitionProperty || "anim"} on ${t ? name(t) : "?"} ${Math.round(d)}ms x${it}`; }).slice(0, 12);
  out.smooth = getComputedStyle(document.documentElement).scrollBehavior;
  out.counts = { small44: out.small44.length, small24: out.small24.length, clipped: out.clipped.length, contrast: out.contrast.length };
  for (const k of ["small44", "small24", "clipped", "contrast", "offscreen", "unsized"]) out[k] = [...new Set(out[k])].slice(0, 14);
  return out;
};

for (const p of pages) {
  if (done.has(p.path)) continue;
  const ctx = await browser.newContext({ ...(dev === "390" ? { ...devices["iPhone 14"], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } }), serviceWorkers: "block", ignoreHTTPSErrors: true, colorScheme: arg("scheme", "light"), reducedMotion: arg("motion", "no-preference"), ...(state ? { storageState: state } : {}) });
  const page = await ctx.newPage();
  await page.route(/umami|bunny\.net|cloudflareinsights|api\.guerillatype\.com|challenges\.cloudflare/, (r) => r.fulfill({ status: 204, body: "" }));
  let r = { path: p.path, tpl: p.tpl, tag, device: dev };
  try {
    await page.goto(base + p.path, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    Object.assign(r, await page.evaluate(READ));
    /* Tab once: where does focus go, and can it be seen? */
    await page.keyboard.press("Tab");
    r.firstTab = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return "nothing"; const r = a.getBoundingClientRect(); return `${a.tagName.toLowerCase()}${a.id ? "#" + a.id : ""}.${String(a.className).split(" ")[0]} ${Math.round(r.width)}x${Math.round(r.height)} outline ${getComputedStyle(a).outlineStyle} ${getComputedStyle(a).outlineWidth}`; });
  } catch (e) { r.err = String(e).slice(0, 200); }
  appendFileSync(file, JSON.stringify(r) + "\n");
  console.log(`${tag} ${dev} ${p.path} sideways ${r.sideways} small24 ${r.counts && r.counts.small24} small44 ${r.counts && r.counts.small44} clipped ${r.counts && r.counts.clipped} contrast ${r.counts && r.counts.contrast} anim ${(r.animations || []).length} ${r.err || ""}`);
  await ctx.close();
}
await browser.close();
