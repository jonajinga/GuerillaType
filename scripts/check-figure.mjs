/* check-figure: the shared figure (lib/og/figure.js) draws every person in
   what they wear, in every view, with nothing missing and nothing outside
   its box.

   A figure is a person's picture and what they wear, standing, from a side,
   the front or behind, sitting or throwing, turned right or left, whole or
   as a head and shoulders. Two games draw their people through it (Keep the
   Fire's keeper; the crew game's windows). An item of the Supply Depot is
   drawn for the head once, and the figure places it by view, so this gate
   draws every item in every view and looks.

     1. The call: every view, pose, turn and crop gives a drawing, a box and
        the three named points, and the points lie inside the box.
     2. Every item that a picture can wear is in the drawing in every view,
        except what hangs on the chest, which is hidden from behind.
     3. Nothing worn is mirrored that bears a flag: a figure turned left
        keeps a flag's own hand.
     4. In a browser: no worn piece reaches outside the figure's box, in any
        view, whole or as a head and shoulders.
     5. A figure asked for smaller than plainBelow wears nothing.
     7. Pulling, from a side: every character has the body, in its own fur;
        the feet stay where they are whatever the lean, and the hands move
        back with it; every item is in the drawing, and inside the box at
        no lean and at the most.

   Usage: npm run figure   (no served build is needed) */
import { readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (f) => pathToFileURL(join(ROOT, f)).href;
const { figureSvgWith, FIGURE_VIEWS, FIGURE_POSES, SLOTS, MOST_LEAN } = await import(at("lib/og/figure.js"));
const { outfitSvg } = await import(at("lib/og/outfit.js"));
const { DEPOT_ART } = await import(at("lib/og/depot-art.js"));
const { CHARACTERS } = await import(at("lib/og/picture.js"));

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${String(detail).slice(0, 400)}` : ""}`); };
const ink = "#0b0f0e", paper = "#f1ead8", TURNS = ["right", "left"], CROPS = ["whole", "bust"];
const fig = (o) => figureSvgWith(outfitSvg, { who: "gorilla", ink, paper, ...o });
const slotOf = (id) => SLOTS[id.split("-")[0]] || null;

console.log("\n## 1. The call");
{
  const bad = []; let n = 0;
  for (const who of CHARACTERS.map((c) => c.id)) for (const view of FIGURE_VIEWS) for (const pose of FIGURE_POSES) for (const turn of TURNS) for (const crop of CROPS) {
    n++; let f; try { f = fig({ who, view, pose, turn, crop }); } catch (e) { bad.push(`${who} ${view} ${pose} ${turn} ${crop}: ${e.message}`); continue; }
    const [x, y, w, h] = f.box, inside = (p) => p[0] >= x - 1 && p[0] <= x + w + 1 && p[1] >= y - 1 && p[1] <= y + h + 1;
    if (!/^<svg[^>]* viewBox="/.test(f.svg) || !(w > 0 && h > 0)) bad.push(`${who} ${view} ${turn} ${crop}: no drawing or no box`);
    else if (crop === "whole" && !(inside(f.points.head) && inside(f.points.hand) && inside(f.points.feet))) bad.push(`${who} ${view} ${pose} ${turn}: a point lies outside the box`);
    else if (crop === "bust" && !inside(f.points.head)) bad.push(`${who} ${view} ${turn} bust: the head's middle lies outside the box`);
  }
  chk(!bad.length && n === CHARACTERS.length * FIGURE_VIEWS.length * FIGURE_POSES.length * 4, `every character, view, pose, turn and crop gives a drawing, a box and its points (${n})`, bad.slice(0, 4).join("; "));
}

/* What a picture can wear: the items whose files draw on the head. */
const ITEMS = readdirSync(join(ROOT, "lib/og/depot-items")).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3)).filter((id) => DEPOT_ART[id] && ["gear", "look", "frame"].includes(DEPOT_ART[id].kind) && (!DEPOT_ART[id].fits || DEPOT_ART[id].fits.includes("gorilla")));
const marked = (svg, id) => svg.includes(`data-gear="${id}"`) || svg.includes(`data-look="${id}"`);

console.log("\n## 2. Every item, in every view");
{
  const missing = [], shown = [];
  for (const id of ITEMS) for (const view of FIGURE_VIEWS) for (const turn of TURNS) {
    const f = fig({ view, turn, worn: [id] }), hidden = view === "back" && slotOf(id) && slotOf(id).on === "chest";
    if (hidden ? marked(f.svg, id) : !marked(f.svg, id)) (hidden ? shown : missing).push(`${id} ${view} ${turn}`);
  }
  chk(ITEMS.length >= 60 && !missing.length, `${ITEMS.length} items are each in the drawing from a side, the front and behind, turned either way`, missing.slice(0, 6).join("; "));
  chk(!shown.length, "what hangs on the chest is hidden from behind, and only that", shown.slice(0, 6).join("; "));
}

