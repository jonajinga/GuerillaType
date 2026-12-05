/* The headquarters page: the whole house and its yard, each one SVG; a gorilla and a dog that walk anywhere, use what is
   there and play; light switches worked by walking to them; three times of day; a focus option; the house from outside.
   route.mjs (pasted above this script) finds the way; CFG holds each view's drawing and plan, the yard's plan, the poses.
   The scene (house or yard) is one Tab stop: arrow keys move the gorilla one square, Enter uses what it faces. */
(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* the data (four views, the poses, the outside) travels gzipped, as base64, and is opened here with the browser's own gunzip */
  const CFG = JSON.parse(await new Response(new Blob([Uint8Array.from(atob($("#cfg").textContent.trim()), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  const ids = CFG.roomIds, S = CFG.S, OS = CFG.OS, COS = 0.8660254037844386, W = 5, D = 4, YP = CFG.yard.plan, BODY = CFG.body;
  const st = { view: 0, time: "day", dark: false, focus: true, outside: false, mute: false, reduce: matchMedia("(prefers-reduced-motion: reduce)").matches, on: new Set(), room: "main", task: "main", pos: [0, 0], mir: false, pose: "type0", state: "task", quick: false, dog: [0, 0], dogMir: false, dogZ: 0, dogPose: "lie", gz: 0, gafter: null, dogAfter: null, ctx: null,
    gsc: "in", dsc: "in", porch: false, flag: true, dr: 0, book: true, life: true, aim: false, bowls: false, wet: false, cel: false, jarOut: false, best: 72, face: [1, 0], busy: false, idleSince: performance.now(), lifeMs: 20000, tok: 0, dtok: 0, custom: {}, dogRoom: "main", yfocus: true };
  const svg = $("#house"), yard = $("#yard"), stage = $("#stage"), say$ = $("#say");
  const EV = []; const ev = (k, v) => { EV.push({ k, ...v }); if (EV.length > 6000) EV.shift(); };
  const rotp = (x, y, v) => { switch (v & 3) { case 0: return [x, y]; case 1: return [D - y, x]; case 2: return [W - x, D - y]; default: return [y, W - x]; } };
  const scn = () => (st.outside ? "out" : st.cel ? "cel" : "in"), VW = (sc = scn()) => (sc === "out" ? 0 : st.view), SC = (sc = scn()) => (sc === "out" ? OS : S);
  const PJ = (x, y, z = 0, sc = scn()) => { const [rx, ry] = rotp(x, y, VW(sc)), s = SC(sc); return [(rx - ry) * s * COS, (rx + ry) * s * 0.5 - z * s]; };
  const pj = (x, y, z = 0, v = st.view) => { const [rx, ry] = rotp(x, y, v); return [(rx - ry) * S * COS, (rx + ry) * S * 0.5 - z * S]; };
  const ZFL = CFG.cellar.zf;
  const unPJ = (X, Y, sc = scn()) => { if (sc === "cel") Y += ZFL * S; const s = SC(sc), a = X / (s * COS), b = (2 * Y) / s, rx = (a + b) / 2, ry = (b - a) / 2; switch (VW(sc) & 3) { case 0: return [rx, ry]; case 1: return [ry, D - rx]; case 2: return [W - rx, D - ry]; default: return [W - ry, rx]; } };
  /* the height of the ground under a walker: s is where its feet are drawn (a smooth ramp on steps), b the stepped height its box stands on.
     The deck's two steps and the cellar's stair; everywhere else the floor of the scene (the cellar's floor is CZ below the house's). */
  const DK = CFG.deck, ST = CFG.cellar.stair, CZ = CFG.cellar.cz;
  const ramp = (knots, y) => { if (y <= knots[0][0]) return knots[0][1]; for (let i = 1; i < knots.length; i++) if (y <= knots[i][0]) { const [a, za] = knots[i - 1], [b, zb] = knots[i]; return za + ((zb - za) * (y - a)) / (b - a); } return knots[knots.length - 1][1]; };
  function ground(sc, x, y) {
    if (sc === "out") return { s: 0, b: 0 };
    if (sc === "cel") {
      if (x < ST.x0 - 0.02 || x > ST.x1 + 0.02 || y < ST.bot) return { s: -CZ, b: -CZ };
      if (y >= ST.top) return { s: 0, b: 0 };
      const k = Math.min(ST.n - 1, Math.floor((ST.top - y) / ST.run)), c = (i) => ST.top - ST.run * (i + 0.5), tt = (i) => -ST.rise * (i + 1);
      const knots = [[ST.bot, -CZ], ...Array.from({ length: ST.n }, (_, i) => [c(ST.n - 1 - i), tt(ST.n - 1 - i)]), [ST.top, 0]];
      return { s: ramp(knots, y), b: tt(k) };
    }
    if (x < DK.x0 - 0.05 || x > DK.x1 + 0.05 || y <= DK.stepY0 - 0.1) return { s: 0, b: 0 };
    if (x >= DK.sx0 - 0.02 && x <= DK.sx1 + 0.02) {
      const tops = DK.treads, run = DK.run, knots = [[DK.stepY0 - 0.1, 0], ...tops.map((z, i) => [DK.stepY0 + run * (i + 0.5), z]), [DK.stepY0 + run * tops.length, -DK.drop]];
      const k = y < DK.stepY0 ? -1 : Math.floor((y - DK.stepY0) / run);
      return { s: ramp(knots, y), b: k < 0 ? 0 : k < tops.length ? tops[k] : -DK.drop };
    }
    return y > DK.y1 + 0.02 ? { s: -DK.drop, b: -DK.drop } : { s: 0, b: 0 };
  }
  const V = () => CFG.views[st.view], plan = () => V().plan, cplan = () => V().cellar.plan;
  /* a task's plan: the cellar's own, or a room's */
  const tp = (task) => (task === "cellar" ? cplan().tasks.cellar : plan().tasks[task]);
  const roomOf = (x, y) => ids.find((id) => { const r = CFG.rooms[id]; return x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1; }) || ids.find((id) => { const r = CFG.rooms[id]; return x > r.x0 - 0.3 && x < r.x1 + 0.3 && y > r.y0 - 0.3 && y < r.y1 + 0.3; }) || st.room;
  const routers = {};
  const routerFor = (sc = scn()) => (sc === "out" ? routers.out || (routers.out = makeRouter({ rooms: YP.rooms, doors: [], obstacles: YP.obstacles })) : sc === "cel" ? routers["cel" + st.view] || (routers["cel" + st.view] = makeRouter({ rooms: { cellar: CFG.cellar.room }, doors: [], obstacles: cplan().obstacles })) : routers["in" + st.view] || (routers["in" + st.view] = makeRouter({ rooms: CFG.rooms, doors: CFG.doors, obstacles: plan().obstacles })));
  const getRouter = () => routerFor("in");
  const obstaclesOf = (sc = scn()) => (sc === "out" ? YP.obstacles : sc === "cel" ? cplan().obstacles : plan().obstacles);
  const SORT_R = { g: 0.25, d: 0.17 }, GH = 1.5, DH = 0.5, FOOT = 0.04;
  const quick = () => st.quick || st.reduce;
  const sleep = (ms) => (quick() ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const fmt = (v) => +v.toFixed(3);

  /* ---- announcements: a polite live region, in plain words ---- */
  let sayN = 0;
  const say = (t) => { sayN++; say$.textContent = t + (sayN % 2 ? "" : "​"); ev("say", { t }); };

  /* ---- sound: only after a press ---- */
  const blip = (f, d = 0.06, g = 0.05, type = "triangle") => { if (st.mute || !st.ctx) return; const c = st.ctx, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = g; a.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d); o.connect(a); a.connect(c.destination); o.start(); o.stop(c.currentTime + d); };
  const wake = () => { if (!st.ctx) { try { st.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { st.ctx = null; } } };

  /* ---- the two figures: one record each, drawn in whichever scene they are in ---- */
  const A = {
    g: { who: "g", r: BODY.gorilla, rs: SORT_R.g, h: GH, get x() { return st.pos[0]; }, get y() { return st.pos[1]; }, set xy(p) { st.pos = p; }, get mir() { return st.mir; }, set mir(v) { st.mir = v; }, get z() { return st.gz; }, get after() { return st.gafter; }, get pose() { return st.pose; }, get sc() { return st.gsc; }, set sc(v) { st.gsc = v; }, set$: (n) => (st.pose = n), ids: ["mGor", "yGor", "cGor"], dict: () => CFG.poses },
    d: { who: "d", r: BODY.dog, rs: SORT_R.d, h: DH, get x() { return st.dog[0]; }, get y() { return st.dog[1]; }, set xy(p) { st.dog = p; }, get mir() { return st.dogMir; }, set mir(v) { st.dogMir = v; }, get z() { return st.dogZ; }, get after() { return st.dogAfter; }, get pose() { return st.dogPose; }, get sc() { return st.dsc; }, set sc(v) { st.dsc = v; }, set$: (n) => (st.dogPose = n), ids: ["mDog", "yDog", "cDog"], dict: () => CFG.dogs },
  };
  const tokOf = (w) => (w === "g" ? st.tok : st.dtok), live = (w, t) => tokOf(w) === t;
  const elOf = (w) => $("#" + A[w].ids[{ in: 0, out: 1, cel: 2 }[A[w].sc]], A[w].sc === "out" ? yard : svg);
  /* the dog with the ball in its mouth: every standing, sitting or running frame is its ball frame while it carries the ball */
  const CARRY = { stand: "standB", sit: "standB", runA: "runAb", runB: "runBb", runC: "runCb", runD: "runDb" };
  const setPose = (w, name) => {
    if (w === "d" && st.carry && CARRY[name]) name = CARRY[name];
    const a = A[w]; if (a.pose !== name) ev("pose", { w, name }); a.set$(name); const e = elOf(w), m = e && $(".mir", e);
    if (m && m._pose !== name) { m._pose = name; m._bb = null; m._inkRel = null; m._ink = null; m.innerHTML = `<g class="lw">${a.dict()[name] || st.custom[name] || ""}</g>`; fitLie(w, m); seeSoon(); }
  };
  const setP = (name) => setPose("g", name), setD = (name) => setPose("d", name);
  /* the lying gorilla on the bed: the pose is drawn level; shear it along the bed's long side and scale it to the mattress */
  function fitLie(w, m) {
    if (w !== "g" || A.g.sc !== "in" || A.g.pose !== "lie") return;
    const g = $(".lw", m), bed = plan().obstacles.find((o) => o.id === "bed"); if (!g || !bed) return;
    const alongX = bed.x1 - bed.x0 > bed.y1 - bed.y0, len = alongX ? bed.x1 - bed.x0 : bed.y1 - bed.y0;
    const [ox, oy] = pj(0, 0, 0), [ax, ay] = alongX ? pj(1, 0, 0) : pj(0, 1, 0); let ux = ax - ox, uy = ay - oy; if (ux < 0) { ux = -ux; uy = -uy; }
    let bb; try { bb = g.getBBox(); } catch (e) { return; } if (!bb.width) return;
    const s = uy / ux, k = Math.min(1.2, (len * ux * 0.8) / bb.width), e2 = -k * (bb.x + bb.width / 2);
    g.setAttribute("transform", `matrix(${fmt(k)} ${fmt(s * k)} 0 1 ${fmt(e2)} ${fmt(s * e2)})`);
  }
  /* ---- the painter's order: a figure goes among the things of its scene by the kit's box tests ---- */
  const E6 = 1e-6;
  const rbb = (b) => { const v = VW(), p = [rotp(b[0], b[1], v), rotp(b[3], b[4], v)]; return [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), b[2], Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1]), b[5]]; };
  const behind = (a, b) => a[3] <= b[0] + E6 || a[4] <= b[1] + E6 || a[5] <= b[2] + E6;
  const sx = (q) => [(q[0] - q[4]) * COS, (q[3] - q[1]) * COS], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]];
  const ov2 = (p, q) => p[0] < q[1] - E6 && q[0] < p[1] - E6;
  const shadowsMeet = (a, b) => ov2(sx(a), sx(b)) && ov2(sy(a), sy(b));
  const piecesOf = (g) => g._pb || (g._pb = g.getAttribute("data-bb").split(";").map((t) => t.trim().split(" ").map(Number)));
  const thingsOf = () => $(".l-things", st.outside ? yard : svg);
  const rel = (pa, pb) => { let ab = false, ba = false; for (const p of pa) for (const q of pb) { if (!shadowsMeet(p, q)) continue; const x = behind(p, q), y = behind(q, p); if (x && !y) ab = true; else if (y && !x) ba = true; } return ab && !ba ? 1 : ba && !ab ? -1 : 0; };
  function sortSprite(el, x, y, r, h, z0, after) {
    const things = thingsOf(), me = rbb([x - r, y - r, z0, x + r, y + r, h]), kids = [...things.children].filter((g) => g !== el && g.hasAttribute("data-bb"));
    const need = [], need2 = []; let lastAfter = -1, firstBefore = 1e9;
    kids.forEach((g, i) => { for (const p of piecesOf(g)) { const q = rbb(p); if (!shadowsMeet(me, q)) continue; const ab = behind(me, q), ba = behind(q, me); if (ab && !ba) { firstBefore = Math.min(firstBefore, i); need2.push(i); } else if (ba && !ab) { lastAfter = Math.max(lastAfter, i); need.push(i); } } });
    let at = lastAfter + 1;
    if (after) { const t = $(`[data-id="${after}"]`, things), ti = kids.indexOf(t); if (ti >= 0) { at = Math.max(at, ti + 1); need.push(ti); } }
    if (at <= firstBefore) { if (at >= kids.length) things.appendChild(el); else things.insertBefore(el, kids[at]); return; }
    const n = kids.length, P = kids.map((g) => piecesOf(g).map(rbb)), out = Array.from({ length: n + 1 }, () => []), indeg = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const rr = rel(P[i], P[j]); if (rr > 0) { out[i].push(j); indeg[j]++; } else if (rr < 0) { out[j].push(i); indeg[i]++; } }
    for (const i of new Set(need)) { out[i].push(n); indeg[n]++; }
    for (const j of new Set(need2)) { out[n].push(j); indeg[j]++; }
    const key = (i) => (i === n ? at - 0.5 : i), done = new Array(n + 1).fill(false), res = [];
    while (res.length <= n) {
      let best = -1;
      for (let i = 0; i <= n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || key(i) < key(best))) best = i;
      if (best < 0) for (let i = 0; i <= n; i++) if (!done[i] && (best < 0 || key(i) < key(best))) best = i;
      done[best] = true; res.push(best); for (const j of out[best]) indeg[j]--;
    }
    for (const i of res) things.appendChild(i === n ? el : kids[i]);
  }
  /* on a stair the figure leans with the slope: by how far the stair's line on the screen turns from the flat ground's, along the line's own direction (at most 24 degrees) */
  function slope(sc, x, y) {
    const g0 = ground(sc, x, y), g1 = ground(sc, x, y + 0.1); if (Math.abs(g1.s - g0.s) < 1e-4) return 0;
    const f = [PJ(x, y + 0.1, 0, sc)[0] - PJ(x, y, 0, sc)[0], PJ(x, y + 0.1, 0, sc)[1] - PJ(x, y, 0, sc)[1]], r = [f[0], f[1] - (g1.s - g0.s) * SC(sc)];
    let d = (Math.atan2(r[1], r[0]) - Math.atan2(f[1], f[0])) * 57.2958; while (d > 90) d -= 180; while (d < -90) d += 180;
    return Math.max(-24, Math.min(24, d * 0.55));
  }
  /* ---- seeing through what stands in front: a thing drawn after a figure (so in front of it) whose drawn box covers SEE_MIN of the figure's box fades
     (the class see, opacity .3, 200 ms; at once with reduced motion). Only the things after the figure in its scene's list are tested, each by the
     screen boxes of its pieces (cached for the view), at most once a frame, and only when a figure has moved or changed pose. ---- */
  const SEE_MIN = 0.25, SEE_PART = 0.1;   // a part of a tall thin thing fades from a tenth, a whole thing from a quarter
  /* what a figure sits on, lies on or uses stays solid: the task's seat and every thing that goes to the same task (the desk, the stool, the bed, the keg),
     the thing visited, the dog's bed. Named by data-id in st.using (cleared when a new action begins). */
  const usingSet = () => { const s = new Set(st.using || []); if (st.gafter) s.add(st.gafter); if (st.dogAfter) s.add(st.dogAfter); return s; };
  const usingTask = (task) => { const s = new Set(), t = tp(task); if (t && t.after) s.add(t.after); for (const [id, u] of Object.entries(CFG.useMap)) if (u.act === "task" && u.arg === task) s.add(id); return s; };
  const usingName = (map, name) => new Set(Object.entries(map).filter(([, u]) => u.name === name).map(([id]) => id));
  let seeQ = false, seeSet = new Set(), seeRuns = 0;
  const seeSoon = () => { if (!seeQ) { seeQ = true; requestAnimationFrame(seeRun); } };
  const sRects = (g) => {
    const k = VW() + "|" + scn(); if (g._sr && g._sr.k === k) return g._sr;
    const s = SC(), fb = g.getAttribute("data-fb"), bbs = fb ? fb.split(";").map((t) => t.trim().split(" ").map(Number)) : piecesOf(g), r = bbs.map((p) => { const q = rbb(p), a = sx(q), b = sy(q); return [a[0] * s, b[0] * s, a[1] * s, b[1] * s]; });
    return (g._sr = { k, r, u: [Math.min(...r.map((q) => q[0])), Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[2])), Math.max(...r.map((q) => q[3]))] });
  };
  /* the figure's drawn box on the screen: its pose's own bounds (measured once for each pose) moved to where it stands */
  function figBox(w, e) {
    const m = $(".mir", e); if (!m) return null;
    if (!m._bb) { try { const b = m.getBBox(); m._bb = b.width ? [b.x, b.y, b.x + b.width, b.y + b.height] : null; } catch (er) { m._bb = null; } }
    const b = m._bb, at = e._at; if (!b || !at) return null;
    const x0 = A[w].mir ? -b[2] : b[0], x1 = A[w].mir ? -b[0] : b[2], k = at[2], c = Math.cos((at[3] * Math.PI) / 180), s = Math.sin((at[3] * Math.PI) / 180);
    const xs = [], ys = []; for (const [px, py] of [[x0, b[1]], [x1, b[1]], [x0, b[3]], [x1, b[3]]]) { xs.push(at[0] + (px * c - py * s) * k); ys.push(at[1] + (px * s + py * c) * k); }
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  /* where a figure is really drawn inside its box: sample points of the box that fall inside the bounds of the pose's smaller parts (a part under a third of the box; the
     outline that wraps the whole figure is left out), so a thing that only crosses an empty corner of the box does not count as covering the figure */
  function inkPts(w, e, b) {
    const m = $(".mir", e); if (!m || !m._bb) return null;
    if (!m._ink) { const A0 = (m._bb[2] - m._bb[0]) * (m._bb[3] - m._bb[1]); m._ink = []; for (const c of m.querySelectorAll("path,ellipse,circle,rect")) { try { const q = c.getBBox(), m2 = c.getCTM(), mm = m.getCTM(); if (!q.width || !q.height || q.width * q.height > A0 / 3) continue; const loc = mm.inverse().multiply(m2), pp = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([x, y]) => [loc.a * x + loc.c * y + loc.e, loc.b * x + loc.d * y + loc.f]); m._ink.push([Math.min(...pp.map((t) => t[0])), Math.min(...pp.map((t) => t[1])), Math.max(...pp.map((t) => t[0])), Math.max(...pp.map((t) => t[1]))]); } catch (er) { /* skip */ } } }
    if (m._ink.length < 4) return null;
    const at = e._at, key = `${A[w].mir}|${at[2]}|${at[3].toFixed(1)}|${b[2] - b[0]}`;
    if (!m._inkRel || m._inkRel.key !== key) {
      const k = at[2], c = Math.cos((at[3] * Math.PI) / 180), s2 = Math.sin((at[3] * Math.PI) / 180), mir = A[w].mir;
      const rects = m._ink.map((r) => { const x0 = mir ? -r[2] : r[0], x1 = mir ? -r[0] : r[2], xs = [], ys = []; for (const [px, py] of [[x0, r[1]], [x1, r[1]], [x0, r[3]], [x1, r[3]]]) { xs.push((px * c - py * s2) * k); ys.push((px * s2 + py * c) * k); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });
      const rel = [], N = 22, bx = b[0] - at[0], by = b[1] - at[1], bw = b[2] - b[0], bh = b[3] - b[1]; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = bx + ((i + 0.5) / N) * bw, y = by + ((j + 0.5) / N) * bh; if (rects.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) rel.push([x, y]); }
      m._inkRel = { key, rel };   // the points relative to where the figure stands: moving it does not change them, so a pass only shifts them
    }
    const pts = m._inkRel.rel.map((t) => [t[0] + at[0], t[1] + at[1]]);
    return pts.length >= 12 ? pts : null;
  }
  const inkCover = (pts, q) => { let n = 0; for (const t of pts) if (t[0] >= q[0] && t[0] <= q[2] && t[1] >= q[1] && t[1] <= q[3]) n++; return n / pts.length; };
  function seeRun() {
    seeQ = false; seeRuns++; const own = usingSet(), want = new Set(), things = thingsOf(), mine = new Set(["g", "d"].flatMap((w) => A[w].ids));
    for (const w of ["g", "d"]) {
      const a = A[w], e = a.sc === scn() ? elOf(w) : null; if (!e || e.style.display === "none") continue;
      const b = figBox(w, e); if (!b) continue; const area = (b[2] - b[0]) * (b[3] - b[1]); if (area <= 0) continue; const ink = inkPts(w, e, b);
      for (let g = e.nextElementSibling; g; g = g.nextElementSibling) {
        if (!g.hasAttribute("data-bb") || mine.has(g.id) || g.style.display === "none" || want.has(g) || (g.dataset.id && own.has(g.dataset.id))) continue;
        /* a thing drawn in parts (a lamp, a post, a rail) fades by part: only the part that covers the figure */
        const fp = g._fp || (g._fp = [...g.children].filter((c) => c.classList && c.classList.contains("fp"))), units = fp.length ? fp : [g];
        for (const gg of units) { if (want.has(gg)) continue;
          const sr = sRects(gg), u = sr.u; if (u[0] >= b[2] || u[2] <= b[0] || u[1] >= b[3] || u[3] <= b[1]) continue;
          for (const q of sr.r) { const ox = Math.min(q[2], b[2]) - Math.max(q[0], b[0]), oy = Math.min(q[3], b[3]) - Math.max(q[1], b[1]); if (ox > 0 && oy > 0 && ox * oy >= (fp.length ? SEE_PART : SEE_MIN) * area && (!ink || inkCover(ink, q) >= (fp.length ? SEE_PART : SEE_MIN))) { want.add(gg); break; } } }
      }
    }
    /* the Deck in one-room mode: what the hall's corner and the rooms beside it draw over the deck's own patch of the screen fades too, so the deck can be seen with no figure behind the wall */
    if (st.focus && st.room === "deck" && scn() === "in") {
      const r = CFG.rooms.deck, q = rbb([r.x0, r.y0, 0, r.x1, r.y1, 1.4]), a = sx(q), b = sy(q), sc = SC(), box = [a[0] * sc, b[0] * sc, a[1] * sc, b[1] * sc], area = (box[2] - box[0]) * (box[3] - box[1]);
      let started = false;
      for (const g of things.children) {
        if (g.dataset.room === "deck") { started = true; continue; }
        if (!started || !g.hasAttribute("data-bb") || mine.has(g.id) || g.style.display === "none" || want.has(g) || (g.dataset.id && own.has(g.dataset.id))) continue;
        for (const p of sRects(g).r) { const ox = Math.min(p[2], box[2]) - Math.max(p[0], box[0]), oy = Math.min(p[3], box[3]) - Math.max(p[1], box[1]); if (ox > 0 && oy > 0 && ox * oy >= 0.05 * area) { want.add(g); break; } }
      }
    }
    for (const g of seeSet) if (!want.has(g)) { g.classList.remove("see"); }
    for (const g of want) if (!seeSet.has(g)) { g.classList.add("sg", "see"); g.style.setProperty("--seeT", st.reduce ? "0s" : ""); }
    for (const g of seeSet) if (!want.has(g)) g.style.setProperty("--seeT", st.reduce ? "0s" : "");
    seeSet = new Set([...want].filter((g) => g.isConnected));
  }
  /* draw a figure where its record says, if its scene is the one on show */
  function render(w) {
    const a = A[w]; if (a.sc !== scn()) return; const e = elOf(w); if (!e) return;
    const G = ground(a.sc, a.x, a.y), z = a.z + G.b, top = a.sc === "cel" ? Math.min(z + a.h, CFG.cellar.beamZ) : z + a.h; e._pb = null; e.style.display = ""; e.setAttribute("data-bb", [a.x - a.rs, a.y - a.rs, z + FOOT, a.x + a.rs, a.y + a.rs, top].map(fmt).join(" "));
    const [X, Y] = PJ(a.x, a.y, G.s), sl = a.sc === "out" ? 0 : slope(a.sc, a.x, a.y); e.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)})${sl ? ` rotate(${sl.toFixed(1)})` : ""}`); e._at = [X, Y, a.sc === "out" ? OS / S : 1, sl]; seeSoon(); $(".mir", e).setAttribute("transform", a.mir ? "scale(-1 1)" : "");
    sortSprite(e, a.x, a.y, a.rs, top, z + FOOT, a.after);
    if (w === "g" && st.outside) yardCam("follow");
  }
  const redraw = (w) => { const e = elOf(w); if (!e) return; $(".mir", e)._pose = null; setPose(w, A[w].pose); render(w); };
  const putGor = (x, y, o = {}) => { if (o.z !== undefined) st.gz = o.z; if (o.after !== undefined) st.gafter = o.after; A.g.xy = [x, y]; render("g"); if (!o.keep && st.gsc === "in") setRoom(roomOf(x, y)); };
  const putDog = (x, y) => { A.d.xy = [x, y]; render("d"); };
  /* the Things menu: every usable thing in the gorilla's room and in the yard, by name, each a real button (a person who does not use
     the arrow keys can pick one); rebuilt when the room, the view or the scene changes */
  let thingsSig = "";
  function refreshThings() {
    const seen = new Map();
    for (const g of $$("[data-id]", svg)) { const u = CFG.useMap[g.dataset.id]; if (!u || !g.hasAttribute("data-bb") || seen.has(u.name)) continue; const p = piecesOf(g)[0]; if ((u.place === "cel") !== st.cel) continue; if (st.cel || roomOf((p[0] + p[3]) / 2, (p[1] + p[4]) / 2) === st.room) seen.set(u.name, g.dataset.id); }
    const out = new Map(); for (const [id, u] of Object.entries(CFG.yardUseMap)) if (!out.has(u.name)) out.set(u.name, id);
    const sig = st.room + "|" + [...seen].join() + "|" + [...out].join(); if (sig === thingsSig) return; thingsSig = sig;
    const fill = (host, map, label) => { host.setAttribute("aria-label", label); host.replaceChildren(...[...map].map(([name, id]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.thingId = id; b.textContent = name.replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()); b.addEventListener("click", () => useThing(id)); return b; })); };
    fill($("#thingsIn"), seen, `In the ${CFG.roomName[st.room] ? CFG.roomName[st.room].toLowerCase() : "room"}`); fill($("#thingsOut"), out, "In the yard");
  }
  const dim = () => { refreshThings(); $$(".rm", svg).forEach((g) => g.classList.toggle("on", st.cel || g.classList.contains("rm-" + st.room))); };
  const setRoom = (r) => { if (r !== st.room) { st.room = r; dim(); syncPressed(); camTo(); } };
  /* the yard's figures are made when the yard is first shown */
  function yardSprites() {
    if ($("#yGor", yard)) return;
    const k = OS / S, mk = (id) => `<g id="${id}" transform="translate(0 0)"><g transform="scale(${fmt(k)})"><ellipse cx="${(0.06 * S).toFixed(1)}" cy="${(0.02 * S).toFixed(1)}" rx="${(0.5 * S).toFixed(1)}" ry="${(0.2 * S).toFixed(1)}" fill="var(--sx-shadow)" fill-opacity=".34"/><g class="rimwrap" filter="url(#yrim)"><g class="mir"></g></g></g></g>`;
    $(".l-things", yard).insertAdjacentHTML("beforeend", mk("yGor") + mk("yDog"));
  }

  /* ---- where a figure may stand ---- */
  const holds = (task) => [...(tp(st.task)?.hold || []), ...(tp(task)?.hold || [])];
  const routeFor = (w, from, to, held) => routerFor(A[w].sc).route(from, to, A[w].r, held);
  /* the nearest point a figure can walk to, by rings round a wanted point (blocked spots give way to the nearest reachable one) */
  function reachable(w, want, o = {}) {
    const R = routerFor(A[w].sc), from = [A[w].x, A[w].y]; let tries = 0;
    for (let r = o.min || 0; r < 5; r += 0.1) {
      const c = []; for (let k = 0; k < (r === 0 ? 1 : 24); k++) { const t = (k / 24) * 6.2832, p = [want[0] + Math.cos(t) * r, want[1] + Math.sin(t) * r]; if (R.free(p[0], p[1], A[w].r + 0.04) && (!o.room || roomOf(p[0], p[1]) === o.room)) c.push(p); }
      c.sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]));
      for (const p of c) { if (++tries > 60) return null; if (Math.hypot(p[0] - from[0], p[1] - from[1]) < 0.02 || routeFor(w, from, p, o.held)) return [fmt(p[0]), fmt(p[1])]; }
    }
    return null;
  }
  const around = (w, c, rMin, rMax, ok = () => true) => { const R = routerFor(A[w].sc); for (let r = rMin; r <= rMax; r += 0.1) for (let k = 0; k < 24; k++) { const t = (k / 24) * 6.2832, p = [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; if (R.free(p[0], p[1], A[w].r + 0.04) && ok(p)) return [fmt(p[0]), fmt(p[1])]; } return null; };
  const sideOf = (a, b, sc) => PJ(a[0], a[1], 0, sc)[0] < PJ(b[0], b[1], 0, sc)[0];   // is a left of b on the screen

  /* ---- walking ---- */
  async function walk(w, pts, tk, o = {}) {
    const a = A[w], isG = w === "g", speed = isG ? 1.5 : 2.1, names = isG ? ["walk1", "walk2"] : o.ball ? ["runAb", "runCb", "runBb", "runDb"] : ["runA", "runC", "runB", "runD"];
    for (const p of pts) {
      const x0 = a.x, y0 = a.y, dist = Math.hypot(p[0] - x0, p[1] - y0), t0 = performance.now(), dur = (dist / speed) * 1000, sdx = PJ(p[0], p[1], 0, a.sc)[0] - PJ(x0, y0, 0, a.sc)[0];
      if (Math.abs(sdx) > 1) a.mir = sdx < 0; if (dist > 0.05 && isG) st.face = [(p[0] - x0) / dist, (p[1] - y0) / dist];
      if (quick() || a.sc !== scn()) { if (!live(w, tk)) return false; setPose(w, names[0]); a.xy = [p[0], p[1]]; if (isG && a.sc === "in") st.room = roomOf(p[0], p[1]); render(w); continue; }
      let last = -1;
      for (;;) {
        if (!live(w, tk)) return false;
        if (quick()) { a.xy = [p[0], p[1]]; render(w); break; }
        const k = Math.min(1, (performance.now() - t0) / dur), x = x0 + (p[0] - x0) * k, y = y0 + (p[1] - y0) * k, step = Math.floor(((performance.now() - t0) / (isG ? 230 : 110)) % names.length);
        if (step !== last) { last = step; setPose(w, names[step]); if (isG && step === 0) blip(110, 0.05, 0.03, "sine"); }
        a.xy = [x, y]; if (isG) { st.gz = 0; st.gafter = null; } else { st.dogZ = 0; st.dogAfter = null; } render(w); if (isG && a.sc === "in") setRoom(roomOf(x, y));
        if (k >= 1) break; await frame();
      }
    }
    return true;
  }

  /* ---- the dog: goes to its place in a room and lies down, or follows a little behind the gorilla ---- */
  async function dogHome(room) {
    const tk = ++st.dtok, t = tp(room); st.dogRoom = room;
    if (A.d.sc !== (room === "cellar" ? "cel" : "in")) return;
    await sleep(900); if (!live("d", tk)) return;
    const r = routeFor("d", [A.d.x, A.d.y], t.dog); if (!r) return;
    st.dogZ = 0; st.dogAfter = null; setD("runA");
    if (!(await walk("d", r, tk))) return;
    st.dogZ = t.dogZ || 0; st.dogMir = t.dogFloorLie ? sideOf(t.spot, t.dog, "in") : !!t.dogLie || st.dogMir; st.dogAfter = t.dogLie ? "dogbed" : null; setD(t.dogLie || t.dogFloorLie ? "lie" : "sit"); putDog(t.dog[0], t.dog[1]);
  }
  async function dogFollow(delay = 700) {
    const tk = ++st.dtok; await sleep(delay); if (!live("d", tk) || A.d.sc !== A.g.sc) return;
    const gp = [A.g.x, A.g.y], f = st.face, want = [gp[0] - f[0] * 0.95 - f[1] * 0.3, gp[1] - f[1] * 0.95 + f[0] * 0.3];
    let sp = reachable("d", want); if (!sp) return;
    if (Math.hypot(sp[0] - gp[0], sp[1] - gp[1]) < 0.55) { const alt = around("d", gp, 0.6, 1.6); if (alt) sp = alt; }
    const r = routeFor("d", [A.d.x, A.d.y], sp); if (!r) return;
    st.dogZ = 0; st.dogAfter = null; setD("runA"); if (!(await walk("d", r, tk))) return;
    if (live("d", tk)) { st.dogMir = sideOf(gp, [A.d.x, A.d.y], A.d.sc); setD("sit"); render("d"); }
  }

  /* ---- a room's task ---- */
  let typing = null; const stopTyping = () => { clearInterval(typing); typing = null; };
  const TASK_Z = { type: 0.3, read: 0.3, sleep: 0.48, door: 0.03, sit: 0.3 };
  function doTask(task) {
    const t = tp(task); st.state = "task"; st.task = task; st.mir = t.mir; stopTyping();
    const z = t.z ?? (TASK_Z[t.kind] || 0);
    if (t.kind === "type") { setP("type0"); if (!st.reduce) { let i = 0; typing = setInterval(() => { i++; setP(["type1", "type0", "type2", "type0"][i % 4]); if (i % 2) blip(1800 + (i % 5) * 90, 0.02, 0.015, "square"); }, 170); } }
    else if (t.kind === "read") setP(st.book ? "read" : "sitChair"); else if (t.kind === "sit") setP("sitChair"); else if (t.kind === "sleep") setP(CFG.lie ? "lie" : "sleep");
    else if (t.kind === "bench") { st.custom = { ...st.custom, b0: t.svg[0], b1: t.svg[1] }; setP("b1"); if (!st.reduce) { let i = 0; typing = setInterval(() => { i++; setP(i % 2 ? "b0" : "b1"); if (i % 2) blip(520, 0.04, 0.03, "square"); }, 420); } }
    else setP("look");
    st.using = usingTask(task); st.gz = z; st.gafter = t.after || null; putGor(t.spot[0], t.spot[1], { z, after: t.after }); dim(); syncPressed(); camTo();
  }
  const settle = () => { st.busy = false; st.idleSince = performance.now(); syncPressed(); };
  const begin = (auto) => { st.carry = false; st.using = null; st.tok++; st.dtok++; stopTyping(); st.busy = true; st.auto = !!auto; if (!auto) { st.lastPress = performance.now(); st.idleSince = performance.now(); } return st.tok; };
  async function goTo(task, o = {}) {
    wake(); if (!(await ensure(task === "cellar" ? "cel" : "in", o.auto))) return;
    const tk = begin(o.auto); st.state = "walk"; st.want = task; st.quick = !!o.quick; st.pending = null; st.gz = 0; st.gafter = null; if (task !== "study") st.book = false; syncPressed();
    const t = tp(task), r = routeFor("g", [A.g.x, A.g.y], t.spot, holds(task));
    dogHome(task);
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; }
    if (tk !== st.tok) return; st.quick = false; doTask(task); settle(); ev("arrive", { task });
  }

  /* ---- a hand to a place: walk to a spot, reach, do something ---- */
  async function reachAt(sp, tk, cb, names = ["r0", "r1"], gap = [260, 240]) {
    const r = routeFor("g", [A.g.x, A.g.y], sp.spot, holds(null)); st.state = "walk"; st.gz = 0; st.gafter = null;
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return false; }
    if (tk !== st.tok) return false;
    st.mir = sp.mir; st.custom = { ...st.custom, [names[0]]: sp.svg[0], [names[1]]: sp.svg[1] };
    if (!quick()) { setP(names[0]); putGor(...sp.spot); await sleep(gap[0]); if (tk !== st.tok) return false; }
    setP(names[1]); putGor(...sp.spot); if (!quick()) await sleep(gap[1]); if (tk !== st.tok) return false;
    if (cb) await cb(); if (tk !== st.tok) return false; if (!quick()) await sleep(220); return tk === st.tok;
  }
  /* the switches: walk to it, reach, toggle, go back to what was being done */
  async function press(room) {
    wake(); blip(660, 0.05, 0.04); if (!(await ensure(room === "cellar" ? "cel" : "in"))) return;
    if (st.pending === room) { st.quick = true; return; }                       // a second press finishes at once
    const back = st.state === "task" ? st.task : st.want || st.task, tk = begin(); st.pending = room; st.quick = st.reduce; syncPressed();
    st.using = new Set(Object.entries(CFG.useMap).filter(([, u]) => u.act === "switch" && u.arg === room).map(([id]) => id));
    const ok = await reachAt((room === "cellar" ? cplan() : plan()).sw[room], tk, () => { setLight(room, !st.on.has(room)); blip(st.on.has(room) ? 880 : 520, 0.08, 0.06); say(`${CFG.roomSay[room] || room}: the light is ${st.on.has(room) ? "on" : "off"}.`); });
    if (!ok) return; st.pending = null; st.quick = false; goTo(back);
  }
  function setLight(room, on) { on ? st.on.add(room) : st.on.delete(room); paintState(); syncPressed(); }

  /* ---- the state of the drawing: time, theme, lights, focus ---- */
  function classes(el) {
    el.setAttribute("class", ["sx", "t-" + st.time, st.dark ? "m-dark" : "m-light", st.focus && el === svg ? "focus" : "", st.cel && el === svg ? "cel" : "", ...[...st.on].map((r) => "s-" + r), st.porch ? "s-porch" : "", st.bowls ? "s-bowls" : "", el === yard ? "dr-" + st.dr : "", el === yard && st.wet ? "wet" : ""].filter(Boolean).join(" "));
  }
  /* the front door: only the frame on show is in the drawing (six are kept as text), so the yard stays light */
  function doorPaint() { const h = $(".dfs", yard); if (h && h._n !== st.dr) { h._n = st.dr; h.innerHTML = CFG.doorFrames[st.dr] || ""; } }
  const paintState = () => { classes(svg); classes(yard); doorPaint(); document.body.classList.toggle("dark", st.dark); };
  function setTime(t) {
    if (t === st.time) return; wake();
    const host = st.outside ? yard : svg, ghost = !st.reduce ? host.cloneNode(true) : null; if (ghost) { ghost.removeAttribute("id"); ghost.classList.add("ghost"); ghost.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id")); host.after(ghost); }
    st.time = t; st.on = new Set(CFG.on[t]); st.porch = t !== "day"; paintState(); syncPressed();
    if (ghost) { ghost.style.transition = "opacity .7s"; requestAnimationFrame(() => requestAnimationFrame(() => (ghost.style.opacity = 0))); setTimeout(() => ghost.remove(), 800); }
  }

  /* ---- the camera: the whole house, or the room the gorilla is in (an animated zoom; at once with reduced motion) ---- */
  let camT = 0;
  const camVb = () => (st.cel ? (st.focus ? V().frames.cellar : V().cellar.fit) : st.focus ? V().frames[st.room === "cellar" ? "workshop" : st.room] || V().vb : V().vb);
  function setCam(to, animate) {
    cancelAnimationFrame(camT); const from = st.cam || to;
    if (!animate || st.reduce || from.every((v, i) => Math.abs(v - to[i]) < 0.5)) { st.cam = to.slice(); svg.setAttribute("viewBox", to.join(" ")); return; }
    const t0 = performance.now(), dur = 650, ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
    const tick = (now) => { const k = Math.min(1, (now - t0) / dur), e = ease(k); st.cam = from.map((v, i) => v + (to[i] - v) * e); svg.setAttribute("viewBox", st.cam.map((v) => +v.toFixed(1)).join(" ")); if (k < 1) camT = requestAnimationFrame(tick); };
    camT = requestAnimationFrame(tick);
  }
  const camTo = () => setCam(camVb(), true);
  /* the yard's camera: a window the size of the room frame (so the gorilla is as big as inside), following the gorilla and kept
     inside the yard; or the whole yard, padded to the same shape. Pans smoothly (at once with reduced motion). */
  const YWIN = CFG.views[0].frames.main.slice(2), YWHOLE = (() => { const v = CFG.yard.vb, asp = YWIN[0] / YWIN[1]; let w = v[2], h = v[3]; if (w / h < asp) w = h * asp; else h = w / asp; return [v[0] + v[2] / 2 - w / 2, v[1] + v[3] / 2 - h / 2, w, h].map((n) => Math.round(n * 10) / 10); })();
  const yardTarget = () => {
    if (!st.yfocus) return YWHOLE.slice();
    const [X, Y] = PJ(A.g.sc === "out" ? A.g.x : YP.arrive[0], A.g.sc === "out" ? A.g.y : YP.arrive[1], 0.9, "out"), [w, h] = YWIN;
    return [Math.max(YWHOLE[0], Math.min(YWHOLE[0] + YWHOLE[2] - w, X - w / 2)), Math.max(YWHOLE[1], Math.min(YWHOLE[1] + YWHOLE[3] - h, Y - h / 2)), w, h].map((n) => +n.toFixed(1));
  };
  let yT = 0, yTween = null, yRun = false;
  const yApply = () => yard.setAttribute("viewBox", st.ycam.map((v) => +v.toFixed(1)).join(" "));
  function yardCam(mode) {
    const to = yardTarget();
    if (mode === "jump" || st.reduce || !st.ycam) { cancelAnimationFrame(yT); yRun = false; yTween = null; st.ycam = to; yApply(); return; }
    if (mode === "ease") { cancelAnimationFrame(yT); yRun = false; yTween = { from: st.ycam.slice(), t0: performance.now() }; }
    if (yRun) return; yRun = true;
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
    const tick = (now) => {
      const tg = yardTarget(); let done;
      if (yTween) { const k = Math.min(1, (now - yTween.t0) / 650), e = ease(k); st.ycam = yTween.from.map((v, i) => v + (tg[i] - v) * e); done = k >= 1; if (done) yTween = null; }
      else { st.ycam = st.ycam.map((v, i) => v + (tg[i] - v) * 0.14); done = st.ycam.every((v, i) => Math.abs(v - tg[i]) < 0.4); if (done) st.ycam = tg; }
      yApply(); if (done) yRun = false; else yT = requestAnimationFrame(tick);
    };
    yT = requestAnimationFrame(tick);
  }

  /* ---- views ---- */
  function setView(v) {
    st.view = v; svg.innerHTML = st.cel ? CFG.views[v].cellar.body : CFG.views[v].body; syncFigs(); st.cam = null; setCam(camVb(), false); showScene(); stopTyping();
    if (A.g.sc === "in") { if (st.state === "task" && plan().tasks[st.task]) { st.tok++; doTask(st.task); } else redraw("g"); }
    if (A.d.sc === "in") redraw("d");
    dim(); paintState(); syncPressed(); $("#vlabel").textContent = `View ${v + 1} of 4`;
  }
  /* the figure of the scene that is not on show is hidden (the house's gorilla while the cellar is drawn, and the other way) */
  function syncFigs() { for (const w of ["g", "d"]) A[w].ids.forEach((id, k) => { const e = $("#" + id, svg); if (e && k !== 1) e.style.display = ["in", "out", "cel"][k] === A[w].sc ? "" : "none"; }); }
  /* the cellar view: the house fades and the camera lowers CZ floors-worth to the cellar (at once with reduced motion) */
  function setCel(on, animate = true) {
    if (on === st.cel) return; if (on && st.outside) setOutside(false);
    const host = svg, ghost = animate && !st.reduce ? host.cloneNode(true) : null;
    if (ghost) { ghost.removeAttribute("id"); ghost.classList.add("ghost"); ghost.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id")); host.after(ghost); }
    const from = (st.cam || camVb()).slice(); st.cel = on; svg.innerHTML = on ? V().cellar.body : V().body; syncFigs(); st.cam = from; svg.setAttribute("viewBox", from.join(" ")); setCam(camVb(), true);
    for (const w of ["g", "d"]) if (A[w].sc === scn()) redraw(w);
    dim(); paintState(); syncPressed();
    /* a clean change: the scene that leaves slides out (up when going down, down when coming up) and the other starts to arrive as it finishes leaving: never both full, never an empty frame */
    if (ghost) {
      ghost.style.transition = "opacity .3s linear, transform .3s ease-in"; requestAnimationFrame(() => requestAnimationFrame(() => { ghost.style.opacity = 0; ghost.style.transform = `translateY(${on ? -48 : 48}px)`; })); setTimeout(() => ghost.remove(), 340);
      svg.style.transition = "none"; svg.style.opacity = "0";
      setTimeout(() => { svg.style.transition = "opacity .34s ease-out"; svg.style.opacity = ""; }, 190); setTimeout(() => { svg.style.transition = ""; }, 600);
    }
  }
  function showScene() {
    if (st.outside && !yard.firstChild) { yard.innerHTML = CFG.yardBody; yardSprites(); applyFlag(false); }
    if (st.outside) yardCam("jump");
    svg.style.display = st.outside ? "none" : ""; yard.style.display = st.outside ? "" : "none"; $("#houseCtl").hidden = st.outside; $("#houseRow").hidden = st.outside; $("#yardCtl").hidden = !st.outside;
    refreshThings();
    for (const w of ["g", "d"]) if (A[w].sc === scn()) redraw(w);
  }
  function setOutside(o) { st.outside = o; showScene(); paintState(); syncPressed(); }

  /* ---- the front door: through it, from one scene to the other ---- */
  const doorFrame = async (n) => { st.dr = n; paintState(); await sleep(110); };
  const openDoor = async () => { for (const n of [1, 2, 3, 4, 5]) await doorFrame(n); blip(300, 0.08, 0.04, "sine"); };
  const closeDoor = async () => { for (const n of [4, 3, 2, 1, 0]) await doorFrame(n); blip(200, 0.08, 0.04, "sine"); };
  const DOOR = YP.door;
  async function goOutside(auto) {
    if (A.g.sc === "out") { if (!st.outside) setOutside(true); return; }
    await goTo("door", { auto }); if (st.outside || st.state !== "task" || st.task !== "door") return;
    const tk = begin(auto); st.state = "walk"; say("Going outside."); await sleep(200); if (tk !== st.tok) return;
    st.dr = 5; A.g.sc = "out"; A.g.xy = [DOOR[0], DOOR[1]]; st.mir = false; st.face = [1, 0]; st.gz = 0; st.gafter = null; setOutside(true); setP("walk1"); await sleep(260); if (tk !== st.tok) return;
    const dt = ++st.dtok; A.d.sc = "out"; A.d.xy = [DOOR[0] - 0.05, DOOR[1] + 0.05]; st.dogMir = false; st.dogZ = 0; st.dogAfter = null; setD("runA"); render("d");
    const r = routeFor("g", [A.g.x, A.g.y], YP.arrive), spotD = around("d", YP.arrive, 0.7, 1.8) || YP.arrive;
    const rd = walk("d", routeFor("d", [A.d.x, A.d.y], spotD) || [], dt);
    if (r && !(await walk("g", r, tk))) return; if (tk !== st.tok) return; setP("idle"); await rd; st.dogMir = true; setD("sit"); render("d");
    await closeDoor(); if (tk !== st.tok) return; st.state = "idle"; settle(); say("You are in the yard."); ev("outside", {});
  }
  async function goInside(auto) {
    if (A.g.sc === "in") { if (st.outside) setOutside(false); if (st.cel) setCel(false); return; }
    if (A.g.sc === "cel") { await goUp(auto); return; }
    if (!st.outside) setOutside(true);
    const tk = begin(auto); st.state = "walk"; say("Going inside.");
    const r = routeFor("g", [A.g.x, A.g.y], [YP.arrive[0] + 0.1, YP.arrive[1]]); if (r && !(await walk("g", r, tk))) return;
    if (tk !== st.tok) return; await openDoor(); if (tk !== st.tok) return;
    const dd = routeFor("g", [A.g.x, A.g.y], DOOR); if (dd && !(await walk("g", dd, tk))) return;
    const dt = ++st.dtok; if (A.d.sc === "out") { const rd = routeFor("d", [A.d.x, A.d.y], DOOR); if (rd) await walk("d", rd, dt); }
    if (tk !== st.tok) return;
    A.g.sc = "in"; A.d.sc = "in"; st.outside = false; st.dog = [DOOR[0] - 0.3, DOOR[1] + 0.2]; st.dogZ = 0; st.dogAfter = null; st.dogMir = false; st.pos = [DOOR[0], DOOR[1]]; st.room = "main";
    showScene(); doTask("door"); setD("sit"); render("d"); st.dr = 0; paintState(); say("You are in the main room."); ev("inside", {}); settle();
  }
  const ensure = async (sc, auto) => {
    if (sc === "in" && (A.g.sc !== "in" || st.outside || st.cel)) await goInside(auto); else if (sc === "out" && (A.g.sc !== "out" || !st.outside)) await goOutside(auto); else if (sc === "cel" && (A.g.sc !== "cel" || !st.cel)) await goDown(auto);
    return A.g.sc === sc && st.outside === (sc === "out") && st.cel === (sc === "cel");
  };
  /* ---- the stair: the gorilla (and the dog) go down to the cellar and come up; the camera follows ---- */
  const TOPS = CFG.cellar.top;
  async function goDown(auto) {
    if (A.g.sc === "cel") { if (!st.cel) setCel(true); return; }
    if (!(await ensure("in", auto))) return;
    const tk = begin(auto); st.state = "walk"; st.gz = 0; st.gafter = null; st.pending = null; syncPressed(); say("Going down to the cellar.");
    const r = routeFor("g", [A.g.x, A.g.y], TOPS, holds(null)); dogFollow(500);
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; } if (tk !== st.tok) return;
    st.dtok++; A.g.xy = TOPS.slice(); A.g.sc = "cel"; A.d.sc = "cel"; st.dog = [TOPS[0], TOPS[1] - 0.45]; st.dogZ = 0; st.dogAfter = null; st.room = "cellar"; st.mir = false; st.face = [0, -1];
    setCel(true); setP("walk1"); setD("sit"); render("g"); render("d"); await sleep(700); if (tk !== st.tok) return;
    const r2 = routeFor("g", [A.g.x, A.g.y], [TOPS[0], ST.bot + 0.1]); if (r2 && !(await walk("g", r2, tk))) return; if (tk !== st.tok) return;
    st.state = "idle"; setP("idle"); say("You are in the cellar."); ev("down", {}); settle();
  }
  async function goUp(auto) {
    if (A.g.sc !== "cel") { if (st.cel) setCel(false); return; }
    if (!st.cel) setCel(true, false);
    const tk = begin(auto); st.state = "walk"; st.gz = 0; st.gafter = null; st.pending = null; syncPressed(); say("Going up.");
    const r = routeFor("g", [A.g.x, A.g.y], TOPS); dogFollow(400);
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; } if (tk !== st.tok) return;
    st.dtok++; A.g.xy = TOPS.slice(); A.g.sc = "in"; A.d.sc = "in"; st.dog = [TOPS[0] - 0.1, TOPS[1] + 0.45]; st.dogZ = 0; st.dogAfter = null; st.room = "workshop"; st.mir = true; st.face = [0, 1];
    setCel(false); setP("idle"); setD("sit"); render("g"); render("d"); dim(); st.state = "idle"; say("You are in the workshop."); ev("up", {}); settle();
  }
  /* the jar on the ledge: reach, take it, hold it a moment, put it back */
  async function takeJar(auto) {
    if (!(await ensure("cel", auto))) return; const tk = begin(auto); dogFollow(1200);
    st.using = new Set(["jar-take", "jar-ledge"]);
    const done = await reachAt(cplan().jar, tk, async () => { const j = $('[data-id="jar-take"]', svg); if (j) j.style.display = "none"; st.jarOut = true; say("Took a jar from the shelf."); blip(500, 0.05, 0.03); await sleep(1500); });
    if (!done) return; st.state = "idle"; setP("idle"); settle();
    setTimeout(() => { const j = $('[data-id="jar-take"]', svg); if (j) j.style.display = ""; st.jarOut = false; }, quick() ? 50 : 4000);
  }
  /* the telescope on the deck */
  async function scopeLook(auto) {
    if (!(await ensure("in", auto))) return; const tk = begin(auto); dogFollow(1200);
    st.using = new Set(["telescope"]);
    const done = await reachAt(plan().scope, tk, async () => { say("Looking through the telescope."); blip(700, 0.05, 0.03, "sine"); await sleep(1300); }); if (!done) return;
    st.state = "idle"; setP("idle"); settle();
  }

  /* ---- the things of the scenes and what each one does ---- */
  const boxOf = (sc, id) => obstaclesOf(sc).find((q) => q.id === id || q.id.replace(/-\d+$/, "") === id);
  /* the drawn thing's own box (it may be in pieces: the piece nearest the gorilla) */
  const bbBox = (id, sc) => { const g = $(`[data-id="${id}"]`, sc === "out" ? yard : svg); if (!g || !g.hasAttribute("data-bb")) return null; let best = null, bd = 99; for (const p of piecesOf(g)) { const d = Math.hypot((p[0] + p[3]) / 2 - A.g.x, (p[1] + p[4]) / 2 - A.g.y) - (sc !== "out" && roomOf((p[0] + p[3]) / 2, (p[1] + p[4]) / 2) === roomOf(A.g.x, A.g.y) ? 4 : 0); if (d < bd) { bd = d; best = p; } } return best && { x0: best[0], y0: best[1], x1: best[3], y1: best[4] }; };
  const roomOfBox = (b) => roomOf((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
  /* a spot to stand and look at a thing: the standing place nearest the gorilla, close to its box in the room (or yard) */
  function lookSpot(sc, box, room) {
    const c = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2], h = Math.max(box.x1 - box.x0, box.y1 - box.y0) / 2, R = routerFor(sc), rg = BODY.gorilla + 0.04; let best = null, bd = 99;
    for (let r = 0.35; r < 2.4 && !best; r += 0.1) for (let k = 0; k < 24; k++) { const t = (k / 24) * 6.2832, p = [c[0] + Math.cos(t) * (r + h), c[1] + Math.sin(t) * (r + h)]; if (!R.free(p[0], p[1], rg) || (room && sc === "in" && roomOf(p[0], p[1]) !== room)) continue; const d = Math.hypot(p[0] - A.g.x, p[1] - A.g.y); if (d < bd) { bd = d; best = p; } }
    return best ? { spot: [fmt(best[0]), fmt(best[1])], at: c } : null;
  }
  async function visit(sc, id, pose, auto) {
    if (!(await ensure(sc, auto))) return; const box = boxOf(sc, id) || bbBox(id, sc); if (!box) { say("I cannot reach that."); return; }
    const sp = lookSpot(sc, box, sc === "in" ? roomOfBox(box) : null); if (!sp) { say("I cannot reach that."); return; }
    const tk = begin(auto), r = routeFor("g", [A.g.x, A.g.y], sp.spot, holds(null)); st.state = "walk"; st.gz = 0; st.gafter = null; st.pending = null; st.book = false; syncPressed();
    dogFollow(1100);
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; } if (tk !== st.tok) return;
    st.mir = sideOf(sp.at, sp.spot, sc); setP(pose || "look"); st.using = usingName(sc === "out" ? CFG.yardUseMap : CFG.useMap, (sc === "out" ? CFG.yardUseMap : CFG.useMap)[id]?.name); putGor(...sp.spot); st.state = "idle"; ev("visit", { id }); settle();
  }
  /* the chalkboard: read it, or chalk a new number after a cheer */
  async function chalk(auto, cheer) {
    if (!(await ensure("in", auto))) return; const tk = begin(auto), sp = plan().sw.chalk; dogFollow(1200);
    st.using = new Set(["chalkboard"]);
    const done = await reachAt(sp, tk, async () => { blip(900, 0.05, 0.03, "square"); }); if (!done) return;
    if (cheer) {
      st.best += 2 + Math.floor(Math.random() * 6); $$(".chalk-num").forEach((n) => (n.textContent = st.best)); ev("chalk", { best: st.best }); say(`The chalkboard says ${st.best} words per minute.`); blip(880, 0.1, 0.05); await sleep(500); if (tk !== st.tok) return;
      // step to the side so the new number shows, then cheer
      const side = around("g", sp.spot, 0.9, 1.9, (p) => Math.abs(PJ(p[0], p[1], 0)[0] - PJ(sp.pos[0], sp.pos[1], 0)[0]) > 42), r = side && routeFor("g", [A.g.x, A.g.y], side, holds(null));
      if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; st.mir = sideOf(sp.pos, [A.g.x, A.g.y], "in"); }
      if (!(await play(["cheer1", "cheer2", "cheer1", "cheer2", "cheer1", "cheer2"], 240, tk))) return;
    }
    else say(`The chalkboard says best: ${st.best} words per minute.`);
    if (tk !== st.tok) return; setP("idle"); st.state = "idle"; settle();
  }
  /* the bookcase: take a book, then read in the armchair */
  async function takeBook(id, auto) {
    if (!(await ensure("in", auto))) return; const bk = plan().books[id] || Object.values(plan().books)[0], tk = begin(auto);
    if (!bk) { say("I cannot reach that bookcase from here."); settle(); return; }
    dogFollow(1200);
    st.using = new Set(["bookcase", "bookcase-a", "bookcase-b"]);
    const done = await reachAt(bk, tk, async () => { st.book = true; say("Took a book from the bookcase."); blip(500, 0.05, 0.03); }); if (!done) return;
    st.pending = null; await goTo("study", { auto });
  }
  async function waterGarden(auto) {
    if (!(await ensure("out", auto))) return; const tk = begin(auto), g = YP.garden; dogFollow(1200);
    const r = routeFor("g", [A.g.x, A.g.y], g.spot); st.state = "walk"; syncPressed();
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; } if (tk !== st.tok) return;
    st.mir = g.mir; putGor(...g.spot); say("Watering the garden.");
    if (!(await play(["pour0", "pour1", "pour2", "pour1", "pour2", "pour0"], 420, tk))) return;
    st.wet = true; paintState(); syncPressed(); ev("water", {}); blip(300, 0.2, 0.03, "sine"); setP("idle"); st.state = "idle"; settle();
    setTimeout(() => { st.wet = false; paintState(); syncPressed(); }, quick() ? 50 : 5000);
  }
  function applyFlag(animate) { const f = $("#flagG", yard); if (!f) return; f.style.transition = animate && !st.reduce ? "transform 1.6s ease-in-out" : "none"; f.style.transform = st.flag ? "translate(0,0)" : `translate(0,${CFG.yard.flagDrop || 54}px)`; }
  async function flagToggle(auto) {
    if (!(await ensure("out", auto))) return; const tk = begin(auto);
    st.using = new Set(["pole"]);
    const done = await reachAt(YP.flag, tk, async () => { st.flag = !st.flag; applyFlag(true); syncPressed(); say(st.flag ? "The flag is up." : "The flag is down."); blip(260, 0.1, 0.03, "sine"); await sleep(900); });
    if (!done) return; setP("idle"); st.state = "idle"; settle();
  }
  async function porchToggle(auto) {
    if (!(await ensure("out", auto))) return; const tk = begin(auto);
    st.using = new Set(["porchSwitch"]);
    const done = await reachAt(YP.porch, tk, async () => { st.porch = !st.porch; paintState(); syncPressed(); say(st.porch ? "The porch lights are on." : "The porch lights are off."); blip(st.porch ? 880 : 520, 0.08, 0.05); });
    if (!done) return; setP("idle"); st.state = "idle"; settle();
  }
  async function feederLook(auto) {
    if (!(await ensure("out", auto))) return; const tk = begin(auto), f = YP.feeder; dogFollow(1000); st.state = "walk";
    const r = routeFor("g", [A.g.x, A.g.y], f.spot); if (r && !(await walk("g", r, tk))) return; if (tk !== st.tok) return;
    st.mir = sideOf(f.at, f.spot, "out"); setP("look"); putGor(...f.spot); st.state = "idle"; say("Watching the bird feeder."); await birdVisit(); if (tk !== st.tok) return; settle();
  }
  /* a list of poses, each held a moment (all at once with reduced motion; the last one stays) */
  async function play(list, ms, tk) { for (const n of list) { if (tk !== st.tok) return false; setP(n); render("g"); await sleep(ms); } return tk === st.tok; }

  /* ---- the dispatcher: what a thing does, by its name in the drawing ---- */
  async function useThing(id, auto) {
    const inYard = !!CFG.yardUseMap[id] && !CFG.useMap[id], u = inYard ? CFG.yardUseMap[id] : CFG.useMap[id]; if (!u) return false; const place = inYard ? "out" : u.place === "cel" ? "cel" : "in"; wake(); blip(660, 0.05, 0.04); ev("use", { id, act: u.act });
    switch (u.act) {
      case "task": say(`Going to ${u.name}.`); await goTo(u.arg, { auto }); break;
      case "chair": say("Sitting in the armchair."); st.book = false; await goTo("study", { auto }); break;
      case "book": say("Going to the bookcase."); await takeBook(u.arg, auto); break;
      case "look": say(`Looking at ${u.name}.`); await visit(place, id, "look", auto); break;
      case "jar": say("Going to the jar ledge."); await takeJar(auto); break;
      case "scope": say("Going to the telescope."); await scopeLook(auto); break;
      case "down": say("Going down to the cellar."); await goTo("cellar", { auto }); break;
      case "up": say("Going up."); await goUp(auto); if (st.state === "idle" && A.g.sc === "in") await goTo("workshop", { auto }); break;
      case "window": say("Looking out of the window."); await visit("in", id, "look", auto); break;
      case "switch": say(`Going to ${u.name}.`); await press(u.arg); break;
      case "chalk": say("Going to the chalkboard."); await chalk(auto, false); break;
      case "bowls": say("Going to the bowls."); await fillBowls(auto); break;
      case "bed": say("Sending the dog to bed."); await sendBed(); break;
      case "water": say("Going to the garden."); await waterGarden(auto); break;
      case "flag": say("Going to the flagpole."); await flagToggle(auto); break;
      case "porch": say("Going to the porch switch."); await porchToggle(auto); break;
      case "feeder": say("Going to the bird feeder."); await feederLook(auto); break;
      case "door": if (st.outside) await goInside(auto); else await goOutside(auto); break;
      default: return false;
    }
    return true;
  }

  /* ---- walk anywhere: a spot on the floor, or the nearest reachable one ---- */
  const toSvg = (cx, cy) => { const host = st.outside ? yard : svg, p = host.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(host.getScreenCTM().inverse()); };
  const where = () => (A.g.sc === "out" ? "In the yard." : A.g.sc === "cel" ? "In the cellar." : `In ${CFG.roomSay[roomOf(A.g.x, A.g.y)] || "the house"}.`);
  async function walkAnywhere(want, auto) {
    wake(); const spot = reachable("g", want, { held: holds(null) }); if (!spot) { say("There is no way to get there."); return; }
    const tk = begin(auto); st.state = "walk"; st.pending = null; st.gz = 0; st.gafter = null; st.book = false; syncPressed();
    const r = routeFor("g", [A.g.x, A.g.y], spot, holds(null)); dogFollow(900);
    if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; } if (tk !== st.tok) return;
    setP("idle"); st.state = "idle"; ev("arrive", { spot }); say(where()); settle();
  }
  stage.addEventListener("click", (e) => {
    const host = st.outside ? yard : svg; if (!host.contains(e.target)) return; wake();
    if (e.target.closest("#mDog,#yDog")) { petDog(); return; }
    if (e.target.closest("#mGor,#yGor")) { moveDo("wave"); return; }
    const p = toSvg(e.clientX, e.clientY), w = unPJ(p.x, p.y, scn());
    if (st.aim) { throwBall(w); return; }
    const g = e.target.closest("[data-id]"), map = st.outside ? CFG.yardUseMap : CFG.useMap;
    if (g && map[g.dataset.id]) { useThing(g.dataset.id); return; }
    walkAnywhere(w);
  });

  /* ---- the keyboard: arrows move one square, Enter uses what is faced ---- */
  const ARROW = { ArrowRight: [1, -1], ArrowLeft: [-1, 1], ArrowDown: [1, 1], ArrowUp: [-1, -1] };
  const unrot = (dx, dy) => { switch (VW() & 3) { case 0: return [dx, dy]; case 1: return [dy, -dx]; case 2: return [-dx, -dy]; default: return [-dy, dx]; } };
  async function arrowStep(key) {
    wake(); const v = ARROW[key], d = unrot(v[0] / Math.SQRT2, v[1] / Math.SQRT2); st.face = d;
    const tk = begin(); st.state = "walk"; st.pending = null; st.book = false; st.gz = 0; st.gafter = null;
    let to = null; for (const k of [1, 0.75, 0.5, 0.25]) { const p = [A.g.x + d[0] * k, A.g.y + d[1] * k]; if (routerFor(A.g.sc).free(p[0], p[1], BODY.gorilla + 0.02) && routeFor("g", [A.g.x, A.g.y], p, holds(null))) { to = p; break; } }
    if (!to) { setP("idle"); st.state = "idle"; st.mir = PJ(A.g.x + d[0], A.g.y + d[1], 0)[0] < PJ(A.g.x, A.g.y, 0)[0]; render("g"); say("Something is in the way."); ev("blocked", {}); settle(); return; }
    const r = routeFor("g", [A.g.x, A.g.y], to, holds(null)); setP("walk1"); if (r && !(await walk("g", r, tk))) return; if (tk !== st.tok) return;
    setP("idle"); st.state = "idle"; ev("step", { to }); const near = nearUse(); say(`Moved one square. ${where()}${near ? ` By ${near.name}.` : ""}`); settle(); dogFollow(600);
  }
  /* what is within reach and in front of the gorilla */
  function nearUse() {
    const map = st.outside ? CFG.yardUseMap : CFG.useMap; let best = null, bd = 9;
    for (const o of obstaclesOf()) {
      const base = o.id.replace(/-\d+$/, ""), key = map[o.id] ? o.id : map[base] ? base : null; if (!key) continue;
      const gap = Math.hypot(Math.max(o.x0 - A.g.x, 0, A.g.x - o.x1), Math.max(o.y0 - A.g.y, 0, A.g.y - o.y1)); if (gap > 0.9) continue;
      const c = [(o.x0 + o.x1) / 2 - A.g.x, (o.y0 + o.y1) / 2 - A.g.y], l = Math.hypot(...c) || 1, dot = (c[0] * st.face[0] + c[1] * st.face[1]) / l, score = gap - dot * 0.4;
      if ((dot > 0.15 || gap < 0.5) && score < bd) { bd = score; best = { id: key, name: map[key].name }; }
    }
    return best;
  }
  stage.addEventListener("keydown", (e) => {
    if (e.target !== stage || e.altKey || e.ctrlKey || e.metaKey) return;
    if (ARROW[e.key]) { e.preventDefault(); arrowStep(e.key); }
    else if (e.key === "Enter") {
      e.preventDefault(); const dv = [A.d.x - A.g.x, A.d.y - A.g.y], dd = Math.hypot(...dv);
      if (A.d.sc === A.g.sc && dd < 1.1 && (dv[0] * st.face[0] + dv[1] * st.face[1]) / (dd || 1) > 0.3) { petDog(); return; }
      const n = nearUse(); if (n) useThing(n.id); else say("There is nothing here to use.");
    }
  });

  /* ---- moves ---- */
  const SEATED = new Set(["type0", "type1", "type2", "read", "sitChair", "sleep", "lie", "b0", "b1"]);
  async function standUp(tk) {
    if (!SEATED.has(A.g.pose) && st.gz === 0) return true;
    const spot = around("g", [A.g.x, A.g.y], 0.5, 1.8); if (!spot) return true;
    const r = routeFor("g", [A.g.x, A.g.y], spot, holds(null)); st.gz = 0; st.gafter = null; setP("walk1"); if (r && !(await walk("g", r, tk))) return false; return tk === st.tok;
  }
  const MOVES = {
    wave: [["wave1", "wave2", "wave1", "wave2", "wave1"], 280, "Waving."], cheer: [["cheer1", "cheer2", "cheer1", "cheer2", "cheer1", "cheer2"], 260, "Cheering."],
    dance: [Array.from({ length: 12 }, (_, i) => (i % 2 ? "dance2" : "dance1")), 250, "Dancing."], stretch: [["stretch"], 1800, "Stretching."], sitFloor: [["sitFloor"], 2000, "Sitting on the floor."],
  };
  async function moveDo(name, auto) {
    wake(); const m = MOVES[name]; if (!m) return; const tk = begin(auto); st.state = "walk"; st.pending = null; st.book = false; syncPressed();
    if (!(await standUp(tk))) return; say(m[2]);
    st.state = "move"; ev("move", { name }); if (name === "dance") blip(330, 0.15, 0.04, "sine");
    if (!(await play(m[0], m[1], tk))) return;
    setP("idle"); st.state = "idle"; ev("idle", { after: name }); settle(); dogFollow(500);
  }

  /* ---- the dog: pet, throw, call, bed, tricks, bowls ---- */
  const PET = { dx: 44, dy: 8 }, FIVE = { dx: 63, dy: -14 };
  /* a pair of places, the gorilla's and the dog's, for a pose that puts them side by side: the dog stands off to the
     side the gorilla faces by (dx, dy) screen pixels at the room's scale; the search keeps both on free ground, nearest first */
  function pairSpot(dx, dy, near) {
    const sc = A.g.sc, R = routerFor(sc), k = SC(sc) / S, gs = [A.g.x, A.g.y], ds = [A.d.x, A.d.y]; let best = null, bc = 1e9;
    for (let r = 0; r <= 2.4; r += 0.2) for (let a = 0; a < (r === 0 ? 1 : 16); a++) {
      const t = (a / 16) * 6.2832, G = [near[0] + Math.cos(t) * r, near[1] + Math.sin(t) * r]; if (!R.free(G[0], G[1], BODY.gorilla + 0.04)) continue;
      for (const sg of [1, -1]) {
        const gp = PJ(G[0], G[1], 0, sc), Dw = unPJ(gp[0] + sg * dx * k, gp[1] + dy * k, sc);
        if (!R.free(Dw[0], Dw[1], BODY.dog + 0.04) || Math.hypot(Dw[0] - G[0], Dw[1] - G[1]) < BODY.gorilla + BODY.dog - 0.05) continue;
        if (sc === "in" && roomOf(Dw[0], Dw[1]) !== roomOf(G[0], G[1])) continue;
        const c = Math.hypot(G[0] - gs[0], G[1] - gs[1]) + 1.5 * Math.hypot(Dw[0] - ds[0], Dw[1] - ds[1]); if (c < bc) { bc = c; best = { g: [fmt(G[0]), fmt(G[1])], d: [fmt(Dw[0]), fmt(Dw[1])], mir: sg < 0 }; }
      }
    }
    return best;
  }
  async function bothTo(pair, tk) {
    const rg = routeFor("g", [A.g.x, A.g.y], pair.g, holds(null)), rd = routeFor("d", [A.d.x, A.d.y], pair.d), dt = ++st.dtok;
    st.state = "walk"; st.gz = 0; st.gafter = null; st.dogZ = 0; st.dogAfter = null; setD("runA"); const pd = rd ? walk("d", rd, dt) : Promise.resolve(true);
    if (rg) { setP("walk1"); if (!(await walk("g", rg, tk))) return false; } if (tk !== st.tok) return false; await pd; return tk === st.tok;
  }
  const withDog = async (auto) => { if (A.d.sc !== A.g.sc) await ensure(A.d.sc, auto); return A.d.sc === A.g.sc; };
  async function petDog(auto) {
    wake(); blip(700, 0.05, 0.04); if (!(await withDog(auto))) return; const tk = begin(auto), pair = pairSpot(PET.dx, PET.dy, [A.d.x, A.d.y]); if (!pair) { say("There is no room to pet the dog here."); settle(); return; }
    if (!(await bothTo(pair, tk))) return; st.mir = pair.mir; st.dogMir = !pair.mir; setP("pet"); setD("sitLean"); putGor(...pair.g); putDog(...pair.d); st.state = "pet"; say("Petting the dog."); ev("pet", {});
    for (let i = 0; i < 8; i++) { if (tk !== st.tok) return; setD(i % 2 ? "sitLean" : "sitW"); render("d"); blip(i % 2 ? 620 : 700, 0.03, 0.02, "sine"); await sleep(280); }
    setP("idle"); setD("sit"); render("d"); st.state = "idle"; settle();
  }
  /* the ball: flies in an arc with a shadow to a spot the dog can reach; the dog runs to it, takes it and brings it back */
  /* the ball lives among the things of its scene and is sorted by its floor position (its shadow's point) at every frame, as the
     walkers are: behind a tree or the bed when it passes behind, in front when it passes in front */
  const BALL_R = 0.1;
  const ballEl = () => { const host = st.outside ? yard : svg; let b = $("#ball", host); if (!b) { $(".l-things", host).insertAdjacentHTML("beforeend", `<g id="ball" style="display:none"><ellipse class="bsh" rx="7" ry="3" fill="var(--sx-shadow)" fill-opacity=".4"/><g class="bb"><circle r="8" fill="var(--vb-cream)" stroke="var(--sx-mark-ink)" stroke-width="2"/><path d="M-5,-2 Q0,2.5 5,-2" fill="none" stroke="var(--sx-mark-ink)" stroke-width="1.4"/></g></g>`); b = $("#ball", host); } return b; };
  const ballAt = (x, y, z, show = true) => {
    const gb = ground(scn(), x, y), b = ballEl(), [X, Y] = PJ(x, y, gb.s), [, Yz] = PJ(x, y, z + gb.s); b.style.display = show ? "" : "none"; const sh = $(".bsh", b), bb = $(".bb", b);
    sh.setAttribute("cx", X.toFixed(1)); sh.setAttribute("cy", Y.toFixed(1)); bb.setAttribute("transform", `translate(${X.toFixed(1)} ${(Yz - 6).toFixed(1)})`); st.ball = [x, y, z];
    b._pb = null;
    if (show) { b.setAttribute("data-bb", [x - BALL_R, y - BALL_R, gb.b + 0.02, x + BALL_R, y + BALL_R, gb.b + z + 0.14].map(fmt).join(" ")); sortSprite(b, x, y, BALL_R, gb.b + z + 0.14, gb.b + 0.02, null); } else b.removeAttribute("data-bb");
  };
  async function throwBall(want, auto) {
    wake(); st.aim = false; syncPressed(); if (!(await withDog(auto))) return; const tk = begin(auto), from = [A.g.x, A.g.y]; let land = null;
    if (want) land = reachable("d", want);
    if (!land) { const f = st.face; for (const dist of [3.2, 2.6, 2.0, 1.5]) { for (const sd of [0, 0.5, -0.5, 1, -1]) { const w = [from[0] + f[0] * dist - f[1] * sd, from[1] + f[1] * dist + f[0] * sd], c = reachable("d", w); if (c && Math.hypot(c[0] - from[0], c[1] - from[1]) > 1.2) { land = c; break; } } if (land) break; } }
    if (!land) { say("There is no room to throw here."); settle(); return; }
    st.state = "throw"; st.pending = null; st.gz = 0; st.gafter = null; setP("throw"); st.mir = sideOf(land, from, A.g.sc); st.face = [land[0] - from[0], land[1] - from[1]].map((v, i, a) => v / (Math.hypot(...a) || 1)); render("g"); st.dogMir = !st.mir; setD("sit"); render("d"); say("Throwing the ball."); await sleep(260); if (tk !== st.tok) return;
    setP("throw2"); render("g"); blip(420, 0.12, 0.04, "sine");
    const hand = [from[0] + st.face[0] * 0.1, from[1] + st.face[1] * 0.1], T = quick() ? 0 : 900, t0 = performance.now();
    if (T) for (;;) { if (tk !== st.tok) return; const u = Math.min(1, (performance.now() - t0) / T), x = hand[0] + (land[0] - hand[0]) * u, y = hand[1] + (land[1] - hand[1]) * u, z = 1.1 + 1.6 * 4 * u * (1 - u) - 1.1 * u; ballAt(x, y, Math.max(0.12, z)); if (u >= 1) break; await frame(); }
    ballAt(land[0], land[1], 0.12); ev("ball", { land }); setP("idle"); render("g");
    const dt = ++st.dtok, r1 = routeFor("d", [A.d.x, A.d.y], land); st.dogZ = 0; st.dogAfter = null; setD("runA"); if (r1 && !(await walk("d", r1, dt))) return; if (tk !== st.tok) return;
    ballAt(land[0], land[1], 0.12, false); st.carry = true; setD("standB"); render("d"); await sleep(260); if (tk !== st.tok) return;
    const feet = around("d", [A.g.x, A.g.y], 0.55, 1.4) || [A.g.x, A.g.y], r2 = routeFor("d", [A.d.x, A.d.y], feet); ev("fetch", { feet });
    if (r2 && !(await walk("d", r2, ++st.dtok, { ball: true }))) return; if (tk !== st.tok) return;
    ballAt(feet[0] + 0.12, feet[1] + 0.08, 0.1); st.carry = false; setD("sitW"); st.dogMir = sideOf([A.g.x, A.g.y], [A.d.x, A.d.y], A.d.sc); render("d"); ev("returned", { at: [A.d.x, A.d.y], gor: [A.g.x, A.g.y] }); say("The dog brought the ball back."); blip(700, 0.06, 0.04);
    await sleep(1200); if (tk !== st.tok) return; ballAt(0, 0, 0, false); setD("sit"); st.state = "idle"; settle();
  }
  async function callDog() {
    wake(); if (!(await withDog())) return; const tk = begin(); st.state = "idle"; say("Calling the dog."); blip(520, 0.08, 0.04); setP("wave1"); await sleep(400); if (tk !== st.tok) return; setP("idle");
    const near = around("d", [A.g.x - st.face[0] * 0.2, A.g.y - st.face[1] * 0.2], 0.6, 1.6) || [A.g.x + 0.6, A.g.y], dt = ++st.dtok, r = routeFor("d", [A.d.x, A.d.y], near); st.dogZ = 0; st.dogAfter = null; setD("runA");
    if (r && !(await walk("d", r, dt))) return; st.dogMir = sideOf([A.g.x, A.g.y], [A.d.x, A.d.y], A.d.sc); setD("sit"); render("d"); ev("called", {}); settle();
  }
  async function sendBed() {
    wake(); begin(); const bed = CFG.views[st.view].plan.tasks.main; if (A.d.sc === "cel") { A.d.sc = "in"; if (A.g.sc === "cel") { A.d.sc = "cel"; } else { st.dog = bed.dog.slice(); st.dogZ = bed.dogZ; st.dogAfter = "dogbed"; st.dogMir = true; if (st.cel) setCel(false); setD("lie"); redraw("d"); say("The dog is in its bed."); return; } } st.state = "idle"; setP("idle"); settle(); const dt = ++st.dtok;
    if (A.d.sc === "out") { const r = routeFor("d", [A.d.x, A.d.y], DOOR); if (r) await walk("d", r, dt); if (!live("d", dt)) return; A.d.sc = "in"; st.dog = bed.dog.slice(); st.dogZ = bed.dogZ; st.dogAfter = "dogbed"; st.dogMir = true; setD("lie"); ev("bed", {}); say("The dog is in its bed."); return; }
    if (st.outside) { st.dog = bed.dog.slice(); setD("lie"); return; }
    const r = routeFor("d", [A.d.x, A.d.y], bed.dog); st.dogZ = 0; st.dogAfter = null; setD("runA"); if (r && !(await walk("d", r, dt))) return;
    st.dogZ = bed.dogZ; st.dogMir = true; st.dogAfter = "dogbed"; setD("lie"); putDog(bed.dog[0], bed.dog[1]); ev("bed", {}); say("The dog is in its bed.");
  }
  async function trick(name) {
    wake(); if (!(await withDog())) return; const tk = begin();
    if (name === "highfive") {
      const pair = pairSpot(FIVE.dx, FIVE.dy, [A.g.x, A.g.y]); if (!pair) { say("There is no room for a high five here."); settle(); return; } if (!(await bothTo(pair, tk))) return;
      st.mir = pair.mir; st.dogMir = !pair.mir; setP("idle"); setD("sit"); putGor(...pair.g); putDog(...pair.d); say("High five!"); await sleep(200); st.state = "trick"; ev("trick", { name });
      setP("handout"); setD("rise1"); render("g"); render("d"); await sleep(500); if (tk !== st.tok) return; setD("rise2"); render("d"); blip(880, 0.05, 0.05); await sleep(900); if (tk !== st.tok) return;
      setP("idle"); setD("sit"); render("d"); st.state = "idle"; settle(); return;
    }
    const dt = ++st.dtok; st.state = "trick"; ev("trick", { name }); setD("sit"); render("d");
    if (name === "sit") { say("The dog sits."); await sleep(300); setD("stand"); render("d"); await sleep(500); setD("sit"); render("d"); await sleep(1100); }
    else { say("The dog spins."); for (let i = 0; i < 6; i++) { if (!live("d", dt)) return; st.dogMir = !st.dogMir; setD(i % 2 ? "runC" : "runA"); render("d"); await sleep(150); } setD("sit"); render("d"); await sleep(300); }
    if (tk !== st.tok) return; st.state = "idle"; settle();
  }
  async function fillBowls(auto) {
    if (!(await ensure("in", auto))) return; const box = boxOf("in", "bowls") || bbBox("bowls", "in"); if (!box) return; const sp = lookSpot("in", box, "main"); if (!sp) return; const tk = begin(auto);
    dogFollow(300);
    const r = routeFor("g", [A.g.x, A.g.y], sp.spot, holds(null)); st.state = "walk"; if (r) { setP("walk1"); if (!(await walk("g", r, tk))) return; } if (tk !== st.tok) return;
    st.mir = sideOf(sp.at, sp.spot, "in"); putGor(...sp.spot); say("Filling the bowls.");
    if (!(await play(["pour0", "pour1", "pour2", "pour1"], 400, tk))) return; st.bowls = true; paintState(); ev("bowls", { full: true }); setP("idle");
    const dt = ++st.dtok, eat = around("d", sp.at, 0.45, 1.3, (p) => Math.hypot(p[0] - A.g.x, p[1] - A.g.y) > 0.6) || sp.spot, rd = routeFor("d", [A.d.x, A.d.y], eat); st.dogZ = 0; st.dogAfter = null; setD("runA"); if (rd && !(await walk("d", rd, dt))) return; if (tk !== st.tok) return;
    st.dogMir = sideOf(sp.at, [A.d.x, A.d.y], "in"); ev("eat", {});
    for (let i = 0; i < 6; i++) { if (tk !== st.tok) return; setD(i % 2 ? "eat1" : "eat2"); render("d"); blip(260 + (i % 2) * 40, 0.03, 0.02, "square"); await sleep(380); }
    setD("sitW"); render("d"); say("The dog looks pleased."); await sleep(900); if (tk !== st.tok) return; st.bowls = false; paintState(); setD("sit"); render("d"); st.state = "idle"; settle();
  }

  /* ---- returning: the bird, a photo ---- */
  /* the bird: folded wings when perched, two wing frames (up, down) that alternate while it lands and while it leaves */
  async function birdVisit() {
    if (!st.outside || $("#bird", yard)) return;
    const f = CFG.yard.feeder, [X, Y] = PJ(f.x, f.y, f.z + 0.1, "out"), k = OS / 30, from = [X + 150 * k, Y - 120 * k], to = [X, Y], T = quick() ? 0 : 1300, WING = `fill="var(--vb-water-lo)" stroke="var(--sx-edge)" stroke-width="1.1" stroke-linejoin="round"`;
    $(".l-things", yard).insertAdjacentHTML("beforeend", `<g id="bird"><g transform="scale(${fmt(k)})"><ellipse cx="0" cy="-5" rx="7" ry="5" fill="var(--vb-water)" stroke="var(--sx-edge)" stroke-width="1.1"/><circle cx="5" cy="-10" r="3.6" fill="var(--vb-water)" stroke="var(--sx-edge)" stroke-width="1.1"/><path d="M8.2,-10.5 l3.2,1 l-3.2,1z" fill="var(--sx-edge)"/><path d="M-7,-5 l-6,-2 l1,5z" fill="var(--sx-edge)"/><ellipse cx="1" cy="-3" rx="4" ry="2.6" fill="var(--vb-cream)"/><circle cx="6" cy="-10.6" r=".8" fill="var(--sx-edge)"/><path class="wf wf0" d="M-6,-6 q5,-4 10,0 q-4,5 -10,0z" ${WING}/><path class="wf wf1" style="display:none" d="M-3,-8 L-9,-21 L4,-10z" ${WING}/><path class="wf wf2" style="display:none" d="M-3,-3 L-10,7 L3,-2z" ${WING}/></g></g>`);
    const b = $("#bird", yard), mv = (p) => b.setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`), wing = (n) => $$(".wf", b).forEach((e) => (e.style.display = e.classList.contains("wf" + n) ? "" : "none"));
    ev("bird", { at: "arrive" }); mv(from);
    const fly = async (a0, a1, lift) => { const t0 = performance.now(); for (;;) { const u = Math.min(1, (performance.now() - t0) / T); mv([a0[0] + (a1[0] - a0[0]) * u, a0[1] + (a1[1] - a0[1]) * u - Math.sin(u * Math.PI) * lift * k]); wing(u >= 1 ? 0 : 1 + (Math.floor((performance.now() - t0) / 90) % 2)); if (u >= 1) break; await frame(); } };
    if (T) await fly(from, to, 14); else mv(to);
    wing(0); ev("bird", { at: "landed" });
    await sleep(3200);
    if (T) { ev("bird", { at: "leaving" }); await fly(to, [to[0] + (from[0] - to[0]) * 1.4, to[1] + (from[1] - to[1]) * 1.4], 10); }
    b.remove(); ev("bird", { at: "gone" });
  }
  setInterval(() => { if (st.outside && !st.reduce && Math.random() < 0.35) birdVisit(); }, 9000);
  async function photo() {
    wake(); const host = st.outside ? yard : svg, vb = host.getAttribute("viewBox").split(" ").map(Number), c = host.cloneNode(true);
    c.removeAttribute("id"); c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", vb[2]); c.setAttribute("height", vb[3]); c.removeAttribute("style");
    const css = [...document.styleSheets].map((sh) => { try { return [...sh.cssRules].map((r) => r.cssText).join(""); } catch (e) { return ""; } }).join(""); c.insertAdjacentHTML("afterbegin", `<style>${css}</style>`);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: "image/svg+xml;charset=utf-8" })), img = new Image(); img.src = url; await img.decode();
    const k = Math.min(2, 1800 / vb[2]), cv = document.createElement("canvas"); cv.width = Math.round(vb[2] * k); cv.height = Math.round(vb[3] * k); const x = cv.getContext("2d"); x.fillStyle = getComputedStyle(document.body).backgroundColor; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    const blob = await new Promise((r) => cv.toBlob(r, "image/png")), name = `field-headquarters-${st.outside ? "yard" : "house-view-" + (st.view + 1)}.png`;
    /* a viewer that blocks plain downloads offers its own save (the runtime's downloads capability: claude.use("downloads").save({ filename, data }),
       or window.claude.downloads.save); each is tried inside try, and the plain download is the fallback. Nothing here throws. */
    let saved = false;
    try { const c = window.claude, dl = c && (typeof c.use === "function" ? await Promise.race([c.use("downloads"), new Promise((r) => setTimeout(() => r(null), 1500))]) : null) || (c && c.downloads); if (dl && typeof dl.save === "function") { await dl.save({ name, filename: name, data: blob }); saved = true; } } catch (e) { saved = false; }
    if (!saved) { try { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } catch (e) { /* the viewer refused: the page stays as it is */ } }
    ev("photoSaved", { via: saved ? "viewer" : "plain" }); say("Saved a photo."); ev("photo", { w: cv.width, h: cv.height });
  }

  /* ---- life of its own: after a while with no press, it does something that fits the time of day ---- */
  const LIFE = { day: ["desk", "book", "window", "water"], dusk: ["book", "ball"], night: ["bed"] };
  let lifeN = 0;
  async function lifeAct() {
    const list = LIFE[st.time], pick = list[lifeN++ % list.length]; ev("life", { time: st.time, act: pick }); st.auto = true;
    switch (pick) {
      case "desk": if (st.task !== "main" || A.g.sc !== "in" || st.state !== "task") await goTo("main", { auto: true }); else await moveDo("stretch", true); break;
      case "book": await takeBook("bookcase-b", true); break;
      case "window": await useThing("sills", true); break;
      case "water": await waterGarden(true); break;
      case "ball": await throwBall(null, true); break;
      case "bed": await goTo("bunk", { auto: true }); break;
    }
    st.auto = false;
  }
  setInterval(() => { if (!st.life || st.busy || document.hidden) return; if (st.time === "night" && st.state === "task" && st.task === "bunk") return; if (performance.now() - st.idleSince > st.lifeMs) { st.idleSince = performance.now(); lifeAct(); } }, 400);

  /* ---- the buttons ---- */
  const pr = (b, on) => b.setAttribute("aria-pressed", on ? "true" : "false");
  function syncPressed() {
    $$("[data-view]").forEach((b) => pr(b, +b.dataset.view === st.view)); $$("[data-room]").forEach((b) => pr(b, b.dataset.room === (st.state === "task" ? st.task : st.want)));
    $$("[data-sw]").forEach((b) => pr(b, st.on.has(b.dataset.sw))); $$("[data-time]").forEach((b) => pr(b, b.dataset.time === st.time)); $$("[data-cel]").forEach((b) => pr(b, st.cel));
    pr($("#mute"), st.mute); pr($("#reduce"), st.reduce); pr($("#dark"), st.dark); pr($("#life"), st.life); pr($("#aim"), st.aim);
    $$("[data-yfocus]").forEach((b) => pr(b, (b.dataset.yfocus === "one") === st.yfocus)); $$("[data-focus]").forEach((b) => pr(b, (b.dataset.focus === "one") === st.focus)); $$("[data-where]").forEach((b) => pr(b, (b.dataset.where === "yard") === st.outside));
    $$("[data-yard]").forEach((b) => pr(b, b.dataset.yard === "porch" ? st.porch : b.dataset.yard === "flag" ? st.flag : st.wet));
  }
  $$("[data-view]").forEach((b) => b.addEventListener("click", () => { wake(); setView(+b.dataset.view); }));
  $$("[data-room]").forEach((b) => b.addEventListener("click", () => goTo(b.dataset.room)));
  $$("[data-sw]").forEach((b) => b.addEventListener("click", () => press(b.dataset.sw)));
  $$("[data-time]").forEach((b) => b.addEventListener("click", () => setTime(b.dataset.time)));
  $$("[data-cel]").forEach((b) => b.addEventListener("click", () => { wake(); setCel(!st.cel); say(st.cel ? "Showing the cellar." : "Showing the house."); }));
  $$("[data-focus]").forEach((b) => b.addEventListener("click", () => { st.focus = b.dataset.focus === "one"; paintState(); syncPressed(); camTo(); }));
  $$("[data-yfocus]").forEach((b) => b.addEventListener("click", () => { st.yfocus = b.dataset.yfocus === "one"; syncPressed(); yardCam("ease"); }));
  $$("[data-where]").forEach((b) => b.addEventListener("click", async () => { wake(); if (b.dataset.where === "yard") await goOutside(); else { await goInside(); if (!st.outside && st.state === "task" && st.task === "door") goTo("main"); } }));
  $$("[data-move]").forEach((b) => b.addEventListener("click", () => moveDo(b.dataset.move)));
  $$("[data-trick]").forEach((b) => b.addEventListener("click", () => trick(b.dataset.trick)));
  $$("[data-yard]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.yard; useThing(k === "porch" ? "porchSwitch" : k === "flag" ? "pole" : "garden-full"); }));
  $$("[data-dog]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.dog; if (k === "throw") throwBall(null); else if (k === "call") callDog(); else if (k === "bed") sendBed(); else if (k === "bowls") fillBowls(); }));
  $("#aim").addEventListener("click", () => { st.aim = !st.aim; syncPressed(); say(st.aim ? "Press a spot to throw the ball there." : "Throwing at a spot is off."); });
  $("#pb").addEventListener("click", () => chalk(false, true)); $("#photo").addEventListener("click", () => photo());
  $("#life").addEventListener("click", () => { st.life = !st.life; st.idleSince = performance.now(); syncPressed(); say(st.life ? "Life of its own is on." : "Life of its own is off."); });
  $("#mute").addEventListener("click", () => { st.mute = !st.mute; syncPressed(); });
  $("#reduce").addEventListener("click", () => { st.reduce = !st.reduce; if (st.reduce) { st.quick = true; stopTyping(); } syncPressed(); });
  $("#dark").addEventListener("click", () => { st.dark = !st.dark; paintState(); syncPressed(); });
  /* a small menu opens in place under its button; Escape closes it */
  $$("[data-menu]").forEach((b) => b.addEventListener("click", () => { const m = $("#" + b.dataset.menu + "Menu"), open = m.hidden; $$("[data-menu]").forEach((o) => { $("#" + o.dataset.menu + "Menu").hidden = true; o.setAttribute("aria-expanded", "false"); }); m.hidden = !open; b.setAttribute("aria-expanded", open ? "true" : "false"); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$("[data-menu]").forEach((o) => { const m = $("#" + o.dataset.menu + "Menu"); if (!m.hidden) { m.hidden = true; o.setAttribute("aria-expanded", "false"); o.focus(); } }); });

  /* start: the gorilla at the desk, the dog in its bed, the day */
  window.HQ = { see: { run: seeRun, runs: () => seeRuns, min: SEE_MIN, using: () => [...usingSet()], box: (w) => figBox(w, elOf(w)), rects: sRects, ink: (w, q) => { const e = elOf(w), b = figBox(w, e), p = b && inkPts(w, e, b); return p ? inkCover(p, q) : 1; } }, st, A, EV, goTo, goDown, goUp, setCel, ground, slope, takeJar, scopeLook, cplan, setCam, camVb, yardCam, yardTarget, putDog, putGor, doTask, press, setView, setTime, setOutside, router: getRouter, routerFor, plan, pj, PJ, unPJ, doors: CFG.doors, room: (id) => CFG.rooms[id], useThing, moveDo, trick, throwBall, petDog, callDog, sendBed, fillBowls, birdVisit, photo, goOutside, goInside, walkAnywhere, lifeAct, ballAt, setD, waterGarden, flagToggle, porchToggle, say, MOVES, YP, CFG, nearUse, arrowStep, reachable, chalk };
  { const t0 = plan().tasks.main; st.dog = t0.dog.slice(); st.dogZ = t0.dogZ; st.dogAfter = "dogbed"; st.dogMir = true; }
  st.on = new Set(CFG.on.day); setView(0); window.HQ.ready = true; window.HQ.readyAt = performance.now();
  st.idleSince = performance.now();
})();
