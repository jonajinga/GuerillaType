/* The camp's board, measured in every state (plans/footer.md). Words: none
   cut, each 4.5 to 1 or better at every hour, season, weather, and theme.
   Signs: 44 px or taller, none over another, all inside the page. The
   drawing: moves nothing when it comes. The log: takes no letter unasked.
   node art/footer/camp/check.cjs */
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), vm = require("vm");
const bad = [], here = (f) => path.join(__dirname, f);
{ /* The light alone, at every hour of every month. */
  const x = {}; vm.createContext(x); vm.runInContext(fs.readFileSync(here("light.js"), "utf8") + ";globalThis.go=campLight;globalThis.L=lum", x);
  const con = (a, b) => { const p = x.L(a), q = x.L(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); }; let n = 0, low = 99;
  for (let month = 1; month < 13; month++) for (let hour = 0; hour < 24; hour += .5) for (const weather of ["clear", "cloud", "rain", "snow", "fog", "wind"]) for (const dark of [false, true]) for (const flat of [false, true]) {
    const v = x.go({ hour, month, weather, dark, flat, fire: 2, date: new Date(2026, month - 1, 15, 12) }).vars; n++;
    for (const [w, a, b] of [["word on a sign", v.word, v.plank], ["a group's name", v["word-h"], v["plank-h"]], ["the page you are on", v["here-w"], v.here], ["the closing line", v.say, v["land-2"]]]) { const c = con(a, b); low = Math.min(low, c); if (c < 4.5) bad.push(`${w} ${c.toFixed(2)} at ${hour}, month ${month}, ${weather}${dark ? ", dark" : ""}${flat ? ", flat" : ""}`); }
  }
  console.log(`${n} lights, the lowest contrast ${low.toFixed(2)}`);
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined }); let n = 0;
  await Promise.all([390, 768, 1024, 1440, 1920].map(async (width) => {
    const p = await b.newPage({ viewport: { width: Math.max(700, width + 60), height: 1100 } });
    p.on("pageerror", (e) => bad.push(`${width}: ${e.message}`));
    await p.goto("file://" + here("board.html"));
    await p.evaluate((w) => { const s = document.getElementById("f-width"); if (![...s.options].some((o) => o.value === String(w))) s.append(new Option(w, w)); s.value = w; }, width);
    for (const theme of ["light", "dark"]) for (const page of ["short", "home"]) for (const who of ["new", "typed", "goal", "long", "child"]) for (const st of ["acc", "", "acc gift"]) {
      const r = await p.evaluate(async ([o, st]) => {
        const $ = (k) => document.getElementById("f-" + k), out = [];
        for (const k in o) $(k).value = o[k]; for (const k of ["acc", "gift"]) $(k).checked = st.split(" ").includes(k);
        $("who").dispatchEvent(new Event("change", { bubbles: true }));
        const two = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); await two();
        const site = document.querySelector(".site"), foot = site.querySelector("footer"), sr = site.getBoundingClientRect(), z = sr.width / site.offsetWidth;
        if (site.scrollWidth > site.clientWidth + 1) out.push("sideways scroll");
        const see = () => {
          const t = [];
          for (const e of foot.querySelectorAll("a,button,p,.cs__name span,.gf__bar span,[role=button]")) {
            if (!e.getClientRects().length) continue; const c = e.getBoundingClientRect(), what = e.textContent.trim().slice(0, 18);
            if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`cut: ${what}`);
            if (c.left < sr.left - 1 || c.right > sr.right + 1) out.push(`outside: ${what}`);
            if (e.matches("a,button,[role=button]")) { t.push([what, c]); if (c.height / z < 43.9 && !/Help it/.test(what)) out.push(`small: ${what}`); }
          }
          for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const [x, a] = t[i], [y, d] = t[j]; if (a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1) out.push(`over: ${x} and ${y}`); }
        };
        const shut = [...foot.querySelectorAll("[aria-expanded]")].filter((e) => e.getClientRects().length);
        if (shut.some((e) => e.getAttribute("aria-expanded") !== "false")) out.push("a group starts open");
        see(); if (shut.length) { shut.forEach((e) => e.click()); await two(); see(); shut.forEach((e) => e.click()); }
        const h = foot.offsetHeight; for (const e of foot.querySelectorAll(".cs__art,.cs__camp")) e.innerHTML = ""; if (foot.offsetHeight !== h) out.push("the drawing moves the page");
        return { out: [...new Set(out)], h };
      }, [{ theme, page, who }, st]);
      n++; for (const x of r.out) bad.push(`${width} ${theme} ${page} ${who} [${st}]: ${x}`);
      if (theme === "light" && page === "short" && who === "new" && st === "acc") console.log(`${width} px: ${r.h} px tall`);
    }
    await p.evaluate(() => { document.getElementById("f-who").value = "new"; document.getElementById("f-who").dispatchEvent(new Event("change", { bubbles: true })); });
    await p.keyboard.type("abc"); if (await p.evaluate(() => document.querySelector("[data-line]").hasAttribute("data-on"))) bad.push(`${width}: the log took a letter unasked`);
    await p.click("[data-line]"); await p.keyboard.type(await p.evaluate(() => [...document.querySelectorAll(".gf__line i")].map((e) => e.textContent).join("")));
    if (!/100% right/.test(await p.textContent(".gf__cue")) || !(await p.$(".flames"))) bad.push(`${width}: the typed log did not light the fire`);
    await p.close();
  }));
  await b.close(); console.log(`${n} states, ${bad.length} faults`); bad.slice(0, 30).forEach((x) => console.log("  " + x)); process.exit(bad.length ? 1 : 0);
})();
