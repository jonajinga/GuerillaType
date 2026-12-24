/* The footer's drawing and its line to type (plans/footer.md, direction 1),
   as they would stand in assets/js/foot.js, which the page asks for only
   when the footer comes near. It reads the mark's own paths and makes no
   drawing of its own: the head keeps its shape and its size, and only the
   body and the board grow. */

/* One drawing. m: the mark's parts; w, h: the body's box in the mark's
   units; board: { r, b, notchTop, notchBottom, rx } in the same units. */
function markWide(m, face, { w, h, b0, notch, nod = 0 }) {
  const dx = w - 311, dy = h - 388, f = (n) => +n.toFixed(1);
  /* Legs a little longer where the plate needs the room; a back that dips
     and rises to the shoulders, as a gorilla's does, instead of one line. */
  const leg = (h + 62 - b0) - 79, dip = Math.min(1, dx / 500);
  const at = (x, y) => [x + (x > (y < 300 ? 240 : 290) ? dx : 0), y + (y > 330 ? dy - (y < 400 ? leg : 0) : 0) + (nod && y < 236 && x > 262 ? nod : 0)];
  const spine = `C${f(212 + dx * .09)},${f(158.7 - 6 * dip)} ${f(222 + dx * .42)},${f(156 + 13 * dip)} ${f(226 + dx * .72)},${f(155 + 9 * dip)} C${f(236 + dx * .88)},${f(155 + 3 * dip)} ${f(246 + dx)},${f(155.5 - 6 * dip)} ${f(255.38 + dx)},${f(151.38 - 5 * dip)}`;
  const move = (d) => d.replace(/([MCLHVA])([^MCLHVAZ]*)/g, (_, c, a) => {
    const n = a.trim().split(/[\s,]+/).filter(Boolean).map(Number), o = [];
    for (let i = 0; i < n.length; i += 2) o.push(at(n[i], n[i + 1]).map(f).join(","));
    return c + o.join(" ");
  });
  const slide = `translate(${f(dx)} ${nod})`;
  const p = (cls, d) => `<path class="${cls === "ink" || cls === "band" || cls === "pupil" ? "i" : "p"}" fill-rule="evenodd" d="${d}"/>`;
  const x0 = 149, y0 = 185, x1 = 359 + dx, y1 = b0, xr = x1 - 36, nx = x1 - 95, [nt, nb] = notch;
  const board = `M${x0},202C${x0},192.6 156.6,185 166,185H${f(xr - 73)}C${f(xr - 34)},186 ${f(xr)},215 ${f(xr)},242V${f(nt - 7)}Q${f(xr)},${f(nt)} ${f(xr - 7)},${f(nt)}H${f(nx + 5)}Q${f(nx)},${f(nt)} ${f(nx)},${f(nt + 5)}V${f(nb - 5)}Q${f(nx)},${f(nb)} ${f(nx + 5)},${f(nb)}H${f(x1 - 10)}Q${f(x1)},${f(nb)} ${f(x1)},${f(nb + 10)}V${f(y1 - 17)}Q${f(x1)},${f(y1)} ${f(x1 - 17)},${f(y1)}H166Q${x0},${f(y1)} ${x0},${f(y1 - 17)}Z`;
  return `<svg viewBox="98 62 ${f(w)} ${f(h)}" aria-hidden="true" focusable="false">${p("ink", m.body.split("C204.75,160.02 218.25,157.68 231.75,155.38 C239.63,154.03 248.58,155.56 255.38,151.38").map(move).join(spine))}<g transform="${slide}">${p("paper", m.ear)}${m.band.map(([c, d]) => p(c, d)).join("")}${face.map(([c, d]) => p(c, d)).join("")}</g><path class="b" d="${board}"/></svg>`;
}

function footArt(root, m, { moves = true } = {}) {
  const body = root.querySelector(".gf__body"), board = root.querySelector(".gf__board"), art = root.querySelector(".gf__art"), rows = root.querySelectorAll(".gf__row");
  let nod = 0, face = "original", timer = 0;
  const k = () => parseFloat(getComputedStyle(board).borderTopLeftRadius) / 17;
  const off = (el, prop) => { let n = 0; for (let e = el; e && e !== body; e = e.offsetParent) n += e[prop]; return n; };
  function draw() {
    const u = k(), W = body.offsetWidth / u, H = body.offsetHeight / u, two = rows[1], top = off(two, "offsetTop"), end = off(board, "offsetTop") + board.offsetHeight;
    if (!W || !u) return;
    art.innerHTML = markWide(m, m.faces[face], { w: W, h: H, b0: end / u + 62, notch: [(top - 3) / u + 62, (top + two.offsetHeight + 5) / u + 62], nod });
    root.setAttribute("data-drawn", "");
  }
  const look = (f, ms) => { if (!moves) return; face = f; draw(); clearTimeout(timer); if (ms) timer = setTimeout(() => { face = "original"; draw(); }, ms); };
  const bob = () => { if (!moves) return; nod = 3; draw(); setTimeout(() => { nod = 0; draw(); }, 110); };
  const ro = new ResizeObserver(draw); ro.observe(body);
  draw();
  return { look, bob, stop: () => { ro.disconnect(); clearTimeout(timer); } };
}

/* A line to type, in place. It takes nothing until the person presses it. */
function footLine(bar, { text, by, cue = "Today's line. Press to type it.", unit = "wpm", art }) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let typed = "", t0 = 0, done = false, box = null;
  function show(note) {
    const at = typed.length;
    const line = !bar.hasAttribute("data-on") ? esc(text) : [...text].map((c, i) => `<i class="${i < at ? (typed[i] === c ? "ok" : "no") : i === at ? "at" : ""}">${esc(c)}</i>`).join("");
    bar.querySelector(".gf__line").innerHTML = line;
    const c = bar.querySelector(".gf__cue"); c.textContent = note || cue; if (done) c.setAttribute("role", "status"); else c.removeAttribute("role");
  }
  function rest() { typed = ""; t0 = 0; done = false; bar.removeAttribute("data-on"); bar.setAttribute("role", "button"); bar.tabIndex = 0; if (box) { box.remove(); box = null; } show(); }
  function start() {
    if (box) return;
    bar.setAttribute("data-on", ""); bar.removeAttribute("role"); bar.removeAttribute("tabindex"); typed = ""; done = false; t0 = 0;
    box = document.createElement("input");
    Object.assign(box, { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false }); box.setAttribute("autocorrect", "off");
    box.setAttribute("aria-label", `Type this line: ${text}`);
    box.addEventListener("input", () => {
      if (done) return;
      if (!t0) t0 = performance.now();
      const was = typed.length; typed = box.value.slice(0, text.length).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
      if (typed.length > was && text[typed.length - 1] === " ") art && art.bob();
      if (typed.length === text.length) {
        done = true; const min = (performance.now() - t0) / 60000, good = [...text].filter((c, i) => typed[i] === c).length;
        show(`${by}. ${Math.round(good / 5 / min)} ${unit}, ${Math.floor(100 * good / text.length)}% right.`);
        art && art.look("wink", 1400); box.readOnly = true;
      } else show("Type the line. Esc leaves it.");
    });
    box.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") { rest(); bar.focus(); } });
    box.addEventListener("blur", () => { if (!done) rest(); });
    bar.append(box); show("Type the line. Esc leaves it."); box.focus({ preventScroll: true });
  }
  bar.addEventListener("click", () => { if (done) rest(); start(); });
  bar.addEventListener("keydown", (e) => { if (e.target === bar && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (done) rest(); start(); } });
  show();
  return { rest };
}
