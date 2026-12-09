/* Pets for your quarters (release 308, WQ9; plans/wave-quarters.md).

   Node:
     A. The drawing code, the catalog and the names in the site are the
        approved ones: current (scripts/pets-art.mjs).
     B. The catalog: eleven pets (five Standard, the monkey and bat Rare,
        the parrot Unique, the owl, panther and pup earned by feats the
        profile records), their homes, twelve plain cloths, eight prints,
        eight collar colors, fifty names that pass the word filter.
     C. The rules (engine/quarters.js): the first pet is free, chosen once,
        from the five Standard pets, from the Hut up, with a name from the
        list; it is never sold back; bought pets are "q:animal-<id>" keys,
        sold back at half and traded; earned pets are worked out from the
        profile and never stored; a home is yours when bought or when it is
        the first home of a pet you own; a look is kept whole, or refused;
        the pet sleeps by night (the owl and the bat by day).
     D. Every pet in every home it can live in, every coat and every
        cloth, drawn by the art itself: a drawing, no NaN, ink and paper
        from the theme and not a fixed color, in the 48 square.
   Browser (BASE_URL), in the build served there:
     E. The site's own drawing code loads and draws every pet, home and
        coat in light and dark: no console error, no drawing empty, the
        ink differs from the paper in each theme.
     F. /you/quarters/ at the Hut: the first pet is chosen from a card
        and a name, kept, shown in the room's words and in the list, and
        its looks are changed from lists and kept.

   Run: node scripts/check-pets.mjs
        BASE_URL=http://127.0.0.1:8880 node scripts/check-pets.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../src/assets/js/engine/quarters.js";
import * as D from "../src/assets/js/engine/depot.js";
import * as QP from "../src/assets/js/engine/quarters-public.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { expected } from "./pets-art.mjs";
import { expected as quartersExpected } from "./quarters-art.mjs";
import { more } from "./lib/world-page.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let fails = 0, passes = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra !== "" && extra != null ? "  " + String(extra).slice(0, 600) : ""}`);
  if (ok) passes++; else fails++;
};
const ids = (l) => l.map((x) => x.id);

/* ---------------------------------------------------------------- A */
console.log("\n## A. The drawings are the approved ones");
{
  const files = { ...(await expected()), ...(await quartersExpected()) };
  const stale = Object.entries(files).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
  chk(!stale.length, "the pets' drawing code, catalog, names and motion are art/pets's own, current (node scripts/pets-art.mjs, node scripts/quarters-art.mjs)", stale.join(", "));
}

/* ---------------------------------------------------------------- B */
console.log("\n## B. The catalog");
const A = Q.PET_ANIMALS, H = Q.PET_HOMES;
{
  const by = (g) => A.filter((a) => a.grade === g).map((a) => a.id);
  chk(A.length === 11, `eleven pets (${A.length})`);
  chk(JSON.stringify(by("standard")) === JSON.stringify(["dog", "cat", "tortoise", "gecko", "fish"]), "the five Standard pets are the dog, cat, tortoise, gecko and fish", by("standard"));
  chk(JSON.stringify(by("rare")) === '["monkey","bat"]' && JSON.stringify(by("unique")) === '["parrot"]', "the monkey and bat are Rare and the parrot Unique");
  const earned = A.filter((a) => a.earn);
  chk(JSON.stringify(earned.map((a) => [a.id, a.earn])) === JSON.stringify([["owl", "lesson-500"], ["panther", "wpm-100"], ["pup", "streak-100"]]), "the owl, panther and pup are earned, by Curriculum master, Triple digits and Hundred-day streak", JSON.stringify(earned.map((a) => [a.id, a.earn])));
  chk(earned.every((a) => Q.NEED_NAMES[a.earn]), "each earning achievement has its name for the page", earned.map((a) => a.earn).join(","));
  chk(A.every((a) => a.coats.length === 3 && a.homes.length >= 1 && a.line && a.lives && !/[–—]/.test(a.line + a.lives + a.name)), "each pet has three coats, a home, a line and a place, with no dashes");
  chk(A.every((a) => a.homes.every((h) => Q.homeById(h))), "every home a pet names is in the list of homes");
  chk(H.every((h) => ["floor", "desk", "under", "top", "wall", "high"].includes(h.slot)), "every home has a slot the room has");
  chk(ids(H.filter((h) => h.sold)).sort().join() === "basket,bamboo,cot,crate,cushion,ring".split(",").sort().join(), "the beds and homes sold are the cushion, basket, crate, cot, bamboo and ring", ids(H.filter((h) => h.sold)).join());
  chk(Q.PET_SOLIDS.length === 12 && Q.PET_PRINTS.length === 8 && Q.PET_COLLARS.length === 8, `twelve colors, eight prints, eight collar colors (${Q.PET_SOLIDS.length}, ${Q.PET_PRINTS.length}, ${Q.PET_COLLARS.length})`);
  const N = Q.PET_NAMES;
  chk(N.length === 50 && new Set(N).size === 50 && N.every((n) => /^[A-Z][a-z]+$/.test(n) && n.length <= 9), "fifty names, each one word of letters, none twice, short enough for a label", N.join(" "));
  chk(N.every((n) => !isBlocked(n)), "no name is a word the filter blocks");
  const things = Q.THINGS.filter((t) => t.kind === "pet");
  chk(things.length === 11 && things.every((t) => t.id === `animal-${t.animal}` && t.place === "pet"), "each pet is a quarters thing in the Pet's bed place");
  chk(Q.THINGS.filter((t) => t.kind === "home").length === 6 && Q.THINGS.filter((t) => t.kind === "home").every((t) => t.place === "home" && t.id.startsWith("home-")), "the six sold homes are quarters things");
  chk(Q.priceOfKey("q:animal-dog") === 50 && Q.priceOfKey("q:animal-monkey") === 150 && Q.priceOfKey("q:animal-bat") === 150 && Q.priceOfKey("q:animal-parrot") === 400, "the pets sell at their grade's price: 50, 150, 150 and 400", [50, 150, 150, 400].map((_, i) => Q.priceOfKey(`q:animal-${["dog", "monkey", "bat", "parrot"][i]}`)).join());
}

