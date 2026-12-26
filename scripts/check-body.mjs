/* A person's own body (lib/og/body.js, body-record.js, body-figure.js;
   plans/gorilla-body.md).

   1. The value: it reads and writes back the same, a value that does not
      read gives nothing, a part not on its list falls back to the plain
      choice, and a kind's own choice is dropped where it does not belong.
   2. The call: every build, for every character, gives a drawing, a box,
      and the named points, and the points lie inside the box.
   3. Every thing a picture can wear is in the drawing, on every build of
      the gorilla and on every character in Oak.
   4. In a browser: no worn piece reaches outside the figure's box, on any
      character in any build. Things on the head are left out here: they
      lie in the head's own square, which part 2 holds inside the box.
   5. The mark and the mascot are not touched: the picture's own drawing
      is the same with a body and without one, and a picture's id is not
      read or written by this code.
   6. Each body is pinned: scripts/lib/body-pins.json holds a short hash
      of every build's shapes for every character, so that no body changes
      unless a commit says so. BODY_PINS_WRITE=1 writes it afresh.

     npm run body        (it draws in a browser; no served build)
*/
import fs from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "./lib/gate-browser.mjs";
import { readFileSync } from "node:fs";
import { body, paint, BUILD_IDS, KINDS, HEAD, COATS, GROUNDS, STANCE3, SLIDERS, contrast, coatTones } from "../lib/og/body.js";
import { parseBody, bodyId, bodyOptions, BODY_RE, DEFAULT_BODY } from "../lib/og/body-record.js";
import { OWN_FUR, COAT_IDS, coatIn, coatSvg } from "../lib/og/picture.js";
import { bodyFigureSvgWith } from "../lib/og/body-figure.js";
import { outfitSvg } from "../lib/og/outfit.js";
import { markSvg, parsePicture, CHARACTERS } from "../lib/og/picture.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";

