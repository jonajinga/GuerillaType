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
     4. The corpus table's header row and row rules. Section D/E. The
        library's tables became calm lists on 1 November 2026 (the
        owner's request: cleaner and more minimal), and D/E now hold
        the lists to that.

   It also pins the rules that are easy to undo by accident: the
   design's corners, no accent-tinted washes, Inter labels at a readable
   size, tabular numerals, and row actions that are quiet at rest rather
   than forty solid ink blocks down a page.

   Usage: node scripts/check-content-style.mjs   (needs _site served)
          BASE_URL=http://127.0.0.1:8623 node scripts/check-content-style.mjs */
import { GENRES } from "./lib/book-facts.mjs";
import { chromium } from "./lib/gate-browser.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";
import { typedOnce } from "./lib/not-first-run.mjs";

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
    // The display face is the sans since 31 October 2026 (plans/app.md, decision 5).
    chk(/Inter/i.test(got.family), "A3 the 404 code is set in the display face, Inter", got.family.split(",")[0]);
  }
  await ctx.close();
}

// ── B. A chosen filter is legible in BOTH themes ─────────────────
/* On the library's genre, era and length chips until 1 November 2026,
   when those became three selects, and on the quotes' lengths and
   Favorites until 8 November, when every list page took one set of
   controls (partials/list-controls.njk): a chosen filter is a select
   showing its choice, and on a phone a count on the Filters button. The
   duty is the same: readable on its own fill. */
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open("/quotes/?length=short", theme);
  await p.waitForFunction(() => { const r = document.querySelector("[data-lc-results]"); return r && !r.hasAttribute("data-lc-wait"); }, null, { timeout: 10000 }).catch(() => {});
  const got = await p.evaluate(() => {
    const e = document.querySelector('[data-lc-filter="length"]');
    const b = document.querySelector("[data-lc-badge]");
    if (!e || !b) return null;
    const c = getComputedStyle(e), d = getComputedStyle(b);
    let bg = c.backgroundColor;
    for (let el = e; el && /rgba\(0, 0, 0, 0\)|transparent/.test(bg); el = el.parentElement) bg = getComputedStyle(el).backgroundColor;
    return { value: e.value, fg: c.color, bg, size: parseFloat(c.fontSize), bfg: d.color, bbg: d.backgroundColor, radius: d.borderRadius };
  });
  chk(got !== null && got.value === "short", `B1 ${theme}: the chosen filter shows its choice`);
  if (got) {
    const ratio = contrast(got.fg, got.bg);
    chk(ratio >= 4.5, `B2 ${theme}: a chosen filter's text is readable on its own fill`, `${ratio.toFixed(2)}:1  ${got.fg} on ${got.bg}`);
    const r2 = contrast(got.bfg, got.bbg);
    chk(r2 >= 4.5 && (parseFloat(got.radius) >= 100 || /999/.test(got.radius)), `B3 ${theme}: the count of chosen filters is a readable pill`, `${r2.toFixed(2)}:1 ${got.radius}`);
    chk(got.size >= 16, `B4 ${theme}: a filter's text is at least 16px, so a phone does not zoom into it`, `${got.size}px`);
  }
  await ctx.close();
}

// ── C. The contact page's choices, both themes ───────────────────
/* The contribute hub and its chips went on 31 October 2026, when one
   contact page replaced it (plans/app.md, decisions 28 to 31). Its
   choices were tiles with a line each; since the quiet sweep
   (plans/quiet.md, section 7, stream G) they are rows of the grouped
   list, a name each. They carry the same duty: readable text on their
   own ground, and the design's corner. */
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open("/contact/", theme);
  const got = await p.evaluate(() => {
    const row = document.querySelector(".contact__choice");
    const title = row && row.querySelector(".contact__choice-title");
    const rows = row && row.closest(".glist__rows");
    if (!row || !title || !rows) return null;
    const c = getComputedStyle(rows);
    return { title: getComputedStyle(title).color, bg: c.backgroundColor, radius: c.borderRadius };
  });
  chk(got !== null, `C1 ${theme}: a contact choice row exists, in a grouped list`);
  if (got) {
    const page = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const bg = /rgba\(0, 0, 0, 0\)/.test(got.bg) ? page : got.bg;
    const r1 = contrast(got.title, bg);
    chk(r1 >= 4.5, `C2 ${theme}: its name is readable on its own ground`, `${r1.toFixed(2)}:1 on ${bg}`);
    chk(got.radius === "8px", `C3 ${theme}: the list has the design's corner (8 px)`, got.radius);
  }
  await ctx.close();
}

// ── D. The library's lists are lists, not tables ─────────────────
/* The owner's request of 1 November 2026: a cleaner, more minimal
   library. Each list page is a column of rows, one per piece: the
   title, linked to its own page, one quiet line, its marks and Type.
   No table, no expanding rows, and no text glyph (▸ ▾ ✓ ♥ ★) standing in
   for an icon. */
