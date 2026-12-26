#!/usr/bin/env node
/* Ribbons and devices (plans/ranks-and-honors.md, "Ribbons and medals,
   the board approved"; the owner's decisions of December 9, 2026).

   A. The rules (engine/ribbons.js): a ribbon for each of the eleven
      families, with the first achievement; devices at 10, 25, 50 and 75
      percent; a hidden achievement counts only once found; a hidden
      family not held says nothing of itself.
   B. Campaign ribbons: one a year from 2026, with the month's goal met
      in any month of it; the year still open is listed, held or not.
   C. What is worn: twelve at most, in the order in force (rarest first
      with accounts, the site's order without, or the person's own), any
      taken off, and Move up and Move down.
   D. The public part: what a public page carries and the account
      service keeps (cleanPublicRibbons, withRibbons), only while Show my
      achievements is on.
   E. The drawing (honors/ribbon-art.js): 8 by 3, a brass edge, aria
      hidden, the devices drawn, a campaign's year, no color emoji.
   F. A run's gains, for the results card (ribbonGains).
   G. The family list has no imports, so the account service can read it.
   I. Medals and Dress: the medal at 90 percent, none on a campaign, a
      run's medal, Dress chosen and kept, the public part, eleven shapes
      in two sizes, no gorilla.
   H. In a browser (needs BASE_URL and a built _site), at 390 and 1440 px:
      a newcomer's Achievements page has no ribbons; a profile with
      achievements shows the rack, its count, the ribbon in each family
      row held, what is worn in rows of three, names on one line, and
      Choose changes the order and what is worn, and keeps it.
   I. In a browser, the You page (the board "Ribbons on You", decided
      December 9, 2026): a newcomer has no rack; with achievements the
      ribbons worn sit under the codename at wear size, in rows of
      three, as one link to the Ribbons section named for each of them;
      what is taken off on Achievements leaves the rack, and with none
      worn it is gone; the family ribbons are kept in this browser, so a
      second visit loads no catalog; and the room the rack took is held
      before the first paint.
   K. In a browser, You's head on a second visit (release 388): the
      dressed picture and the rack paint in the first frame, with the
      nameplate, and nothing shifts as the script draws them again.

   Usage: node scripts/check-ribbons.mjs
          BASE_URL=http://127.0.0.1:PORT node scripts/check-ribbons.mjs */

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let failed = 0;
function chk(ok, label, detail = "") {
  console.log(`  ${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
  if (!ok) failed++;
}

const R = await mod("src/assets/js/engine/ribbons.js");
const FL = await mod("src/assets/js/engine/achievement-family-list.js");
const A = await mod("src/assets/js/engine/achievements.js");
const H = await mod("src/assets/js/engine/ribbons-held.js");
const ART = await mod("src/assets/js/honors/ribbon-art.js");
const catalog = A.catalogFor(false).filter((a) => !a.retired);
const ofFamily = (fam) => catalog.filter((a) => FL.familyOfGroup(a.group) === fam);

console.log("A. the rules");
chk(R.RIBBONS.length === 12 && R.RIBBONS.map((r) => r.id).join() === FL.FAMILIES.map((f) => f.id).join(), "twelve ribbons, one for each family, in the families' order (Duels and races since release 545)");
chk(R.RIBBONS.every((r) => ["olive", "canvas", "leather", "steel"].includes(r.material)), "each in a material of the board");
chk(R.RIBBONS.every((r) => r.name.length <= 11), "each short name fits one line at 390 px (11 letters at most)", R.RIBBONS.map((r) => r.name).join(", "));
chk(R.DEVICE_AT.join() === "0.1,0.25,0.5,0.75" && R.MEDAL_AT === 0.9, "devices at 10, 25, 50 and 75 percent; the medal at 90");
chk([0, 0.099, 0.1, 0.24, 0.25, 0.5, 0.749, 0.75, 1].map(R.devicesFor).join() === "0,0,1,1,2,3,3,4,4", "devicesFor counts the steps reached");
{
  const speed = ofFamily("speed").filter((a) => !a.secret);
  const none = R.familyRibbons(catalog, []);
  chk(none.every((r) => !r.held && r.devices === 0), "nothing earned: no ribbon held");
  const one = R.familyRibbons(catalog, [speed[0].id], { [speed[0].id]: "2026-08-14T10:00:00.000Z" }).find((r) => r.id === "speed");
  chk(one.held && one.devices === 0 && one.at === "2026-08-14T10:00:00.000Z" && one.total === speed.length, "the first achievement gives the ribbon, with its date", JSON.stringify(one));
  const quarter = Math.ceil(speed.length * 0.25);
  const q = R.familyRibbons(catalog, speed.slice(0, quarter).map((a) => a.id)).find((r) => r.id === "speed");
  chk(q.devices === 2, `a quarter of Speed (${quarter} of ${speed.length}) carries two devices`, JSON.stringify(q));
  const all = R.familyRibbons(catalog, speed.map((a) => a.id)).find((r) => r.id === "speed");
  chk(all.devices === 4 && all.share === 1, "the whole family carries four");
  const special = ofFamily("special");
  const hidden = special.filter((a) => a.secret);
  const sp0 = none.find((r) => r.id === "special");
  chk(sp0 && sp0.secret && sp0.total === special.length - hidden.length, "Special not held is a hidden ribbon, and its hidden achievements are not in its total", JSON.stringify(sp0));
  const sp1 = R.familyRibbons(catalog, [hidden[0].id]).find((r) => r.id === "special");
  chk(sp1.held && !sp1.secret && sp1.total === special.length - hidden.length + 1, "a hidden achievement found gives the ribbon and joins the total");
}

console.log("\nB. campaign ribbons");
{
  const c = R.campaignRibbons([{ year: 2026, months: 2 }, { year: 2025, months: 5 }, { year: 2027, months: 0 }], 2028);
  chk(c.map((r) => `${r.id}:${r.held}`).join() === "y2028:false,y2026:true", "from 2026, newest first, held with a month's goal met, the open year listed, a past year without one left out", JSON.stringify(c));
  chk(R.isRibbonId("y2026") && !R.isRibbonId("y2025") && !R.isRibbonId("y26") && R.isRibbonId("speed") && !R.isRibbonId("medal"), "ids: a family's or a campaign year's, nothing else");
  chk(["y2026", "y2027", "y2028", "y2029", "y2030"].map((id) => R.ribbonOf(id).material).join() === "olive,canvas,leather,steel,olive", "a year's material follows the four in turn");
}

console.log("\nC. what is worn");
{
  const ids = ["speed", "accuracy", "endurance", "streaks", "volume", "lessons", "challenges", "library", "games", "exploration", "special", "y2027", "y2026"];
  const held = ids.map((id) => ({ ...R.ribbonOf(id), held: true, devices: 1 }));
  const site = R.wearOf(held, null, { accounts: false });
  chk(site.order === "site" && site.worn.length === 12 && site.worn.map((r) => r.id).join() === ids.slice(0, 12).join() && site.spare.map((r) => r.id).join() === "y2026", "without accounts: the site's order, twelve worn, the rest spare");
  const noCount = R.wearOf(held, null, { accounts: true, rarity: null });
  chk(noCount.order === "rarest" && noCount.list.map((r) => r.id).join() === ids.join(), "with accounts: rarest first, in the site's order until the count comes");
  const rare = R.wearOf(held, null, { accounts: true, rarity: { held: { speed: 40, games: 2, y2026: 1, accuracy: 2 } } });
  chk(rare.list.slice(0, 3).map((r) => r.id).join() === "y2026,accuracy,games", "rarest first by the count, ties in the site's order, no count last", rare.list.map((r) => r.id).join());
  const offPref = R.setWorn(null, "accuracy", false);
  const off = R.wearOf(held, offPref, { accounts: false });
  chk(!off.worn.some((r) => r.id === "accuracy") && off.worn.length === 12 && off.spare.map((r) => r.id).join() === "accuracy", "a ribbon taken off is spare, and the next takes its place");
  const moved = R.moveRibbon(null, site.list, "accuracy", -1);
  const m = R.wearOf(held, moved, { accounts: false });
  chk(moved.order === "mine" && m.worn.slice(0, 2).map((r) => r.id).join() === "accuracy,speed", "Move up puts it first, and the order becomes the person's own");
  chk(R.moveRibbon(null, site.list, "speed", -1).order !== "mine", "the first cannot move up");
  const back = R.setOrder(moved, null, m.list);
  chk(R.wearOf(held, back, { accounts: false }).order === "site" && R.cleanHonors(back).mine.length > 0, "the default order back again, the person's order kept for later");
  chk(R.cleanHonors({ order: "loudest", mine: ["speed", "x", "speed"], off: [1, "games"] }).order === null && R.cleanHonors({ mine: ["speed", "x", "speed"] }).mine.join() === "speed" && R.cleanHonors({ off: [1, "games"] }).off.join() === "games", "a stored choice keeps only what it can hold");
}

console.log("\nD. the public part");
{
  chk(R.cleanPublicRibbons({ o: "mine", w: [["speed", 9], ["y2026", 2], ["games", 2], ["x", 1], ["speed", 1]], h: ["speed", "y2026", "games", "y1999"] })?.w.map((x) => x.join(":")).join() === "speed:4,y2026:0,games:2", "worn ribbons held, each once, devices 0 to 4, none on a campaign");
  chk(R.cleanPublicRibbons({ o: "site", w: [], h: [] }) === null && R.cleanPublicRibbons("speed") === null, "nothing held, no part");
  const speed = ofFamily("speed").filter((a) => !a.secret);
  const profile = { achievements: speed.slice(0, 3).map((a) => a.id), preferences: {} };
  const shown = { show: { achievements: true } };
  const on = H.withRibbons(shown, profile, catalog, new Date("2026-12-09T12:00:00Z"));
  chk(on.rib && on.rib.h.join() === "speed" && on.rib.w.join() === "speed,0" && on.rib.o === "rarest", "with Show my achievements on, the ribbons held and worn are sent", JSON.stringify(on.rib));
  chk(!("rib" in H.withRibbons({ show: { achievements: false } }, profile, catalog)), "with it off, nothing of them");
  const src = readFileSync(resolve(ROOT, "src/assets/js/sync/publish.js"), "utf8");
  chk(/withRibbons\(s, p, shownTo\(ACHIEVEMENTS, p\), now\)/.test(src) && /import\("\.\.\/engine\/ribbons-held\.js"\)/.test(src), "the publisher adds them, loading the catalog only when it sends");
  const ps = readFileSync(resolve(ROOT, "src/assets/js/engine/public-summary.js"), "utf8");
  chk(!/ribbon/i.test(ps.split("\n").filter((l) => /^import/.test(l)).join()), "public-summary.js, which every page loads, imports nothing of the ribbons");
}

console.log("\nE. the drawing");
{
  const ids = [...R.RIBBONS.map((r) => r.id), "y2026", "y2027"];
  for (const id of ids) {
    const svg = ART.ribbonSvg(id, 0);
    chk(/viewBox="0 0 96 36"/.test(svg) && /aria-hidden="true"/.test(svg) && /stroke="#A27A0C"/.test(svg) && /light-dark\(/.test(svg), `${id}: 8 by 3, aria-hidden, a brass edge, light and dark`);
  }
  for (let n = 0; n <= 4; n++) {
    const caps = (ART.ribbonSvg("speed", n).match(/fill="#B39238"/g) || []).length;
    chk(caps === n, `speed with ${n} devices draws ${n} keycaps`, String(caps));
  }
  chk(/>2026<\/text>/.test(ART.ribbonSvg("y2026", 3)) && !/#B39238/.test(ART.ribbonSvg("y2026", 3)), "a campaign shows its year and carries no device");
  chk(!/<text/.test(ART.ribbonSvg("y2026", 0, { wear: true })) && /#A27A0C/.test(ART.ribbonSvg("y2026", 0, { wear: true })), "at wear size a campaign keeps its brass plate and leaves its year to the words beside it");
  {
    const rack = ART.rackHtml([{ id: "speed", family: "Speed", devices: 2 }, { id: "y2026", year: 2026, devices: 0 }], { wear: true });
    chk(/class="rib-rack rib-rack--wear" role="img" tabindex="0"/.test(rack) && /aria-label="Ribbons worn: Speed, 2 devices; 2026 campaign"/.test(rack) && (rack.match(/tabindex/g) || []).length === 1 && !/<text/.test(rack), "a rack at wear size is one stop, named for every ribbon in it, with no year drawn", rack.slice(0, 200));
  }
  chk(ART.ribbonSvg("medal") === "", "an unknown id draws nothing");
  const emoji = /\p{Extended_Pictographic}/u;
  const files = ["src/assets/js/honors/ribbon-art.js", "src/assets/js/honors/ribbons-view.js", "src/assets/js/engine/ribbons.js", "src/assets/css/partials/pages/honors.css"];
  chk(files.every((f) => !emoji.test(readFileSync(resolve(ROOT, f), "utf8"))), "no color emoji in the ribbons' files");
  const rack = ART.rackHtml([{ ...R.ribbonOf("speed"), devices: 2 }, { ...R.ribbonOf("y2026"), devices: 0 }]);
  chk(/Speed, 2 devices/.test(rack) && /2026 campaign/.test(rack) && (rack.match(/class="rib-rack__item"/g) || []).length === 2, "the rack names each ribbon worn in words");
}

console.log("\nF. a run's gains");
{
  const speed = ofFamily("speed").filter((a) => !a.secret);
  const first = R.ribbonGains(catalog, [speed[0].id], [speed[0].id]);
  chk(first.length === 1 && first[0].kind === "ribbon" && first[0].id === "speed", "the first achievement of a family: a new ribbon", JSON.stringify(first));
  const tenth = Math.ceil(speed.length * 0.1);
  const held = speed.slice(0, tenth).map((a) => a.id);
  const dev = R.ribbonGains(catalog, held, [held[held.length - 1]]);
  chk(dev.length === 1 && dev[0].kind === "device" && dev[0].devices === 1, "reaching 10 percent: a first device", JSON.stringify(dev));
  chk(R.ribbonGains(catalog, speed.slice(0, 3).map((a) => a.id), [speed[2].id]).length === (tenth <= 3 && tenth > 2 ? 1 : 0), "a run that adds neither: nothing");
}

console.log("\nG. the family list stands alone");
{
  const src = readFileSync(resolve(ROOT, "src/assets/js/engine/achievement-family-list.js"), "utf8");
  chk(!/^\s*import\b/m.test(src), "achievement-family-list.js has no imports");
  const eng = readFileSync(resolve(ROOT, "src/assets/js/engine/ribbons.js"), "utf8");
  chk(eng.split("\n").filter((l) => /^import/.test(l)).every((l) => /achievement-family-list\.js/.test(l)), "engine/ribbons.js imports the family list and nothing else");
}

console.log("\nI. medals and Dress (the second release of the board)");
{
  const MA = await mod("src/assets/js/honors/medal-art.js");
  const famIds = R.RIBBONS.map((r) => r.id);
  const endu = ofFamily("endurance").filter((a) => !a.secret).map((a) => a.id);
  const nearly = Math.ceil(endu.length * 0.9) - 1;
  const below = R.familyRibbons(catalog, endu.slice(0, nearly)).find((r) => r.id === "endurance");
  const at = R.familyRibbons(catalog, endu.slice(0, nearly + 1)).find((r) => r.id === "endurance");
  const whole = A.catalogFor(false);
  const fullEndu = R.familyRibbons(whole, endu).find((r) => r.id === "endurance");
  chk(whole.some((a) => a.retired && FL.familyOfGroup(a.group) === "endurance") && fullEndu.share === 1 && fullEndu.medal, "a retired achievement not held is in no total, even when the whole catalog is passed", JSON.stringify([fullEndu.earned, fullEndu.total]));
  chk(!below.medal && at.medal && at.devices === 4, `the medal comes at 90 percent (${nearly + 1} of ${endu.length} Endurance), not a step before`, JSON.stringify([below.share, at.share]));
  chk(R.campaignRibbons([{ year: 2026, months: 12 }], 2026).every((r) => !r.medal), "a campaign carries no medal");
  const gain = R.ribbonGains(catalog, endu.slice(0, nearly + 1), [endu[nearly]]);
  chk(gain.length === 1 && gain[0].kind === "medal" && gain[0].id === "endurance", "the run that reaches 90 percent gains the medal, which says more than its device", JSON.stringify(gain));
  chk(R.cleanHonors({ dress: true }).dress === true && R.cleanHonors({ dress: "yes" }).dress === false && R.cleanHonors(null).dress === false, "Dress is chosen, never assumed");
  chk(R.setDress(R.setWorn(null, "games", false), true).off.join() === "games" && R.setDress(null, true).dress, "choosing Dress keeps what is worn");
  const worn = [{ id: "speed", medal: true }, { id: "y2026", year: 2026, medal: true }, { id: "games", medal: false }, { id: "endurance", medal: true }];
  chk(R.medalsWorn(worn).map((r) => r.id).join() === "speed,endurance", "Dress wears the medals among the ribbons worn, in their order");
  const pub = R.cleanPublicRibbons({ o: "mine", w: [["speed", 4]], h: ["speed", "games"], m: ["speed", "games", "y2026", "accuracy"], d: true });
  chk(pub.m.join() === "speed,games" && pub.d === true, "the public part keeps the medals held and Dress", JSON.stringify(pub));
  chk(!("m" in R.cleanPublicRibbons({ o: "mine", w: [], h: ["speed"], m: [], d: true })) && !("d" in R.cleanPublicRibbons({ o: "mine", w: [], h: ["speed"], m: ["speed"] })), "no medals, no Dress; Dress only when chosen");
  const prof = { achievements: endu, preferences: { honors: { dress: true } } };
  const sum = H.withRibbons({ show: { achievements: true } }, prof, catalog, new Date("2026-12-10T12:00:00Z"));
  chk(sum.rib.m.join() === "endurance" && sum.rib.d === true, "the publisher sends the medals held and Dress", JSON.stringify(sum.rib));
  for (const id of famIds) {
    const m = MA.medalSvg(id), n = MA.miniSvg(id);
    chk(/viewBox="0 0 48 64"/.test(m) && /aria-hidden="true"/.test(m) && /viewBox="0 0 20 28"/.test(n) && /aria-hidden="true"/.test(n) && /#A27A0C/.test(m) && /#A27A0C/.test(n) && /light-dark\(/.test(m), `${id}: a full medal (48 by 64) and a miniature (20 by 28), brass, hung from its ribbon`);
  }
  const bodies = famIds.map((id) => MA.miniSvg(id).replace(/data-mini="[^"]*"/, "").replace(/<polygon points="[^"]*" fill="[^"]*" style="fill:light-dark[^>]*>/g, ""));
  chk(new Set(bodies).size === famIds.length, "eleven shapes, no two alike");
  chk(MA.medalSvg("y2026") === "" && MA.miniSvg("nope") === "", "no medal for a campaign or an unknown id");
  const src = readFileSync(resolve(ROOT, "src/assets/js/honors/medal-art.js"), "utf8");
  chk(!/honor-art|HONOR_SVG/.test(src) && !/\p{Extended_Pictographic}/u.test(src), "no gorilla (the achievements' own mark) and no color emoji on a medal");
  chk(/Medals worn: Speed medal; Endurance medal/.test(MA.dressHtml([{ ...R.ribbonOf("speed") }, { ...R.ribbonOf("endurance") }])), "the row of miniatures is named for each medal");
}

console.log("\nH. in a browser: the Achievements page");
const B = process.env.BASE_URL;
if (!B) {
  console.log("  (skipped: no BASE_URL. Serve _site and set BASE_URL to run this section.)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const speed = ofFamily("speed").filter((a) => !a.secret).map((a) => a.id);
  const streaks = ofFamily("streaks").filter((a) => !a.secret).map((a) => a.id);
  const seed = {
    achievements: [...speed.slice(0, Math.ceil(speed.length * 0.3)), ...streaks.slice(0, 2), "first-session"],
    achievementDates: { [speed[0]]: "2026-08-14T10:00:00.000Z" },
  };
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await p.goto(B + "/stats/#achievements-grid", { waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-grid .ach-group", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(400);
    const fresh = await p.evaluate(() => ({ r: document.getElementById("achievements-ribbons").hidden, slots: [...document.querySelectorAll(".fam__ribbon svg")].length }));
    chk(fresh.r && fresh.slots === 0, `${width} px: a newcomer's page has no ribbons`, JSON.stringify(fresh));
    await p.evaluate(async (prof) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => Object.assign(x, prof)); }, seed);
    /* The same address again is only a change of hash: reload. */
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-ribbons-grid .rib-cell", { state: "attached", timeout: 15000 }).catch(() => {});
    const closed = await p.evaluate(() => ({ all: document.getElementById("achievements-ribbons-all").open, choose: document.getElementById("achievements-worn-details").open, after: !!document.querySelector("#achievements-all ~ #achievements-ribbons") }));
    chk(!closed.all && !closed.choose && closed.after, `${width} px: after the families; All ribbons and Choose closed until opened`, JSON.stringify(closed));
    await p.click("#achievements-ribbons-all summary");
    const got = await p.evaluate(() => {
      const one = (el) => { const r = el.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(el).lineHeight) || r.height; return r.height <= lh * 1.5 && el.scrollWidth <= el.clientWidth + 1; };
      return {
        shown: !document.getElementById("achievements-ribbons").hidden,
        cells: document.querySelectorAll("#achievements-ribbons-grid .rib-cell").length,
        api: !!document.querySelector('meta[name="gt-api"]'),
        held: document.querySelectorAll("#achievements-ribbons-grid .rib-cell:not(.rib-cell--off)").length,
        count: (document.querySelector("#achievements-ribbons-count [aria-hidden]") || {}).textContent || "",
        said: (document.querySelector("#achievements-ribbons-count .visually-hidden") || {}).textContent || "",
        speedDevices: (document.querySelector('#achievements-ribbons-grid [data-ribbon="speed"] svg') || { dataset: {} }).dataset.devices,
        speedTip: (document.querySelector('#achievements-ribbons-grid [data-ribbon="speed"]') || { dataset: {} }).dataset.tip || "",
        hidden: (document.querySelector('#achievements-ribbons-grid [data-ribbon="special"] .rib-cell__name') || {}).textContent || "",
        hiddenTip: (document.querySelector('#achievements-ribbons-grid [data-ribbon="special"]') || { dataset: {} }).dataset.tip || "",
        slots: [...document.querySelectorAll(".fam__ribbon svg")].map((s) => s.dataset.rib).join(),
        rack: document.querySelectorAll("#achievements-worn-rack .rib-rack__item").length,
        wornCount: (document.querySelector("#achievements-worn-choose .rib-rows__title .ach__count [aria-hidden]") || {}).textContent || "",
        names: [...document.querySelectorAll(".rib-cell__name")].every(one),
        cut: [...document.querySelectorAll(".rib-cell__name")].filter((e) => !one(e)).map((e) => e.textContent),
      };
    });
    /* Duels and races (release 545) has achievements only with accounts:
       eleven families without them, twelve with. */
    const FN = got.api ? 12 : 11;
    chk(got.shown && got.cells === FN + 1 && got.held === 3, `${width} px: ${got.api ? "twelve" : "eleven"} families and this year's campaign, three held`, JSON.stringify(got));
    chk(got.count === `3/${FN}` && new RegExp(`3 of ${FN}`).test(got.said), `${width} px: the count is written 3/${FN}, and said in words`, got.count);
    const share = Math.floor((Math.ceil(speed.length * 0.3) / speed.length) * 100);
    chk(got.speedDevices === "2" && got.speedTip.includes(`You hold ${share}% of Speed. The next device comes at 50%.`) && /August 14, 2026/.test(got.speedTip), `${width} px: Speed carries its devices, its date and share in the tooltip`, got.speedTip);
    chk(got.hidden === "Hidden" && !/achievement/i.test(got.hiddenTip), `${width} px: Special, not held, is Hidden and says nothing of itself`, got.hiddenTip);
    chk(got.slots === "speed,streaks,volume", `${width} px: each family row held shows its ribbon`, got.slots);
    chk(got.rack === 3 && got.wornCount === "3/12", `${width} px: three worn, written 3/12`, JSON.stringify(got));
    chk(got.names, `${width} px: every name on one line, none cut`, got.cut.join(", "));
    /* Choose: move Streaks up, take Volume off; the choice is kept. */
    await p.click("#achievements-worn-details summary");
    await p.click('#achievements-worn-choose [data-ribbon="streaks"] [data-move="-1"]');
    await p.click('#achievements-worn-choose [data-ribbon="volume"] .switch');
    await p.waitForTimeout(200);
    const after = await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      return {
        rack: [...document.querySelectorAll("#achievements-worn-rack .rib-rack__item svg")].map((s) => s.dataset.rib).join(),
        pref: (m.getActive().preferences || {}).honors,
        mine: (document.querySelector('#achievements-worn-choose [data-order="mine"]') || {}).getAttribute?.("aria-pressed"),
        focus: document.activeElement && document.activeElement.closest("[data-ribbon]") ? document.activeElement.closest("[data-ribbon]").dataset.ribbon : "",
      };
    });
    chk(after.rack === "streaks,speed" && after.mine === "true", `${width} px: Move up and the switch change what is worn and its order`, JSON.stringify(after));
    chk(after.pref && after.pref.order === "mine" && after.pref.off.includes("volume"), `${width} px: the choice is kept in the profile`, JSON.stringify(after.pref));
    chk(after.focus === "volume", `${width} px: focus stays on the control used`, after.focus);
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-worn-rack .rib-rack__item", { timeout: 15000 }).catch(() => {});
    const again = await p.evaluate(() => [...document.querySelectorAll("#achievements-worn-rack .rib-rack__item svg")].map((s) => s.dataset.rib).join());
    chk(again === "streaks,speed", `${width} px: and stays after a reload`, again);
    chk(errors.length === 0, `${width} px: no error`, errors.join(" | "));
    await ctx.close();
  }

  /* The head's script held back, not failed. These checks read the page
     as it stands before that script has drawn anything. They used to make
     the script fail. Since release 915 a script of ours that does not
     come is fetched again and the page is loaded once more
     (partials/head/boot-recovery.njk), and that second load landed under
     whatever the check read next: on a first run, when it came late
     enough, the read failed with its page gone. Held, nothing fails: the
     page has asked for the script and waits for it, which is the very
     state these checks mean to read. `asked` is that moment, so a check
     waits for the thing it reads and for no length of time; `release`
     lets the script through. */
  async function holdHead(p) {
    const held = [];
    let came;
    const asked = new Promise((yes) => { came = yes; });
    await p.route(/pages\/you-head\.js/, (r) => { held.push(r); came(); });
    return { asked, release: async () => { await p.unroute(/pages\/you-head\.js/); for (const r of held) await r.continue().catch(() => {}); } };
  }

  console.log("\nI. in a browser: the You page");
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await p.goto(B + "/menu/you/", { waitUntil: "networkidle" });
    await p.waitForTimeout(300);
    const fresh = await p.evaluate(() => { const r = document.querySelector("[data-you-rack]"); return { hidden: !r || r.hidden, room: document.querySelector("[data-you-rack-room]").hidden }; });
    chk(fresh.hidden && fresh.room, `${width} px: a newcomer's You page has no rack and holds no room`, JSON.stringify(fresh));
    await p.evaluate(async (prof) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => Object.assign(x, prof, { preferences: { ...(x.preferences || {}), picture: "m:head:grin:teal" } })); }, seed);
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("[data-you-rack]:not([hidden]) svg", { timeout: 15000 }).catch(() => {});
    const got = await p.evaluate(() => {
      const r = document.querySelector("[data-you-rack]");
      const svgs = [...r.querySelectorAll("svg")];
      const box = r.getBoundingClientRect();
      const rows = new Set(svgs.map((s) => Math.round(s.getBoundingClientRect().top))).size;
      const head = document.querySelector("[data-you-head]");
      return {
        ids: svgs.map((s) => s.dataset.rib).join(), devices: svgs.map((s) => s.dataset.devices).join(),
        w: Math.round(svgs[0].getBoundingClientRect().width * 10) / 10, h: Math.round(svgs[0].getBoundingClientRect().height * 10) / 10,
        rows, href: r.getAttribute("href"), tag: r.tagName, name: r.getAttribute("aria-label") || "",
        links: r.querySelectorAll("a, button, [tabindex]").length, text: /<text/.test(r.innerHTML),
        tall: box.height >= 44, inHead: head.contains(r) && !!(head.querySelector("[data-you-sub]").compareDocumentPosition(r) & 4),
        tip: (r.querySelector(".you-rack__rib") || { dataset: {} }).dataset.tip || "",
        kept: localStorage.getItem("tt:you-rack"),
        cache: Object.keys(localStorage).some((k) => k.startsWith("tt:ribbon-rack:")),
      };
    });
    chk(got.ids === "speed,streaks,volume" && got.devices.split(",")[0] === "2", `${width} px: the ribbons worn, in the order in force, with their devices`, JSON.stringify(got));
    chk(got.w === 36 && got.h === 13.5 && got.rows === 1 && !got.text, `${width} px: at wear size, 36 by 13.5 px, three to a row, no year drawn`, JSON.stringify(got));
    chk(got.tag === "A" && got.href === "/stats/#achievements-ribbons" && got.links === 0 && got.tall, `${width} px: the whole rack is one 44 px link to the Ribbons section`, JSON.stringify(got));
    chk(/^Ribbons worn: Speed, 2 devices; /.test(got.name) && got.tip === "Speed, 2 devices", `${width} px: the link is named for each ribbon, and each has its tooltip`, got.name);
    chk(got.inHead, `${width} px: under the codename and its line`, JSON.stringify(got));
    chk(got.kept === "1" && got.cache, `${width} px: the rows and the family ribbons are kept for the next visit`, JSON.stringify(got));
    /* A second visit: no catalog. */
    const asked = [];
    p.on("request", (r) => { if (/engine\/achievements\.js/.test(r.url())) asked.push(r.url()); });
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("[data-you-rack]:not([hidden]) svg", { timeout: 15000 }).catch(() => {});
    chk(asked.length === 0, `${width} px: a second visit loads no achievement catalog`, asked.join(" "));
    /* The room before the first paint: with the head's script held back,
       the room the rack took last time is there. */
    const hold = await holdHead(p);
    /* With the head kept whole (release 388, K below) the rack itself is
       put back; the room is for a visit with no kept head. */
    await p.evaluate(() => localStorage.removeItem("tt:you-head-kept"));
    await p.reload({ waitUntil: "commit" });
    await hold.asked;
    await p.waitForSelector("[data-you-rack-room]", { state: "attached" });
    const room = await p.evaluate(() => { const r = document.querySelector("[data-you-rack-room]"); return { shown: !r.hidden, rows: r.dataset.rows, h: Math.round(r.getBoundingClientRect().height) }; });
    chk(room.shown && room.rows === "1" && room.h === 44, `${width} px: before the head is drawn, the rack's room is held`, JSON.stringify(room));
    await hold.release();
    /* Take Volume off on Achievements: it leaves the rack. Then all. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), honors: { order: null, mine: [], off: ["volume"] } }; return x; }); });
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("[data-you-rack]:not([hidden]) svg", { timeout: 15000 }).catch(() => {});
    const less = await p.evaluate(() => [...document.querySelectorAll("[data-you-rack] svg")].map((s) => s.dataset.rib).join());
    chk(less === "speed,streaks", `${width} px: a ribbon taken off leaves the rack`, less);
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences.honors = { order: null, mine: [], off: ["speed", "streaks", "volume", "y2026"] }; return x; }); });
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForTimeout(500);
    const none = await p.evaluate(() => ({ rack: document.querySelector("[data-you-rack]").hidden, room: document.querySelector("[data-you-rack-room]").hidden, text: document.querySelector("[data-you-rack]").textContent, kept: localStorage.getItem("tt:you-rack") }));
    chk(none.rack && none.room && none.text === "" && none.kept === "0", `${width} px: with none worn, no rack and no room`, JSON.stringify(none));
    chk(errors.length === 0, `${width} px: no error on You`, errors.join(" | "));
    await ctx.close();
  }

  /* K. The head arrives whole (release 388; the owner, December 10,
     2026: "The profile pic and ribbons load last here"). A profile with
     a picture that wears gear, a background and a nameplate (with the
     level on it, as no account is signed in here), and ribbons: on a second visit, with
     the head kept from the first, the dressed picture and the rack
     first paint in the same frame as the nameplate, the background and
     the words, that frame is the first that shows the head, they stay through the
     script's own drawing (never the undressed mark, never no rack), and
     nothing in the head or under it shifts. */
  console.log("\nK. in a browser: You's head paints whole on a second visit");
  const WATCH = () => {
    const seen = {}, gone = {};
    let frame = 0;
    const has = {
      head: () => { const h = document.querySelector("[data-you-head]"); return !!h && !h.hidden && h.getBoundingClientRect().height > 0; },
      words: () => { const n = document.querySelector("[data-you-handle]"); return !!n && n.textContent.trim().length > 0; },
      plate: () => !!document.querySelector("[data-you-plate]:not([hidden]) svg"),
      bg: () => !!document.querySelector("[data-you-bg]:not([hidden]) svg"),
      picture: () => !!document.querySelector("[data-you-head]:not([hidden]) [data-you-disc] > svg[data-outfit]"),
      rack: () => !!document.querySelector("[data-you-rack]:not([hidden]) svg"),
    };
    const tick = () => {
      frame++;
      for (const k in has) { const on = has[k](); if (on && !(k in seen)) seen[k] = frame; if (!on && k in seen) gone[k] = frame; }
      if (frame < 240) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.__head = { seen, gone, shifts: [] };
    /* A shift in the head or under it; the site's header above is not the head's doing. */
    const ours = (n) => { const h = document.querySelector("[data-you-head]"); return !!h && !!n && (h.contains(n) || !!(h.compareDocumentPosition(n) & 4)); };
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { const src = e.sources.filter((x) => ours(x.node)); if (src.length) window.__head.shifts.push({ v: Math.round(e.value * 1e4) / 1e4, at: src.map((x) => x.node.nodeType === 1 ? x.node.className || x.node.nodeName : "").join(","), ms: Math.round(e.startTime), frame, fonts: document.fonts.status, from: src.map((x) => [x.previousRect.x, x.previousRect.y, x.previousRect.width, x.previousRect.height].map(Math.round).join("/")).join(","), to: src.map((x) => [x.currentRect.x, x.currentRect.y, x.currentRect.width, x.currentRect.height].map(Math.round).join("/")).join(",") }); } }).observe({ type: "layout-shift", buffered: true }); } catch {}
  };
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await p.goto(B + "/menu/you/", { waitUntil: "networkidle" });
    await p.evaluate(async (prof) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => {
        const at = new Date().toISOString();
        const items = ["nameplate-brass", "background-desk", "frame-laurel", "neck-tags"];
        x.depot = { ...(x.depot || {}), bought: Object.fromEntries(items.map((i) => [i, { at, price: 1 }])) };
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", outfit: items };
        x.skill = { peak: 19, days: {}, tracks: { "qwerty|keyboard": { cur: { x: 1, w: 90, l: 19, p: [0, 0, 0, 0], at: 1 } } } };
        return Object.assign(x, prof);
      });
    }, seed);
    /* The first visit with all of it: drawn after load, and kept. */
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("[data-you-disc] > svg[data-outfit]", { timeout: 15000 }).catch(() => {});
    await p.waitForSelector("[data-you-rack]:not([hidden]) svg", { timeout: 15000 }).catch(() => {});
    /* The copy kept is the head as it stands now. The page keeps its head
       a moment after each thing it draws (pages/you-head.js, keepSoon),
       and on a wide page the body is drawn last, after its things have
       loaded. A fixed wait here sometimes read a copy kept before the
       body and the background had come; the next visit then put that
       older head back and shifted as the rest arrived, which is a fault
       of the wait and not of the page. So this waits for the copy to be
       the head on the page, however long the last drawing takes. */
    const caughtUp = await p.waitForFunction(() => { try { const k = JSON.parse(localStorage.getItem("tt:you-head-kept") || "null"), h = document.querySelector("[data-you-head]"); return !!k && !!h && k.html === h.innerHTML.replace(/\saria-describedby="[^"]*"/g, ""); } catch { return false; } }, null, { timeout: 15000 }).then(() => true, () => false);
    chk(caughtUp, `${width} px: the copy kept is the head as it now stands on the page`);
    const kept = await p.evaluate(() => { try { const k = JSON.parse(localStorage.getItem("tt:you-head-kept") || "null"); return { ok: !!k && /data-outfit/.test(k.html) && /you-rack__grid/.test(k.html), size: k ? k.html.length : 0 }; } catch { return { ok: false }; } });
    chk(kept.ok && kept.size < 400000, `${width} px: the head as drawn is kept for the next visit, under 400,000 characters`, JSON.stringify(kept));
    await p.addInitScript(WATCH);
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForTimeout(1500);
    const h = await p.evaluate(() => ({ ...window.__head, final: { picture: !!document.querySelector("[data-you-disc] > svg[data-outfit]"), patch: !!document.querySelector("[data-you-disc] > .disc__patch"), rack: document.querySelectorAll("[data-you-rack] svg").length, held: document.querySelector("[data-you-disc]").dataset.held || "" } }));
    const f = h.seen;
    chk(f.head >= 1 && f.plate === f.head && f.words === f.head && f.bg === f.head, `${width} px: the nameplate, the background and the words are in the first frame that shows the head`, JSON.stringify(f));
    chk(f.picture === f.plate && f.rack === f.plate, `${width} px: the dressed picture and the rack first paint in the same frame as the nameplate`, JSON.stringify(f));
    chk(Object.keys(h.gone).length === 0, `${width} px: none of them leaves while the script draws them again (no undressed picture, no empty rack)`, JSON.stringify(h.gone));
    chk(h.shifts.length === 0, `${width} px: nothing in the head or under it shifts as they arrive`, JSON.stringify(h.shifts));
    chk(h.final.picture && h.final.rack > 0 && /frame-laurel/.test(h.final.held), `${width} px: and the script's own drawing is in place after`, JSON.stringify(h.final));
    /* Another profile's copy, or another build's, is not used. */
    await p.evaluate(() => { const k = JSON.parse(localStorage.getItem("tt:you-head-kept")); k.v = "0"; localStorage.setItem("tt:you-head-kept", JSON.stringify(k)); });
    const hold = await holdHead(p);
    await p.reload({ waitUntil: "commit" });
    await hold.asked;
    await p.waitForSelector("[data-you-head]", { state: "attached" });
    const stale = await p.evaluate(() => ({ kept: document.querySelector("[data-you-head]").hasAttribute("data-kept"), pic: !!document.querySelector("[data-you-disc] > svg[data-outfit]") }));
    chk(!stale.kept && !stale.pic, `${width} px: a copy kept by another build is not put back`, JSON.stringify(stale));
    await hold.release();
    chk(errors.length === 0, `${width} px: no error on You`, errors.join(" | "));
    await ctx.close();
  }

  /* J. Medals and Dress: Endurance whole gives its medal; Medals opens
     every medal; Dress wears the miniature on Achievements and on You,
     and is kept. */
  console.log("\nJ. in a browser: medals and Dress");
  const endu = ofFamily("endurance").filter((a) => !a.secret).map((a) => a.id);
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await p.goto(B + "/stats/#achievements-grid", { waitUntil: "networkidle" });
    const before = await p.evaluate(() => ({ dress: document.getElementById("achievements-dress").hidden, medals: document.getElementById("achievements-medals").hidden }));
    /* A picture chosen, as in H: the You head shows for a profile that has one. */
    await p.evaluate(async (prof) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => Object.assign(x, prof, { preferences: { ...(x.preferences || {}), picture: "m:head:grin:teal" } })); }, { achievements: [...seed.achievements, ...endu] });
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-medals-grid .medal-cell", { state: "attached", timeout: 15000 }).catch(() => {});
    await p.click("#achievements-medals summary").catch(() => {});
    const got = await p.evaluate(() => ({
      dress: !document.getElementById("achievements-dress").hidden,
      pressed: [...document.querySelectorAll("#achievements-dress [data-dress]")].map((b) => b.getAttribute("aria-pressed")).join(),
      count: (document.querySelector("#achievements-medals-count [aria-hidden]") || {}).textContent || "",
      said: (document.querySelector("#achievements-medals-count .visually-hidden") || {}).textContent || "",
      cells: document.querySelectorAll("#achievements-medals-grid .medal-cell").length,
      api: !!document.querySelector('meta[name="gt-api"]'),
      held: [...document.querySelectorAll("#achievements-medals-grid .medal-cell:not(.rib-cell--off)")].map((c) => c.dataset.medal).join(),
      tip: (document.querySelector('#achievements-medals-grid [data-medal="speed"]') || { dataset: {} }).dataset.tip || "",
      names: [...document.querySelectorAll("#achievements-medals-grid .rib-cell__name")].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().height < 30),
    }));
    chk(before.dress && before.medals, `${width} px: without a medal, no Medals row and no Dress`, JSON.stringify(before));
    chk(got.dress && got.pressed === "true,false", `${width} px: with a medal, Everyday and Dress, Everyday first`, JSON.stringify(got));
    const MN = got.api ? 12 : 11;
    chk(got.count === `1/${MN}` && new RegExp(`1 of ${MN} medals earned`).test(got.said) && got.cells === MN && got.held === "endurance", `${width} px: Medals 1/${MN}, every medal, the one held in full color`, JSON.stringify(got));
    chk(/Comes at 90% of Speed\./.test(got.tip) && got.names, `${width} px: a medal not held says when it comes; names on one line`, got.tip);
    await p.click('#achievements-dress [data-dress="1"]');
    await p.waitForTimeout(200);
    const dressed = await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      return { minis: [...document.querySelectorAll("#achievements-worn-rack .dress svg")].map((s) => s.dataset.mini).join(), ribbons: document.querySelectorAll("#achievements-worn-rack .rib").length, pref: (m.getActive().preferences.honors || {}).dress, focus: document.activeElement && document.activeElement.dataset.dress };
    });
    chk(dressed.minis === "endurance" && dressed.ribbons === 0 && dressed.pref === true && dressed.focus === "1", `${width} px: Dress wears the miniature in place of the ribbons, and is kept`, JSON.stringify(dressed));
    await p.goto(B + "/menu/you/", { waitUntil: "networkidle" });
    await p.waitForSelector("[data-you-rack]:not([hidden]) svg", { timeout: 15000 }).catch(() => {});
    const you = await p.evaluate(() => { const r = document.querySelector("[data-you-rack]"); return { minis: [...r.querySelectorAll("svg.mini")].map((s) => s.dataset.mini).join(), name: r.getAttribute("aria-label"), href: r.getAttribute("href"), tall: r.getBoundingClientRect().height >= 44 }; });
    chk(you.minis === "endurance" && you.name === "Medals worn: Endurance medal" && you.href === "/stats/#achievements-ribbons" && you.tall, `${width} px: You wears Dress too, the rack still one link`, JSON.stringify(you));
    chk(errors.length === 0, `${width} px: no error`, errors.join(" | "));
    await ctx.close();
  }
  await browser.close();
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll ribbon checks passed.");
process.exit(failed ? 1 : 0);
