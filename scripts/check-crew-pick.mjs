#!/usr/bin/env node
/* All Hands, the trial of picking a machine (games/crew.js, ?pick=letters and
   ?pick=numbers). A trial's own check, not a part of a release's.

   Usage: BASE_URL=http://127.0.0.1:8771 node scripts/check-crew-pick.mjs
   SHOTS=<folder> also takes its photographs there. */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("BASE_URL is needed."); process.exit(1); }
const SHOTS = process.env.SHOTS || "";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { if (!ok || process.env.ALL) console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

const browser = await chromium.launch();

async function open(pick, { width, height, scheme = "light", scale = 1 }) {
  const mobile = width < 640;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: scale, serviceWorkers: "block", colorScheme: scheme });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error" && !/bunny|umami/.test(m.location()?.url || "")) errors.push(`${m.text().slice(0, 200)} ${m.location()?.url || ""}`); });
  await p.route(/bunny\.net|umami/, (r) => r.fulfill({ body: "" }));
  const url = `${B}/practice/all-hands/${pick ? `?pick=${pick}` : ""}`;
  await p.goto(url, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  /* A short window stands for a phone whose own keyboard is up. */
  if (mobile && height < 560) {
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = { ...pr.preferences, mobileKeyboard: "off" }; return pr; }); });
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  }
  if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play" && !!window.__ttCrew, null, { timeout: 12000 });
  await p.waitForTimeout(900);
  /* The flight all but stands still: the check sets each moment itself. */
  await p.evaluate(() => { window.__ttGameRate = 0.0001; });
  return { ctx, p, errors, mobile };
}

/* One moment, made to order. `panel` names the machines (the first leg deals
   four); `mine` is the order in hand; `calls` are the crew's on the line;
   `open` are the person's finished calls. */
const set = (p, what) => p.evaluate(async (w) => {
  const { CONTROLS } = await import("/assets/js/games/crew-typed.js");
  const S = window.__ttCrew.run;
  const by = (name) => S.panels.flat().find((c) => c.name === name) || (() => { const d = CONTROLS.find((c) => c.name === name); return { name, settings: d.settings, orders: d.orders, at: 0, rung: -1 }; })();
  if (w.panel) S.panels[0] = w.panel.map((n) => ({ ...by(n), at: 0, rung: -1 }));
  S.orders.length = 0;
  S.targets = S.targets.map(() => null);
  S.hands = null;
  S.fog = w.fog ? 9 : 0;
  for (const c of S.panels.flat()) c.rung = -1;
  let id = 1000;
  const order = (o) => {
    const control = o.holder === 0 ? S.panels[0][o.at ?? 0] : S.panels[o.holder ?? 1][o.at ?? 0];
    const setting = o.setting ?? (control.at + 1) % control.settings.length;
    const text = o.text ?? control.orders[setting];
    const made = { id: ++id, caller: o.caller, holder: o.holder ?? 1, control, setting, text, words: text.split(" "), typed: o.typed ?? 0, lost: new Set(o.lost || []), called: !!o.called, left: o.left ?? 600, total: 900, decoy: false, rang: o.rang };
    S.orders.push(made);
    if (o.rang) control.rung = setting;
    return made;
  };
  if (w.mine) order({ caller: 0, ...w.mine });
  for (const c of w.calls || []) order(c);
  for (const c of w.open || []) order({ called: true, ...c, caller: c.caller ?? 0 });
}, what);
const paint = (p) => p.waitForTimeout(260);
const state = (p) => p.evaluate(() => {
  const S = window.__ttCrew.run, t = S.targets[0];
  const text = (q) => document.querySelector(q)?.textContent ?? "";
  const row = document.querySelector(".gx-crew__pickrow");
  return {
    target: !t ? "" : t.kind === "order" ? "order" : t.control.name,
    typed: t?.kind === "control" ? t.typed : null,
    order: S.orders.find((o) => o.caller === 0 && !o.called)?.typed ?? null,
    box: text(".gx-crew__sentence"), row: row && !row.hidden ? row.textContent : "",
    focus: document.activeElement?.id, held: document.querySelectorAll(".gx-crew .ctl.held").length,
    waits: [...document.querySelectorAll(".gx-crew__wait:not(.is-empty)")].map((e) => e.textContent),
    clocks: [...document.querySelectorAll(".gx-crew__tileclock")].filter((e) => !e.hidden && e.getClientRects().length).length,
    caps: [...document.querySelectorAll(".gx-crew__panel .gx-crew__cap")].map((e) => e.textContent).join(""),
    labels: [...document.querySelectorAll(".gx-crew__panel .gx-crew__hit")].map((e) => e.getAttribute("aria-label")),
    live: document.getElementById("gx-live").textContent,
    hints: [...document.querySelectorAll(".gx-crew__hint")].filter((e) => e.getClientRects().length).length,
    lit: [...document.querySelectorAll(".vkbd .is-pick")].map((e) => e.dataset.k || e.dataset.action),
  };
});
const press = async (o, selector) => (o.mobile ? o.p.tap(selector, { force: true }) : o.p.click(selector, { force: true }));
const tile = (n) => `.gx-crew__panel li:nth-child(${n}) .ctl`;
const type = (p, t) => p.keyboard.type(t);

