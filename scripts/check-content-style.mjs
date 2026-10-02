#!/usr/bin/env node
/* The content and directory pages, measured against The Great Agnostic's
   design system (adopted 2026-10-01). This gate exists because four of
   the things it checks were real defects, not preferences:

     1. .notfound__code carried `clamp(4rem,3rem+5vw,7rem)`. A `+` with
        no spaces around it is not valid inside clamp(), so the whole
        font-size declaration was dropped and the 404 numeral rendered
        at body size. Section A measures the rendered size.
     2. .library-toolbar__chip.is-active painted `color:#fff` over
        `background:var(--accent)`. In the dark theme --accent is cream
        (#EEE8D8), so the active genre/era/length filter was white text
        on a cream fill -- invisible. Section B measures the contrast
        of the rendered pair IN THE DARK THEME.
     3. .contribute-card--accent .contribute-card__chip had the same
        #fff-on-accent pair. Section C.
     4. The corpus table's header row and row rules. Section D/E.

   It also pins the rules that are easy to undo by accident: square
   corners, no accent-tinted washes, Inter labels at a readable size,
   tabular numerals, and row action buttons that are outline at rest
   rather than forty solid ink blocks down a page.

   Usage: node scripts/check-content-style.mjs   (needs _site served)
          BASE_URL=http://127.0.0.1:8623 node scripts/check-content-style.mjs */
import { chromium } from "playwright";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err?.message ?? err}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* sRGB relative luminance + WCAG contrast, so "is this readable" is a
   number rather than an opinion. Takes "rgb(r, g, b)" / "rgba(...)". */
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lum = (c) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [l1, l2] = [lum(rgb(a)), lum(rgb(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const browser = await chromium.launch();

/* Service workers are blocked: pwa.js reloads on controllerchange and a
   reload landing mid-measurement rebuilds the page under the probe. */
const open = async (path, theme = "light", width = 1280) => {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch (e) {} }, theme);
  const p = await ctx.newPage();
  await p.goto(B + path, { waitUntil: "domcontentloaded" });
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  await p.waitForTimeout(350);
  return { ctx, p };
};

// ── A. The 404 numeral is actually set ───────────────────────────
{
  const { ctx, p } = await open("/404.html");
  const got = await p.evaluate(() => {
    const e = document.querySelector(".notfound__code");
    if (!e) return null;
    const c = getComputedStyle(e);
    return { size: parseFloat(c.fontSize), family: c.fontFamily, body: parseFloat(getComputedStyle(document.body).fontSize) };
  });
  chk(got !== null, "A1 the 404 code element is on the page");
  if (got) {
    /* clamp(4rem, 3rem + 5vw, 7rem) at 1280px = min(7rem, 3rem+64px) =
       7rem = 112px. With the invalid clamp it inherited body size. */
    chk(got.size >= 96, "A2 the 404 code renders at display size", `${got.size}px (body ${got.body}px)`);
    chk(/Garamond/i.test(got.family), "A3 the 404 code is set in the serif display face", got.family.split(",")[0]);
  }
  await ctx.close();
}

// ── B. The active library filter chip is legible in BOTH themes ──
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open("/library/", theme);
  const got = await p.evaluate(() => {
    const e = document.querySelector(".library-toolbar__chip.is-active");
    if (!e) return null;
    const c = getComputedStyle(e);
    return { fg: c.color, bg: c.backgroundColor, radius: c.borderRadius, size: parseFloat(c.fontSize) };
  });
  chk(got !== null, `B1 ${theme}: an active filter chip exists`);
  if (got) {
    const ratio = contrast(got.fg, got.bg);
    chk(ratio >= 4.5, `B2 ${theme}: active chip text is readable on its own fill`,
        `${ratio.toFixed(2)}:1  ${got.fg} on ${got.bg}`);
    chk(got.radius === "0px", `B3 ${theme}: active chip has square corners`, got.radius);
    chk(got.size >= 11, `B4 ${theme}: active chip text is at least 11px`, `${got.size}px`);
  }
  await ctx.close();
}