console.log("\n## 3. A flag keeps its hand");
{
  const flags = [...ITEMS.filter((id) => id.startsWith("flag-")), "flag-cc-fr", "flag-cc-jp"], bad = [];
  for (const id of flags) for (const view of FIGURE_VIEWS) { const l = fig({ view, turn: "left", worn: [id] }).svg, r = fig({ view, turn: "right", worn: [id] }).svg; if (!/data-unmirrored/.test(l) || /data-unmirrored/.test(r)) bad.push(`${id} ${view}`); }
  chk(flags.length >= 3 && !bad.length, `${flags.length} flags, a country's among them, are not mirrored when the figure turns left`, bad.slice(0, 6).join("; "));
}

console.log("\n## 4. Nothing outside its box");
{
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 900, height: 700 } }), out = [];
  const jobs = []; for (const id of ITEMS) for (const view of FIGURE_VIEWS) for (const turn of TURNS) for (const crop of CROPS) { if (view === "back" && slotOf(id) && slotOf(id).on === "chest") continue; jobs.push({ id, view, turn, crop }); }
  /* And pulling, upright and leaning as far as it goes. */
  for (const id of ITEMS) for (const turn of TURNS) for (const lean of [0, MOST_LEAN]) jobs.push({ id, view: "side", pose: "pull", lean, turn, crop: "whole" });
  for (let i = 0; i < jobs.length; i += 120) {
    const part = jobs.slice(i, i + 120);
    await page.setContent(`<body style="margin:0">${part.map((j) => `<div data-job="${j.id} ${j.view}${j.pose ? ` pull ${j.lean}` : ""} ${j.turn} ${j.crop}" style="display:inline-block;width:160px;overflow:visible">${fig({ ...j, worn: [j.id], size: 160 }).svg}</div>`).join("")}</body>`);
    out.push(...await page.evaluate(() => [...document.querySelectorAll("[data-job]")].flatMap((d) => { const svg = d.querySelector("svg"), box = svg.getBoundingClientRect(), id = d.dataset.job.split(" ")[0], crop = d.dataset.job.endsWith("bust"); /* A piece's room is what it paints: its shapes, leaving out what only cuts or fills another (a mask, a clip, a pattern) and what is itself cut by one. */
      const room = (g) => { let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity; for (const e of g.querySelectorAll("path, rect, circle, ellipse, polygon, polyline, line, use")) { if (e.closest("defs, mask, clipPath, pattern, symbol")) continue; let cut = false; for (let q = e; q && q !== g.parentNode; q = q.parentNode) if (q.getAttribute && (q.getAttribute("clip-path") || q.getAttribute("mask"))) cut = true; if (cut) continue; const k = e.getBoundingClientRect(); if (k.width < 0.01 && k.height < 0.01) continue; l = Math.min(l, k.left); t = Math.min(t, k.top); r = Math.max(r, k.right); b = Math.max(b, k.bottom); } return l === Infinity ? g.getBoundingClientRect() : { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }; };
      return [...svg.querySelectorAll(`[data-gear="${id}"], [data-look="${id}"]`)].map((g) => { const r = room(g), over = Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom); return { job: d.dataset.job, over: Math.round(over), crop, empty: r.width < 1 || r.height < 1 }; }); })));
  }
  await browser.close();
  /* Whole or as a head and shoulders, the box holds all of what is worn. */
  const whole = out.filter((o) => o.over > 2), empty = out.filter((o) => o.empty);
  chk(out.length >= ITEMS.length * 8 && !whole.length, `whole or as a head and shoulders, no worn piece reaches outside the figure's box (${out.length} drawings looked at)`, whole.slice(0, 6).map((o) => `${o.job} by ${o.over}`).join("; "));
  chk(!empty.length, "and each piece has a size where it is drawn", empty.slice(0, 6).map((o) => o.job).join("; "));
}

console.log("\n## 5. The head alone");
{
  const bad = []; for (const view of FIGURE_VIEWS) for (const crop of CROPS) { const f = fig({ view, crop, body: false, worn: ["head-boonie", "back-rucksack"] }).svg; if (/data-part="(body|keyboard|shoulder)"/.test(f.replace(/<clipPath[\s\S]*?<\/clipPath>/g, "").replace(/<g clip-path[\s\S]*$/, "")) || !marked(f, "head-boonie") || !marked(f, "back-rucksack")) bad.push(`${view} ${crop}`); }
  chk(!bad.length, "with body: false there is the head and what is worn, and no torso, limb or board", bad.join("; "));
}