/* Text cut or off the screen, a machine off the screen, a cap over words. */
const faults = (p) => p.evaluate(() => {
  const arena = document.getElementById("gx-arena").getBoundingClientRect(), box = document.querySelector(".gx-crew__console").getBoundingClientRect();
  const out = [];
  for (const e of document.querySelectorAll(".gx-crew p, .gx-crew .ctl-name, .gx-crew .ctl-set, .gx-crew__said, .gx-crew__who, .gx-crew__waitstate, .gx-crew__done, .gx-crew__cap, .gx-crew__alt")) {
    if (!e.textContent.trim() || getComputedStyle(e).visibility === "hidden" || !e.getClientRects().length) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2) continue;
    const floor = e.closest(".gx-crew__console") ? box.bottom : arena.bottom;
    if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > floor + 1 || r.top < arena.top - 1 || (getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 2)) out.push(e.textContent.trim().slice(0, 40));
  }
  for (const li of document.querySelectorAll(".gx-crew__panel li")) {
    const t = li.querySelector(".ctl"), r = t.getBoundingClientRect();
    if (r.bottom > box.bottom + 1 || r.right > innerWidth + 1 || r.left < -1) out.push(`machine off: ${t.getAttribute("aria-label")}`);
    const cap = t.querySelector(".gx-crew__cap").getBoundingClientRect();
    for (const w of t.querySelectorAll(".ctl-name, .ctl-word")) {
      const range = document.createRange();
      range.selectNodeContents(w);
      for (const q of range.getClientRects()) if (cap.left < q.right - 1 && cap.right > q.left + 1 && cap.top < q.bottom - 3 && cap.bottom > q.top + 3) out.push(`cap over ${w.textContent}`);
    }
  }
  const order = document.querySelector(".gx-crew__order").getBoundingClientRect();
  if (order.bottom > box.top + 1 && innerWidth < 900) out.push("the order box runs into the panel");
  return out;
});