// ── C. The accent contribute-card chip, same pair, both themes ───
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open("/contribute/", theme);
  const got = await p.evaluate(() => {
    const e = document.querySelector(".contribute-card--accent .contribute-card__chip")
          || document.querySelector(".contribute-card__chip");
    if (!e) return null;
    const c = getComputedStyle(e);
    const accent = e.closest(".contribute-card--accent") !== null;
    return { fg: c.color, bg: c.backgroundColor, radius: c.borderRadius, accent };
  });
  chk(got !== null, `C1 ${theme}: a contribute card chip exists`);
  if (got) {
    /* A transparent chip sits on the page paper; compare against that. */
    const page = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const bg = /rgba\(0, 0, 0, 0\)/.test(got.bg) ? page : got.bg;
    const ratio = contrast(got.fg, bg);
    chk(ratio >= 4.5, `C2 ${theme}: chip glyph is readable on its own ground`,
        `${ratio.toFixed(2)}:1  ${got.fg} on ${bg}${got.accent ? " (accent card)" : ""}`);
    chk(got.radius === "0px", `C3 ${theme}: chip has square corners`, got.radius);
  }
  await ctx.close();
}

// ── D. Corpus table header: Inter, uppercase, tracked, hairline ──
{
  const { ctx, p } = await open("/quotes/");
  const got = await p.evaluate(() => {
    const e = document.querySelector(".corpus-table thead th");
    if (!e) return null;
    const c = getComputedStyle(e);
    return {
      family: c.fontFamily, size: parseFloat(c.fontSize), tr: c.textTransform,
      ls: parseFloat(c.letterSpacing), weight: Number(c.fontWeight),
      bg: c.backgroundColor, bb: c.borderBottomWidth, bbc: c.borderBottomColor,
      color: c.color,
      rule: getComputedStyle(document.documentElement).getPropertyValue("--rule").trim(),
    };
  });
  chk(got !== null, "D1 the corpus table has a header row");
  if (got) {
    chk(/Inter/i.test(got.family), "D2 header is Inter", got.family.split(",")[0]);
    chk(got.tr === "uppercase", "D3 header is uppercase", got.tr);
    chk(got.size >= 11 && got.size <= 13, "D4 header sits at .72rem-ish", `${got.size}px`);
    chk(got.ls / got.size >= 0.12, "D5 header is tracked at least .12em", `${(got.ls / got.size).toFixed(3)}em`);
    chk(got.weight >= 600, "D6 header is semibold", String(got.weight));
    chk(/rgba\(0, 0, 0, 0\)/.test(got.bg), "D7 header carries no fill", got.bg);
    chk(got.bb === "1px", "D8 header has a 1px hairline below", got.bb);
  }
  await ctx.close();
}

// ── E. Rows: soft rules, no fill darker than --bg-2, tabular nums ─
{
  const { ctx, p } = await open("/quotes/");
  const got = await p.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const hex = (n) => cs.getPropertyValue(n).trim();
    const tds = [...document.querySelectorAll(".corpus-table__row > td")].slice(0, 6);
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    const resolve = (v) => { probe.style.color = v; return getComputedStyle(probe).color; };
    const soft = resolve(hex("--rule-soft"));
    const bg2 = resolve(hex("--bg-2"));
    const out = {
      soft, bg2,
      borders: tds.map((td) => getComputedStyle(td).borderBottomColor),
      rowFills: [...document.querySelectorAll(".corpus-table__row")].slice(0, 12)
        .map((r) => getComputedStyle(r).backgroundColor),
      tabular: getComputedStyle(document.querySelector(".corpus-table")).fontVariantNumeric,
    };
    probe.remove();
    return out;
  });
  chk(got.borders.length > 0, "E1 the corpus table has rows");
  chk(got.borders.every((b) => b === got.soft),
      "E2 rows are separated by --rule-soft", `${[...new Set(got.borders)].join(" / ")} vs ${got.soft}`);
  const [r2, g2, b2] = rgb(got.bg2);
  const tooDark = got.rowFills.filter((f) => {
    if (/rgba\(0, 0, 0, 0\)/.test(f)) return false;
    return lum(rgb(f)) < lum([r2, g2, b2]) - 0.001;
  });
  chk(tooDark.length === 0, "E3 no row fill is darker than --bg-2",
      tooDark.length ? tooDark.join(" ") : `${got.rowFills.length} rows, all transparent or lighter`);
  chk(/tabular-nums/.test(got.tabular), "E4 the corpus table uses tabular numerals", got.tabular);
  await ctx.close();
}