for (const [path, sel] of [["/quotes/", "#quotes-list"], ["/poetry/", "#corpus-list"], ["/library/page/1/", "#library-list"]]) {
  const { ctx, p } = await open(path);
  await p.waitForSelector(`${sel} .lib-item`, { timeout: 10000 }).catch(() => {});
  const got = await p.evaluate((s) => {
    const rows = [...document.querySelectorAll(`${s} .lib-item`)];
    const t = rows[0] && rows[0].querySelector(".lib-item__title");
    const c = t && getComputedStyle(t);
    return {
      rows: rows.length, tables: document.querySelectorAll("main table").length,
      /* A quote has no page of its own (notes/quotes.md): its title
         opens it ready to type (plans/quiet.md, section 7, answer 4),
         and its Read opens it in the reader, /read/?quote=<id>. */
      linked: rows.filter((r) => {
        const h = (r.querySelector("a.lib-item__title") || {}).getAttribute?.("href") || "";
        const read = (r.querySelector("a.lib-item__type") || {}).getAttribute?.("href") || "";
        if (s === "#quotes-list") return h === `/practice/?mode=quote&quote=id&qid=${r.dataset.id}&from=quote` && read === `/read/?quote=${r.dataset.id}`;
        /* A poem's row opens it ready to type, and its Read its page. */
        if (s === "#corpus-list") return h.startsWith("/practice/?mode=poem&pid=") && /^\/(poetry|poem\/[^/]+)\/[^/]+\/$/.test(read);
        return /^\/[a-z]+\/[^/]+\/$/.test(h);
      }).length,
      glyphs: (document.querySelector("main").innerText.match(/[▸▾✓♥♡★☆→←]/g) || []).join(""),
      family: c ? c.fontFamily : "", tr: c ? c.textTransform : "",
    };
  }, sel);
  /* Poetry's front has a short list, and a search brings the rest
     (src/poetry.njk; check-poems). */
  chk(got.rows > (path === "/poetry/" ? 20 : 50) && got.tables === 0, `D1 ${path}: a list of ${got.rows} rows, no table`, `${got.tables} tables`);
  /* In the HTML, not drawn by a script from a JSON file: the rows were
     a phone's largest paint, and it came two seconds late. */
  const raw = await (await p.request.get(B + path)).text();
  const inHtml = (raw.match(/\blib-item(?![\w-])/g) || []).length;
  /* The library's HTML holds a page's hundred books; the list controls
     draw the rest from /data/library-list.json, below them. */
  if (path === "/library/page/1/") chk(inHtml === 100 && got.rows > inHtml, `D1 ${path}: the first hundred rows are in the page's HTML`, `${inHtml} of ${got.rows}`);
  else if (path === "/quotes/") {
    /* The quotes' HTML holds 150 to a page, /quotes/ and then
       /quotes/page/2/ and on, for a reader without JavaScript; the list
       controls draw the rest from /data/quotes-list.json as they are shown. Every quote is
       in the HTML of one of those pages, once. */
    const ids = new Set(), pages = [raw];
    for (const m of raw.matchAll(/href="?(\/quotes\/page\/\d+\/)/g)) {
      if (pages.length > 100) break;
      if (!pages.includes(m[1])) pages.push(m[1]);
    }
    let seen = 0;
    for (const page of pages) {
      const html = page === raw ? raw : await (await p.request.get(B + page)).text();
      for (const m of html.matchAll(/<li\b[^>]*>/g)) {
        const id = /\blib-item(?![\w-])/.test(m[0]) && (m[0].match(/\sdata-id="?([^"\s>]+)/) || [])[1];
        if (id) { ids.add(id); seen++; }
      }
    }
    /* The page draws a row when it is first shown, so how many there are
       is read from the list's own file. */
    const every = (await (await p.request.get(B + "/data/quotes-list.json")).json()).rows.length;
    chk(inHtml === 150 && every > inHtml, `D1 ${path}: the first 150 rows are in the page's HTML`, `${inHtml} of ${every}`);
    chk(ids.size === every && seen === every, `D1 ${path}: every row is in the HTML of one of its ${pages.length} pages`, `${ids.size} of ${every} (${seen} rows)`);
  }
  else chk(inHtml === got.rows, `D1 ${path}: every row is in the page's HTML`, `${inHtml} of ${got.rows}`);
  chk(got.linked === got.rows, `D2 ${path}: every row's title links to ${path === "/library/page/1/" ? "the piece's own page" : "the text ready to type, and its Read to the reader or the piece's page"}`, `${got.linked} of ${got.rows}`);
  chk(got.glyphs === "", `D3 ${path}: no text glyph stands in for an icon`, got.glyphs);
  chk(/Inter/i.test(got.family) && got.tr === "none", `D4 ${path}: titles are Inter, in sentence case`, `${got.family.split(",")[0]} ${got.tr}`);
  await ctx.close();
}