for (const pick of ["letters", "numbers"]) {
  for (const [width, height, scheme] of [[390, 480, "light"], [1440, 900, "dark"]]) {
    const tag = `${pick}, ${width} by ${height}`;
    const o = await open(pick, { width, height, scheme, scale: SHOTS ? 2 : 1 }), { p, errors } = o;
    const shot = async (name) => { if (SHOTS) { await paint(p); await p.screenshot({ path: `${SHOTS}/${pick}-${width}-${name}.png` }); } };
    /* The panel the run dealt, with a near pair of the check's own left out. */
    const deal = await p.evaluate(() => window.__ttCrew.run.panels.map((x) => x.map((c) => ({ name: c.name, settings: c.settings, at: c.at }))));
    const [A, C] = deal[0];
    const scene = { mine: { holder: 1 }, calls: [{ caller: 2, holder: 0, at: 2, typed: 14 }, { caller: 3, holder: 1, at: 1, typed: 9, lost: [1] }] };
    await set(p, scene); await paint(p);
    let s = await state(p);
    const mine = s.box;
    chk(s.caps === (pick === "numbers" ? "1234" : deal[0].map((c) => c.name[0].toUpperCase()).join("")), `${tag}: each machine shows the key that picks it`, s.caps);
    chk(deal[0].every((c, i) => s.labels[i] === `${c.name[0].toUpperCase()}${c.name.slice(1)}, ${s.caps[i]}, at ${c.settings[c.at]}`), `${tag}: each is a button named by the machine, its key, and where it stands`, s.labels.join(" | "));
    chk(!s.hints, `${tag}: no note under the order`);
    await shot("1-nothing");

    await press(o, tile(1)); await paint(p);
    s = await state(p);
    const setting = A.settings.length === 2 ? A.settings[1 - A.at] : A.settings.filter((_, i) => i !== A.at).join(" ");
    chk(s.target === A.name && s.typed === 0 && s.held === 1, `${tag}: a ${o.mobile ? "tap" : "click"} picks the machine`, JSON.stringify(s));
    chk(s.box === `${A.name} ${setting}`, `${tag}: the big box shows its words`, `${s.box} (${A.name} ${setting})`);
    chk(s.row.includes(mine), `${tag}: the order stands in a small row`, s.row);
    chk(s.focus === "game-input", `${tag}: the typing field keeps its focus`, s.focus);
    chk(s.live.includes(`Picked: ${A.name}.`), `${tag}: what was picked is said`, s.live);
    await shot("2-picked");

    await p.keyboard.press("Escape"); await paint(p);
    s = await state(p);
    chk(!s.target && s.box === mine && !s.row && (await p.evaluate(() => window.__ttGame.state)) === "play", `${tag}: Escape brings the order back, and the flight goes on`, JSON.stringify(s));
    await press(o, tile(1)); await p.keyboard.press("Backspace"); await paint(p);
    chk((await state(p)).target === "", `${tag}: Backspace with nothing typed lets go`);

    await type(p, pick === "numbers" ? "1" : A.name[0]); await paint(p);
    s = await state(p);
    chk(s.target === A.name && s.typed === (pick === "numbers" ? 0 : 1), `${tag}: the ${pick === "numbers" ? "digit" : "first letter"} picks`, JSON.stringify(s));
    await type(p, pick === "numbers" ? A.name.slice(0, 4) : A.name.slice(1, 4)); await paint(p);
    s = await state(p);
    chk(s.typed === 4, `${tag}: the name is typed on`, s.typed);
    await shot("3-half");
    await press(o, tile(2)); await paint(p);
    s = await state(p);
    const dropped = await p.evaluate((n) => [...document.querySelectorAll(".gx-crew .ctl")].find((e) => e.getAttribute("aria-label").startsWith(`${n},`)).querySelector(".ctl-name b")?.textContent || "", A.name);
    chk(s.target === C.name && s.typed === 0 && !dropped, `${tag}: what was half typed is dropped when another is picked`, JSON.stringify({ s, dropped }));

    /* A call keeps its letters. */
    await set(p, scene); await paint(p);
    if (pick === "numbers") {
      await type(p, "q"); await paint(p);
      s = await state(p);
      chk(!s.target && s.order === 0, `${tag}: a letter that begins no order does nothing`, JSON.stringify(s));
      chk(await p.evaluate(() => document.querySelector(".gx-crew__order>.gx-crew__cap").hidden), `${tag}: the order in the big box shows no cap`);
    }
    await type(p, mine.slice(0, 3)); await paint(p);
    await press(o, tile(1)); await paint(p);
    chk((await state(p)).order === 3 && (await state(p)).target === A.name, `${tag}: a machine picked over a half typed call`);
    if (pick === "numbers") {
      chk(await p.evaluate(() => document.querySelector(".gx-crew__pickrow .gx-crew__cap").textContent === "0"), `${tag}: the small row shows 0`);
      await type(p, "0"); await paint(p);
      s = await state(p);
      chk(s.target === "order" && s.box === mine && !s.row && s.order === 3, `${tag}: 0 lets the machine go and brings the order back`, JSON.stringify(s));
      await press(o, tile(1));
    }
    await press(o, ".gx-crew__pickrow"); await paint(p);
    s = await state(p);
    chk(s.box === mine && !s.row && s.target === "order", `${tag}: the small row brings the order back`, JSON.stringify(s));
    await type(p, mine[3]); await paint(p);
    chk((await state(p)).order === 4, `${tag}: and the call goes on where it was`, (await state(p)).order);
    for (const [how, back] of [["Escape", () => p.keyboard.press("Escape")], ["Backspace", () => p.keyboard.press("Backspace")]]) {
      await press(o, tile(1)); await back(); await paint(p);
      s = await state(p);
      chk(s.target === "order" && s.box === mine && s.order === 4, `${tag}: ${how} gives the half typed call back in hand`, JSON.stringify(s));
    }
    await type(p, mine[4]); await press(o, tile(1)); await p.keyboard.press("Escape");
    if (pick === "letters") {
      await type(p, mine[0]); await paint(p);
      s = await state(p);
      chk(s.order === 5 && s.target === "order", `${tag}: the first letter of a call given back is no wrong key`, JSON.stringify(s));
      const other = [A, C].find((c) => c.name[0] !== mine[5]);
      await press(o, tile(1)); await p.keyboard.press("Escape"); await type(p, other.name[0]); await paint(p);
      s = await state(p);
      chk(s.target === other.name && s.order === 5, `${tag}: and a machine's letter still picks the machine`, JSON.stringify(s));
    }
    if (pick === "numbers") {
      await set(p, scene); await paint(p);
      await type(p, "1"); await type(p, "0"); await type(p, mine[0]); await paint(p);
      s = await state(p);
      chk(s.target === "order" && s.order === 1 && s.box === mine, `${tag}: the order's first letter takes it up with no 0`, JSON.stringify(s));
    }

    /* The person's calls that rang a mate's machine: bare clocks in the box. */
    const bars = () => p.evaluate(() => {
      const box = document.querySelector(".gx-crew__order"), r = box.getBoundingClientRect(), own = box.querySelector(":scope>.gx-crew__clock").getBoundingClientRect();
      const all = [...box.querySelectorAll(".gx-crew__away>.gx-crew__clock")].filter((e) => !e.hidden && e.getClientRects().length).map((e) => e.getBoundingClientRect());
      return { n: all.length, inside: all.every((q) => q.width > 40 && q.top >= own.bottom - 0.5 && q.bottom <= r.bottom - 1 && q.left > r.left && q.right < r.right), high: Math.round(r.height), hidden: box.querySelector(".gx-crew__away").getAttribute("aria-hidden"), text: box.querySelector(".gx-crew__away").textContent };
    });
    await set(p, { mine: { holder: 1 } }); await paint(p);
    const before = await bars();
    await type(p, (await state(p)).box); await paint(p);
    let b = await bars();
    chk(before.n === 0 && b.n === 1 && b.inside && b.hidden === "true" && !b.text && !(await state(p)).waits.length, `${tag}: a finished call that rang a mate's machine shows one bar`, JSON.stringify(b));
    await p.evaluate(() => { const { run: S, hand } = window.__ttCrew, o = S.orders.find((x) => x.caller === 0 && x.called); S.targets[o.holder] = null; for (const ch of `${o.control.name} ${o.control.settings[o.setting]}`) hand.key(o.holder, ch); });
    await paint(p);
    chk((await bars()).n === 0, `${tag}: until the mate works it`, await p.evaluate(() => JSON.stringify({ orders: window.__ttCrew.run.orders.map((o) => [o.caller, o.holder, o.control.name, o.setting, o.control.at, o.called]), targets: window.__ttCrew.run.targets.map((t) => t && (t.control?.name || t.kind)) })));
    await set(p, { mine: { holder: 1 }, open: [{ holder: 1, at: 1, rang: true, left: 700 }, { holder: 2, at: 0, rang: true, left: 300 }] }); await paint(p);
    b = await bars();
    chk(b.n === 2 && b.inside && b.high === before.high, `${tag}: two stand side by side and the box is no taller`, JSON.stringify({ b, before }));
    await shot("9-bars");
    await set(p, { open: [{ holder: 1, at: 1, rang: true }, { holder: 2, at: 0, rang: true }] }); await paint(p);
    b = await bars();
    chk(b.n === 2 && b.inside, `${tag}: and under the line that waits on them`, JSON.stringify(b));
    await shot("9-bars-full");

    /* A call that rang stands on its machine; one that rang nothing keeps a row. */
    await set(p, { mine: { holder: 1 }, open: [{ holder: 0, at: 1, rang: true, left: 520 }] }); await paint(p);
    s = await state(p);
    chk(s.clocks === 1 && !s.waits.length, `${tag}: a rung machine shows its clock, and there is no waiting row`, JSON.stringify(s));
    await shot("4-rung");
    await press(o, tile(2)); await paint(p);
    chk((await state(p)).box === `${C.name} ${C.settings[(C.at + 1) % C.settings.length]}` || C.at !== 0, `${tag}: a rung machine's words are those that rang`, (await state(p)).box);
    await set(p, { mine: { holder: 1 }, open: [{ holder: 1, at: 0, rang: false, lost: [1], left: 400 }], calls: scene.calls }); await paint(p);
    s = await state(p);
    chk(s.waits.length === 1 && /Called/.test(s.waits[0]) && !s.clocks, `${tag}: a call that lost a word waits in the list, with its state and clock`, JSON.stringify(s.waits));
    await shot("5-lost");
    chk(!(await faults(p)).length, `${tag}: no text cut, no machine off the screen`, (await faults(p)).join(" | "));
    chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
    await o.ctx.close();
  }

  /* Three settings, and fog. */
  {
    const o = await open(pick, { width: 390, height: 480, scale: SHOTS ? 2 : 1 }), { p, errors } = o;
    const three = await p.evaluate(async () => { const { CONTROLS } = await import("/assets/js/games/crew-typed.js"); const c = CONTROLS.find((x) => x.settings.length === 3 && !"sopt".includes(x.name[0])); return { name: c.name, settings: c.settings }; });
    const others = (await p.evaluate(() => window.__ttCrew.run.panels[0].map((c) => c.name))).filter((n) => n[0] !== three.name[0]).slice(0, 3);
    await set(p, { panel: [three.name, ...others], mine: { holder: 1 } }); await paint(p);
    await press(o, tile(1)); await paint(p);
    let s = await state(p);
    chk(s.box === `${three.name} ${three.settings[1]} ${three.settings[2]}`, `${pick}: three settings and no ring: the name and both`, s.box);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${pick}-390-6-three.png` });
    await type(p, `${three.name} ${three.settings[2][0]}`); await paint(p);
    s = await state(p);
    chk(s.box === `${three.name} ${three.settings[2]}`, `${pick}: the first letter of one takes the other away`, s.box);
    await set(p, { panel: [three.name, ...others], fog: true, open: [{ holder: 0, at: 0, setting: 1, rang: true }] }); await paint(p);
    await press(o, tile(1)); await paint(p);
    s = await state(p);
    chk(s.box === `${three.name} ${three.settings[1]} ${three.settings[2]}`, `${pick}: in fog the box names no setting that rang`, s.box);
    chk(!errors.length, `${pick}: three settings: no console errors`, errors.join(" | "));
    await o.ctx.close();
  }

  /* Small phones, with the widest words there are. */
  for (const [width, height, scheme] of [[390, 480, "light"], [360, 389, "light"], [320, 340, "dark"]]) {
    const o = await open(pick, { width, height, scheme, scale: SHOTS ? 2 : 1 }), { p, errors } = o;
    const wide = await p.evaluate(async () => {
      const { CONTROLS } = await import("/assets/js/games/crew-typed.js");
      const names = [], seen = new Set();
      for (const c of CONTROLS.slice().sort((a, b) => b.name.length - a.name.length)) if (!"sopt".includes(c.name[0]) && !seen.has(c.name[0]) && names.length < 6) { seen.add(c.name[0]); names.push(c.name); }
      return { names, order: CONTROLS.flatMap((c) => c.orders).sort((a, b) => b.length - a.length)[0] };
    });
    for (const n of [4, 6]) {
      const long = wide.order;
      const scene = { panel: wide.names.slice(0, n), mine: { holder: 1, text: long, typed: 6, lost: [0] }, calls: [{ caller: 2, holder: 1, text: long, typed: long.length, called: true }, { caller: 3, holder: 1, at: 1, text: long, typed: 30 }], open: [{ holder: 1, at: 2, rang: false, lost: [1], text: long }, { holder: 1, at: 3, rang: false, lost: [2], text: long }] };
      await set(p, scene); await paint(p);
      let f = await faults(p);
      chk(!f.length, `${pick}, ${width} by ${height}, ${n} machines, nothing picked: nothing cut or off the screen`, f.join(" | "));
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${pick}-${width}x${height}-wide${n}-nothing.png` });
      await press(o, tile(1)); await paint(p);
      f = await faults(p);
      chk(!f.length, `${pick}, ${width} by ${height}, ${n} machines, one picked: nothing cut or off the screen`, f.join(" | "));
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${pick}-${width}x${height}-wide${n}-picked.png` });
      await set(p, { panel: wide.names.slice(0, n), mine: { holder: 1, text: long }, open: [0, 1].map((at) => ({ holder: 0, at, rang: true })) }); await paint(p);
      f = await faults(p);
      chk(!f.length, `${pick}, ${width} by ${height}, ${n} machines, two rung: nothing cut or off the screen`, f.join(" | "));
      await set(p, { panel: wide.names.slice(0, n), mine: { holder: 1, text: long }, open: [{ holder: 1, at: 2, rang: true }, { holder: 2, at: 0, rang: true }] }); await paint(p);
      const clear = await p.evaluate(() => { const own = document.querySelector(".gx-crew__order>.gx-crew__clock").getBoundingClientRect(), q = document.querySelector(".gx-crew__away>.gx-crew__clock").getBoundingClientRect(); return [Math.round(own.bottom), Math.round(q.top)]; });
      chk(clear[1] >= clear[0] - 0.5, `${pick}, ${width} by ${height}, ${n} machines: the small bars lie under the order's own clock`, clear.join());
      if (SHOTS && n === 4) await p.screenshot({ path: `${SHOTS}/${pick}-${width}x${height}-wide-bars.png` });
    }
    chk(!errors.length, `${pick}, ${width} by ${height}: no console errors`, errors.join(" | "));
    await o.ctx.close();
  }

  /* The site's own keyboard: the keys that would pick are lit. */
  {
    const o = await open(pick, { width: 390, height: 844, scale: SHOTS ? 2 : 1 }), { p, errors } = o;
    await set(p, { mine: { holder: 1 } }); await paint(p);
    let s = await state(p);
    const board = await p.evaluate(() => !!document.querySelector(".vkbd"));
    const names = await p.evaluate(() => window.__ttCrew.run.panels[0].map((c) => c.name));
    const order = s.box.trim()[0].toLowerCase();
    if (pick === "letters") chk(board && s.lit.map((k) => k.toLowerCase()).sort().join() === [order, ...names.map((n) => n[0])].sort().join(), "letters: the site's keyboard lights the picking letters", s.lit.join());
    else chk(board && s.lit.map((k) => k.toLowerCase()).sort().join() === [order, "layer"].sort().join(), "numbers: it lights the order's letter and the key that turns to the digits", s.lit.join());
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${pick}-390-7-keyboard.png` });
    if (pick === "numbers") {
      await p.tap('.vkbd [data-action="layer"]', { force: true }); await paint(p);
      s = await state(p);
      chk(s.lit.sort().join() === "1,2,3,4", "numbers: then the digits", s.lit.join());
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${pick}-390-8-digits.png` });
    }
    await press(o, tile(1)); await paint(p);
    s = await state(p);
    chk(s.target === names[0] && !s.lit.length && (await p.evaluate(() => !!document.querySelector(".vkbd"))), `${pick}: once picked they are dark, and the keyboard stays`, JSON.stringify(s.lit));
    chk(!(await faults(p)).length, `${pick}, with the site's keyboard: nothing cut`, (await faults(p)).join(" | "));
    chk(!errors.length, `${pick}, with the site's keyboard: no console errors`, errors.join(" | "));
    await o.ctx.close();
  }
}

