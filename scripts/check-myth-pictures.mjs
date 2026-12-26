#!/usr/bin/env node
/* check-myth-pictures: the pictures of the myths (release 293;
   plans/quality-wave.md, item 13c; src/data/myth-pictures.json,
   scripts/make-myth-pictures.mjs, src/_data/myths.js,
   src/_includes/partials/corpus/list.njk, reader/myth-picture.js,
   util/picture-viewer.js, src/myths-credits.njk).

   Node:
     A. 136 pictures, one for each myth but the one left out
        (Sir Gawain's Marriage, whose rights cannot be confirmed). Every
        picture and thumbnail is a file; every myth id is a real myth,
        each whole since release 392; each picture serves one myth; each
        has alt text, a credit and the rights in plain words; no review
        note, file or repository is in the data or the words.
   Browser (BASE_URL):
     B. /myths/: every myth with a picture shows its thumbnail, with
        alt text, a set size and lazy loading; a myth without one keeps
        the space; no 800 px picture is fetched by the list.
     C. The reading view: the picture at the top, the same whether the
        myth is opened by its address or by an old part's, one line of credit and a named i button that
        opens the rights; pressed, the picture viewer opens it with the
        same line and rights.
     D. The typing page shows no picture, during a run too.
     E. In the dark theme a print sits on a light mat, in the list, the
        reading view and the viewer; a painting does not.
     F. The credits page lists each work with its artist, year and
        source; the license page names the pictures.
     G. At 320, 390 and 1440 px: nothing wider than the screen, no
        credit cut or ellipsized, no picture overflowing; the
        reading view shifts nothing as it loads.

   Usage: node scripts/check-myth-pictures.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-myth-pictures.mjs */

import fs from "node:fs";
import path from "node:path";
import { counter, openBrowser } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const D = read("src/data/myth-pictures.json");
const meta = read("src/data/myths/meta.json");
const LEFT_OUT = "sir-gawains-marriage";
/* The tellings that came in whole in release 392 (a paragraph over 600
   words had kept them out of the parts): no picture yet. */
const NOT_YET = ["diana-and-actaeon", "phaeton", "the-myrmidons", "return-of-ulysses", "the-infernal-regions", "leir", "sir-launcelot", "sir-palamedes", "perceval", "sir-perceval", "morte-darthur"];