// ── E. Rows: no rules, no fill at rest, tabular numerals ─────────
/* The list's rows are told apart by space, not by a rule between them
   (the flat look: surfaces by a grey fill, never a border), and carry
   no fill until pointed at. The count above the list uses tabular
   numerals. */
{
  const { ctx, p } = await open("/quotes/");
  await p.waitForSelector("#quotes-list .lib-item", { timeout: 10000 }).catch(() => {});
  const got = await p.evaluate(() => {
    const rows = [...document.querySelectorAll("#quotes-list .lib-item")].slice(0, 12);
    return {
      borders: rows.map((r) => { const c = getComputedStyle(r); return [c.borderTopWidth, c.borderBottomWidth].join("/"); }),
      fills: rows.map((r) => getComputedStyle(r).backgroundColor),
      tabular: getComputedStyle(document.querySelector(".lib-summary")).fontVariantNumeric,
    };
  });
  chk(got.borders.length > 0, "E1 the quotes list has rows");
  chk(got.borders.every((b) => b === "0px/0px"), "E2 no rule above or below a row", [...new Set(got.borders)].join(" "));
  chk(got.fills.every((f) => /rgba\(0, 0, 0, 0\)/.test(f)), "E3 no row carries a fill at rest", [...new Set(got.fills)].join(" "));
  chk(/tabular-nums/.test(got.tabular), "E4 the count uses tabular numerals", got.tabular);
  await ctx.close();
}

// ── F. Row actions are quiet at rest, both themes ────────────────
/* Type, forty times down a screen: a light fill, no outline, the small
   radius, and readable text on its fill. Never the page's solid ink
   primary, which is kept for an item page's one Type this. */
for (const [path, theme] of [["/quotes/", "light"], ["/quotes/", "dark"], ["/idioms/", "light"], ["/idioms/", "dark"]]) {
  const { ctx, p } = await open(path, theme);
  await p.waitForSelector(".lib-item .lib-item__type", { timeout: 10000 }).catch(() => {});
  const got = await p.evaluate(() => {
    const e = document.querySelector(".lib-item .lib-item__type");
    if (!e) return null;
    const c = getComputedStyle(e);
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    probe.style.color = getComputedStyle(document.documentElement).getPropertyValue("--fg-0").trim();
    const ink = getComputedStyle(probe).color;
    probe.remove();
    return { bg: c.backgroundColor, fg: c.color, bc: c.borderTopColor, radius: c.borderRadius, ink, text: e.textContent.trim() };
  });
  /* A row opens its text ready to type, so its second action is Read. */
  const second = "Read";
  chk(got !== null && got.text === second, `F1 ${path} ${theme}: each row offers ${second}`);
  if (got) {
    chk(!/rgba\(0, 0, 0, 0\)/.test(got.bg) && got.bg !== got.ink, `F2 ${path} ${theme}: a light fill at rest, not solid ink`, got.bg);
    chk(/rgba\(0, 0, 0, 0\)/.test(got.bc) || got.bc === got.bg, `F3 ${path} ${theme}: no outline`, `${got.bg} / ${got.bc}`);
    chk(got.radius === "6px", `F4 ${path} ${theme}: the small radius (6 px)`, got.radius);
    const ratio = contrast(got.fg, got.bg);
    chk(ratio >= 4.5, `F5 ${path} ${theme}: its text is readable on its fill`, `${ratio.toFixed(2)}:1`);
  }
  await ctx.close();
}

// ── G. Only the design's corners across the content pages ────────
for (const path of ["/library/", "/quotes/", "/wordlists/", "/contribute/"]) {
  const { ctx, p } = await open(path);
  const round = await p.evaluate(() => {
    const bad = [];
    for (const e of document.querySelectorAll("main *")) {
      const c = getComputedStyle(e);
      if (c.display === "none") continue;
      const radii = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomLeftRadius, c.borderBottomRightRadius];
      /* The design's corners (31 October 2026, decision 3 and decision
         29 of 17 October): square, the 6 px or 8 px radius, a pill, or a
         true circle (avatars, swatches, the progress ring). */
      if (radii.every((r) => r === "50%")) continue;
      const px = radii.map((r) => parseFloat(r) || 0);
      if (px.some((v) => !(v === 0 || v === 6 || v === 8 || v >= 999))) bad.push(`${e.className || e.tagName}:${radii.join("/")}`);
    }
    return [...new Set(bad)].slice(0, 6);
  });
  chk(round.length === 0, `G ${path}: every corner is one of the design's (0, 6, 8 px, pill, circle)`,
      round.length ? round.join("  ") : "clean");
  await ctx.close();
}