console.log("\n## 6. Small, it wears nothing");
{
  const small = fig({ view: "front", crop: "bust", size: 20, plainBelow: 32, worn: ["head-boonie"] }).svg, large = fig({ view: "front", crop: "bust", size: 44, plainBelow: 32, worn: ["head-boonie"] }).svg, off = fig({ view: "front", show: false, worn: ["head-boonie"] }).svg;
  chk(!marked(small, "head-boonie") && marked(large, "head-boonie") && !marked(off, "head-boonie"), "under plainBelow, or with show off, nothing worn is drawn; over it, it is");
}

console.log("\n## 7. Pulling");
{
  /* A drawing's parts and their places, leaving out the ids a head makes afresh each time. */
  const parts = (svg) => (svg.match(/data-part="[^"]+"|transform="[^"]+"| d="[^"]{0,40}/g) || []).join("|");
  const bad = [], furs = new Set();
  for (const who of CHARACTERS.map((c) => c.id)) for (const turn of TURNS) {
    const up = fig({ who, pose: "pull", lean: 0, turn }), back = fig({ who, pose: "pull", lean: MOST_LEAN, turn }), over = fig({ who, pose: "pull", lean: 90, turn });
    const dir = turn === "left" ? -1 : 1, fur = (up.svg.match(/data-part="body" fill="([^"]+)"/) || [])[1];
    furs.add(fur);
    if (!up.points.hands || !back.points.hands) { bad.push(`${who} ${turn}: no hands`); continue; }
    if (String(up.points.feet) !== String(back.points.feet)) bad.push(`${who} ${turn}: the feet move with the lean`);
    if (!((up.points.hands[0] - back.points.hands[0]) * dir > 40 && (up.points.head[0] - back.points.head[0]) * dir > 60)) bad.push(`${who} ${turn}: the hands and head do not move back with the lean`);
    if (String(over.points.hands) !== String(back.points.hands) || parts(over.svg) !== parts(back.svg)) bad.push(`${who} ${turn}: a lean past the most is not held to it`);
    if (!/data-part="keyboard"/.test(up.svg) || !/data-part="upper"/.test(up.svg)) bad.push(`${who} ${turn}: not the pulling body`);
    if ((who.startsWith("orangutan")) !== (fur === "#B0521F")) bad.push(`${who}: the wrong fur`);
  }
  chk(!bad.length && furs.size === 2, `every character pulls from a side in its own fur, with its board on its back; the feet stay, and the hands and head go back with the lean, up to ${MOST_LEAN} degrees`, bad.slice(0, 5).join("; "));
  const missing = ITEMS.filter((id) => !marked(fig({ pose: "pull", lean: 20, worn: [id] }).svg, id));
  chk(!missing.length, "every item is in the drawing of a figure that pulls", missing.slice(0, 6).join("; "));
  const still = parts(fig({ view: "front", pose: "pull" }).svg) === parts(fig({ view: "front", pose: "sit" }).svg) && parts(fig({ pose: "pull", crop: "bust" }).svg) === parts(fig({ pose: "sit", crop: "bust" }).svg) && parts(fig({ pose: "pull" }).svg) !== parts(fig({ pose: "sit" }).svg);
  chk(still, "pulling is a side's whole figure: from the front, or as a head and shoulders, it is the figure as it was");
}