// ── F. Row actions are outline at rest, solid on hover, both themes ─
for (const [path, theme] of [["/library/", "light"], ["/library/", "dark"], ["/quotes/", "light"], ["/quotes/", "dark"]]) {
  const { ctx, p } = await open(path, theme);
  const sel = path === "/library/"
    ? "#library-table .corpus-table__actcol .btn--primary"
    : ".corpus-table__actcol .btn--primary";
  const got = await p.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const c = getComputedStyle(e);
    return { bg: c.backgroundColor, fg: c.color, bc: c.borderTopColor, radius: c.borderRadius,
             ink: getComputedStyle(document.documentElement).getPropertyValue("--fg-0").trim() };
  }, sel);
  chk(got !== null, `F1 ${path} ${theme}: a primary row action exists`);
  if (got) {
    chk(/rgba\(0, 0, 0, 0\)/.test(got.bg),
        `F2 ${path} ${theme}: the row action is outline at rest`, got.bg);
    chk(contrast(got.fg, got.bc) < 1.2,
        `F3 ${path} ${theme}: its label and border are the same ink`, `${got.fg} / ${got.bc}`);
    chk(got.radius === "0px", `F4 ${path} ${theme}: square corners`, got.radius);
  }
  await ctx.close();
}

// ── G. Square corners across the content pages ───────────────────
for (const path of ["/library/", "/quotes/", "/wordlists/", "/contribute/", "/community-stats/"]) {
  const { ctx, p } = await open(path);
  const round = await p.evaluate(() => {
    const bad = [];
    for (const e of document.querySelectorAll("main *")) {
      const c = getComputedStyle(e);
      if (c.display === "none") continue;
      const radii = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomLeftRadius, c.borderBottomRightRadius];
      /* A true circle (50% on every corner) is allowed: avatars,
         swatches, the progress ring. Anything else must be square. */
      if (radii.every((r) => r === "50%")) continue;
      const px = radii.map((r) => parseFloat(r) || 0);
      if (px.some((v) => v > 0)) bad.push(`${e.className || e.tagName}:${radii.join("/")}`);
    }
    return [...new Set(bad)].slice(0, 6);
  });
  chk(round.length === 0, `G ${path}: no rounded corners outside true circles`,
      round.length ? round.join("  ") : "clean");
  await ctx.close();
}

// ── H. The library genre badge is an Inter badge, not a mono pill ─
{
  const { ctx, p } = await open("/library/");
  const got = await p.evaluate(() => {
    const e = document.querySelector(".library-row__genre");
    if (!e) return null;
    const c = getComputedStyle(e);
    return { family: c.fontFamily, radius: c.borderTopLeftRadius, size: parseFloat(c.fontSize),
             tr: c.textTransform, bg: c.backgroundColor };
  });
  chk(got !== null, "H1 the library rows carry a genre badge");
  if (got) {
    chk(/Inter/i.test(got.family), "H2 the genre badge is Inter, not mono", got.family.split(",")[0]);
    chk(got.radius === "0px", "H3 the genre badge is square, not a pill", got.radius);
    chk(got.size >= 11, "H4 the genre badge is at least 11px", `${got.size}px`);
    chk(got.tr === "uppercase", "H5 the genre badge is uppercase", got.tr);
    chk(/rgba\(0, 0, 0, 0\)/.test(got.bg), "H6 the genre badge carries no fill", got.bg);
  }
  await ctx.close();
}

// ── I. Blog post eyebrow is a muted label, not ink ───────────────
{
  const { ctx, p } = await open("/blog/why-no-emdash/");
  const got = await p.evaluate(() => {
    const e = document.querySelector(".post__eyebrow");
    if (!e) return null;
    const c = getComputedStyle(e);
    const cs = getComputedStyle(document.documentElement);
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    probe.style.color = cs.getPropertyValue("--fg-2").trim();
    const muted = getComputedStyle(probe).color;
    probe.style.color = cs.getPropertyValue("--fg-0").trim();
    const ink = getComputedStyle(probe).color;
    probe.remove();
    return { color: c.color, muted, ink, family: c.fontFamily, size: parseFloat(c.fontSize), weight: Number(c.fontWeight) };
  });
  chk(got !== null, "I1 the blog post has an eyebrow");
  if (got) {
    chk(got.color === got.muted, "I2 the eyebrow is --fg-2, not full ink", `${got.color} (ink is ${got.ink})`);
    chk(/Inter/i.test(got.family), "I3 the eyebrow is Inter", got.family.split(",")[0]);
    chk(got.size >= 11, "I4 the eyebrow is at least 11px", `${got.size}px`);
    chk(got.weight >= 600, "I5 the eyebrow is semibold", String(got.weight));
  }
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