// ── H. A book's genre is a word in its quiet line, not a badge ───
/* An uppercase outlined badge until 1 November 2026; in sentence case,
   the genre is one more fact in the line under the title: the author,
   the year when known, the genre and the length. */
{
  const { ctx, p } = await open("/library/page/1/");
  const got = await p.evaluate(() => {
    const e = document.querySelector(".library-row .lib-item__line");
    if (!e) return null;
    const c = getComputedStyle(e);
    return { text: e.textContent.trim(), family: c.fontFamily, size: parseFloat(c.fontSize), tr: c.textTransform,
             badges: document.querySelectorAll(".library-row__genre").length };
  });
  chk(got !== null, "H1 each book's row has its quiet line");
  if (got) {
    /* The genres a row may name, from scripts/lib/book-facts.mjs; the
       build sets the apostrophe curly (src/assets/js/util/typeset.js). */
    const ones = GENRES.map(([, , one]) => one.replace(/'/g, "['’]")).join("|");
    /* The length is the time to type, short ("3 hr"), its words for a
       screen reader beside it (the card rules of 9 December 2026: one
       fact once, so the count of characters went). */
    chk(new RegExp(` · (${ones}) · (under 1 min|[\\d,.]+ (hr|min))(about [\\d,.]+ (hours?|minutes?)|under a minute) to type$`).test(got.text),
      "H2 it names the genre, in sentence case, and the time to type", got.text);
    chk(got.badges === 0 && got.tr === "none", "H3 no badge, no capitals", `${got.badges} badges, ${got.tr}`);
    chk(/Inter/i.test(got.family) && got.size >= 11, "H4 Inter, at least 11px", `${got.family.split(",")[0]} ${got.size}px`);
  }
  await ctx.close();
}

// ── L. An item page: its text once, one primary action, quiet icons ─
/* (No quote has a page of its own since 8 November 2026: notes/quotes.md.)
   The owner's request of 1 November 2026. A quote's page printed the
   first 60 characters as its title and the whole quote again under it,
   between three rules, with three buttons in a row and glyphs for the
   heart and the stars. Now: the text once (a quote and an idiom are
   their own title, in the reading face), one solid button, and the
   rest icon buttons with a name and a tooltip. No rule anywhere. */
{
  const { ctx, p } = await open("/");
  const pick = async (url) => p.evaluate(async (u) => ((await (await fetch(u)).json())[0] || {}).id, url);
  const pages = [
    ["idiom", `/idioms/${await pick("/data/idioms.json")}/`],
    ["poem", `/poetry/${await pick("/data/poetry.json")}/`],
    ["parable", `/parables/${await pick("/data/parables.json")}/`],
    ["book", "/library/20000-leagues/"],
  ];
  await ctx.close();
  for (const [kind, path] of pages) {
    const { ctx: c2, p: q } = await open(path);
    const got = await q.evaluate(() => {
      const main = document.querySelector("main");
      const h1 = main.querySelector("h1");
      const vis = (e) => e.checkVisibility ? e.checkVisibility() : !!e.offsetParent;
      const btns = [...main.querySelectorAll("a.btn, button.btn")].filter(vis);
      const primary = btns.filter((b) => b.classList.contains("btn--primary"));
      const icons = btns.filter((b) => b.classList.contains("btn--icon"));
      const rules = [...main.querySelectorAll("*")].filter((e) => {
        const c = getComputedStyle(e);
        return vis(e) && ["Top", "Bottom"].some((s) => parseFloat(c[`border${s}Width`]) > 0 && c[`border${s}Style`] !== "none" && !/rgba\(0, 0, 0, 0\)/.test(c[`border${s}Color`]))
          && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName);
      }).map((e) => e.className || e.tagName);
      const text = h1.textContent.trim();
      // What is on screen: innerText leaves out the page's scripts, which
      // hold the item as JSON.
      const shown = main.innerText.replace(/\s+/g, " ");
      return {
        h1: text, h1Family: getComputedStyle(h1).fontFamily,
        repeats: shown.split(text.replace(/\s+/g, " ").slice(0, 40)).length - 1,
        primary: primary.map((b) => b.textContent.trim()),
        unnamed: icons.filter((b) => !b.getAttribute("aria-label") || !b.dataset.tip).length,
        icons: icons.length,
        rules: [...new Set(rules)].slice(0, 4),
        glyphs: (shown.match(/[▸▾✓♥♡★☆→←↺]/g) || []).join(""),
      };
    });
    // A poem's first line may be its title, so the count is for the two
    // pieces that are their own title.
    if (kind === "quote" || kind === "idiom") {
      chk(got.repeats === 1, `L1 ${kind}: its text is printed once`, `${got.repeats}x "${got.h1.slice(0, 40)}"`);
      chk(/Garamond/i.test(got.h1Family), `L2 ${kind}: the text is the title, in the reading face`, got.h1Family.split(",")[0]);
    }
    chk(got.primary.length === 1, `L3 ${kind}: one primary action`, got.primary.join(", "));
    // Since 14 November 2026 the quiet ones are in More, the one icon
    // button beside Type this (plans/quiet.md, section 7, answer 7).
    chk(got.icons >= 1 && got.unnamed === 0, `L4 ${kind}: ${got.icons} icon buttons, each named and with a tooltip`, `${got.unnamed} unnamed`);
    chk(got.rules.length === 0, `L5 ${kind}: no rules or outlines`, got.rules.join(" "));
    chk(got.glyphs === "", `L6 ${kind}: no text glyph for an icon`, got.glyphs);
    await c2.close();
  }
}