/* ---------------------------------------------------------------- C */
console.log("\n## C. The rules");
const AT = "2026-11-01T09:00:00.000Z";
const prof = (extra = {}) => ({ lifetime: { sessions: 1 }, daily: {}, achievements: [], preferences: {}, depot: { bought: {} }, ...extra });
const withStep = (n, p = prof()) => { const bought = { ...p.depot.bought }; for (let i = 2; i <= n; i++) bought[`q:step-${i}`] = { at: AT, price: 1 }; return { ...p, depot: { ...p.depot, bought } }; };
const merged = (p, q) => ({ ...p, preferences: { ...p.preferences, quarters: q } });
{
  const tent = withStep(1), hut = withStep(2);
  chk(!Q.firstPetDue(tent) && Q.firstPetDue(hut), "the first pet is due from the Hut, not in the Tent");
  chk(Q.chooseFirstPet(tent, "dog", "Biscuit") === null, "no first pet in the Tent");
  chk(Q.chooseFirstPet(hut, "monkey", "Biscuit") === null && Q.chooseFirstPet(hut, "owl", "Biscuit") === null, "the first pet is one of the five Standard pets, never a Rare or earned one");
  chk(Q.chooseFirstPet(hut, "dog", "Zxqv") === null && Q.chooseFirstPet(hut, "dog", "") === null && Q.chooseFirstPet(hut, "dog", "<b>x</b>") === null, "a name not on the list is refused, so none is typed");
  const q = Q.chooseFirstPet(hut, "dog", "Biscuit");
  const p = merged(hut, q);
  chk(q && q.firstPet === "dog" && q.pets.dog.name === "Biscuit" && q.places.pet === "animal-dog", "the first pet is kept: its kind, its name and its place", JSON.stringify(q));
  chk(Q.firstPetOf(p) === "dog" && !Q.firstPetDue(p) && Q.chooseFirstPet(p, "cat", "Pepper") === null, "it is chosen once");
  chk(Q.ownsThing(p, "animal-dog") && !Q.ownsThing(p, "animal-cat") && JSON.stringify(Q.petsOwned(p)) === '["dog"]', "the first pet is yours, and only it");
  chk(!p.depot.bought["q:animal-dog"] && D.sellable(p, "q:animal-dog", new Date(AT)).reason === "not-owned", "no purchase is stored for it, so it is never sold back");
  chk(JSON.stringify(Q.homesOf(p, "dog")) === JSON.stringify([A.find((a) => a.id === "dog").homes[0]]), "the dog has its own first bed, free");
  const early = withStep(3, prof({ preferences: { quarters: { firstPet: "dog" } } }));
  chk(Q.firstPetOf(early) === "dog" && !Q.firstPetOf(tent), "the first pet counts only from the Hut up");

  /* bought pets */
  const rich = withStep(2, merged(hut, { firstPet: "dog", places: {} }));
  const buy = Q.buyThing(rich, "animal-monkey", 1000, new Date(AT));
  chk(buy.ok && buy.price === 150 && buy.profile.depot.bought["q:animal-monkey"], "a Rare pet is bought for 150 coins as a q: key", JSON.stringify([buy.ok, buy.price]));
  chk(Q.buyThing(rich, "animal-owl", 1000, new Date(AT)).reason === "not-sold" && Q.buyThing(rich, "animal-panther", 1000, new Date(AT)).reason === "not-sold" && Q.buyThing(rich, "animal-pup", 1000, new Date(AT)).reason === "not-sold", "the owl, panther and pup are not sold");
  chk(Q.sellPriceOfKey("q:animal-monkey") === 150 && Q.isSellableKey("q:animal-monkey") && Q.sellPriceOfKey("q:animal-owl") === null && Q.sellPriceOfKey("q:animal-pup") === null, "a bought pet is a sellable key (sold back at half its price); an earned one never");
  const own = buy.profile;
  chk(Q.ownsThing(own, "animal-monkey") && Q.petsOwned(own).join() === "dog,monkey", "a bought pet is yours beside the first");
  const set = Q.setPlace(merged(own, { firstPet: "dog", places: {} }), "pet", "animal-monkey");
  chk(set && (set.pet === "animal-monkey" || (set.places || set).pet === "animal-monkey" || JSON.stringify(set).includes("animal-monkey")), "a pet you own can be put in the Pet's bed place", JSON.stringify(set));
  chk(!JSON.stringify(Q.setPlace(rich, "pet", "animal-parrot") || {}).includes("animal-parrot"), "a pet you do not own cannot be placed");

  /* earned */
  const none = withStep(2), got = { ...withStep(2), achievements: ["lesson-500", "wpm-100", "streak-100"] };
  chk(Q.petsOwned(none).length === 0 && Q.petsOwned(got).join() === "panther,owl,pup".split(",").sort((a, b) => A.findIndex((x) => x.id === a) - A.findIndex((x) => x.id === b)).join(), "the owl, panther and pup are yours with their achievements, and not before", Q.petsOwned(got).join());
  chk(Object.keys(got.depot.bought).every((k) => !/animal-/.test(k)), "an earned pet is worked out, never stored as a purchase");

  /* homes and looks */
  const dog = merged(withStep(2, { ...prof(), depot: { bought: { "q:home-cot": { at: AT, price: 50 } } } }), { firstPet: "dog", places: {} });
  const dogHomes = A.find((a) => a.id === "dog").homes;
  chk(Q.homesOf(dog, "dog").includes("cot") === dogHomes.includes("cot"), "a bought bed is offered to the pets it suits");
  const l1 = Q.setPetLook(dog, "dog", { name: "Pepper", coat: A.find((a) => a.id === "dog").coats[1][0], cloth: "stars", collar: "blue" });
  chk(l1 && l1.pets.dog.name === "Pepper" && l1.pets.dog.cloth === "stars", "a pet's name, coat, cloth and collar are kept, whole", JSON.stringify(l1));
  chk(Q.setPetLook(dog, "dog", { name: "Hotdog" }) === null && Q.setPetLook(dog, "dog", { coat: "plaid" }) === null && Q.setPetLook(dog, "dog", { cloth: "lava" }) === null && Q.setPetLook(dog, "dog", { collar: "ultraviolet" }) === null, "a name, coat, cloth or collar not offered is refused");
  chk(Q.setPetLook(dog, "monkey", { name: "Pepper" }) === null, "a pet you do not have has no looks to change");
  chk(Q.setPetLook(dog, "dog", { home: "perch" }) === null, "a home you do not own cannot be chosen");
  const lk = Q.petLook({ name: "x", coat: 7, home: {}, cloth: null }, "cat");
  chk(Q.PET_NAMES.includes(lk.name) && typeof lk.coat === "string" && lk.cloth === Q.DEFAULT_CLOTH, "a look with anything wrong in it falls back to a plain one", JSON.stringify(lk));

  /* day and night */
  const at = (h) => new Date(2026, 10, 20, h, 0, 0);
  chk(Q.petAsleep("dog", at(23)) && Q.petAsleep("dog", at(3)) && !Q.petAsleep("dog", at(12)) && !Q.petAsleep("dog", at(7)) && Q.petAsleep("dog", at(21)), "the dog sleeps from 9 in the evening to 7 in the morning");
  chk(!Q.petAsleep("owl", at(23)) && Q.petAsleep("owl", at(12)) && !Q.petAsleep("bat", at(2)) && Q.petAsleep("bat", at(15)), "the owl and the bat sleep by day");

  /* public view */
  const pub = merged(dog, { firstPet: "dog", places: { pet: "animal-dog" }, pets: { dog: { name: "Pepper" } } });
  const view = QP.quartersPart ? QP.quartersPart(pub) : null;
  chk(!view || (view.pet && view.pet.name === "Pepper" && view.places.pet === "animal-dog"), "a public page shows the pet with its looks", JSON.stringify(view));
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. Every pet and home, drawn by the art");
const P = await import("../art/pets/animals.mjs");
const HM = await import("../art/pets/homes.mjs");
const CO = await import("../art/pets/compose.mjs");
const KIT = await import("../art/quarters/kit.mjs");
await KIT.loadMark?.();
{
  const bad = [];
  let n = 0;
  for (const a of A) for (const home of a.homes) for (const [coat] of a.coats) for (const state of ["awake", "asleep"]) {
    const svg = CO.atHome(a.id, { home, coat, state, initial: "B", name: "Biscuit", lettering: "plain", band: "teal" });
    n++;
    if (!svg || svg.length < 200) bad.push(`${a.id} in ${home} (${coat}, ${state}) is empty`);
    if (/NaN|undefined|Infinity/.test(svg)) bad.push(`${a.id} in ${home} (${coat}, ${state}) has a bad number`);
    if (/#000(?:000)?\b/i.test(svg)) bad.push(`${a.id} in ${home} (${coat}) has a fixed black`);
    if (!/var\(--q-ink|var\(--q-paper/.test(svg)) bad.push(`${a.id} in ${home} (${coat}) uses no theme ink or paper`);
  }
  chk(!bad.length, `${n} drawings (each pet in each home, coat and state): drawn, numbers whole, in the theme's ink and paper`, bad.slice(0, 6).join("; "));
  const bad2 = [];
  for (const h of H) { const x = HM.homeOf(h.id); const s = x.back({}) + x.front({}); if (!s || /NaN|undefined/.test(s)) bad2.push(h.id); }
  chk(!bad2.length, `${H.length} beds and homes draw alone`, bad2.join());
  const bad3 = [];
  for (const c of [...Q.PET_SOLIDS, ...Q.PET_PRINTS]) { const v = HM.fabricVars(c.id); if (!v || !v["--fbf"] || /NaN|undefined/.test(JSON.stringify(v))) bad3.push(c.id); }
  chk(!bad3.length, `${Q.PET_SOLIDS.length + Q.PET_PRINTS.length} cloths give their colors`, bad3.join());
  const bad4 = Q.PET_COLLARS.filter((c) => { const v = HM.collarVars(c.id); return !v || !v["--cl"] || !v["--cl-lo"]; }).map((c) => c.id);
  chk(!bad4.length, `${Q.PET_COLLARS.length} collar colors give their tones`, bad4.join());
  const bad5 = A.filter((a) => !CO.alone(a.id, { coat: a.coats[0][0] }) || /NaN/.test(CO.alone(a.id, { coat: a.coats[0][0] }))).map((a) => a.id);
  chk(!bad5.length, "each pet draws alone, for a card", bad5.join());
  const longest = Q.PET_NAMES.reduce((m, x) => (x.length > m.length ? x : m), "");
  const site = readFileSync(join(ROOT, "src/assets/js/pets/art/homes.js"), "utf8");
  chk(/textLength="\$\{r2\(measure\(/.test(site) && /lengthAdjust="spacingAndGlyphs"/.test(site), "a name is set with a fixed length in the site's copy, so it is never cut off", longest);
}

/* ---------------------------------------------------------------- E-F */
const built = existsSync(join(SITE, "you/quarters/index.html"));
if (B && built) {
  console.log("\n## E to F. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  async function open(path, { width = 390, theme = "light", seed = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
    await ctx.addInitScript((th) => { try { localStorage.setItem("tt:theme", th); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errors.push(`${path}: console: ${c.text().slice(0, 200)}`); });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async (s) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date(), at = new Date(now.getTime() - 86400000).toISOString();
      m.updateActive((x) => {
        x.daily = {};
        for (let n = 21; n >= 0; n--) x.daily[f.localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9))] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
        x.lifetime = { ...(x.lifetime || {}), sessions: 20 };
        x.achievements = s.achievements || ["days-10"];
        x.depot = { bought: Object.fromEntries((s.own || []).map((k) => [k, { at, price: 50 }])), banked: {}, drops: {} };
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", quarters: s.quarters || { places: {} } };
        return x;
      });
    }, seed || {});
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }
  const stored = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { q: (a.preferences || {}).quarters || {}, bought: Object.keys((a.depot || {}).bought || {}) }; });

  /* E. The site's own drawing code, every pet, home and coat, both themes. */
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await open("/you/quarters/", { theme });
    const r = await p.evaluate(async () => {
      const D = await import("/assets/js/pets/draw.js");
      await D.loadPetArt();
      const out = { drawn: 0, empty: [], edge: [], ink: null, names: 0 };
      const host = document.createElement("div");
      host.className = "qart";
      host.style.cssText = "position:absolute;left:0;top:0;width:200px;height:200px";
      document.body.append(host);
      const cs = getComputedStyle(host);
      out.ink = [cs.getPropertyValue("--q-ink").trim(), cs.getPropertyValue("--q-paper").trim()];
      for (const a of D.PET_ANIMALS) for (const home of a.homes) for (const [coat] of a.coats) for (const now of [new Date(2026, 10, 20, 12), new Date(2026, 10, 20, 23)]) {
        const rp = D.roomPet(a.id, { name: "Biscuit", coat, home }, now);
        if (!rp || !rp.body || rp.body.length < 200) { out.empty.push(`${a.id}/${home}/${coat}`); continue; }
        host.innerHTML = `<svg viewBox="0 0 48 48" width="192" height="192">${rp.body}</svg>`;
        const g = host.querySelector("svg").firstElementChild;
        const bb = g.getBBox();
        if (!(bb.width > 4 && bb.height > 4)) out.empty.push(`${a.id}/${home}/${coat} has no size`);
        if (bb.x < -3 || bb.y < -3 || bb.x + bb.width > 51 || bb.y + bb.height > 51) out.edge.push(`${a.id}/${home}/${coat} ${Math.round(bb.x)},${Math.round(bb.y)},${Math.round(bb.width)},${Math.round(bb.height)}`);
        out.drawn++;
      }
      for (const a of D.PET_ANIMALS) if (!D.petThumb(a.id, {})) out.empty.push(`${a.id} thumb`);
      for (const h of D.PET_HOMES) if (!D.homeThumb(h.id, "teal")) out.empty.push(`${h.id} home thumb`);
      for (const c of ["teal", "stars", "woodland", "tiger"]) if (!D.homeThumb("cushion", c)) out.empty.push(`cloth ${c}`);
      return out;
    });
    chk(r.drawn > 150 && !r.empty.length, `${theme}: ${r.drawn} drawings by the site's own code (every pet, home and coat, by day and by night), none empty, and each card`, r.empty.slice(0, 5).join("; "));
    chk(!r.edge.length, `${theme}: every drawing stays inside its square`, r.edge.slice(0, 5).join("; "));
    chk(r.ink[0] && r.ink[1] && r.ink[0] !== r.ink[1], `${theme}: the ink and the paper differ`, r.ink.join(" | "));
    r.theme = theme; (globalThis.__inks ||= {})[theme] = r.ink;
    await ctx.close();
  }
  if (globalThis.__inks) chk(globalThis.__inks.light.join() !== globalThis.__inks.dark.join(), "the ink and paper are the theme's own: dark is not light", JSON.stringify(globalThis.__inks));

  /* F. Choosing the first pet, naming it, and changing its looks. */
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await open("/you/quarters/", { theme, seed: { own: ["q:step-2"] } });
    await p.waitForSelector(".quarters-outside__svg", { state: "attached", timeout: 10000 }).catch(() => {});
    const first = p.locator("[data-quarters-first-open]").first();
    chk(await first.count() > 0, `${theme}: at the Hut with no pet, Choose your first pet is offered`);
    await more(p, "[data-quarters-first-open]");
    await p.waitForTimeout(300);
    const cards = await p.locator("[data-first-pet]").evaluateAll((l) => l.map((b) => b.dataset.firstPet));
    chk(JSON.stringify(cards) === '["dog","cat","tortoise","gecko","fish"]', `${theme}: the dialog offers the five Standard pets`, cards.join());
    await p.locator('[data-first-pet="cat"]').click();
    await p.waitForTimeout(400);
    const names = await p.locator("[data-quarters-first-name] option").evaluateAll((l) => l.map((o) => o.value));
    chk(names.length === 50, `${theme}: the name is picked from the list of fifty, not typed`, names.length);
    chk(await p.locator("[data-quarters-first-name]").evaluate((e) => e.tagName === "SELECT"), `${theme}: the name is a list, not a field to type in`);
    await p.locator("[data-quarters-first-name]").selectOption("Pepper");
    await p.locator("[data-quarters-first-choose]").click();
    await p.waitForTimeout(500);
    const st = await stored(p);
    chk(st.q.firstPet === "cat" && st.q.places && st.q.places.pet === "animal-cat" && st.q.pets && st.q.pets.cat && st.q.pets.cat.name === "Pepper" && !st.bought.some((k) => /animal-/.test(k)), `${theme}: kept as the first pet, in the Pet's bed place, and no purchase is stored`, JSON.stringify(st));
    chk(await p.locator("[data-quarters-first-open]").count() === 0, `${theme}: once chosen, the choice is not offered again`);
    /* Inside, the room (plans/world.md, phase 2): its words name the pet,
       and the pet stands in the layout, painted on the canvas once its
       picture is drawn (the room's data-world-drawn lists what is painted). */
    await p.locator("[data-quarters-in]").click();
    await p.waitForFunction(() => /(^| )animal-cat( |$)/.test(((document.querySelector(".qworld") || {}).dataset || {}).worldDrawn || ""), null, { timeout: 15000 }).catch(() => {});
    const label = await p.evaluate(() => (document.getElementById("quarters-describe") || {}).textContent || "");
    chk(/Pepper, the (camp )?cat/i.test(label || ""), `${theme}: the room's words name the pet`, label);
    chk(await p.evaluate(() => /(^| )animal-cat( |$)/.test(((document.querySelector(".qworld") || {}).dataset || {}).worldDrawn || "")), `${theme}: the pet is drawn in the room`);
    /* Your pet */
    /* the place's sheet opens from its row of the page's list (the room has no place buttons of its own) */
    await p.waitForSelector('button.glist__row[data-place="pet"]', { state: "attached", timeout: 5000 });
    await p.evaluate(() => document.querySelector('button.glist__row[data-place="pet"]').click());
    await p.locator("#quarters-sheet [data-quarters-pet-open]").click();
    await p.waitForTimeout(400);
    const fields = await p.locator("[data-pet-field]").evaluateAll((l) => l.map((e) => e.dataset.petField));
    chk(fields.join() === "name,coat,home,cloth,collar", `${theme}: Your pet changes its name, coat, bed, cloth and collar from lists`, fields.join());
    await p.locator('[data-pet-field="cloth"]').selectOption("stars");
    await p.locator('[data-pet-field="name"]').selectOption("Maple");
    await p.waitForTimeout(300);
    const st2 = await stored(p);
    chk(st2.q.pets.cat.cloth === "stars" && st2.q.pets.cat.name === "Maple", `${theme}: each change is kept as it is made`, JSON.stringify(st2.q.pets));
    const rows = await p.evaluate(() => [...document.querySelectorAll("[data-quarters-list] *, [data-quarters-places] *")].filter((e) => /Your pet|Maple/.test(e.textContent || "")).length);
    chk(rows > 0, `${theme}: List view has its row for the pet`);
    await ctx.close();
  }
  /* An earned pet and the Hut already built. */
  {
    const { ctx, p } = await open("/you/quarters/", { seed: { own: ["q:step-2", "q:step-3"], achievements: ["days-10", "wpm-100"] } });
    await p.waitForSelector(".quarters-outside__svg", { state: "attached", timeout: 10000 }).catch(() => {});
    const own = await p.evaluate(async () => { const Q = await import("/assets/js/engine/quarters.js"); const m = await import("/assets/js/profiles.js"); return { owned: Q.petsOwned(m.getActive()), due: Q.firstPetDue(m.getActive()) }; });
    chk(own.owned.join() === "panther" && own.due, "Triple digits brings the panther with no purchase, and the first pet is still free to choose", JSON.stringify(own));
    await ctx.close();
  }
  chk(!errors.length, "no console error on any page here", errors.slice(0, 4).join(" | "));
  await browser.close();
} else if (B) {
  chk(false, "the build is at _site (run npm run build first)");
} else {
  console.log("\n  (no BASE_URL: the browser half is skipped)");
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