let pass = 0, fail = 0;
const chk = (ok, what, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${detail ? "  " + String(detail).slice(0, 1500) : ""}`); };
const WHO = CHARACTERS.map((c) => c.id), ITEMS = Object.keys(DEPOT_ART).filter((i) => /^(head|face|neck|back|flag)-/.test(i));

console.log("1. The value");
{
  const all = []; for (const b of BUILD_IDS) for (const st of ["ready", "typing", "proud", "relaxed"]) all.push(bodyId({ build: b, stance: st, shape: { height: 1, legs: -1, belly: 0.3 }, coat: "moss", second: "sand", own: "broad" }));
  chk(all.every((id) => BODY_RE.test(id) && bodyId(parseBody(id)) === id && id.length <= 64), "a value reads and writes back the same, and is 64 characters at most", all[0]);
  chk(bodyId() === "b1:oak:kkkkk:ink:-:-:ready" && bodyId(DEFAULT_BODY) === bodyId(), "the plain body is Oak, in ink, ready", bodyId());
  chk(["", "b1:oak", "b2:oak:kkkkk:ink:-:-:ready", "b1:oak:kkkkz:ink:-:-:ready", "b1:oak:kkkkk:ink:-:-:ready:x", "b1:OAK:kkkkk:ink:-:-:ready", 7, null].every((v) => parseBody(v) === null), "a value that does not read gives nothing");
  const odd = parseBody("b1:birch:kkkkk:teal:rust:wings:flying");
  chk(odd && odd.build === "oak" && odd.coat === "ink" && odd.second === "" && odd.own === "" && odd.stance === "ready", "a part that is on no list falls back to the plain choice", JSON.stringify(odd));
  const o = (who, own) => bodyOptions(parseBody(bodyId({ own })), who).own;
  chk(o("gorilla", "broad").saddle === "broad" && !o("female", "broad").saddle && !o("orangutan", "broad").saddle && o("orangutan", "longest").hair === "longest" && !o("gorilla", "longest").hair && !o("chimpanzee", "saddle").saddle, "a silver back is the gorilla's alone and hair the orangutans', whatever the value says");
  /* The second form carries the hair; a body with plain hair is still written in the first. */
  const shag = bodyId({ build: "reed", hair: "shaggy", coat: "plum", own: "saddle", stance: "relaxed" }), rs = parseBody(shag);
  chk(shag === "b2:reed:kkkkk:plum:-:shaggy:saddle:relaxed" && rs.hair === "shaggy" && bodyId(rs) === shag && bodyId({ hair: "" }).startsWith("b1:") && parseBody("b2:oak:kkkkk:ink:-:curly:-:ready").hair === "" && bodyOptions(rs, "gorilla").own.shag === "shaggy", "hair is kept in a second form of the value, and plain hair is written as before", shag);
  /* Every coat is a pair, and each fur and its darker tones stand 3 to 1 from the page and from a card of its own theme. */
  const weak = []; for (const [id, c] of Object.entries(COATS)) for (const th of ["light", "dark"]) { const t = coatTones(c[th]); for (const g of GROUNDS[th]) for (const [name, v] of [["fur", t.base], ["far", t.far], ["near", t.nl]]) if (contrast(v, g) < 3) weak.push(`${id} ${th} ${name} on ${g}: ${contrast(v, g).toFixed(2)}`); }
  chk(Object.keys(COATS).length === 8 && weak.length === 0, "each of eight coats, with its tones, stands 3 to 1 from the page and a card in both themes", weak.join("; "));
  /* Every stance, each slider at both ends, every coat and both kinds of hair draw, in a box that holds numbers. */
  { let drawn = 0; const bad = [];
    for (const who of Object.keys(KINDS)) for (const b of BUILD_IDS) for (const st of Object.keys(STANCE3)) for (const [k, v] of [["", 0], ...Object.keys(SLIDERS).flatMap((n) => [[n, 1], [n, -1]])]) {
      try { const f = bodyFigureSvgWith(outfitSvg, { who, body: bodyId({ build: b, stance: st, shape: k ? { [k]: v } : {}, coat: "slate", second: "sand", hair: v > 0 ? "shaggy" : "short" }), size: 120, dark: v < 0 }); if (!f.box.every(Number.isFinite) || /NaN|undefined/.test(f.svg)) bad.push(`${who} ${b} ${st} ${k}${v}`); drawn++; } catch (e) { bad.push(`${who} ${b} ${st} ${k}${v}: ${e.message}`); }
    }
    chk(bad.length === 0 && drawn === Object.keys(KINDS).length * BUILD_IDS.length * 4 * 11, `every character in every build and stance draws at each slider's two ends, in a coat (${drawn})`, bad.slice(0, 4).join("; ")); }
  /* The head wears the coat (release 3 of the plan): a small file every page
     reads, held equal to the body's lists and to the site's styles. */
  { const css = readFileSync(new URL("../src/assets/css/partials/components/social.css", import.meta.url), "utf8");
    const want = Object.entries(COATS).map(([k, v]) => `[data-coat="${k}"]{--pic-ink:light-dark(${v.light},${v.dark})}`);
    chk(want.every((r) => css.includes(r)) && (css.match(/\[data-coat="/g) || []).length === want.length && /@supports \(color:light-dark\(#000,#fff\)\)\{\[data-coat=/.test(css), "the styles give each coat its two furs, the very pairs of the body, and only where a browser can choose between them");
    chk(OWN_FUR.join() === Object.keys(KINDS).filter((k) => KINDS[k].fur).join(), "the kinds that take no coat are the kinds with hair of their own", OWN_FUR.join());
    chk(COAT_IDS.join() === Object.keys(COATS).join(), "the coats a head may wear are the body's coats, by id", COAT_IDS.join());
    chk(coatIn("b1:oak:kkkkk:moss:-:-:ready", "gorilla") === "moss" && coatIn("b2:oak:kkkkk:plum:-:shaggy:-:ready", "chimpanzee") === "plum" && coatIn("b1:oak:kkkkk:moss:-:-:ready", "orangutan") === "" && coatIn("b1:oak:kkkkk:ink:-:-:ready", "gorilla") === "" && coatIn("b1:oak:kkkkk:teal:-:-:ready") === "" && coatIn("", "gorilla") === "" && coatIn(null) === "" && coatIn("m:head:grin:teal") === "" && coatIn("b1:oak:kkkkk:constructor:-:-:ready") === "", "a head's coat is read from the body's value: none for ink, for an orangutan, or for a value that does not read");
    const plain = markSvg({ cut: "head", face: "grin", band: "teal", size: 64 });
    chk(coatSvg(plain, "") === plain && coatSvg(plain, "teal") === plain && coatSvg(plain, "moss") === plain.replace("<svg ", '<svg data-coat="moss" ') && coatSvg(plain, "moss").split("data-coat").length === 2, "a head with no coat is drawn exactly as today, and a coat adds one mark to the drawing and changes nothing else"); }
  chk(parsePicture("m:head:grin:teal:orangutan").who === "orangutan" && parsePicture("b1:oak:kkkkk:ink:-:-:ready") === null, "a picture's id is still a picture's id, and a body's value is none");
}

console.log("\n2. The call");
{
  const bad = [];
  for (const who of WHO) for (const b of BUILD_IDS) {
    const f = bodyFigureSvgWith(outfitSvg, { who, body: bodyId({ build: b }), size: 200 }), [x, y, w, h] = f.box;
    const inBox = (p) => p && p[0] >= x - 1 && p[0] <= x + w + 1 && p[1] >= y - 1 && p[1] <= y + h + 1;
    if (!/^<svg[^>]* data-figure="body" data-build="/.test(f.svg) || /NaN|undefined/.test(f.svg) || !inBox(f.points.head) || !inBox(f.points.hand) || !inBox(f.points.feet) || f.points.hands.length !== 2 || !f.svg.includes('data-part="head"') || !f.svg.includes('data-part="trunk"')) bad.push(`${who} ${b}`);
  }
  chk(!bad.length, `every build for every character gives a drawing, a box, and the head, the hand, and the feet inside it (${WHO.length * BUILD_IDS.length})`, bad.join(", "));
  chk(Object.keys(KINDS).sort().join() === [...WHO].sort().join(), "there is a kind of body for each character, and no other", Object.keys(KINDS).join(" "));
  const small = bodyFigureSvgWith(outfitSvg, { who: "gorilla", worn: ["head-boonie", "neck-tags"], size: 32 }).svg;
  chk(!/data-gear=/.test(small), "smaller than 40 px it wears nothing");
  const none = bodyFigureSvgWith(outfitSvg, { who: "orangutan", size: 200 }), oak = bodyFigureSvgWith(outfitSvg, { who: "orangutan", body: "b1:oak:kkkkk:ink:-:-:ready", size: 200 });
  const noIds = (s) => s.replace(/bf\d+/g, "bf").replace(/id="[^"]*"/g, "").replace(/url\(#[^)]*\)/g, "").replace(/href="#[^"]*"/g, "");
  chk(noIds(none.svg) === noIds(oak.svg) && none.svg.includes("#B0521F"), "with no body chosen, a character is its own kind in Oak: the orangutan in its own hair");
}

console.log("\n3. Every thing worn, on every build and every character");
{
  const missing = [];
  const has = (who, b, id) => bodyFigureSvgWith(outfitSvg, { who, body: bodyId({ build: b }), worn: [id], size: 200 }).svg;
  for (const id of ITEMS) {
    const band = id.startsWith("band-");
    for (const b of BUILD_IDS) if (!band && !has("gorilla", b, id).includes(`data-gear="${id}"`)) missing.push(`${id} gorilla ${b}`);
    for (const who of WHO) if (!band && !has(who, "oak", id).includes(`data-gear="${id}"`)) missing.push(`${id} ${who} oak`);
  }
  chk(ITEMS.length >= 60 && !missing.length, `each of ${ITEMS.length} things is in the drawing`, missing.slice(0, 6).join(", "));
}

console.log("\n4. Nothing outside its box (in a browser)");
{
  const browser = await chromium.launch(), out = [], empty = []; let figures = 0;
  const kinds = ITEMS.filter((i) => /^(face|neck|back|flag)-/.test(i));
  for (const who of WHO) {
    const page = await browser.newPage();
    let html = "";
    for (const b of BUILD_IDS) for (const id of kinds) { html += bodyFigureSvgWith(outfitSvg, { who, body: bodyId({ build: b }), worn: [id], size: 60, ink: "#111", paper: "#fff" }).svg.replace("<svg ", `<svg data-k="${who} ${b} ${id}" `); figures++; }
    await page.setContent(`<body>${html}</body>`);
    const r = await page.evaluate(() => { const out = [], empty = []; for (const s of document.querySelectorAll("svg[data-k]")) { const o = s.getBoundingClientRect(); for (const g of s.querySelectorAll("g[data-gear]")) { const m = g.getBoundingClientRect(); if (!m.width) { empty.push(s.dataset.k); continue; } const over = Math.max(o.left - m.left, m.right - o.right, o.top - m.top, m.bottom - o.bottom); if (over > 0.6) out.push(`${s.dataset.k} by ${over.toFixed(1)}`); } } return { out, empty }; });
    out.push(...r.out); empty.push(...r.empty); await page.close();
  }
  await browser.close();
  chk(!out.length, `no face, neck, back, or flag piece reaches outside its figure's box, on any character in any build (${figures} figures)`, out.slice(0, 5).join(", "));
  chk(!empty.length, "and each piece has a size", empty.slice(0, 5).join(", "));
}

console.log("\n5. The mark and the mascot");
{
  /* A drawing's ids are made afresh on each call, so they are set aside. */
  const plain = (svg) => svg.replace(/id="[^"]*"/g, "").replace(/url\(#[^)]*\)/g, "").replace(/href="#[^"]*"/g, "");
  const mark = () => plain(markSvg({ who: "gorilla", cut: "whole", face: "grin", band: "teal", size: 96 }));
  const before = mark();
  bodyFigureSvgWith(outfitSvg, { who: "gorilla", body: "b1:ridge:kkkkk:ink:-:broad:ready", size: 200 });
  chk(mark() === before && before.length > 1000, "the mark draws the same before a body is drawn and after");
  const src = ["body.js", "body-record.js", "body-figure.js"].map((f) => fs.readFileSync(new URL(`../lib/og/${f}`, import.meta.url), "utf8")).join("\n");
  chk(!/from "\.\/(picture|mark|characters)\.js"/.test(src) && !/markSvg|mascotSvg|MARK_/.test(src), "and the body's code reads nothing of the mark's own drawing");
  chk(HEAD.cx === 338 && HEAD.cy === 158, "the head is laid on by its own middle, unchanged");
}

console.log("\n5b. What is drawn, at every far end");
{
  /* Every kind, build, and stance, with each slider alone at its two ends,
     with all five at the lowest and all at the highest, in the longest and
     shaggiest hair. Each is drawn in a browser and looked at as a picture:
     nothing may touch the frame's edge (a body cut off at the foot), and no
     limb may have a hole in it (two pieces of one path that cancel). Boxes
     alone did not see either. */
  const names = Object.keys(SLIDERS), shapes = [{}, ...names.flatMap((n) => [{ [n]: -1 }, { [n]: 1 }]), Object.fromEntries(names.map((n) => [n, -1])), Object.fromEntries(names.map((n) => [n, 1]))];
  const LIMBS = new Set(["leg-far", "leg-near", "arm-near", "arm-far", "forearm-far"]);
  const jobs = [];
  for (const who of Object.keys(KINDS)) for (const b of BUILD_IDS) for (const st of Object.keys(STANCE3)) for (const sh of shapes) {
    const rec = parseBody(bodyId({ build: b, stance: st, shape: sh, hair: "shaggy", own: KINDS[who].hair ? "longest" : KINDS[who].saddle ? "broad" : "" }));
    const fig = body(b, st, bodyOptions(rec, who));
    jobs.push({ k: `${who} ${b} ${st} ${Object.entries(sh).map(([n, v]) => `${n}${v > 0 ? "+" : "-"}`).join("") || "plain"}`, svg: bodyFigureSvgWith(outfitSvg, { who, body: rec, size: 150, ink: "#111111", paper: "#ffffff" }).svg, box: fig.box, limbs: fig.ops.filter((p) => LIMBS.has(p.part) && !p.t).map((p) => [p.part, p.d]) });
  }
  const browser = await chromium.launch(), page = await browser.newPage();
  const look = (list) => page.evaluate(async (list) => {
    const out = [];
    for (const j of list) {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(j.svg); });
      const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height, on = (x, y) => d[(y * w + x) * 4 + 3] > 60, at = [];
      let n = 0; for (let x = 0; x < w; x++) { if (on(x, 0)) n++; } if (n) at.push(`top ${n}`);
      n = 0; for (let x = 0; x < w; x++) { if (on(x, h - 1)) n++; } if (n) at.push(`foot ${n}`);
      n = 0; for (let y = 0; y < h; y++) { if (on(0, y)) n++; } if (n) at.push(`left ${n}`);
      n = 0; for (let y = 0; y < h; y++) { if (on(w - 1, y)) n++; } if (n) at.push(`right ${n}`);
      /* A limb alone. Each of its pieces is filled by itself, and then the
         limb is filled whole, as the page fills it. Whatever a piece covers
         and the whole limb does not is a hole: two pieces of one path that
         cancel where they cross. (A hole at a limb's edge is open to the
         outside, so a search for an enclosed gap would miss it.) */
      const [bx, by, bw, bh] = j.box, k = 0.5, W = Math.ceil(bw * k) + 4, H = Math.ceil(bh * k) + 60, holes = [];
      const fill = (paths) => { const lc = document.createElement("canvas"); lc.width = W; lc.height = H; const lg = lc.getContext("2d"); lg.setTransform(k, 0, 0, k, -bx * k + 2, -by * k + 2); for (const q of paths) lg.fill(new Path2D(q)); return lg.getImageData(0, 0, W, H).data; };
      for (const [part, path] of j.limbs) {
        const pieces = path.split(/(?=M)/).filter(Boolean), whole = fill([path]), each = fill(pieces);
        let hole = 0; for (let q = 3; q < whole.length; q += 4) if (each[q] > 200 && whole[q] < 50) hole++;
        if (hole > 3) holes.push(`${part} ${hole}`);
      }
      if (at.length || holes.length) out.push({ k: j.k, at, holes });
    }
    return out;
  }, list);
  const bad = []; for (let i = 0; i < jobs.length; i += 120) bad.push(...(await look(jobs.slice(i, i + 120))));
  await browser.close();
  const cut = bad.filter((r) => r.at.length), holed = bad.filter((r) => r.holes.length);
  chk(!cut.length, `nothing drawn touches the edge of its frame, in any kind, build, and stance at the far ends of every slider (${jobs.length} bodies)`, `${cut.length}: ${Object.entries(cut.reduce((t, r) => { for (const e of r.at) { const key = `${e.split(" ")[0]} in ${r.k.split(" ")[2]} ${r.k.split(" ")[3]}`; t[key] = (t[key] || 0) + 1; } return t; }, {})).map(([key, n]) => `${key} x${n}`).join(", ")}; first: ${cut.slice(0, 3).map((r) => `${r.k} [${r.at.join(", ")}]`).join("; ")}`.slice(0, 1400));
  chk(!holed.length, "and no limb has a hole in it", `${holed.length}: ${holed.slice(0, 5).map((r) => `${r.k} [${r.holes.join(", ")}]`).join("; ")}`);
}

console.log("\n6. Each body is pinned");
{
  const file = new URL("./lib/body-pins.json", import.meta.url), now = {};
  for (const who of WHO) for (const b of BUILD_IDS) { const f = body(b, "ready", bodyOptions(parseBody(bodyId({ build: b })), who)); now[`${who} ${b}`] = createHash("sha256").update(paint(f.ops, { colors: { fur: "#111", paper: "#fff", far: "#333" }, size: 200 }) + JSON.stringify([f.box, f.head, f.slots])).digest("hex").slice(0, 12); }
  if (process.env.BODY_PINS_WRITE === "1") { fs.writeFileSync(file, JSON.stringify(now, null, 1) + "\n"); console.log("  wrote scripts/lib/body-pins.json"); }
  const kept = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const moved = Object.keys(now).filter((k) => kept[k] !== now[k]);
  chk(Object.keys(kept).length === Object.keys(now).length && !moved.length, `every build of every character draws as it was pinned (${Object.keys(now).length})`, moved.length ? `changed: ${moved.join(", ")}. If the change is meant, run BODY_PINS_WRITE=1 npm run body and commit the file.` : "");
}

console.log("\n7. From the side, no body below the ground (in a browser)");
{
  /* The side drawing (lib/og/body-side.js) solves a skeleton, and at the far
     ends of the sliders it once drove a belly, a hand, or a knee under the
     ground line, by as much as 195 units. Measured by the true bounds of
     the drawing, not by its box: every kind and build, at the plain
     setting and the four far ones, in six poses at five moments. */
  const [{ side }, rig] = await Promise.all([import("../lib/og/body-side.js"), import("../lib/og/body.js")]);
  const sliders = Object.keys(rig.SLIDERS), all = (v) => Object.fromEntries(sliders.map((k) => [k, v]));
  const ENDS = { plain: undefined, least: all(-1), most: all(1), a: { height: 1, shoulders: -1, belly: 1, arms: -1, legs: 1 }, b: { height: -1, shoulders: 1, belly: -1, arms: 1, legs: -1 } };
  const browser = await chromium.launch(), page = await browser.newPage(), under = []; let n = 0;
  await page.setContent("<body></body>");
  for (const pose of ["sit", "stand", "walk", "run", "pull", "throw"]) {
    const jobs = [];
    for (const kind of Object.keys(rig.KINDS)) for (const b of BUILD_IDS) for (const [end, shape] of Object.entries(ENDS)) for (const t of [0, 0.25, 0.5, 0.75, 1]) { const g = side(b, pose, { kind, shape, t, lean: 40 * t }); jobs.push([`${pose} ${kind} ${b} ${end} ${t}`, rig.paint(g.ops, { size: 200, id: `s${jobs.length}` }), g.box.join(" ")]); }
    n += jobs.length;
    under.push(...(await page.evaluate((jobs) => jobs.map(([name, inner, box]) => { document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="200"><g id="g">${inner}</g></svg>`; const r = document.getElementById("g").getBBox(); return [name, r.y + r.height]; }).filter((r) => r[1] > 0.5).map((r) => `${r[0]}: ${r[1].toFixed(1)}`), jobs)));
  }
  await browser.close();
  chk(n === 5400 && !under.length, `no body from the side reaches below the ground (${n} bodies)`, under.slice(0, 6).join("; "));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
