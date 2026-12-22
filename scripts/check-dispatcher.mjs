#!/usr/bin/env node
/* check-dispatcher: the 911 dispatcher mode (release 265;
   src/assets/js/dispatcher/calls.js, src/dispatcher.njk,
   src/assets/js/pages/dispatcher.js; notes/dispatcher-standards.md).

   Node:
     A. The calls: at least 40 scenarios, each with what it needs; every
        call drawn from many seeds has its address in the Postal
        Service's standard form with only the listed abbreviations, a
        555-0100 to 555-0199 callback number, a different number on
        screen said twice, the caller's words in the standard order
        (where, the number, what happened, the details, the name), the
        address confirmed, and the name spelled right in both alphabets.
        Each call's key words are in what the caller says. Calm: no
        graphic word, no code, no exclamation, no dash, and short enough
        to hear well inside the time asked for.
     B. The scoring: the figures from the standards (60 and 90 seconds;
        375 points, the address 200); the right record scores all of it
        and can be sent; one wrong character in the street address
        or callback number means help can't be sent (a missed cross
        street costs the address half); case,
        periods, commas and spaces do not count, a spelled-out direction
        does; a key word with a slip is caught but costs the accuracy
        item; a missed urgent detail costs the complete item; counts
        read as figures or words.
     C. The page and its places: the fields in the standard order, the
        i box saying it is practice and not training or a qualification,
        the standards named by what they are; the Practice menu, the
        menu's tab, the guide, the stylesheet, calm, the counts from the
        data, What's new, and no organization or document number named.
     D. The notes record each figure with its section.
   Browser (BASE_URL), with a stand-in voice that records what it says:
     E. The setup: the choices and the count from the data.
     F. A call taken right: the voice says the call's lines, the fields
        in order with the first focused, Tab and Enter move on, Enter in
        the last sends, and the card says help can be sent, 100%, the
        urgent detail caught, and the time against its target.
     F2. (release 317) Time typed in a call counts once in Stats' totals
        (lifetime, the day, the hour), the same figure Service counts, with
        no run made; a call left with the page counts, and sending or
        leaving after counts nothing more.
     G. A wrong address character fails the call; Once has no Play
        again; with no voice the caller's words are shown.
     H. Nothing wider than the screen at 320, 390 and 1440 px, on the
        setup, the call and the card; no page error.

   Usage: node scripts/check-dispatcher.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-dispatcher.mjs */

import fs from "node:fs";
import {
  SCENARIOS, makeCall, scoreCall, answers, TARGET, POINTS, ITEMS, FIELDS, STREET_TYPES, DIRECTIONS, UNITS, AREA,
  ALPHABETS, spell, countOf, caught, callWpm, plain,
} from "../src/assets/js/dispatcher/calls.js";
import { pageSource } from "./lib/page-source.mjs";
import { counter, overflow } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const SEEDS = Array.from({ length: 60 }, (_, i) => 7 + i * 7919);
const DASH = /[–—]| -- /;
const wordsIn = (s) => (String(s).toLowerCase().match(/[a-z0-9]+/g) || []);