// ── I. The label above an item's title is muted, not ink ─────────
/* Measured on a blog post until the blog was removed, then on the
   guide, then on the book page's "Public-domain library" eyebrow. Since
   1 November 2026 the line above an item page's title is its one link
   back to the collection ("Books", plans/navigation.md, section 12),
   which took the eyebrow's place; it is measured here. */
{
  const { ctx, p } = await open("/library/20000-leagues/");
  const got = await p.evaluate(() => {
    const e = document.querySelector("nav.breadcrumbs .breadcrumbs__link");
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
    return { text: e.textContent.trim(), color: c.color, muted, ink, family: c.fontFamily, size: parseFloat(c.fontSize), weight: Number(c.fontWeight), eyebrow: !!document.querySelector(".book-header .eyebrow") };
  });
  chk(got !== null && got.text === "Books" && !got.eyebrow, "I1 the book page opens with its link back to Books, in place of an eyebrow", JSON.stringify(got && { text: got.text, eyebrow: got.eyebrow }));
  if (got) {
    chk(got.color === got.muted, "I2 the link back is --fg-2, not full ink", `${got.color} (ink is ${got.ink})`);
    chk(/Inter/i.test(got.family), "I3 the link back is Inter", got.family.split(",")[0]);
    chk(got.size >= 11, "I4 the link back is at least 11px", `${got.size}px`);
    chk(got.weight >= 500, "I5 the link back is medium or heavier", String(got.weight));
  }
  await ctx.close();
}