console.log("\n## 8. With no frame, the figure as it was");
{
  /* Every figure drawn without a frame is pinned as it stood before the
     frame came (scripts/lib/figure-pins.json), with the ids a head makes
     afresh on each call set aside. FIGURE_PINS_WRITE=1 writes the file; it
     is written only when a change to today's figures is meant. */
  const { createHash } = await import("node:crypto"), fs = await import("node:fs");
  const plain = (svg) => svg.replace(/id="[^"]*"/g, "").replace(/url\(#[^)]*\)/g, "").replace(/href="#[^"]*"/g, "");
  const file = join(ROOT, "scripts/lib/figure-pins.json"), now = {};
  for (const who of CHARACTERS.map((c) => c.id)) for (const view of FIGURE_VIEWS) for (const pose of FIGURE_POSES) for (const turn of TURNS) for (const crop of CROPS) for (const worn of [[], ["head-cap", "back-rucksack", "neck-tags"]]) for (const lean of pose === "pull" && view === "side" && crop === "whole" ? [0, 20, MOST_LEAN] : [0]) {
    const f = fig({ who, view, pose, turn, crop, worn, lean, lit: "#ffb45e" });
    now[[who, view, pose, turn, crop, worn.length, lean].join(" ")] = createHash("sha256").update(plain(f.svg) + JSON.stringify([f.box, f.points])).digest("hex").slice(0, 16);
  }
  if (process.env.FIGURE_PINS_WRITE === "1") { fs.writeFileSync(file, JSON.stringify(now, null, 0).replace(/","/g, '",\n"') + "\n"); console.log("  wrote scripts/lib/figure-pins.json"); }
  const kept = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {}, moved = Object.keys(now).filter((k) => kept[k] !== now[k]);
  chk(Object.keys(kept).length === Object.keys(now).length && !moved.length, `every figure with no frame draws as it was pinned (${Object.keys(now).length})`, moved.slice(0, 5).join("; "));
  const bare = fig({ view: "front", body: false, frame: "b1:boulder:kkkkk:moss:-:-:proud" }), bust = fig({ view: "front", crop: "bust", frame: "" }), side = fig({ view: "side", frame: "" }), back = fig({ view: "back", frame: "" });
  chk(!/data-frame/.test(bare.svg) && plain(bare.svg) === plain(fig({ view: "front", body: false }).svg) && !/data-frame/.test(bust.svg + side.svg + back.svg) && fig({ view: "front", frame: null }).grow === undefined, "with a frame given, the head alone is the head alone still, and a bust, a side, and a back are as they were");
}