/* The machines in the Tab order, and what Enter and Space do there. */
for (const pick of ["letters", "numbers"]) {
  const o = await open(pick, { width: 1440, height: 900, scheme: "dark", scale: SHOTS ? 2 : 1 }), { p, errors } = o;
  const at = () => p.evaluate(() => {
    const e = document.activeElement, all = [...document.querySelectorAll(".gx-crew__hit")];
    return { tile: all.indexOf(e), id: e.id || e.className, state: window.__ttGame.state, same: window.__ttCrew.run === window.__run };
  });
  const scene = { mine: { holder: 1 } };
  const fresh = async () => { await set(p, scene); await p.focus("#game-input"); await paint(p); };
  await p.evaluate(() => { window.__run = window.__ttCrew.run; });
  await fresh();
  const names = await p.evaluate(() => window.__ttCrew.run.panels[0].map((c) => c.name));
  const tabIn = async () => { await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); };
  await tabIn(); await paint(p);
  let a = await at();
  chk(a.tile === 0 && a.state === "play", `${pick}: Tab twice from the typing field reaches the first machine, and the round goes on`, JSON.stringify(a));
  await p.keyboard.press("Tab"); await paint(p);
  a = await at();
  chk(a.tile === 1 && a.state === "play", `${pick}: and Tab the next`, JSON.stringify(a));
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/${pick}-1440-10-focused.png` });
  await p.keyboard.press("Enter"); await paint(p);
  let s = await state(p); a = await at();
  chk(s.target === names[1] && s.typed === 0 && a.id === "game-input" && a.state === "play" && a.same, `${pick}: Enter picks the machine, and focus is back in the typing field`, JSON.stringify({ s: s.target, a }));
  await fresh(); await tabIn(); await p.keyboard.press("Space"); await paint(p);
  s = await state(p);
  chk(s.target === names[0] && s.typed === 0, `${pick}: so does Space`, s.target);
  /* A typist's Enter picks none: an order begun. */
  await fresh(); await type(p, s.box && (await state(p)).box[0]); await tabIn(); await p.keyboard.press("Enter"); await paint(p);
  s = await state(p); a = await at();
  chk(s.target === "order" && s.order === 1 && a.id === "game-input" && a.state === "play" && a.same, `${pick}: with an order begun, Enter on a machine picks none and does what Enter does`, JSON.stringify({ s: s.target, order: s.order, a }));
  /* A machine half typed. */
  await fresh(); await press(o, tile(1)); await type(p, pick === "numbers" ? names[0].slice(0, 2) : names[0].slice(0, 2)); await tabIn(); await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await paint(p);
  s = await state(p);
  chk(s.target === "", `${pick}: with a machine half typed, Enter picks none and lets go as ever`, s.target);
  /* A letter typed on a machine goes to the game. */
  await fresh(); const first = (await state(p)).box[0]; await tabIn(); await type(p, first); await paint(p);
  s = await state(p); a = await at();
  chk(s.order === 1 && a.id === "game-input", `${pick}: a letter typed on a machine goes to the typing field and to the game`, JSON.stringify({ order: s.order, a }));
  await fresh(); await tabIn();
  for (let i = 0; i < 4; i++) await p.keyboard.press("Tab");
  await paint(p); a = await at();
  chk(a.id === "game-input" && a.state === "play", `${pick}: the last machine's Tab comes back to the typing field`, JSON.stringify(a));
  /* Out of the machines any other way, the round pauses as before. */
  await p.waitForTimeout(2100);
  await fresh(); await tabIn(); await p.keyboard.press("Escape"); await paint(p);
  chk((await at()).state === "pause", `${pick}: Escape on a machine pauses`, JSON.stringify(await at()));
  await p.click("#gx-resume"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  await fresh(); await tabIn(); await p.focus("#game-pause"); await paint(p);
  chk((await at()).state === "pause", `${pick}: focus that leaves a machine for another thing pauses`);
  await p.click("#gx-resume"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });

  /* What a screen reader hears of a call for the person's own machine. */
  await set(p, { calls: [{ caller: 2, holder: 0, at: 1 }] }); await p.waitForTimeout(500);
  const heard = await p.evaluate(async () => {
    const { run: S, hand } = window.__ttCrew, o = S.orders[0], said = [];
    const watch = new MutationObserver((recs) => { for (const x of recs) for (const n of x.addedNodes) if (n.textContent.trim()) said.push(n.textContent.trim()); });
    watch.observe(document.getElementById("gx-live"), { childList: true, subtree: true });
    /* The mate's own hand may have been at it: whole again, one key short. */
    o.lost.clear();
    o.typed = o.text.length - 1;
    S.targets[2] = { kind: "order" };
    hand.key(2, o.text.at(-1));
    await new Promise((r) => setTimeout(r, 1500));
    watch.disconnect();
    return { said, name: o.control.name, setting: o.control.settings[o.setting] };
  });
  /* A new order of the person's own may come in the same moment. */
  const lines = heard.said.filter((t) => !t.startsWith("New order"));
  chk(lines.join(" | ") === `The ${heard.name} rang. Set it to ${heard.setting}.`, `${pick}: a call that rings the person's machine is heard as one line, the ring`, heard.said.join(" | "));
  chk(!errors.length, `${pick}: Tab and speech: no console errors`, errors.join(" | "));
  await o.ctx.close();
}