console.log("\n## A. The data");
{
  const ids = new Set(meta.ids);
  chk(D.pictures.length === 136, "136 pictures", String(D.pictures.length));
  const missing = D.pictures.flatMap((p) => [p.src, p.thumb]).filter((f) => !fs.existsSync(path.join("src", f)) || fs.statSync(path.join("src", f)).size < 1000);
  chk(missing.length === 0, "every picture and thumbnail is a file", missing.slice(0, 4).join(" "));
  const bad = Object.keys(D.myths).filter((id) => !ids.has(id));
  chk(!D.parts && bad.length === 0, "every myth id is a real myth, and no picture is listed by part", bad.slice(0, 4).join(" "));
  const unpictured = meta.ids.filter((id) => D.myths[id] == null);
  chk(unpictured.sort().join() === [LEFT_OUT, ...NOT_YET].sort().join(), "only Sir Gawain's Marriage and the eleven myths new in release 392 have no picture", unpictured.join(" "));
  const shared = D.pictures.filter((p, i) => Object.values(D.myths).filter((v) => v === i).length !== 1);
  chk(shared.length === 0, "each picture serves one myth", shared.map((p) => p.story).slice(0, 4).join(" "));
  const sparse = D.pictures.filter((p) => !p.alt || p.alt.length < 20 || !p.work || !p.source || !/^https:\/\/commons\.wikimedia\.org\//.test(p.source) || !p.rights || !/^painting|print$/.test(p.kind));
  chk(sparse.length === 0, "each has alt text, its work, a source and rights, and its kind", sparse.map((p) => p.story).slice(0, 4).join(" "));
  const words = D.pictures.map((p) => [p.alt, p.work, p.artist || "", p.year || "", p.rights].join(" ")).join("\n");
  chk(!/[–—]/.test(words) && !/\.(jpe?g|png|webp|svg)\b|github|repository|Commons states|fit_note/i.test(words) && !JSON.stringify(D).includes("fit_note"), "no dash, file, repository or review note in the words");
  chk(D.pictures.every((p) => /^In the public domain in the United States: /.test(p.rights)), "each rights line starts with the public domain in the United States");
  const noYear = D.pictures.filter((p) => !p.year);
  chk(noYear.length === 4 && noYear.every((p) => /date is not recorded/.test(p.rights)), "four pictures show no year, and say their date is not recorded", String(noYear.length));
  const sizes = D.pictures.filter((p) => p.w > 800 || p.tw > 160 || (p.w !== 800 && p.tw !== 160 && false) || !p.h || !p.th);
  chk(sizes.length === 0, "no picture is wider than 800 px, no thumbnail wider than 160", sizes.map((p) => p.story).slice(0, 4).join(" "));
  const notices = fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8");
  const unlisted = D.pictures.filter((p) => !notices.includes(`\`${path.basename(p.src, ".webp")}\``));
  chk(unlisted.length === 0 && /## Myth pictures/.test(notices), "THIRD-PARTY-NOTICES.md lists every picture", unlisted.map((p) => p.story).slice(0, 4).join(" "));
}

if (!B) { console.log("\n(no BASE_URL: the browser sections are skipped)"); done(); }

const { browser, errors, page } = await openBrowser();
const MAT = "rgb(239, 232, 216)";
const withPic = meta.ids.filter((id) => D.myths[id] != null);
const first = D.pictures.findIndex((p) => p.kind === "painting");
const printI = D.pictures.findIndex((p) => p.kind === "print");
const mythOf = (i) => Object.entries(D.myths).find(([, v]) => v === i)[0];
/* An old part's id that lands on myth `id` (release 392), or the id itself. */
const MOVED = read("src/data/myth-moved.json").moved;
const oldPartOf = (id) => (Object.entries(MOVED).find(([k, e]) => e[0] === id && k !== id) || [id])[0];
const creditOf = (p) => `${p.work}, ${[p.artist || "Artist unknown", p.year].filter(Boolean).join(", ")}`;

console.log("\n## B. The list");
{
  const requests = [];
  const { ctx, p } = await page({ width: 390, height: 844 });
  p.on("request", (r) => requests.push(new URL(r.url()).pathname));
  await p.goto(B + "/myths/", { waitUntil: "load" });
  await p.waitForTimeout(500);
  const info = await p.evaluate(() => {
    const rows = [...document.querySelectorAll("#corpus-list .lib-item")];
    return rows.map((r) => {
      const i = r.querySelector("img.lib-item__pic");
      return { id: r.dataset.id, img: !!i, alt: i ? i.alt : "", w: i ? i.getAttribute("width") : "", h: i ? i.getAttribute("height") : "", lazy: i ? i.loading : "", src: i ? i.getAttribute("src") : "", space: !!r.querySelector(".lib-item__cover") };
    });
  });
  const hasPic = info.filter((r) => r.img), noPic = info.filter((r) => !r.img);
  chk(info.length === meta.ids.length && hasPic.length === withPic.length, `${hasPic.length} of the ${info.length} rows show a thumbnail`, `${hasPic.length} / ${withPic.length}`);
  chk(hasPic.every((r) => r.alt.length > 20 && r.w === "40" && r.h === "40" && r.lazy === "lazy" && /-160\.webp$/.test(r.src)), "each thumbnail has alt text, a set size and lazy loading");
  chk(noPic.length === 1 + NOT_YET.length && noPic.every((r) => r.space), "a myth without a picture keeps the space", String(noPic.length));
  const same = hasPic.every((r) => r.src === D.pictures[D.myths[r.id]].thumb);
  chk(same, "each row shows its myth's thumbnail");
  chk(!requests.some((u) => /\/assets\/img\/myths\/(?!.*-160)/.test(u)), "the list fetches no 800 px picture");
  const rowsAligned = await p.evaluate(() => { const xs = [...document.querySelectorAll("#corpus-list .lib-item .lib-item__title")].filter((a) => a.getBoundingClientRect().width > 0).map((a) => Math.round(a.getBoundingClientRect().left)); return new Set(xs).size; });
  chk(rowsAligned === 1, "every title starts at the same place, with or without a picture", String(rowsAligned));
  await ctx.close();
}

console.log("\n## C. The reading view");
{
  const { ctx, p } = await page({ width: 1440, height: 900 });
  const i = first;
  const pic = D.pictures[i];
  const myth = mythOf(i);
  const seen = [];
  for (const id of [myth, oldPartOf(myth)]) {
    await p.goto(B + `/read/?myth=${id}`, { waitUntil: "load" });
    await p.waitForSelector(".myth-pic__img", { timeout: 10000 }).catch(() => {});
    seen.push(await p.evaluate(() => {
      const f = document.querySelector(".myth-pic");
      const img = f && f.querySelector("img");
      const first = (document.querySelector(".reader__text") || {}).firstElementChild;
      return f ? { src: img.getAttribute("src"), alt: img.alt, loaded: img.complete && img.naturalWidth > 0, w: img.getAttribute("width"), h: img.getAttribute("height"), credits: f.querySelectorAll(".myth-pic__credit").length, credit: f.querySelector(".myth-pic__credit").textContent, info: (f.querySelector(".myth-pic__info") || {}).ariaLabel || "", top: first === f, right: img.getBoundingClientRect().top < (document.querySelector("#reader-host .reader, #reader-host h1") || document.body).getBoundingClientRect().top + 400 } : null;
    }));
  }
  chk(seen.every((s) => s && s.src === pic.src && s.alt === pic.alt && s.loaded), "a myth opened by its address and by an old part's shows the same picture, loaded", JSON.stringify(seen));
  chk(seen.every((s) => s && s.w === String(pic.w) && s.h === String(pic.h)), "its width and height are set");
  chk(seen.every((s) => s && s.credits === 1 && s.credit === creditOf(pic)), "one line of credit: the work, the artist, and the year", JSON.stringify(seen[0] && seen[0].credit));
  chk(seen.every((s) => s && s.top && s.info === "About this picture's rights"), "the picture is at the top of the text, above its title, with a named i button", JSON.stringify(seen[0]));
  await p.click(".myth-pic__info");
  await p.waitForSelector("#myth-pic-rights[open]", { timeout: 5000 });
  const rights = await p.textContent("#myth-pic-rights .myth-pic__rights");
  chk(rights === pic.rights, "the i button opens the rights in plain words", rights);
  await p.keyboard.press("Escape");
  await p.click(".myth-pic__open");
  await p.waitForSelector("dialog#picture-viewer[open]", { timeout: 5000 });
  await p.waitForTimeout(300);
  const pv = await p.evaluate(() => ({ credit: document.querySelector(".pv__credit").textContent, src: document.querySelector(".pv__img").getAttribute("src"), rights: document.querySelector(".pv__rights").textContent, info: !document.querySelector(".pv__info").hidden, lines: document.querySelectorAll(".pv__credit").length }));
  chk(pv.credit === creditOf(pic) && pv.src === pic.src && pv.rights === pic.rights && pv.info && pv.lines === 1, "pressed, the picture opens in the viewer with the same line and rights", JSON.stringify(pv));
  await p.keyboard.press("Escape");
  /* A myth with no picture shows none. */
  await p.goto(B + `/read/?myth=${LEFT_OUT}`, { waitUntil: "load" });
  await p.waitForSelector("#reader-host h1, #reader-host .reader", { timeout: 10000 });
  await p.waitForTimeout(400);
  chk(!(await p.$(".myth-pic")), "a myth without a picture shows none");
  /* A thumbnail on the list opens the viewer. */
  await p.goto(B + "/myths/", { waitUntil: "load" });
  const row = mythOf(i);
  await p.click(`.lib-item[data-id="${row}"] img.lib-item__pic`);
  await p.waitForSelector("dialog#picture-viewer[open]", { timeout: 5000 });
  await p.waitForFunction(() => document.querySelector(".pv__credit").textContent.length > 0, null, { timeout: 5000 });
  const t = await p.evaluate(() => ({ credit: document.querySelector(".pv__credit").textContent, rights: document.querySelector(".pv__rights").textContent }));
  chk(t.credit === creditOf(pic) && t.rights === pic.rights, "a thumbnail on the list opens the viewer the same way", JSON.stringify(t));
  await ctx.close();
}

console.log("\n## D. The typing page");
{
  const requests = [];
  const { ctx, p } = await page({ width: 1280, height: 900 });
  p.on("request", (r) => requests.push(new URL(r.url()).pathname));
  const id = mythOf(first);
  await p.goto(B + `/practice/?mode=myth&pz=${id}&from=myth`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
  await p.keyboard.type("T", { delay: 0 });
  await p.waitForTimeout(500);
  const imgs = await p.evaluate(() => [...document.querySelectorAll("img")].map((i) => i.currentSrc || i.src).filter((s) => /\/myths\//.test(s)).length + document.querySelectorAll(".myth-pic, .lib-item__pic").length);
  chk(imgs === 0 && !requests.some((u) => /\/assets\/img\/myths\//.test(u)), "no picture on the typing page, before or during a run", `${imgs}`);
  await ctx.close();
}

console.log("\n## E. The dark theme");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", serviceWorkers: "block" });
  const p = await ctx.newPage();
  const bgOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : null; }, sel);
  await p.goto(B + "/myths/", { waitUntil: "load" });
  const printRow = mythOf(printI), paintRow = mythOf(first);
  chk((await bgOf(`.lib-item[data-id="${printRow}"] img.lib-item__pic`)) === MAT && (await bgOf(`.lib-item[data-id="${paintRow}"] img.lib-item__pic`)) !== MAT, "in the list, a print sits on a light mat and a painting does not");
  await p.goto(B + `/read/?myth=${printRow}`, { waitUntil: "load" });
  await p.waitForSelector(".myth-pic__img");
  chk((await bgOf(".myth-pic__img")) === MAT, "in the reading view, a print sits on the mat");
  await p.click(".myth-pic__open");
  await p.waitForSelector("dialog#picture-viewer[open]");
  chk((await bgOf(".pv__img")) === MAT, "in the viewer, a print sits on the mat");
  await p.keyboard.press("Escape");
  await p.goto(B + `/read/?myth=${paintRow}`, { waitUntil: "load" });
  await p.waitForSelector(".myth-pic__img");
  chk((await bgOf(".myth-pic__img")) !== MAT, "in the reading view, a painting does not");
  await p.click(".myth-pic__open");
  await p.waitForSelector("dialog#picture-viewer[open]");
  chk((await bgOf(".pv__img")) !== MAT, "in the viewer, a painting does not");
  await ctx.close();
}

console.log("\n## F. Credits and license");
{
  const { ctx, p } = await page({ width: 1280, height: 900 });
  await p.goto(B + "/myths/credits/", { waitUntil: "load" });
  const rows = await p.evaluate(() => [...document.querySelectorAll(".article-body li")].map((li) => ({ text: li.textContent, link: (li.querySelector("a[href^='https://commons.wikimedia.org/']") || {}).href || "" })));
  const lacking = D.pictures.filter((pic) => { const r = rows.find((x) => x.link === new URL(pic.source).href && x.text.includes(`For ${pic.title}.`)); return !r || !r.text.includes(pic.work) || !r.text.includes(`For ${pic.title}.`) || !r.text.includes(pic.artist || "artist unknown") || (pic.year && !r.text.includes(pic.year)) || !r.link; });
  chk(rows.length === D.pictures.length && lacking.length === 0, "the credits page lists each work with its artist, year and source", lacking.map((x) => x.work).slice(0, 3).join("; "));
  await p.goto(B + "/license/", { waitUntil: "load" });
  const lic = await p.evaluate(() => { const e = document.getElementById("myth-pictures"); const li = e && e.closest("li"); return li ? { text: li.textContent, link: !!li.querySelector("a[href='/myths/credits/']") } : null; });
  chk(!!lic && lic.link && lic.text.includes("136") && /public domain/.test(lic.text), "the license page names the pictures and links the credits", lic && lic.text.slice(0, 80));
  await ctx.close();
}

console.log("\n## G. Nothing cut off, nothing wider, nothing moves");
{
  const pages = [["/myths/", "the list"], [`/read/?myth=${mythOf(first)}`, "the reading view"], [`/read/?myth=${mythOf(printI)}`, "a print's reading view"], ["/myths/credits/", "the credits"]];
  for (const w of [320, 390, 1440]) {
    for (const [url, name] of pages) {
      const { ctx, p } = await page({ width: w, height: 800 });
      await p.goto(B + url, { waitUntil: "load" });
      await p.waitForTimeout(600);
      const r = await p.evaluate(() => {
        const out = [];
        const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        for (const el of document.querySelectorAll(".myth-pic__credit, .myth-pic__credit *, .article-body li, .lib-item__title, .lib-item__line")) {
          const cs = getComputedStyle(el);
          if (cs.textOverflow === "ellipsis") out.push(`ellipsis on ${el.className}`);
          if ((cs.overflowX === "hidden" || cs.overflowX === "clip") && el.scrollWidth > el.clientWidth + 1) out.push(`cut ${el.className}`);
        }
        const img = document.querySelector(".myth-pic__img");
        if (img && img.getBoundingClientRect().right > document.documentElement.clientWidth + 1) out.push("the picture is wider than the screen");
        const credit = document.querySelector(".myth-pic__credit");
        if (credit && credit.getBoundingClientRect().right > document.documentElement.clientWidth + 1) out.push("the credit runs off the screen");
        return { wide, out };
      });
      chk(r.wide <= 0 && r.out.length === 0, `${name} at ${w} px: nothing wider than the screen, nothing cut`, JSON.stringify(r));
      await ctx.close();
    }
  }
  for (const [url, name] of pages.slice(0, 2)) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
    await ctx.addInitScript(() => { window.__ls = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls.push(e.value); }).observe({ type: "layout-shift", buffered: true }); } catch {} });
    const p = await ctx.newPage();
    await p.goto(B + url, { waitUntil: "load" });
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.waitForTimeout(1500);
    const total = (await p.evaluate(() => window.__ls)).reduce((a, b) => a + b, 0);
    chk(total <= 0.02, `${name} shifts nothing as it loads`, total.toFixed(4));
    await ctx.close();
  }
}

chk(errors.length === 0, "no console error or page error", errors.slice(0, 3).join(" | "));
await browser.close();
done();