console.log("\n## 9. A person's own body, in its frame");
{
  /* The frame is one box for every body, so a game never reads the body:
     the feet stand on one spot, the box is the same, and everything drawn,
     with the tallest things worn, lies inside it. Looked at as pictures. */
  const { BUILD_IDS, KINDS, STANCE3, SLIDERS } = await import(at("lib/og/body.js")), { bodyId } = await import(at("lib/og/body-record.js")), { FRAME_BOX, FRAME_GROW } = await import(at("lib/og/figure.js"));
  const names = Object.keys(SLIDERS), shapes = [{}, Object.fromEntries(names.map((n) => [n, -1])), Object.fromEntries(names.map((n) => [n, 1])), { height: 1 }, { shoulders: 1 }, { belly: 1 }, { arms: 1 }];
  const TALL = ["head-jungle", "back-antenna-pennant", "back-batwings", "flag-quills"].filter((i) => DEPOT_ART[i]);
  const jobs = [], odd = [];
  for (const who of Object.keys(KINDS)) for (const b of BUILD_IDS) for (const st of Object.keys(STANCE3)) for (const sh of shapes) for (const pose of ["sit", "throw"]) for (const turn of pose === "throw" ? TURNS : ["right"]) {
    const frame = bodyId({ build: b, stance: st, shape: sh, hair: "shaggy", own: KINDS[who].hair ? "longest" : "" });
    const f = fig({ who, view: "front", pose, turn, frame, worn: TALL, size: 160 });
    if (f.box.join() !== FRAME_BOX.join() || f.points.feet.join() !== "0,0" || f.grow !== FRAME_GROW || !/ data-frame=""/.test(f.svg)) odd.push(`${who} ${b} ${st} ${pose} ${turn}`);
    const [x, y, w, h] = f.box, inside = (p) => p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + h;
    if (!inside(f.points.head) || !inside(f.points.hand)) odd.push(`${who} ${b} ${st} ${pose} ${turn}: a point outside the frame`);
    jobs.push({ k: `${who} ${b} ${st} ${pose} ${turn} ${Object.keys(sh).join("") || "plain"}`, svg: f.svg });
    /* The same figure cut to its own room, as a game keeps it. */
    const [qx, qy, qw, qh] = f.fit || [];
    if (!(qw > 0 && qh > 0) || Math.abs(qx + qw / 2) > 0.01 || Math.abs(qy + qh - (y + h)) > 0.01 || qx < x || qy < y) odd.push(`${who} ${b} ${st} ${pose} ${turn}: its own room is not even about the feet, down to the frame's foot, and inside the frame`);
    else jobs.push({ k: `cut: ${who} ${b} ${st} ${pose} ${turn} ${Object.keys(sh).join("") || "plain"}`, svg: f.svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${qx} ${qy} ${qw} ${qh}" width="${Math.round((160 * qw) / qh)}" height="160"`) });
  }
  chk(!odd.length, `every body has the one frame, its feet on the one spot, and its points inside (${jobs.length})`, odd.slice(0, 4).join("; "));
  const mirror = fig({ view: "front", pose: "throw", turn: "left", frame: "" }), right = fig({ view: "front", pose: "throw", frame: "" });
  chk(mirror.points.hand[0] === -right.points.hand[0] && mirror.points.hand[1] === right.points.hand[1] && mirror.points.head[0] === -right.points.head[0], "turned left, the body and its points are mirrored about the feet");
  /* A flag keeps its hand in a frame too; a game that asks for nothing worn gets nothing worn; and the stage's light is one rim on the side it stands. */
  const flags = Object.keys(DEPOT_ART).filter((i) => slotOf(i) && slotOf(i).keepsItsHand).slice(0, 6), fl = flags.filter((id) => !/data-unmirrored/.test(fig({ view: "front", frame: "", turn: "left", worn: [id] }).svg) || /data-unmirrored/.test(fig({ view: "front", frame: "", turn: "right", worn: [id] }).svg));
  chk(flags.length > 0 && !fl.length, `turned left in a frame, a flag is mirrored back and marked, and turned right it is not (${flags.length})`, fl.join(" "));
  const bareOf = fig({ view: "front", frame: "", worn: ["head-cap", "back-rucksack"], show: false }).svg, small = fig({ view: "front", frame: "", worn: ["head-cap"], size: 30, plainBelow: 40 }).svg, dressed = fig({ view: "front", frame: "", worn: ["head-cap", "back-rucksack"] }).svg;
  chk(!/data-gear="(head-cap|back-rucksack)/.test(bareOf) && !/data-gear="head-cap/.test(small) && /data-gear="head-cap/.test(dressed) && /data-gear="back-rucksack/.test(dressed), "a framed figure wears what the figure's own rules say: nothing where a game shows nothing, nothing when small, all of it otherwise");
  const lr = fig({ view: "front", frame: "", lit: "#ffe7a6", litFrom: "right" }).svg, ll = fig({ view: "front", frame: "", lit: "#ffe7a6", litFrom: "left", turn: "left" }).svg, dx = (v) => Number((/<feOffset[^>]* dx="([-\d.]+)"/.exec(v) || [])[1]);
  chk(dx(lr) < 0 && dx(ll) > 0 && (lr.match(/<filter id="fl/g) || []).length === 1 && !/<filter id="fl/.test(fig({ view: "front", frame: "" }).svg) && ll.indexOf('<g filter="url(#fl') < ll.indexOf('transform="scale(-1 1)"'), "the stage's light is one rim along the outline on the side the light stands, whichever way the figure is turned, and none where no light is given");
  /* A framed figure is mostly room, and says how much taller to draw it: every file that asks for a frame must read that number. */
  { const fs = await import("node:fs"), dir = join(ROOT, "src/assets/js/games"), deaf = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) walk(f); else if (f.endsWith(".js")) { const t = fs.readFileSync(f, "utf8"); /* A file may only name the option and hand it to its own stage file, which makes the figure and reads its size (games/fire.js and fire-stage.js). */ const stage = f.replace(/\.js$/, "-stage.js"), reads = /\.grow\b/.test(t) || (fs.existsSync(stage) && /\.grow\b/.test(fs.readFileSync(stage, "utf8"))); if (/\bframe: true\b|\{ frame: |, frame, dark/.test(t) && !/own-figure\.js$/.test(f) && !reads) deaf.push(f.slice(dir.length + 1)); if (/FRAME_BOX|FRAME_GROW/.test(t)) deaf.push(`${f.slice(dir.length + 1)} copies the frame's numbers`); } } };
    walk(dir);
    chk(!deaf.length && /\.grow\b/.test(fs.readFileSync(join(dir, "word/me.js"), "utf8")) && /\.grow\b/.test(fs.readFileSync(join(dir, "scenery/flight.js"), "utf8")), "every game file that asks for a frame reads how much taller to draw it from the figure, and none copies the frame's numbers", deaf.join(" ")); }
  const browser = await chromium.launch(), page = await browser.newPage();
  const look = (list) => page.evaluate(async (list) => {
    const out = [];
    for (const j of list) {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(j.svg); });
      const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height, on = (x, y) => d[(y * w + x) * 4 + 3] > 60; let n = 0;
      for (let x = 0; x < w; x++) { if (on(x, 0) || on(x, h - 1)) n++; } for (let y = 0; y < h; y++) { if (on(0, y) || on(w - 1, y)) n++; }
      if (n) out.push(`${j.k} (${n})`);
    }
    return out;
  }, list);
  const cut = []; for (let i = 0; i < jobs.length; i += 150) cut.push(...(await look(jobs.slice(i, i + 150))));
  await browser.close();
  chk(!cut.length, "nothing drawn, with the tallest things worn, touches the edge of the frame", `${cut.length}: ${cut.slice(0, 5).join("; ")}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