/* The key's own corner: of every kind of machine, the cap covers no part of
   the drawing and no word, and no name takes a line more than it did. */
for (const [width, height, scheme] of [[390, 480, "light"], [320, 340, "dark"], [360, 389, "light"], [390, 844, "light"], [1440, 900, "dark"]]) {
  const trial = await open("numbers", { width, height, scheme, scale: SHOTS ? 2 : 1 }), plain = await open("", { width, height, scheme });
  const all = await trial.p.evaluate(async () => {
    const { CONTROLS } = await import("/assets/js/games/crew-typed.js"), { KIND_NAMES } = await import("/assets/js/games/crew-controls.js");
    const list = CONTROLS.filter((c) => !"sopt".includes(c.name[0]));
    /* Of each kind, the longest name; then every name, for its lines. */
    const kinds = KIND_NAMES.map((k) => list.filter((c) => c.kind === k).sort((a, b) => b.name.length - a.name.length)[0]).filter(Boolean);
    return { kinds: kinds.map((c) => c.name), count: KIND_NAMES.length, names: list.map((c) => c.name) };
  });
  const measure = (p) => p.evaluate(() => [...document.querySelectorAll(".gx-crew__panel li")].map((li) => {
    const t = li.querySelector(".ctl"), name = t.querySelector(".ctl-name"), cap = t.querySelector(".gx-crew__cap"), bell = t.querySelector(".ctl-bell");
    /* The bell as it stands, not in mid swing. */
    bell.style.animation = "none";
    const boxes = (node) => { const r = document.createRange(); r.selectNodeContents(node); return [...r.getClientRects()]; };
    const hit = (a, b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
    const out = { name: name.textContent, kind: t.dataset.kind, lines: new Set(boxes(name).map((q) => Math.round(q.top))).size, over: [], bell: getComputedStyle(bell).display !== "none" && boxes(name).some((q) => hit(bell.getBoundingClientRect(), q)) };
    if (!cap) return out;
    const c = cap.getBoundingClientRect(), tr = t.getBoundingClientRect();
    if (hit(c, t.querySelector(".ctl-art").getBoundingClientRect())) out.over.push("drawing");
    for (const e of t.querySelectorAll(".ctl-art svg *:not(g):not(clipPath):not(clipPath *)")) if (hit(c, e.getBoundingClientRect())) { out.over.push("a part of the drawing"); break; }
    for (const w of t.querySelectorAll(".ctl-name, .ctl-word")) if (boxes(w).some((q) => hit(c, q))) out.over.push(w.textContent);
    if (c.left < tr.left - 0.5 || c.top < tr.top - 0.5 || c.left - tr.left > 8 || c.top - tr.top > 8) out.over.push("not in the corner");
    return out;
  }));
  const bad = [], more = [], rang = [], kinds = new Set();
  const show = async (names, n, rung) => {
    for (const o of [trial, plain]) await set(o.p, { panel: names, open: rung ? names.slice(0, n).map((_, at) => ({ holder: 0, at, rang: true })) : [] });
    await trial.p.waitForTimeout(220);
    return [await measure(trial.p), await measure(plain.p)];
  };
  for (const n of [4, 6]) {
    for (const [list, rung] of [[all.kinds, false], [all.kinds, true], [all.names, false], [all.names, true]]) {
      for (let i = 0; i < list.length; i += n) {
        const names = list.slice(i, i + n);
        while (names.length < n) names.push(list.find((x) => !names.includes(x)));
        const [mine, was] = await show(names, n, rung);
        mine.forEach((m, k) => {
          kinds.add(m.kind);
          if (m.over.length) bad.push(`${n} ${m.name}: ${m.over.join()}`);
          if (m.lines > was[k].lines) more.push(`${n} ${m.name}`);
          if (m.bell && !was[k].bell) rang.push(`${n} ${m.name}`);
        });
        if (SHOTS && list === all.kinds && i === 0 && !rung) await trial.p.screenshot({ path: `${SHOTS}/numbers-${width}x${height}-caps${n}.png` });
      }
    }
  }
  const tag = `${width} by ${height}`;
  chk(kinds.size === all.count && !bad.length, `${tag}: all ${all.count} kinds, four and six: the cap stands in the corner, over no drawing and no word`, `${kinds.size}; ${[...new Set(bad)].slice(0, 6).join(" | ")}`);
  chk(!more.length, `${tag}: no name takes a line more than without the trial`, [...new Set(more)].slice(0, 8).join(" | "));
  chk(!rang.length, `${tag}: no bell lies on a name that was clear of it`, [...new Set(rang)].slice(0, 8).join(" | "));
  chk(!trial.errors.length && !plain.errors.length, `${tag}: caps: no console errors`, [...trial.errors, ...plain.errors].join(" | "));
  await trial.ctx.close();
  await plain.ctx.close();
}

/* Without the query nothing of the trial is on the page. */
{
  const o = await open("", { width: 1440, height: 900 });
  const n = await o.p.evaluate(() => document.querySelectorAll(".gx-crew__cap, .gx-crew__pickrow, .gx-crew__tileclock, .gx-crew__face, .gx-crew--pick, .gx-crew [role=button], .gx-crew__hit, [data-gx-stay]").length);
  chk(n === 0, "with no query there is nothing of the trial", n);
  await o.ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