console.log("\n## A. The calls");
{
  const ids = SCENARIOS.map((s) => s.id);
  chk(SCENARIOS.length >= 40 && new Set(ids).size === ids.length, `at least 40 scenarios, each its own id (${SCENARIOS.length})`);
  const shape = SCENARIOS.filter((s) => !(typeof s.high === "boolean" && ["home", "business", "outside"].includes(s.place) && s.open && s.what.length && s.nature
    && s.natureWords.length && Number.isInteger(s.hurt) && s.hurt >= 0 && s.hurt <= 5 && s.hurtLine && s.urgent && s.urgentWords.length && s.urgentLine));
  chk(!shape.length, "each has its priority, place, words, count of those who need care, and one urgent detail", shape.map((s) => s.id).join(" "));
  chk(SCENARIOS.some((s) => s.high) && SCENARIOS.some((s) => !s.high), "some calls are high (60 seconds) and some not (90)");

  const types = STREET_TYPES.map((t) => t[1]).join("|"), dirs = DIRECTIONS.map((d) => d[1]).join("|"), units = [...UNITS.home, ...UNITS.business].map((u) => u[1]).join("|");
  const FORM = new RegExp(`^\\d{3,4} (?:(?:${dirs}) )?[A-Z][a-z]+ (?:${types})(?: (?:${units}) [0-9]+[A-C]?)?$`);
  const CROSS = new RegExp(`^(?:(?:${dirs}) )?[A-Z][a-z]+ (?:${types})$`);
  const PHONE = new RegExp(`^(?:${AREA.join("|")})-555-01\\d\\d$`);
  const bad = { form: [], cross: [], phone: [], order: [], twice: [], spell: [], screen: [] };
  let differ = 0, crosses = 0, unitsSeen = 0, longest = 0;
  for (let i = 0; i < SCENARIOS.length; i++) for (const seed of SEEDS) for (const alpha of ["nato", "police"]) {
    const c = makeCall(i, seed, alpha);
    if (!FORM.test(c.address.record)) bad.form.push(c.address.record);
    if (c.cross) { crosses++; if (!CROSS.test(c.cross.record)) bad.cross.push(c.cross.record); }
    if (/ (Apt|Unit|Ste) /.test(c.address.record)) unitsSeen++;
    if (SCENARIOS[i].place === "outside" && / (Apt|Unit|Ste) /.test(c.address.record)) bad.form.push(`unit outside: ${c.address.record}`);
    if (!PHONE.test(c.callback.record) || !PHONE.test(c.screen.record)) bad.phone.push(c.callback.record);
    const L = c.lines, at = (re) => L.findIndex((l) => re.test(l));
    const iAddr = at(/^The address is /), iConfirm = at(/^Yes, that's right, /), iPhone = at(/number is /), iWhat = L.indexOf(SCENARIOS[i].what[0]), iName = at(/^My name is /);
    if (!(iAddr === 1 && iConfirm === 2 && iPhone > iConfirm && iWhat > iPhone && L.indexOf(SCENARIOS[i].urgentLine) > iWhat && L.indexOf(SCENARIOS[i].hurtLine) > iWhat && iName === L.length - 2)) bad.order.push(`${c.id}:${seed}`);
    if (!L[iConfirm].includes(c.address.spoken) || !L[iAddr].includes(c.address.spoken)) bad.order.push(`${c.id} address not said twice`);
    if (c.screen.record !== c.callback.record) {
      differ++;
      if (L.filter((l) => l.includes(c.callback.spoken)).length !== 2) bad.twice.push(c.id);
    } else if (L.filter((l) => l.includes(c.callback.spoken)).length !== 1) bad.screen.push(c.id);
    const spelled = L[L.length - 1].replace(/^\w+ is spelled /, "").replace(/\.$/, "").split(", ");
    if (spelled.map((w) => w[0]).join("") !== c.name.last.toUpperCase() || !spelled.every((w) => ALPHABETS[alpha].words.includes(w))) bad.spell.push(`${c.name.last} ${alpha}`);
    longest = Math.max(longest, wordsIn(L.join(" ")).length);
  }
  const total = SCENARIOS.length * SEEDS.length * 2;
  chk(!bad.form.length, "every address is the house number, a direction or none, the street, its type, and a unit or none, in the Postal Service's abbreviations; no unit outdoors", bad.form.slice(0, 4).join(" | "));
  chk(!bad.cross.length && crosses > total / 4 && crosses < total * 3 / 4, `cross streets in the same form, in some calls and not others (${crosses} of ${total})`, bad.cross.slice(0, 3).join(" | "));
  chk(unitsSeen > total / 5, `units appear (${unitsSeen})`);
  chk(!bad.phone.length, "every number on screen and every callback number is 555-0100 to 555-0199, after one of the listed area codes", bad.phone.slice(0, 3).join(" | "));
  chk(differ > total / 10 && differ < total / 2 && !bad.twice.length && !bad.screen.length, `about one call in four comes from another phone, and the caller then says their own number twice (${differ} of ${total}); otherwise once`, [...bad.twice, ...bad.screen].slice(0, 3).join(" "));
  chk(!bad.order.length, "the caller's words in the standard order: the address, confirmed, then the number, what happened, the details, and the name last", bad.order.slice(0, 4).join(" | "));
  chk(!bad.spell.length, "the family name is spelled a letter at a time in the chosen alphabet", bad.spell.slice(0, 3).join(" | "));
  chk(Object.values(ALPHABETS).every((a) => a.words.length === 26 && a.words.every((w, i) => w[0].toUpperCase() === String.fromCharCode(65 + i))) && spell("Pell", "police").join() === "Paul,Edward,Lincoln,Lincoln" && spell("Pell", "nato").join() === "Papa,Echo,Lima,Lima",
    "each alphabet has a word for every letter, A to Z");
  const a = makeCall(3, 99, "nato"), b = makeCall(3, 99, "nato"), c = makeCall(3, 100, "nato");
  chk(JSON.stringify(a) === JSON.stringify(b) && a.address.record !== c.address.record, "a seed draws the same call again, and another seed another address");

  const keys = SCENARIOS.filter((s) => {
    const said = wordsIn([s.open, ...s.what].join(" ")), urgent = wordsIn(s.urgentLine);
    const hit = (words, list) => words.some((w) => list.some((x) => x === w.toLowerCase() || x === `${w.toLowerCase()}s`));
    return !hit(s.natureWords, said) || !hit(s.urgentWords, urgent);
  });
  chk(!keys.length, "a key word of what happened, and of the urgent detail, is in what the caller says", keys.map((s) => s.id).join(" "));
  const recs = SCENARIOS.filter((s) => caught(s.nature, s.natureWords) !== "clean" || caught(s.urgent, s.urgentWords) !== "clean");
  chk(!recs.length, "each call's own record of what happened and its urgent detail holds a key word", recs.map((s) => s.id).join(" "));

  const text = SCENARIOS.flatMap((s) => [s.open, ...s.what, s.hurtLine, s.urgentLine, s.nature, s.urgent]).join("\n");
  const GRAPHIC = /\b(blood(?!\s+thinners?)|bleeding|dead|death|die[sd]?|dying|kill\w*|gun\w*|shot|shoot\w*|knife|stab\w*|weapon\w*|corpse|gore|guts|unconscious|overdose|suicide)\b/i;
  chk(!GRAPHIC.test(text), "calm: no graphic word, and no weapon", (text.match(GRAPHIC) || [""])[0]);
  chk(!/\b10-\d+\b|\bten-\w+\b|\bsignal \d/i.test(text), "plain words: no ten-codes or signal codes");
  chk(!/!/.test(text) && !DASH.test(text), "no exclamation mark and no dash in a caller's words");
  chk(!/\b(press|push|compress|tilt|breathe into|apply pressure|instructions?)\b/i.test(text), "no medical instructions: the mode is taking the call only");
  chk(longest <= 120, `every call is at most 120 spoken words, so it is heard well inside the ${TARGET.high} seconds asked for (longest ${longest})`);
}

console.log("\n## B. The scoring");
{
  chk(TARGET.high === 60 && TARGET.other === 90, "the call-processing standard's targets: 60 seconds for a high call, 90 for any other (5.1)");
  chk(POINTS.address === 200 && POINTS.callback === 30 && POINTS.what === 20 && POINTS.hurt === 15 && POINTS.name === 10 && POINTS.complete === 50 && POINTS.accurate === 50
    && Object.values(POINTS).reduce((x, y) => x + y, 0) === 375 && ITEMS.join() === Object.keys(POINTS).join(),
    "the quality-assurance standard's sample score sheets: the address 200, the callback number 30, 375 in all");
  chk(FIELDS[0][0] === "address" && FIELDS[1][0] === "cross" && FIELDS[2][0] === "callback" && FIELDS[3][0] === "what" && FIELDS.at(-1)[0] === "name",
    "the fields: the address first, its cross street, then the callback number, what happened, and the name last");

  let wrong = [];
  for (let i = 0; i < SCENARIOS.length; i++) {
    const call = makeCall(i, 4242 + i, i % 2 ? "police" : "nato");
    const s = scoreCall(call, answers(call), 30);
    if (!(s.dispatchable && s.points === 375 && s.percent === 100 && s.urgentCaught && s.inTime === (30 <= call.target))) wrong.push(call.id);
  }
  chk(!wrong.length, "the right record of every call scores 375 of 375 and help can be sent", wrong.join(" "));

  const call = (() => { for (let seed = 1; ; seed++) { const c = makeCall(0, seed); if (c.cross && / Apt /.test(c.address.record) && / [NSEW]{1,2} /.test(c.address.record)) return c; } })();
  const right = answers(call);
  const score = (patch, secs = 30) => scoreCall(call, { ...right, ...patch }, secs);
  const flip = (s, at) => s.slice(0, at) + (s[at] === "7" ? "8" : s[at] === "A" ? "B" : /\d/.test(s[at]) ? "7" : "Q") + s.slice(at + 1);
  const one = score({ address: flip(right.address, 1) });
  chk(!one.dispatchable && one.why.join() === "address" && one.points === 175, "one wrong character in the address: help can't be sent, and its 200 points are lost", JSON.stringify(one.why));
  chk(score({ address: right.address.toLowerCase().replace(/ /g, "  ") + "." }).dispatchable && score({ address: right.address.replace(/ (St|Ave|Rd|Dr|Ln|Ct|Pl|Blvd|Ter|Cir|Pkwy|Trl|Way)\b/, " $1.") }).dispatchable,
    "case, a period, a comma and extra spaces do not count");
  const dir = DIRECTIONS.find((d) => new RegExp(` ${d[1]} `).test(right.address));
  chk(score({ address: right.address.replace(` ${dir[1]} `, ` ${dir[0]} `) }).points === 375 && score({ address: right.address.replace(` ${dir[1]} `, ` ${dir[0].toLowerCase()}. `) }).dispatchable,
    `a direction written out ("${dir[0]}" for "${dir[1]}"), with a period or not, is full marks`);
  const x = score({ cross: flip(flip(right.cross, 0), 1) });
  chk(x.dispatchable && x.addressClose && x.crossOff && x.items.find((i) => i.id === "address").points === 100, "a wrong cross street costs the address half its points, and help can still be sent");
  const cb = score({ callback: flip(right.callback, right.callback.length - 1) });
  chk(!cb.dispatchable && cb.why.join() === "callback" && cb.points === 345, "one wrong digit in the callback number: help can't be sent, and its 30 points are lost");
  chk(score({ callback: right.callback.replace(/-/g, " ") }).dispatchable && score({ callback: `(${right.callback.slice(0, 3)}) ${right.callback.slice(4)}` }).dispatchable && !score({ callback: right.callback.slice(4) }).dispatchable,
    "the number's dashes, spaces and brackets do not count, and all ten digits do");
  const slip = score({ what: "Fure" });
  chk(slip.dispatchable && slip.items.find((i) => i.id === "what").ok && !slip.items.find((i) => i.id === "accurate").ok && slip.points === 325 && slip.slips === 1,
    "a key word with one slip is caught, but costs the 50 points for accurate words", JSON.stringify(slip.items));
  const miss = score({ hazards: "none" });
  chk(miss.dispatchable && !miss.urgentCaught && !miss.items.find((i) => i.id === "complete").ok && miss.points === 325, "a missed urgent detail costs the 50 points for a complete record, and the card says so");
  chk(!score({ hazards: "" }).items.find((i) => i.id === "complete").ok && score({ cross: "" }).dispatchable && score({ cross: "" }).items.find((i) => i.id === "address").points === 100, "an empty field leaves the record incomplete; a cross street said and left out costs the address half");
  chk(score({ address: "", cross: "", callback: "" }).why.join() === "address,callback", "the card names every part that stops help being sent");
  chk(countOf("0") === 0 && countOf("none") === 0 && countOf("No one") === 0 && countOf("two") === 2 && countOf("2") === 2 && countOf("a few") === null, "a count reads as a figure or a word");
  chk(score({ name: right.name.toUpperCase() }).items.find((i) => i.id === "name").ok && !score({ name: right.name.slice(0, -1) }).items.find((i) => i.id === "name").ok, "the name: case aside, every letter counts");
  chk(score({}, 61).inTime === (61 <= call.target) && score({}, call.target).inTime && !score({}, call.target + 1).inTime, "the time is within its target up to the target's last second");
  /* Release 279: fair scoring. */
  const fake = (address, cross, first = "Jamie", last = "Norcross") => ({
    ...call, address: { ...call.address, record: address }, cross: cross ? { ...call.cross, record: cross } : null, name: { first, last, record: `${first} ${last}` },
  });
  const sc = (c, typed) => scoreCall(c, { ...answers(c), ...typed }, 30);
  const pk = fake("1375 Timberly Pkwy", "Elm Ave");
  chk(sc(pk, { address: "1375 Timberly Parkway" }).points === 375 && sc(pk, { address: "1375 Timberly Parkway" }).dispatchable, "Parkway for Pkwy: full marks");
  chk(sc(pk, { cross: "elm avenue." }).points === 375, "the cross street's type written out: full marks");
  const nn = fake("418 N Alder St Apt 2B", "");
  chk(sc(nn, { address: "418 North Alder Street Apartment 2B" }).points === 375 && sc(nn, { address: "418 n. alder st., apt 2b" }).points === 375, "North for N, Street for St, Apartment for Apt, and periods and commas: full marks");
  const slipA = sc(pk, { address: "1375 Timberlt Pkwy" });
  chk(slipA.dispatchable && slipA.addressClose && slipA.points === 275 && slipA.items[0].close && slipA.percent === 73, "a one-letter slip in a long street name: help can be sent, half the address", JSON.stringify(slipA.items[0]));
  chk(sc(pk, { cross: "Elm Ove" }).points === 275 && sc(pk, { cross: "Elmm Ave" }).points === 275 && sc(pk, { cross: "Elm Ove" }).dispatchable, "a short cross street name has no slip allowed: half the address points, help still sent");
  const slipX = sc(fake("12 Oak St", "Timberly Ave"), { cross: "Timberlt Ave" });
  chk(slipX.dispatchable && slipX.points === 275, "the cross street's long name has the same allowance");
  chk(!sc(pk, { address: "1376 Timberly Pkwy" }).dispatchable && !sc(pk, { address: "1375 Timberlt Pkwy 2" }).dispatchable && !sc(pk, { address: "1375 Timberly Rd" }).dispatchable && !sc(pk, { address: "1375 Timbrlee Pkwy" }).dispatchable,
    "a wrong house number, a wrong type, an extra word, or two slips: help can't be sent");
  const nm = (typed) => sc(fake("1 Oak St", ""), { name: typed }).items.find((i) => i.id === "name");
  chk(nm("Jaime Norcross").points === 10 && nm("jamie  norcross").points === 10 && nm("Jamle Norcross").points === 10, "the caller's name: Jaime for Jamie, or a letter off, full marks");
  chk(nm("Jamie Norcrass").points === 0 && nm("Jamie").points === 0 && nm("").points === 0, "the last name wrong, or missing: no points");
  chk(nm("Jane Norcross").points === 5 && nm("Norcross").points === 5 && nm("Jamiee Norcross").points === 10, "the first name wrong with the last right: half; one extra letter still counts");
  const sh = sc(fake("1 Oak St", "", "Kai", "Ostrow"), { name: "Kia Ostrow" }).items.find((i) => i.id === "name");
  chk(sh.points === 10 && sc(fake("1 Oak St", "", "Kai", "Ostrow"), { name: "Kay Ostrow" }).items.find((i) => i.id === "name").points === 5, "a short first name allows two letters swapped, not a slip");
  const urg = (patch) => sc(call, patch);
  const word = call.urgentWords[0];
  const inWhat = urg({ what: `${call.nature} and ${word}`, hazards: "" });
  chk(inWhat.urgentCaught && inWhat.items.find((i) => i.id === "complete").ok && inWhat.items.find((i) => i.id === "complete").points === 50 && inWhat.items.find((i) => i.id === "what").ok,
    "the urgent detail's key words in What happened: caught, and the record is complete with Hazards empty", JSON.stringify(inWhat.items));
  chk(!urg({ what: call.nature, hazards: "none" }).urgentCaught && urg({ what: call.nature, hazards: call.urgent }).urgentCaught, "key words in neither field: missed; in Hazards: caught");
  chk(urg({ what: "", hazards: call.urgent }).items.find((i) => i.id === "complete").ok === false, "an empty What happened still leaves the record incomplete");
  chk(Math.round(callWpm(300, 60)) === 60 && callWpm(10, 0) === 0, "speed: 300 characters in a minute is 60 wpm");
  chk(caught("gas", ["gas"]) === "clean" && caught("has", ["gas"]) === "" && caught("flamse", ["flames"]) === "slip" && caught("Wheelchiar", ["wheelchair"]) === "slip" && caught("smokes", ["smoke"]) === "clean",
    "key words: a word of three letters only spelled right, a longer one with a slip, a plural as it is");
  chk(plain(" 12  n Elm st. ") === "12 N ELM ST", "the standard form is compared as written, case and periods aside");
}

console.log("\n## C. The page and its places");
{
  const page = read("src/dispatcher.njk");
  const words = page.replace(/\{#[\s\S]*?#\}/g, "");
  chk(/apple\.title\("911 dispatcher"/.test(page) && /opens: "dispatcher-about"/.test(page) && /\{% infoSheet "dispatcher-about", "About 911 dispatcher", "dispatcher" %\}/.test(page), "the title, with its i box");
  chk(/typing practice in the shape of a 911 call taker's work/i.test(words) && /not training for the job/.test(words) && /no qualification for it/.test(words), "the i box says it is typing practice, not training or a qualification");
  chk(/the national 911 call-processing standard \(2026\)/.test(words) && /the national quality-assurance standard for emergency communications \(2025\)/.test(words), "the standards are named by what they are");
  chk(/\{%- for f in dispatcher\.fields %\}[\s\S]*id="dispatcher-\{\{ f\.id \}\}"/.test(page) && /spellcheck="false"/.test(page) && /id="dispatcher-again"/.test(page) && /id="dispatcher-send"/.test(page),
    "the fields come from the data, in its order, with no spelling check to give the answer away");
  chk(/\{\{ dispatcher\.calls \}\} calls/.test(page) && /\{\{ dispatcher\.points\.address \}\} of the \{\{ dispatcher\.possible \}\}/.test(page) && /\{\{ dispatcher\.target\.high \}\} seconds/.test(page), "every count on the page comes from the data");
  const data = (await import("../src/_data/dispatcher.js")).default;
  chk(data.calls === SCENARIOS.length && data.possible === 375 && data.fields.length === FIELDS.length && data.types.length === STREET_TYPES.length, "the build's data counts the calls, points and fields");
  const nav = (await import("../src/_data/navigation.js")).default;
  const other = nav.sections.find((s) => s.id === "practice").groups.find((g) => g.id === "other");
  /* The owner, December 10, 2026: 911 dispatcher under Every mode only,
     so its row keeps its place in the group (search and the section's page
     read it) but takes no place in the header's panel. */
  const disp = other.items.find((i) => i.href === "/dispatcher/");
  chk(other.items.map((i) => i.label).join() === "Endurance,Dictation,911 dispatcher,Every mode" && disp && disp.panel === undefined && disp.at === undefined && !/\d/.test(other.line),
    "Practice's Other ways to type lists it after Dictation, not in the panel, and its line holds no number");
  chk(/dispatcher\|modes\)\\\/\//.test(read("src/assets/js/nav-current.js")), "the page marks Practice's tab");
  const guide = read("src/_includes/partials/guide/dispatcher.md");
  chk(read("src/guide.md").includes('{% include "partials/guide/dispatcher.md" %}') && /^<h2 id="dispatcher">911 dispatcher<\/h2>\n/.test(guide) && /not training for the job and no qualification for it/.test(guide)
    && /\{% for t in dispatcher\.types %\}/.test(guide) && /\{\{ dispatcher\.calls \}\} calls/.test(guide), "the guide's section, with the abbreviations and counts from the data");
  const first = guide.split("\n\n")[1];
  chk((first.match(/[.?]( |$)/g) || []).length <= 3, "the guide's opening is one to three sentences, for the i box");
  chk(/dictation\|dispatcher\|endless/.test(read("eleventy.config.js")), "the page has the tools stylesheet");
  chk(/slug: "dispatcher", url: "\/dispatcher\/"/.test(read("scripts/lib/calm/pages.mjs")), "calm measures the page");
  const news = read("src/changelog/release-265.md");
  chk(/^date: 2026-12-01$/m.test(news) && /^order: 293$/m.test(news) && /^- New: The 911 dispatcher mode, in Practice/m.test(news), "What's new has the release");
  const site = [page, guide, news, read("src/assets/js/pages/dispatcher.js"), read("src/assets/js/dispatcher/calls.js"), read("src/_data/dispatcher.js"), read("notes/dispatcher-standards.md")].join("\n");
  chk(!/\bANSI?\b|\bSTA-0\d\d\b|\b1\.107\b/.test(site), "no document number is named; public-clean keeps the organizations' names out");
  const shown = [words, guide, news].join("\n").replace(/\{#[\s\S]*?#\}/g, "");
  chk(!DASH.test(shown) && !/!(?!=)/.test(shown.replace(/<!--[\s\S]*?-->/g, "")) && !/\bApple\b/.test(shown), "no dash, no exclamation mark and no Apple in its words");
  chk(pageSource("src/dispatcher.njk").length > 0, "the page reads through the page source");
}

console.log("\n## D. The notes");
{
  const n = read("notes/dispatcher-standards.md");
  chk(/CP 5\.1/.test(n) && /CP 4\.1\.2/.test(n) && /CP 5\.2\.1/.test(n) && /QA Addendum 2/.test(n) && /QA Addendum 1/.test(n), "each figure and rule is recorded with its section");
  chk(/60 seconds/.test(n) && /90/.test(n) && /200/.test(n) && /375/.test(n), "the figures used are in the notes");
  chk(/left out/.test(n) && /no scientific basis/.test(n) && /15 seconds/.test(n), "and what was left out, and why");
}

/* ================================================================ browser */
if (B) {
  const { openBrowser } = await import("./lib/puzzle-gate.mjs");
  const { browser, errors, page } = await openBrowser();
  /* A stand-in voice: every line is recorded and ends at once. */
  const voice = () => {
    const said = []; window.__said = said;
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.onend = null; this.onerror = null; } };
    const v = { name: "Test voice", lang: "en-US", localService: true, default: true, voiceURI: "Test voice" };
    const s = { speaking: false, pending: false, getVoices: () => [v], speak(u) { said.push(u.text); setTimeout(() => u.onend && u.onend(), 2); }, cancel() {}, addEventListener() {}, removeEventListener() {} };
    Object.defineProperty(window, "speechSynthesis", { value: s, configurable: true });
  };
  const mute = () => { Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true }); };
  const open = async (viewport, init = voice) => { const { ctx, p } = await page(viewport, init); await p.goto(`${B}/dispatcher/`); await p.waitForSelector("#dispatcher-start"); return { ctx, p }; };
  const typeRight = async (p) => {
    const right = await p.evaluate(() => {
      const c = window.__dispatcher.call;
      return [c.address.record, c.cross ? c.cross.record : "", c.callback.record, c.nature, String(c.hurt), c.urgent, c.name.record];
    });
    for (let i = 0; i < right.length; i++) {
      if (right[i]) await p.keyboard.type(right[i], { delay: 2 });
      await p.keyboard.press(i < right.length - 1 && i % 2 ? "Tab" : "Enter");
    }
  };

  console.log("\n## E. The setup");
  {
    const { ctx, p } = await open({ width: 1280, height: 900 });
    const foot = await p.textContent("#dispatcher-setup .glist__footnote");
    chk(new RegExp(`^${SCENARIOS.length} calls`).test(foot.trim()), "the count of calls comes from the data", foot);
    chk(await p.$$eval("#dispatcher-start input[name=play]", (els) => els.map((e) => e.value).join()) === "normal,faster,once"
      && await p.$$eval("#dispatcher-start input[name=alphabet]", (els) => els.map((e) => e.value).join()) === "nato,police", "Call has Normal, Faster and Once; names are spelled in NATO or Police");
    await p.waitForFunction(() => /Test voice/.test(document.getElementById("dispatcher-voice").textContent), null, { timeout: 5000 }).catch(() => {});
    chk(/Test voice/.test(await p.textContent("#dispatcher-voice")), "the voice line names the device's voice");
    await ctx.close();
  }

  console.log("\n## F. A call taken right");
  {
    const { ctx, p } = await open({ width: 1280, height: 900 });
    await p.click("#dispatcher-start button[type=submit]");
    await p.waitForFunction(() => window.__dispatcher && window.__said && window.__said.length > 3, null, { timeout: 8000 }).catch(() => {});
    const st = await p.evaluate(() => ({
      lines: window.__dispatcher.call.lines, said: window.__said.filter((t) => t.trim()), focus: document.activeElement && document.activeElement.id,
      order: [...document.querySelectorAll("#dispatcher-form input")].map((i) => i.name).join(), screen: document.getElementById("dispatcher-screen").textContent,
      want: window.__dispatcher.call.screen.record, hidden: document.getElementById("dispatcher-setup").hidden,
    }));
    chk(JSON.stringify(st.said) === JSON.stringify(st.lines), "the voice says the call's lines, in order", `${st.said.length} of ${st.lines.length}`);
    chk(st.order === FIELDS.map((f) => f[0]).join() && st.focus === "dispatcher-address" && st.hidden, "the fields in the standard order, the address focused, the choices out of the way");
    chk(st.screen === st.want, "the number on screen is shown");
    await p.waitForFunction(() => /finished/.test(document.getElementById("dispatcher-status").textContent), null, { timeout: 5000 }).catch(() => {});
    chk(/Play again/.test(await p.textContent("#dispatcher-status")) && await p.isVisible("#dispatcher-again"), "when the caller finishes, Play again is offered");
    await typeRight(p);
    await p.waitForSelector("#dispatcher-result:not([hidden])", { timeout: 5000 }).catch(() => {});
    const r = await p.evaluate(() => ({
      verdict: document.getElementById("dispatcher-verdict").textContent, score: document.getElementById("dispatcher-score").textContent,
      urgent: document.getElementById("dispatcher-urgent").textContent, target: document.getElementById("dispatcher-target").textContent,
      speed: document.getElementById("dispatcher-speed").textContent, focus: document.activeElement && document.activeElement.id,
      items: document.querySelectorAll("#dispatcher-record .dispatcher__item").length,
      svc: { text: document.getElementById("dispatcher-service").textContent, hidden: document.getElementById("dispatcher-service").hidden },
    }));
    chk(r.verdict === "Ready to send help" && r.score === "100%" && r.urgent === "Caught" && r.focus === "dispatcher-verdict", "Tab and Enter move on, Enter in the last field sends, and the card says help can be sent, 100%, the urgent detail caught", JSON.stringify(r));
    chk(/^Within the (60|90) seconds asked for$/.test(r.target) && /\d/.test(r.speed) && r.items === ITEMS.length, "the time against its target, the speed, and every item of the record", JSON.stringify(r));
    /* Service (release 323): the result says the call's service points and the week's, or why none, and is hidden when nothing was counted. */
    chk(r.svc.hidden ? r.svc.text === "" : /^(\+[\d,]+ service points?, [\d,]+ this week\.|No service points.*\.)$/.test(r.svc.text), "the result says the call's service points and the week's, or why it earned none", JSON.stringify(r.svc));
    await ctx.close();
  }

  console.log("\n## F2. Time typed in a call reaches Stats' totals, once (release 317)");
  {
    const { ctx, p } = await open({ width: 1280, height: 900 });
    const mine = () => p.evaluate(() => {
      const pr = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {};
      const day = Object.values(pr.daily || {})[0] || {}, hour = Object.values(pr.hourly || {})[0] || {};
      const wk = Object.values(pr.service || {})[0] || {};
      return { total: (pr.lifetime || {}).totalMs || 0, day: day.timeMs || 0, hour: hour.timeMs || 0, sessions: day.sessions || 0, runs: (pr.lifetime || {}).sessions || 0, svc: wk.ms || 0, svcRuns: wk.runs || 0 };
    });
    const before = await mine();
    chk(before.total === 0 && before.day === 0 && before.svc === 0, "nothing is stored before a key is typed", JSON.stringify(before));
    await p.click("#dispatcher-start button[type=submit]");
    await p.waitForFunction(() => window.__dispatcher, null, { timeout: 5000 });
    await p.focus("#dispatcher-address");
    for (const ch of "12 N ELM") { await p.keyboard.type(ch); await p.waitForTimeout(150); }
    const mid = await mine();
    chk(mid.total === 0 && mid.svc === 0, "typing alone stores nothing until the call is sent or left", JSON.stringify(mid));
    await p.evaluate(() => dispatchEvent(new Event("pagehide")));
    const left = await mine();
    chk(left.total > 0 && left.total === left.day && left.total === left.hour && left.total === left.svc && left.svcRuns === 1,
      "a call left with the page counts its active time in Stats' lifetime, day and hour, and in Service, the same figure", JSON.stringify(left));
    chk(left.sessions === 0 && left.runs === 0, "and makes no run", JSON.stringify(left));
    await p.click("#dispatcher-send");
    await p.waitForSelector("#dispatcher-result:not([hidden])", { timeout: 5000 }).catch(() => {});
    await p.evaluate(() => dispatchEvent(new Event("pagehide")));
    const sent = await mine();
    chk(sent.total === left.total && sent.svcRuns === 1, "sending it after, or leaving after sending, counts it no more", JSON.stringify([left, sent]));
    await p.click("#dispatcher-next");
    await p.waitForFunction(() => window.__dispatcher && !document.getElementById("dispatcher-call").hidden, null, { timeout: 5000 }).catch(() => {});
    await p.focus("#dispatcher-address");
    for (const ch of "5 OAK") { await p.keyboard.type(ch); await p.waitForTimeout(150); }
    await p.click("#dispatcher-send");
    await p.waitForSelector("#dispatcher-result:not([hidden])", { timeout: 5000 }).catch(() => {});
    const second = await mine();
    chk(second.total > left.total && second.total === second.day && second.total === second.svc && second.svcRuns === 2, "a second call adds to the same figures", JSON.stringify(second));
    await ctx.close();
  }

  console.log("\n## G. A wrong address, Once, and no voice");
  {
    const { ctx, p } = await open({ width: 1280, height: 900 });
    await p.click("#dispatcher-start input[value=once]", { force: true });
    await p.click("#dispatcher-start button[type=submit]");
    await p.waitForFunction(() => window.__dispatcher, null, { timeout: 5000 });
    chk(await p.isHidden("#dispatcher-again"), "Once has no Play again");
    await p.fill("#dispatcher-address", await p.evaluate(() => window.__dispatcher.call.address.record.replace(/^\d/, (d) => String((Number(d) + 1) % 10))));
    await p.click("#dispatcher-send");
    await p.waitForSelector("#dispatcher-result:not([hidden])", { timeout: 5000 }).catch(() => {});
    chk(await p.textContent("#dispatcher-verdict") === "Help can't be sent" && /The address/.test(await p.textContent("#dispatcher-why")), "one wrong character in the address: help can't be sent, and the card says why");
    await p.click("#dispatcher-change");
    chk(await p.isVisible("#dispatcher-setup") && await p.evaluate(() => document.querySelector("#dispatcher-start input[value=once]").checked), "Change choices goes back, with Once still chosen");
    await ctx.close();
    const quiet = await open({ width: 1280, height: 900 }, mute);
    await quiet.p.click("#dispatcher-start button[type=submit]");
    await quiet.p.waitForSelector("#dispatcher-words:not([hidden])", { timeout: 5000 }).catch(() => {});
    const shown = await quiet.p.$$eval("#dispatcher-words p", (ps) => ps.map((x) => x.textContent));
    chk(shown.length > 5 && JSON.stringify(shown) === JSON.stringify(await quiet.p.evaluate(() => window.__dispatcher.call.lines)), "with no voice, the caller's words are shown");
    await quiet.ctx.close();
  }

  console.log("\n## H. Nothing wider than the screen");
  for (const width of [320, 390, 1440]) {
    const { ctx, p } = await open({ width, height: 844 });
    const a = await overflow(p);
    await p.click("#dispatcher-start button[type=submit]");
    await p.waitForFunction(() => window.__dispatcher, null, { timeout: 5000 });
    const b = await overflow(p);
    await typeRight(p);
    await p.waitForSelector("#dispatcher-result:not([hidden])", { timeout: 5000 }).catch(() => {});
    const c = await overflow(p);
    chk(![a, b, c].some((o) => o.scroll || o.wide.length), `at ${width} px: the setup, the call and the card fit`, JSON.stringify([a, b, c]));
    const broken = await p.evaluate(() => {
      const out = [];
      /* Show the worst case: a slow speed, a missed detail. */
      document.getElementById("dispatcher-speed").textContent = "13.86 wpm";
      document.getElementById("dispatcher-urgent").textContent = "Missed";
      for (const el of document.querySelectorAll("#dispatcher-result .ap-tile")) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n; (n = walker.nextNode());) {
          const re = /\S+/g;
          for (let m; (m = re.exec(n.data));) {
            const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
            const lines = new Set([...r.getClientRects()].map((q) => Math.round(q.top)));
            if (lines.size > 1) out.push(m[0]);
          }
        }
      }
      const tiles = [...document.querySelectorAll("#dispatcher-result .ap-tile")].map((t) => Math.round(t.getBoundingClientRect().top));
      return { out, rows: new Set(tiles).size };
    });
    chk(!broken.out.length && (width > 600 ? broken.rows <= 2 : broken.rows === 2), `at ${width} px: the four tiles sit two by two on a phone, and no word is broken across lines`, JSON.stringify(broken));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else console.log("\n(BASE_URL not set: the browser checks E to H are skipped)");

done();
