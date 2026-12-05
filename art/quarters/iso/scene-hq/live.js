/* The headquarters page: the whole house in one SVG, four views, a gorilla and a dog that walk through the
   doorways, light switches worked by walking to them, three times of day, a focus option, and the house from
   outside. route.mjs (pasted above this script) finds the way; CFG holds each view's drawing and plan. */
(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* the data (four views, the poses, the outside) travels gzipped, as base64, and is opened here with the browser's own gunzip */
  const CFG = JSON.parse(await new Response(new Blob([Uint8Array.from(atob($("#cfg").textContent.trim()), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  const ids = CFG.roomIds, S = CFG.S, COS = 0.8660254037844386, W = 5, D = 4;
  const router = {}, sleep = (ms) => (st.quick || st.reduce ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
  const st = { view: 0, dogAfter: null, time: "day", dark: false, focus: true, outside: false, mute: false, reduce: matchMedia("(prefers-reduced-motion: reduce)").matches, on: new Set(), room: "main", task: "main", pos: [0, 0], mir: false, pose: "type0", state: "task", tok: 0, quick: false, dog: [0, 0], dogMir: false, dogZ: 0, dogPose: "lie", ctx: null };
  const BODY = CFG.body, svg = $("#house"), yard = $("#yard"), stage = $("#stage");
  const rot = (x, y, v) => { switch (v & 3) { case 0: return [x, y]; case 1: return [D - y, x]; case 2: return [W - x, D - y]; default: return [y, W - x]; } };
  const pj = (x, y, z = 0, v = st.view) => { const [rx, ry] = rot(x, y, v); return [(rx - ry) * S * COS, (rx + ry) * S * 0.5 - z * S]; };
  const V = () => CFG.views[st.view], plan = () => V().plan;
  const roomOf = (x, y) => ids.find((id) => { const r = CFG.rooms[id]; return x > r.x0 - 0.3 && x < r.x1 + 0.3 && y > r.y0 - 0.3 && y < r.y1 + 0.3; }) || st.room;
  const getRouter = () => router[st.view] || (router[st.view] = makeRouter({ rooms: CFG.rooms, doors: CFG.doors, obstacles: plan().obstacles }));
  const SORT_R = { g: 0.25, d: 0.17 };                         // the half width of the box a figure sorts by (its body is narrower than the circle it keeps clear)

  /* ---- sound: only after a press ---- */
  const blip = (f, d = 0.06, g = 0.05, type = "triangle") => { if (st.mute || !st.ctx) return; const c = st.ctx, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = g; a.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d); o.connect(a); a.connect(c.destination); o.start(); o.stop(c.currentTime + d); };
  const wake = () => { if (!st.ctx) { try { st.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { st.ctx = null; } } };

  /* ---- the sprites and the painter's order ---- */
  const gor = () => $("#mGor"), dog = () => $("#mDog");
  const setPose = (name) => { st.pose = name; const m = $(".mir", gor()); m.innerHTML = CFG.poses[name] || st.custom?.[name] || ""; };
  const setDogPose = (name) => { st.dogPose = name; $(".mir", dog()).innerHTML = CFG.dogs[name]; };
  const place = (el, x, y, z, mir) => { const [X, Y] = pj(x, y, z); el.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)})`); $(".mir", el).setAttribute("transform", mir ? "scale(-1 1)" : ""); };
  const E6 = 1e-6, COSV = COS;
  const rbb = (b) => { const p = [rot(b[0], b[1], st.view), rot(b[3], b[4], st.view)]; return [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), b[2], Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1]), b[5]]; };
  /* the kit's tests: a is behind b if a plane puts it there; two boxes whose screen shadows miss need no order */
  const behind = (a, b) => a[3] <= b[0] + E6 || a[4] <= b[1] + E6 || a[5] <= b[2] + E6;
  const sx = (q) => [(q[0] - q[4]) * COSV, (q[3] - q[1]) * COSV], sy = (q) => [(q[0] + q[1]) * 0.5 - q[5], (q[3] + q[4]) * 0.5 - q[2]];
  const ov2 = (p, q) => p[0] < q[1] - E6 && q[0] < p[1] - E6;
  const shadowsMeet = (a, b) => ov2(sx(a), sx(b)) && ov2(sy(a), sy(b));
  /* the boxes of a drawn group, in the world (a group of low walls lists one for each piece) */
  const piecesOf = (g) => g._pb || (g._pb = g.getAttribute("data-bb").split(";").map((t) => t.trim().split(" ").map(Number)));
  let things = null;
  const index = () => { things = $(".l-things", svg); };
  /* Where a figure goes among the things: after every thing that lies behind it and before every thing that lies in front.
     The standing walls are drawn first of all, so they count as behind. */
  /* a must come before b, or b before a, or neither, by the pieces' boxes (the kit's tests) */
  const rel = (pa, pb) => {
    let ab = false, ba = false;
    for (const p of pa) for (const q of pb) { if (!shadowsMeet(p, q)) continue; const x = behind(p, q), y = behind(q, p); if (x && !y) ab = true; else if (y && !x) ba = true; }
    return ab && !ba ? 1 : ba && !ab ? -1 : 0;
  };
  const sortSprite = (el, x, y, r, h, z0, after) => {
    const me = rbb([x - r, y - r, z0, x + r, y + r, h]), kids = [...things.children].filter((g) => g !== el && g.hasAttribute("data-bb"));
    const need = [], need2 = [];   // the things that must be drawn before the figure, and the things that must come after it
    let lastAfter = -1, firstBefore = 1e9;
    kids.forEach((g, i) => { for (const p of piecesOf(g)) { const q = rbb(p); if (!shadowsMeet(me, q)) continue; const ab = behind(me, q), ba = behind(q, me); if (ab && !ba) { firstBefore = Math.min(firstBefore, i); need2.push(i); } else if (ba && !ab) { lastAfter = Math.max(lastAfter, i); need.push(i); } } });
    let at = lastAfter + 1;
    if (after) { const t = $(`[data-id="${after}"]`, things), ti = kids.indexOf(t); if (ti >= 0) { at = Math.max(at, ti + 1); need.push(ti); } }
    if (at <= firstBefore) { if (at >= kids.length) things.appendChild(el); else things.insertBefore(el, kids[at]); return; }
    /* a thing that has to come after the figure stands earlier in the page than one that has to come before it: no place fits
       between them as things stand, so put the whole page in order again (nearest to the order it has), figure included */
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
  };
  const dim = () => { $$(".rm", svg).forEach((g) => g.classList.toggle("on", g.classList.contains("rm-" + st.room))); };
  const setRoom = (r) => { if (r !== st.room) { st.room = r; dim(); syncPressed(); camTo(); } };
  const GH = 1.5, DH = 0.5, FOOT = 0.04;   // a figure's box starts a hair above the floor, so it stands on a threshold or a rug rather than beside it
  const putGor = (x, y, o = {}) => { const z = o.z ?? st.gz ?? 0; st.pos = [x, y]; const e = gor(); e._pb = null; e.setAttribute("data-bb", [x - SORT_R.g, y - SORT_R.g, z + FOOT, x + SORT_R.g, y + SORT_R.g, GH].map((v) => +v.toFixed(3)).join(" ")); place(e, x, y, 0, st.mir); sortSprite(e, x, y, SORT_R.g, GH, z + FOOT, o.after ?? st.gafter); if (!o.keep) setRoom(roomOf(x, y)); };
  const putDog = (x, y) => { st.dog = [x, y]; const e = dog(); e._pb = null; e.setAttribute("data-bb", [x - SORT_R.d, y - SORT_R.d, st.dogZ + FOOT, x + SORT_R.d, y + SORT_R.d, st.dogZ + DH].map((v) => +v.toFixed(3)).join(" ")); place(e, x, y, st.dogZ, st.dogMir); sortSprite(e, x, y, SORT_R.d, st.dogZ + DH, st.dogZ + FOOT, st.dogAfter); };

  /* ---- walking ---- */
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  async function walk(who, pts, tok) {
    const isG = who === "g", speed = isG ? 1.5 : 2.1, names = isG ? ["walk1", "walk2"] : ["runA", "runC", "runB", "runD"];
    for (const p of pts) {
      let [x0, y0] = isG ? st.pos : st.dog; const dist = Math.hypot(p[0] - x0, p[1] - y0), t0 = performance.now(), dur = (dist / speed) * 1000;
      const sdx = pj(p[0], p[1], 0)[0] - pj(x0, y0, 0)[0]; if (Math.abs(sdx) > 1) { if (isG) st.mir = sdx < 0; else st.dogMir = sdx < 0; }
      if (st.quick || st.reduce) { if (isG) putGor(p[0], p[1]); else putDog(p[0], p[1]); continue; }
      let last = -1;
      for (;;) {
        if (tok !== (isG ? st.tok : st.dtok)) return false;
        if (st.quick && isG) { putGor(p[0], p[1]); break; }
        const k = Math.min(1, (performance.now() - t0) / dur), x = x0 + (p[0] - x0) * k, y = y0 + (p[1] - y0) * k;
        const step = Math.floor(((performance.now() - t0) / (isG ? 230 : 110)) % names.length);
        if (step !== last) { last = step; if (isG) { setPose(names[step]); if (step === 0) blip(110, 0.05, 0.03, "sine"); } else setDogPose(names[step]); }
        if (isG) putGor(x, y); else { st.dogZ = 0; putDog(x, y); }
        if (k >= 1) break; await frame();
      }
    }
    return true;
  }
  const clear = (a, b) => getRouter().free(b[0], b[1]);

  /* ---- the dog: waits a little, then goes to its place and lies down ---- */
  async function dogGo(room) {
    const tok = ++st.dtok, t = plan().tasks[room]; st.dogTarget = room;
    if (!st.quick && !st.reduce) await sleep(900); if (tok !== st.dtok) return;
    const r = getRouter().route(st.dog, t.dog, BODY.dog); if (!r) return;
    st.dogZ = 0; st.dogAfter = null; setDogPose("runA");
    if (!(await walk("d", r, tok))) return;
    st.dogZ = t.dogZ || 0; st.dogMir = !!t.dogLie || st.dogMir; st.dogAfter = t.dogLie ? "dogbed" : null; setDogPose("lie"); putDog(t.dog[0], t.dog[1]);
  }

  /* ---- a room's task ---- */
  let typing = null;
  const stopTyping = () => { clearInterval(typing); typing = null; };
  const TASK_Z = { type: 0.3, read: 0.3, sleep: 0.48, door: 0.03 };
  function doTask(task) {
    const t = plan().tasks[task]; st.state = "task"; st.task = task; st.mir = t.mir; stopTyping();
    const z = TASK_Z[t.kind] || 0;
    if (t.kind === "type") { setPose("type0"); if (!st.reduce) { let i = 0; typing = setInterval(() => { i++; setPose(["type1", "type0", "type2", "type0"][i % 4]); if (i % 2) blip(1800 + (i % 5) * 90, 0.02, 0.015, "square"); }, 170); } }
    else if (t.kind === "read") setPose("read"); else if (t.kind === "sleep") setPose(CFG.lie ? "lie" : "sleep");
    else if (t.kind === "bench") { st.custom = { b0: t.svg[0], b1: t.svg[1] }; setPose("b1"); if (!st.reduce) { let i = 0; typing = setInterval(() => { i++; setPose(i % 2 ? "b0" : "b1"); if (i % 2) blip(520, 0.04, 0.03, "square"); }, 420); } }
    else setPose("look");
    st.gz = z; st.gafter = t.after || null;
    putGor(t.spot[0], t.spot[1], { z, after: t.after }); dim(); syncPressed(); camTo();
  }
  // the things the figure may be touching at either end of a walk: the seat it leaves, the one it is going to
  const holds = (task) => [...(plan().tasks[st.task]?.hold || []), ...(plan().tasks[task]?.hold || [])];
  async function goTo(task, o = {}) {
    wake(); const tok = ++st.tok; stopTyping(); st.state = "walk"; st.want = task; st.quick = !!o.quick; st.pending = null; st.gz = 0; st.gafter = null; syncPressed();
    const t = plan().tasks[task], r = getRouter().route(st.pos, t.spot, BODY.gorilla, holds(task));
    dogGo(task);
    if (r) { setPose("walk1"); if (!(await walk("g", r, tok))) return; }
    if (tok !== st.tok) return; st.quick = false; doTask(task);
  }

  /* ---- the switches: walk to it, reach, toggle, go back to what was being done ---- */
  async function press(room) {
    wake(); blip(660, 0.05, 0.04);
    if (st.pending === room) { st.quick = true; return; }                       // a second press finishes at once
    const tok = ++st.tok, back = st.want || st.task, s = plan().sw[room]; stopTyping(); st.pending = room; st.state = "walk"; st.quick = st.reduce; st.gz = 0; st.gafter = null; syncPressed();
    const r = getRouter().route(st.pos, s.spot, BODY.gorilla, holds(null));
    if (r) { setPose("walk1"); if (!(await walk("g", r, tok))) return; }
    if (tok !== st.tok) return;
    st.mir = s.mir; st.custom = { r0: s.svg[0], r1: s.svg[1] };
    if (!st.quick) { setPose("r0"); putGor(...s.spot); await sleep(260); if (tok !== st.tok) return; }
    setPose("r1"); putGor(...s.spot);
    if (!st.quick) await sleep(240); if (tok !== st.tok) return;
    setLight(room, !st.on.has(room)); blip(st.on.has(room) ? 880 : 520, 0.08, 0.06);
    if (!st.quick) await sleep(220); if (tok !== st.tok) return;
    st.pending = null; st.quick = false; goTo(back);
  }
  function setLight(room, on) { on ? st.on.add(room) : st.on.delete(room); paintState(); syncPressed(); }

  /* ---- the state of the drawing: time, theme, lights, focus ---- */
  function classes(el) {
    el.setAttribute("class", ["sx", "t-" + st.time, st.dark ? "m-dark" : "m-light", st.focus && el === svg ? "focus" : "", ...[...st.on].map((r) => "s-" + r), st.on.size && (st.time !== "day") ? "" : "", st.time !== "day" ? "s-porch" : ""].filter(Boolean).join(" "));
  }
  const paintState = () => { classes(svg); classes(yard); document.body.classList.toggle("dark", st.dark); };
  function setTime(t) {
    if (t === st.time) return; wake();
    const ghost = !st.reduce ? svg.cloneNode(true) : null; if (ghost) { ghost.removeAttribute("id"); ghost.classList.add("ghost"); ghost.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id")); svg.after(ghost); }
    st.time = t; st.on = new Set(CFG.on[t]); paintState(); syncPressed();
    if (ghost) { ghost.style.transition = "opacity .7s"; requestAnimationFrame(() => requestAnimationFrame(() => (ghost.style.opacity = 0))); setTimeout(() => ghost.remove(), 800); }
  }

  /* ---- the camera: the whole house, or the room the gorilla is in (an animated zoom; at once with reduced motion) ---- */
  let camT = 0;
  const camVb = () => (st.focus ? V().frames[st.room] || V().vb : V().vb);
  function setCam(to, animate) {
    cancelAnimationFrame(camT); const from = st.cam || to;
    if (!animate || st.reduce || from.every((v, i) => Math.abs(v - to[i]) < 0.5)) { st.cam = to.slice(); svg.setAttribute("viewBox", to.join(" ")); return; }
    const t0 = performance.now(), dur = 650, ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
    const tick = (now) => { const k = Math.min(1, (now - t0) / dur), e = ease(k); st.cam = from.map((v, i) => v + (to[i] - v) * e); svg.setAttribute("viewBox", st.cam.map((v) => +v.toFixed(1)).join(" ")); if (k < 1) camT = requestAnimationFrame(tick); };
    camT = requestAnimationFrame(tick);
  }
  const camTo = () => setCam(camVb(), true);

  /* ---- views ---- */
  function setView(v) {
    const was = st.view; st.view = v; const c = CFG.views[v]; svg.innerHTML = c.body; st.cam = null; setCam(camVb(), false); yardHide(); index();
    st.tok++; st.dtok++; stopTyping();
    const t = plan().tasks, cur = st.state === "task" ? st.task : st.want || st.task;
    st.task = cur; doTask(cur); st.pending = null;
    const dr = st.dogTarget || "main", dt = t[dr]; st.dogZ = dt.dogZ || 0; st.dogAfter = dt.dogLie ? "dogbed" : null; setDogPose("lie"); st.dogMir = !!dt.dogLie; putDog(dt.dog[0], dt.dog[1]);
    dim(); paintState(); syncPressed();
    $("#vlabel").textContent = ["View 1 of 4", "View 2 of 4", "View 3 of 4", "View 4 of 4"][v]; void was;
  }
  function yardHide() { svg.style.display = st.outside ? "none" : ""; yard.style.display = st.outside ? "" : "none"; $("#houseCtl").hidden = st.outside; }
  function setOutside(o) { st.outside = o; if (o && !yard.firstChild) yard.innerHTML = CFG.yardBody; yardHide(); syncPressed(); }

  /* ---- the buttons ---- */
  const pr = (b, on) => b.setAttribute("aria-pressed", on ? "true" : "false");
  function syncPressed() {
    $$("[data-view]").forEach((b) => pr(b, +b.dataset.view === st.view)); $$("[data-room]").forEach((b) => pr(b, b.dataset.room === (st.state === "task" ? st.task : st.want)));
    $$("[data-sw]").forEach((b) => pr(b, st.on.has(b.dataset.sw))); $$("[data-time]").forEach((b) => pr(b, b.dataset.time === st.time));
    pr($("#mute"), st.mute); pr($("#reduce"), st.reduce); pr($("#dark"), st.dark);
    $$("[data-focus]").forEach((b) => pr(b, (b.dataset.focus === "one") === st.focus)); $$("[data-where]").forEach((b) => pr(b, (b.dataset.where === "yard") === st.outside));
  }
  $$("[data-view]").forEach((b) => b.addEventListener("click", () => { wake(); setView(+b.dataset.view); }));
  $$("[data-room]").forEach((b) => b.addEventListener("click", () => goTo(b.dataset.room)));
  $$("[data-sw]").forEach((b) => b.addEventListener("click", () => press(b.dataset.sw)));
  $$("[data-time]").forEach((b) => b.addEventListener("click", () => setTime(b.dataset.time)));
  $$("[data-focus]").forEach((b) => b.addEventListener("click", () => { st.focus = b.dataset.focus === "one"; paintState(); syncPressed(); camTo(); }));
  $$("[data-where]").forEach((b) => b.addEventListener("click", () => setOutside(b.dataset.where === "yard")));
  $("#mute").addEventListener("click", () => { st.mute = !st.mute; syncPressed(); });
  $("#reduce").addEventListener("click", () => { st.reduce = !st.reduce; if (st.reduce) { st.quick = true; stopTyping(); } syncPressed(); });
  $("#dark").addEventListener("click", () => { st.dark = !st.dark; paintState(); syncPressed(); });

  /* start: the gorilla at the desk, the dog in its bed, the day */
  st.dtok = 0; window.HQ = { st, goTo, setCam, camVb, putDog, doTask, press, setView, setTime, setOutside, router: getRouter, plan, pj, putGor, doors: CFG.doors, room: (id) => CFG.rooms[id] };
  st.on = new Set(CFG.on.day); setView(0); window.HQ.ready = true; window.HQ.readyAt = performance.now();
})();