// ── K. Page headings hold their titles and nothing else ──────────
/* The owner's decision of 31 October 2026: every page opens on its
   title alone, and what a page is for is told in the guide. Read from
   the built pages, so it holds in whichever build this is. What may
   stay under a title: the stats summary (the visitor's own numbers),
   buttons, a word list's counts and source, and on the lessons page
   one line pointing beginners to the guide. */
{
  const { ctx, p } = await open("/");
  const PAGES = ["/lessons/", "/drills/", "/challenges/", "/games/", "/wordlists/", "/library/", "/quotes/", "/idioms/",
    "/parables/", "/poetry/", "/texts/", "/texts/add/", "/texts/text/", "/settings/", "/stats/", "/contact/", "/search/", "/why-contribute/",
    "/guide/", GUIDE_ALL, "/privacy/", "/terms/", "/license/", "/sitemap/", "/wordlists/en-1k/"];
  const extras = [];
  for (const path of PAGES) {
    const res = await p.request.get(B + path);
    if (res.status() !== 200) { extras.push(`${path}: HTTP ${res.status()}`); continue; }
    const html = await res.text();
    // The minifier drops quotes, sorts class names and leaves out a </p>
    // it may, so no pattern here assumes any of those.
    const pEnd = String.raw`(?:<\/p>|(?=<(?:div|script|p)\b)|$)`;
    const head = (html.match(/<header[^>]*class="?[^>]*\b(?:page__head|page-title|article-head)\b[^>]*>([\s\S]*?)<\/header>/) || [])[1];
    if (head == null) { extras.push(`${path}: no heading`); continue; }
    const left = head
      .replace(/<h1[\s\S]*?<\/h1>/, "")
      .replace(new RegExp(String.raw`<p[^>]*\bid="?stats-summary"?[^>]*>[\s\S]*?` + pEnd), "")
      .replace(/<script[\s\S]*?<\/script>/g, "")
      /* The shared large title's way back (partials/apple.njk, title),
         on the Library's lists since release 159. */
      .replace(/<a[^>]*\bpage-title__back\b[^>]*>[\s\S]*?<\/a>/g, "")
      /* Actions that hold a More menu (a text's page, release 487): the
         menu's own box is nested inside, so the first </div> is not the
         end. */
      .replace(/<div[^>]*class="?[^>]*\bpage-title__actions\b[^>]*>(?:(?!<\/div>)[\s\S])*?<div[^>]*\bmore-menu\b[^>]*>[\s\S]*?<\/div>\s*<\/div>/g, "")
      .replace(/<div[^>]*class="?[^>]*\b(?:page__head-actions|page-title__actions|wordlist-detail__meta|wordlist-detail__actions)\b[^>]*>[\s\S]*?<\/div>/g, "")
      .replace(new RegExp(String.raw`<p[^>]*\bwordlist-detail__source\b[^>]*>[\s\S]*?` + pEnd), "")
      /* The design system's one optional line under a title
         (components/page-title.css: "One short sentence, if the title
         needs it"), as the renamed pages carry since release 134: one
         sentence, no more. */
      .replace(new RegExp(String.raw`<p[^>]*\blessons-reading\b[^>]*>New to touch typing\? <a[^>]*href="?\/guide\/where-to-start\/"?[^>]*>Start with the guide<\/a>\.` + pEnd), "")
      .replace(new RegExp(String.raw`<p[^>]*\bpage-title__lede\b[^>]*>([^.!?]*[.!?])\s*` + pEnd), "")
      .replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, "");
    if (left) extras.push(`${path}: ${left.slice(0, 90)}`);
  }
  chk(extras.length === 0, `K1 ${PAGES.length} page headings hold only their titles`, extras.slice(0, 3).join(" | "));
  await ctx.close();
}

/* ── J. The four pieces of interface copy the CSS sweep could not reach ─
   All four were real defects left behind by the restyle, not taste:

     1. The results eyebrow read "— Session complete". The design system
        forbids a dash or mark before an eyebrow, and new interface copy
        adds no em dashes.
     2. The achievements eyebrow read "★ Achievements unlocked — N new":
        a mark before an eyebrow (the CSS ::before star was removed for
        exactly this reason) plus an em dash.
     3. "Weak keys in this session" was a <strong> with an inline style
        that set colour, size, transform and tracking but NO
        font-family, so it inherited the card's EB Garamond while every
        other label on the card was Inter. It now carries
        .results__weaklabel.
     4. /stats/ told the reader "Green keys are clean. Red keys are slow
        or error-prone." The heatmap has been a single ink ramp since
        stats/ink-ramp.js landed: viz-keyboard.js paints every key with
        colour-mix(var(--fg-0) 6%..78%, var(--bg-2)) and nothing is
        green or red. The sentence was simply false.

   J2 reads the BUILT module over HTTP rather than src/, so it measures
   what a browser gets. J3 drives a real 15-second run at 65 ms/key --
   the engine flags anything over 285 wpm as suspect, and a suspect run
   is not what a person sees. */

// ── J1. /stats/ points to the ink ramp's account in the guide ────
/* Since the quiet Stats (14 November 2026) the Keys and fingers report
   prints no help line; its information button opens the guide's
   Keyboard heatmap, which J4 checks. The old false claims stay gone. */
{
  const { ctx, p } = await open("/stats/");
  const html = await p.content();
  const text = await p.evaluate(() => document.body.textContent.replace(/\s+/g, " "));
  chk(/href="?\/guide\/keyboard-heatmap\//.test(html), "J1 /stats/ links to the guide's account of the heatmap");
  chk(!/Green keys|Red keys|Gray keys/.test(text), "J1 /stats/ says nothing of Green, Red or Gray keys");
  await ctx.close();
}

// ── J2. The built practice-boot module, read over HTTP ───────────
{
  const url = B + "/assets/js/pages/practice-boot.js";
  const res = await fetch(url);
  chk(res.ok, "J2 the built practice-boot module is served", `${res.status} ${url}`);
  const served = res.ok ? await res.text() : "";
  chk(served.length > 20000, "J2 it is the whole module", `${served.length} bytes`);
  /* The checks below read the source: since 1 November 2026 the build
     minifies every script (scripts/minify-js.mjs), which renames the
     locals some of them name, such as earned. */
  const js = await (await import("node:fs/promises")).readFile(new URL("../src/assets/js/pages/practice-boot.js", import.meta.url), "utf8");

  /* What must be gone. */
  chk(!js.includes("— Session complete"),
      "J2 no em dash before the Session complete eyebrow");
  chk(!js.includes("★ Achievement"),
      "J2 no star before the achievements eyebrow");
  chk(!js.includes("unlocked — "),
      "J2 no em dash inside the achievements eyebrow");

  /* What must be there instead -- exact strings, so a sweep cannot pass
     by deleting the eyebrows altogether. */
  /* Since the quiet redesign (plans/quiet.md, S8) the card has no
     eyebrow at all: the numbers come first, and its heading is for a
     screen reader. */
  chk(!js.includes("results__eyebrow") && js.includes('<h2 class="results__heading sr-only">Here\'s how you did</h2>'),
      "J2 the card has no eyebrow, and its heading (no \"session\") is for a screen reader");
  /* Since the results card of 31 October (plans/app.md, decision 22)
     the new achievements are one line, "3 new achievements", that
     opens to the ones the run earned. */
  /* December 7, 2026: the count is part of the one earned line
     (fx/coin-line.js), a row of figures named "Earned 34 coins, 0.40 wpm measured speed, and 2 achievements." */
  const coinJs = await (await import("node:fs/promises")).readFile(new URL("../src/assets/js/fx/coin-line.js", import.meta.url), "utf8");
  chk(coinJs.includes('said(num(p.achievements), "achievement", "achievements")') && js.includes("r._achCount = earned.length"),
      "J2 the earned line counts the achievements without a mark or a dash");
  /* The line shows its name, so it has no tooltip (plans/quiet.md,
     decision 3: a control shows its name, and fuller help is in the
     guide). */
  chk(!js.includes('data-tip="Achievements this run earned'),
      "J2 the achievements line shows its name and has no tooltip");

  /* The weak-keys label: a class, no inline style at all, data-tip kept. */
  const m = js.match(/<h4([^>]*)>Keys to work on<\/h4>/);
  chk(m !== null, "J2 the weak-keys label is still printed");
  if (m) {
    const attrs = m[1];
    chk(/class="results__row-title results__weaklabel"/.test(attrs),
        "J2 the weak-keys label carries .results__weaklabel", attrs.slice(0, 60));
    chk(!/font-size/.test(attrs), "J2 it carries no inline font-size");
    chk(!/style=/.test(attrs), "J2 it carries no inline style at all");
    chk(!/data-tip=/.test(attrs),
        "J2 the weak-keys label shows its name and has no tooltip");
  }
  const weakClassCount = (js.match(/results__weaklabel/g) || []).length;
  chk(weakClassCount === 1, "J2 the class is printed exactly once", String(weakClassCount));
}

// ── J3. A real 15-second run, and what the card renders ──────────
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block", hasTouch: false });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await typedOnce(p);
  await p.goto(B + "/practice/?mode=time&duration=15", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  await p.click(".tt-stage").catch(() => {});
  const target = await p.$$eval(".tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  /* 65 ms/key is deliberate: faster than ~285 wpm and the engine marks
     the result suspect. Every ninth letter is typed wrong on purpose so
     the session produces weak keys and the label under test exists. */
  let shown = false;
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    const wrong = i % 9 === 4 && /[a-z]/.test(ch);
    await p.keyboard.type(wrong ? (ch === "z" ? "q" : "z") : ch, { delay: 65 });
    if (i % 15 === 14) {
      shown = await p.$eval("#tt-results", (el) => !el.hidden).catch(() => false);
      if (shown) break;
    }
  }
  await p.waitForTimeout(1000);
  const card = await p.evaluate(() => {
    const vis = (s) => document.querySelector(s);
    const styleOf = (e) => {
      if (!e) return null;
      const c = getComputedStyle(e);
      return { family: c.fontFamily, size: parseFloat(c.fontSize), tr: c.textTransform,
               weight: Number(c.fontWeight), ls: parseFloat(c.letterSpacing), color: c.color };
    };
    /* Found by its TEXT, not by the new class: the point of the fix is
       the face this element renders in, and a selector that only
       matches the fixed markup cannot measure the defect. */
    const lbl = [...document.querySelectorAll("#tt-results strong, #tt-results .results__weaklabel")]
      .find((e) => e.textContent.trim() === "Keys to work on") || null;
    /* The label under a number stands where the eyebrow stood: the
       card's small muted words, which the weak-keys label must match. */
    const eb = vis("#tt-results .results__head .results__label");
    const intro = [...document.querySelectorAll("#tt-results .results__intro > *")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height > 2).map((e) => e.textContent.trim());
    const ach = vis(".results__earned-line");
    return {
      weakHasClass: lbl ? lbl.classList.contains("results__weaklabel") : null,
      hidden: vis("#tt-results") ? vis("#tt-results").hidden : null,
      meta: vis(".results__meta") ? vis(".results__meta").textContent.trim() : "",
      eyebrow: eb ? eb.textContent.trim() : null,
      intro,
      eyebrowStyle: styleOf(eb),
      weak: lbl ? lbl.textContent.trim() : null,
      weakStyle: styleOf(lbl),
      weakInline: lbl ? lbl.getAttribute("style") : "no label",
      weakKeys: [...document.querySelectorAll(".results__weakkey")].length,
      ach: ach ? (ach.querySelector(".results__earned-link") || ach).getAttribute("aria-label") : null,
      achFig: ach ? [...ach.querySelectorAll(".results__fig")].map((f) => f.getAttribute("data-tip")) : [],
    };
  });
  chk(card.hidden === false, "J3 a real 15 s run shows the results card", `hidden=${card.hidden}`);
  chk(!/flagged/.test(card.meta), "J3 the run was not flagged suspect", card.meta);

  chk(card.intro.length === 0 && card.eyebrow === "accuracy",
      "J3 no words stand above the numbers, and a number's label is a plain word", JSON.stringify([card.intro, card.eyebrow]));

  chk(card.weakKeys > 0, "J3 the session produced weak keys", `${card.weakKeys} chips`);
  chk(card.weak === "Keys to work on", "J3 the weak-keys label is on the card", JSON.stringify(card.weak));
  chk(card.weakHasClass === true, "J3 the rendered label carries .results__weaklabel", String(card.weakHasClass));
  if (card.weakStyle) {
    chk(/^"?Inter\b/.test(card.weakStyle.family),
        "J3 the weak-keys label is set in Inter, not the card's serif", card.weakStyle.family.split(",")[0]);
    chk(card.eyebrowStyle && card.weakStyle.family === card.eyebrowStyle.family,
        "J3 it uses the same face as the card's other eyebrow",
        `${card.weakStyle.family.split(",")[0]} vs ${(card.eyebrowStyle || {}).family?.split(",")[0]}`);
    chk(card.weakStyle.size >= 11, "J3 the weak-keys label is at least 11px", `${card.weakStyle.size}px`);
    chk(card.weakStyle.tr === "none", "J3 the weak-keys label is in sentence case", card.weakStyle.tr);
    chk(card.weakStyle.weight >= 600, "J3 the weak-keys label is semibold", String(card.weakStyle.weight));
    chk(!(card.weakStyle.ls / card.weakStyle.size > 0.02),
        "J3 the weak-keys label is not tracked out", `${(card.weakStyle.ls / card.weakStyle.size).toFixed(3)}em`);
    chk(card.weakStyle.color === (card.eyebrowStyle || {}).color,
        "J3 the weak-keys label is the same muted ink as a number's label", `${card.weakStyle.color} vs ${(card.eyebrowStyle || {}).color}`);
    chk(card.weakInline === null, "J3 it carries no inline style attribute", String(card.weakInline));
  }

  if (card.ach !== null) {
    chk(!/★/.test(card.ach), "J3 the earned line carries no star", JSON.stringify(card.ach));
    chk(!/[—–]/.test(card.ach), "J3 the earned line carries no dash", JSON.stringify(card.ach));
    chk(/^Earned .*\d+ achievements?\.$/.test(card.ach),
        "J3 the earned row's name ends with N achievement(s)", JSON.stringify(card.ach));
    chk(card.achFig.length > 0 && card.achFig.every((t) => /^[\d,]+ (GuerillaCoin|service points?|achievements?)$|^[\d,.]+ [a-z]+ measured speed$/.test(t)) && /^[\d,]+ achievements?$/.test(card.achFig[card.achFig.length - 1]),
        "J3 each figure of the earned row has a tooltip of its words, the achievements last", JSON.stringify(card.achFig));
  } else {
    console.log("  note  J3 this run unlocked no achievements; the eyebrow was not rendered");
  }
  chk(errs.length === 0, "J3 the run threw no page errors", errs.join(" | ").slice(0, 160));
  await ctx.close();
}

// ── J4. The user guide repeats the heatmap claim; same ramp, same words ─
/* /guide/ described the same heatmap as "Red keys are weak. Green/muted
   keys are strong." It is one ink ramp, so that was as false there as it
   was on /stats/, and a reader who meets it in the guide never sees the
   corrected line. Both pages now carry the same three claims. */
{
  const { ctx, p } = await open(GUIDE_ALL);
  const got = await p.evaluate(() => {
    const heads = [...document.querySelectorAll("h2, h3")];
    const h = heads.find((e) => e.textContent.trim().replace(/\s*#$/, "") === "Keyboard heatmap");
    const body = document.querySelector("main") || document.body;
    return {
      found: !!h,
      /* The section's words up to the next heading: since release 41a its
         opening is a short paragraph of its own (the information sheet's
         words), and the rest follows in the next. */
      para: h ? (() => { let t = ""; for (let k = h.nextElementSibling; k && !/^H[1-3]$/.test(k.tagName); k = k.nextElementSibling) t += " " + k.textContent; return t.replace(/\s+/g, " ").trim(); })() : null,
      page: body.textContent.replace(/\s+/g, " "),
    };
  });
  chk(got.found, "J4 /guide/ has a Keyboard heatmap section");
  chk(!/Red keys are weak/.test(got.page), "J4 the guide no longer says Red keys are weak");
  chk(!/Green\/muted keys are strong/.test(got.page), "J4 the guide no longer says Green/muted keys are strong");
  if (got.para !== null) {
    chk(got.para.includes("a pale key is clean"),
        "J4 the guide names the pale end of the ink ramp", got.para.slice(0, 70));
    chk(got.para.includes("a darker key is slower or less accurate"),
        "J4 the guide names the dark end of the ink ramp");
    chk(got.para.includes("A key with fewer than two samples is left unfilled"),
        "J4 the guide says what a key with no data looks like");
    chk(!got.para.includes("—") && !got.para.includes("–"),
        "J4 the guide's new sentence carries no em or en dash");
    chk(got.para.includes("Each key\u2019s speed, error rate or mastery, as you choose at the top of Keys and fingers, drawn on your layout."),
        "J4 the sentence that was already true is untouched (mastery joined it with the key map's third measure)", got.para.slice(0, 70));
  }
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
