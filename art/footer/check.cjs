/* Every state of the footer's prototype, measured: nothing cut off or
   hidden, every target 44 px or more, no key over the drawing's edge,
   the drawing moves nothing, and no letter taken until the line is pressed.
   node art/footer/check.cjs   (GT_CHROMIUM_PATH if the browser is elsewhere) */
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined }), bad = []; let n = 0;
  const run = async (width) => {
    const p = await b.newPage({ viewport: { width: Math.max(700, width + 60), height: 1100 } });
    p.on("pageerror", (e) => bad.push(`${width}: ${e.message}`));
    await p.goto("file://" + path.join(__dirname, "board.html"));
    for (const dir of "123") for (const theme of ["light", "dark"]) for (const page of ["short", "long", "home"]) for (const st of ["acc", "", "acc gift", "acc child", "child"]) {
      const r = await p.evaluate(async ([o, st]) => {
        const $ = (k) => document.getElementById("f-" + k);
        for (const k in o) $(k).value = o[k];
        for (const k of ["acc", "gift", "child"]) $(k).checked = st.split(" ").includes(k);
        $("dir").dispatchEvent(new Event("change", { bubbles: true }));
        await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
        const out = [], site = document.querySelector(".site"), foot = site.querySelector("footer"), sr = site.getBoundingClientRect(), z = sr.width / site.offsetWidth;
        const see = () => {
          for (const e of foot.querySelectorAll("a,button,p,span,h5,[role=button]")) {
            if (!e.getClientRects().length) continue;
            const c = e.getBoundingClientRect();
            if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`cut: ${e.textContent.trim().slice(0, 20)}`);
            if (c.left < sr.left - 1 || c.right > sr.right + 1) out.push(`outside: ${e.textContent.trim().slice(0, 20)}`);
            if (e.matches("a,button,[role=button]") && !e.closest(".gf__end,.cf__end p:not(:last-child)") && c.height / z < 43.9) out.push(`small: ${e.textContent.trim()} ${(c.height / z).toFixed(1)}`);
          }
          const t = [...foot.querySelectorAll("a,button,[role=button]")].filter((e) => e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()]);
          for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const [x, a] = t[i], [y, d] = t[j]; if (a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1) out.push(`over: ${x.textContent.trim().slice(0, 15)} and ${y.textContent.trim().slice(0, 15)}`); }
          /* Each key lies on the board's own shape. */
          const path = foot.querySelector(".b"), svg = path && path.ownerSVGElement;
          if (svg) { const m = svg.getScreenCTM().inverse(); for (const [e, a] of t) { if (!e.closest(".gf__board")) continue; for (const [x, y] of [[a.left + 3, a.top + 3], [a.right - 3, a.top + 3], [a.right - 3, a.bottom - 1], [a.left + 3, a.bottom - 1]]) { const q = new DOMPoint(x, y).matrixTransform(m); if (!path.isPointInFill(q)) out.push(`off the board: ${e.textContent.trim().slice(0, 15)}`); } } }
        };
        const shut = [...foot.querySelectorAll("[aria-expanded]")].filter((e) => e.getClientRects().length);
        if (shut.some((e) => e.getAttribute("aria-expanded") !== "false")) out.push("a group starts open");
        see();
        if (shut.length) { shut.forEach((e) => e.click()); await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); see(); shut.forEach((e) => e.click()); }
        const h = foot.offsetHeight, art = foot.querySelector(".gf__art svg"); if (art) { art.remove(); if (foot.offsetHeight !== h) out.push("the drawing moves the page"); }
        return { out: [...new Set(out)], h };
      }, [{ width: String(width), dir, theme, page }, st]);
      n++; for (const x of r.out) bad.push(`${width} d${dir} ${theme} ${page} [${st}]: ${x}`);
      if (theme === "light" && page === "short" && st === "acc") console.log(`${width} px, direction ${dir}: ${r.h} px tall`);
    }
    await p.evaluate(() => { document.getElementById("f-dir").value = "1"; document.getElementById("f-dir").dispatchEvent(new Event("change", { bubbles: true })); });
    await p.keyboard.type("abc");
    if (await p.evaluate(() => document.querySelector("[data-line]").hasAttribute("data-on"))) bad.push(`${width}: the line took a letter unasked`);
    await p.click("[data-line]"); const text = await p.evaluate(() => [...document.querySelectorAll(".gf__line i")].map((e) => e.textContent).join(""));
    await p.keyboard.type(text); if (!/100% right/.test(await p.textContent(".gf__cue"))) bad.push(`${width}: the line did not finish: ${await p.textContent(".gf__cue")}`);
    const ms = await p.evaluate(() => { const f = document.querySelector(".gf"), t = performance.now(); for (let i = 0; i < 50; i++) footArt(f, D.m).stop(); return (performance.now() - t) / 50; });
    console.log(`${width} px: one drawing ${ms.toFixed(2)} ms`);
    await p.close();
  };
  await Promise.all([390, 768, 1440, 1920].map(run)); await b.close();
  console.log(`${n} states, ${bad.length} faults`); bad.slice(0, 40).forEach((x) => console.log("  " + x)); process.exit(bad.length ? 1 : 0);
})();
