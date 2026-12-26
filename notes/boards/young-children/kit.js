/* The kit for the young children's boards (plans/young-children.md): the
   theme, the voice, the notes, the light, the keyboard, and the drawings
   that every board shares. One global, FK. Every line is our own. */
"use strict";
const FK = (() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || root.hasAttribute("data-still");

  /* ---- theme, stillness, and how the places are painted, from the page of boards around this one ---- */
  const prefs = { voice: true, sound: true };
  function theme(t) { if (t === "dark" || t === "light") root.dataset.theme = t; }
  function paint(p) { root.dataset.paint = p === "full" ? "full" : "flat"; for (const s of document.querySelectorAll(".scene")) s.dataset.paint = root.dataset.paint; }
  const hash = location.hash;
  theme(hash.includes("dark") ? "dark" : hash.includes("light") ? "light" : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  root.dataset.paint = hash.includes("full") ? "full" : "flat";
  addEventListener("message", (e) => {
    const d = e.data || {};
    if (d.theme) theme(d.theme);
    if (d.paint) paint(d.paint);
    if ("still" in d) root.toggleAttribute("data-still", !!d.still);
    if ("voice" in d) prefs.voice = !!d.voice;
    if ("sound" in d) prefs.sound = !!d.sound;
  });
  /* A place made after the page loaded takes the paint the page has. */
  new MutationObserver(() => { for (const s of document.querySelectorAll(".scene:not([data-paint])")) s.dataset.paint = root.dataset.paint; }).observe(root, { childList: true, subtree: true });

  /* ---- sound: low notes that agree with each other, made here; never the only sign of anything ---- */
  const NOTES = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
  let ac = null;
  function note(hz, loud = .09, long = .9) {
    if (!prefs.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime, g = ac.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + long);
      g.connect(ac.destination);
      for (const [mult, type, amt] of [[1, "triangle", 1], [2, "sine", .35], [3.01, "sine", .12]]) {
        const o = ac.createOscillator(), og = ac.createGain();
        o.type = type; o.frequency.value = hz * mult; og.gain.value = amt; o.connect(og); og.connect(g); o.start(t); o.stop(t + long + .05);
      }
    } catch { /* no sound on this device: the picture still answers */ }
  }

  /* ---- the voice: the device's own, and only when it is needed ---- */
  function say(text) {
    if (!prefs.voice || !("speechSynthesis" in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = .85; speechSynthesis.speak(u); } catch { /* the hand and the light do its work */ }
  }
  const hush = () => { try { speechSynthesis.cancel(); } catch { /* nothing to stop */ } };

  /* ---- the light: it sits on the thing to look at ---- */
  let fly = null;
  function flyTo(el, dx = 0, dy = 0) {
    if (!el) return;
    if (!fly) { fly = document.createElement("div"); fly.className = "fly"; fly.setAttribute("aria-hidden", "true"); document.body.append(fly); }
    const r = el.getBoundingClientRect();
    fly.hidden = false;
    fly.style.transform = `translate(${r.left + r.width / 2 + dx}px,${r.top + r.height / 2 + dy}px)`;
  }
  const flyHide = () => { if (fly) fly.hidden = true; };

  /* ---- the keyboard, drawn; its keys can be pressed, for a screen without one ---- */
  const ROWS = [{ in: 0, keys: "qwertyuiop" }, { in: .35, keys: "asdfghjkl" }, { in: .9, keys: "zxcvbnm" }];
  const LEFT = new Set("qwertasdfgzxcvb");
  const HAND = `<svg class="hand" aria-hidden="true" viewBox="0 0 100 120"><path fill="var(--bg)" stroke="var(--fg)" stroke-width="6" stroke-linejoin="round" d="M26 16C26 4 44 4 44 16V48C46 40 60 41 61 50C64 44 77 46 77 55C81 51 92 54 92 64V84C92 104 80 116 60 116H48C36 116 30 110 24 100L8 74C3 64 14 57 21 65L26 71Z"/><path stroke="var(--fg)" stroke-width="5" stroke-linecap="round" d="M44 48V66M61 52V68M77 57V70"/></svg>`;
  /* board(el, { onPress(ch), space }) draws it and gives: cap(ch), light(ch or null, { hand }), near(ch). */
  function board(el, { onPress = () => {}, space = false } = {}) {
    el.classList.add("board");
    const rows = ROWS.map((r) => {
      const row = document.createElement("div");
      row.className = "row"; row.style.setProperty("--in", r.in);
      for (const ch of r.keys) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "cap"; b.dataset.ch = ch; b.textContent = ch.toUpperCase();
        if (ch === "f" || ch === "j") b.dataset.bump = "";
        b.addEventListener("click", () => onPress(ch));
        row.append(b);
      }
      return row;
    });
    if (space) {
      const row = document.createElement("div"), b = document.createElement("button");
      row.className = "row"; b.type = "button"; b.className = "cap cap--space"; b.dataset.ch = " "; b.setAttribute("aria-label", "Space");
      b.addEventListener("click", () => onPress(" ")); row.append(b); rows.push(row);
    }
    el.replaceChildren(...rows);
    const cap = (ch) => el.querySelector(`.cap[data-ch="${ch}"]`);
    function light(ch, { hand = true, fly: f = true } = {}) {
      for (const e of el.querySelectorAll(".cap")) {
        const now = ch != null && e.dataset.ch === ch;
        e.classList.toggle("is-lit", now);
        e.querySelector(".hand")?.remove();
        /* The hand comes from the side of the hand that should press. */
        if (now && hand) { e.insertAdjacentHTML("beforeend", HAND); if (LEFT.has(ch)) e.lastChild.classList.add("left"); }
      }
      if (ch != null && f && cap(ch)) flyTo(cap(ch), 0, -cap(ch).offsetHeight * .62);
    }
    function near(ch) { const c = cap(ch); if (!c) return; c.classList.add("is-near"); flyTo(c); setTimeout(() => c.classList.remove("is-near"), 500); }
    return { cap, light, near };
  }
  /* keys(fn) calls fn(ch, event) for a letter typed on a real keyboard; with { space: true }, for the long key too. */
  function keys(fn, { space = false } = {}) {
    addEventListener("keydown", (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.key.length !== 1 || (e.key === " " && !space)) return;
      if (e.target instanceof HTMLInputElement) return;
      e.preventDefault(); fn(e.key.toLowerCase(), e);
    });
  }
  /* fit(svg, [narrow, middle, wide]) shows the middle of a picture on a narrow screen, where everything that matters is drawn. */
  function fit(svg, boxes) {
    const set = () => svg.setAttribute("viewBox", innerWidth < 620 ? boxes[0] : innerWidth < 1000 ? boxes[1] : boxes[2]);
    set(); addEventListener("resize", set);
  }

  /* go(file) opens another board and carries the theme, the paint, and the direction with it. */
  function go(file) {
    if (!file) return;
    let [name, words = ""] = file.split("#");
    if (name === "path.html") name = "home.html";
    const h = location.hash, keep = [root.dataset.theme, root.dataset.paint === "full" ? "full" : "", h.includes("sky") ? "sky" : h.includes("story") ? "story" : "", words].filter(Boolean);
    location.href = `${name}#${keep.join("-")}`;
    /* The same file with another word: the address alone would not load it again. */
    if (location.pathname.endsWith(name)) location.reload();
  }
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href$=".html"],a[href*=".html#"]'); if (a && !/^[a-z]+:/i.test(a.getAttribute("href"))) { e.preventDefault(); go(a.getAttribute("href")); } });

  /* ---- the drawings ---- */
  const v = (n) => `var(--${n})`;
  const art = {
    v,
    /* Gradients for a place painted in full light. One set a page. */
    defs: () => `<defs>
      <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
      <radialGradient id="g-sun"><stop offset="0" style="stop-color:var(--sun)"/><stop offset=".34" style="stop-color:var(--sun)"/><stop offset=".36" style="stop-color:var(--sun);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--sun);stop-opacity:0"/></radialGradient>
      <radialGradient id="g-glow"><stop offset="0" style="stop-color:var(--warm);stop-opacity:.85"/><stop offset=".5" style="stop-color:var(--warm);stop-opacity:.3"/><stop offset="1" style="stop-color:var(--warm);stop-opacity:0"/></radialGradient>
      <linearGradient id="g-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky2);stop-opacity:0"/><stop offset="1" style="stop-color:var(--sky2);stop-opacity:.7"/></linearGradient>
      <linearGradient id="g-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--nearl)"/><stop offset="1" style="stop-color:var(--neard)"/></linearGradient>
      <linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--waterl)"/><stop offset="1" style="stop-color:var(--waterd)"/></linearGradient>
      <radialGradient id="g-vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#0a1030" stop-opacity="0"/><stop offset="1" stop-color="#0a1030" stop-opacity=".28"/></radialGradient></defs>`,
    sky(W, H, { sun = [118, 236], stars = 14 } = {}) {
      const st = Array.from({ length: stars }, (_, i) => `<circle${i % 4 === 0 ? ' class="star-t"' : ""} cx="${(37 + i * 83.7 + (i % 3) * 61) % W}" cy="${18 + (i * 53) % (H * .42)}" r="${i % 3 ? 2.4 : 3.6}" fill="${v("star")}" style="animation-delay:${(i * .37).toFixed(2)}s"/>`).join("");
      const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${v("cloudd")}" d="M-70 18a26 26 0 0122-38a38 38 0 0170-8a28 28 0 0138 30a20 20 0 01-6 30H-58a18 18 0 01-12-14z"/><path fill="${v("cloud")}" d="M-66 14a24 24 0 0122-34a36 36 0 0166-8a26 26 0 0136 26q-40 14-124 16z"/></g>`;
      return `<rect class="ff" width="${W}" height="${H}" fill="${v("sky")}"/><rect class="pf" width="${W}" height="${H}" fill="url(#g-sky)"/>${st}
        <circle class="ff" cx="${sun[0]}" cy="${sun[1]}" r="118" fill="${v("halo")}"/><circle class="ff" cx="${sun[0]}" cy="${sun[1]}" r="66" fill="${v("sun")}"/>
        <circle class="pf" cx="${sun[0]}" cy="${sun[1]}" r="190" fill="url(#g-sun)"/>
        ${cloud(W * .42, 70, .9)}${cloud(W * .8, 118, .7)}${cloud(W * .1, 60, .6)}`;
    },
    tree: (x, y = 0, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path fill="${v("trunk")}" d="M-18 430C-12 330-16 220-9 96H13C19 220 17 330 26 430Z"/><path fill="${v("trunkd")}" d="M4 96H13C19 220 17 330 26 430H10C8 330 7 220 4 96Z"/>
      <path fill="${v("trunkl")}" d="M-9 150c2 60 0 130-3 200h5c2-70 3-140 2-200z" opacity=".7"/>
      <path class="pf warms" fill="${v("warm")}" d="M8 110H13C19 220 17 330 26 430H19C14 330 13 220 8 110Z" opacity=".8"/>
      <circle fill="${v("leafd")}" cx="-56" cy="78" r="62"/><circle fill="${v("leafd")}" cx="48" cy="94" r="58"/><circle fill="${v("leaf")}" cx="-8" cy="30" r="74"/><circle fill="${v("leaf")}" cx="-78" cy="38" r="42"/>
      <circle fill="${v("leafl")}" cx="-30" cy="6" r="34"/><circle fill="${v("leafl")}" cx="-84" cy="26" r="18"/><circle fill="${v("leafd")}" cx="34" cy="14" r="30" opacity=".6"/><circle fill="${v("leafl")}" cx="30" cy="70" r="16" opacity=".8"/></g>`,
    pine: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-8" width="6" height="14" fill="${v("trunkd")}"/><path fill="${v("pined")}" d="M0-64L22-8H-22Z"/><path fill="${v("pine")}" d="M0-64L4-8H-22Z"/></g>`,
    tent: (x, y, s = 1) => `<g class="tent" transform="translate(${x} ${y}) scale(${s})"><circle class="lit" cx="2" cy="6" r="60" fill="${v("glow")}"/><path fill="${v("tentd")}" d="M-38 26L0-26L38 26Z"/><path fill="${v("tent")}" d="M-38 26L0-26L9 26Z"/><path fill="${v("capd")}" d="M-7 26L2-2L13 26Z"/><path class="lit" fill="${v("key")}" d="M-7 26L2-2L13 26Z"/><path d="M0-26V-44" stroke="${v("post")}" stroke-width="3"/><path fill="${v("red")}" d="M0-44l18 6l-18 6z"/></g>`,
    /* A lantern hangs from the point it is put at. Its letter stands on a pale round label. */
    lantern: (ch, { pool = 0 } = {}) => `<g class="hang"><g class="sway">
      ${pool ? `<ellipse class="pf pool" cy="${pool}" rx="110" ry="26" fill="url(#g-glow)"/>` : ""}
      <circle class="glow ff" cy="62" r="70"/><circle class="glow pf" cy="62" r="104" fill="url(#g-glow)" style="fill:url(#g-glow)"/>
      <rect x="-1.5" width="3" height="18" fill="${v("rope")}"/>
      <rect x="-17" y="16" width="34" height="10" rx="3" fill="${v("cap")}"/><rect x="-17" y="22" width="34" height="4" rx="2" fill="${v("capd")}"/>
      <ellipse class="body" cy="64" rx="40" ry="42"/><path class="rib" d="M20 28c19 16 19 56 0 72c11-21 11-51 0-72zM-20 28c-11 21-11 51 0 72c-19-16-19-56 0-72z"/>
      <circle cy="64" r="25" fill="#FFF7E2"/>
      <rect x="-17" y="102" width="34" height="9" rx="3" fill="${v("cap")}"/><rect x="-2" y="111" width="4" height="14" rx="2" fill="${v("red")}"/><circle cy="128" r="5" fill="${v("redd")}"/>
      ${ch ? `<text y="79" font-size="40" style="fill:#1B2340">${ch.toUpperCase()}</text>` : ""}<circle class="ring" cy="64" r="60"/></g></g>`,
    flower: (i, x, y) => `<g class="flower" data-at="${i}" transform="translate(${x} ${y})"><path d="M0 0V38" stroke="${v("stem")}" stroke-width="5" stroke-linecap="round"/><path fill="${v("stem")}" d="M0 26c10-12 20-10 24-4c-8 6-16 8-24 4zM0 32c-9-10-17-9-21-4c7 5 14 7 21 4z"/><circle r="5" cy="-2" fill="${v("stem")}"/>
      <g class="head">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="8.5" ry="15" cy="-14" transform="rotate(${a})" fill="${i % 2 ? v("red") : v("petal")}"/>`).join("")}<circle r="7.5" fill="${v("key")}"/><circle r="3.5" cx="-1.5" cy="-1.5" fill="#FFE58A"/></g></g>`,
    frog: (x, y, s = 1) => `<g class="frog" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="40" ry="10" fill="${v("stoned")}"/><ellipse cx="-2" cy="4" rx="38" ry="10" fill="${v("stone")}"/>
      <g class="body"><path fill="${v("frogd")}" d="M-26 2c-8-2-10-10-2-12l10 6zM26 2c8-2 10-10 2-12l-10 6z"/><ellipse cy="-10" rx="22" ry="15" fill="${v("frog")}"/><ellipse cy="-5" rx="15" ry="8" fill="${v("frogl")}"/>
      <circle cx="-11" cy="-24" r="8" fill="${v("frog")}"/><circle cx="11" cy="-24" r="8" fill="${v("frog")}"/><circle cx="-11" cy="-25" r="5" fill="#FFF7E2"/><circle cx="11" cy="-25" r="5" fill="#FFF7E2"/><circle cx="-10" cy="-25" r="2.4" fill="#1B2340"/><circle cx="12" cy="-25" r="2.4" fill="#1B2340"/>
      <rect class="lid" x="-17" y="-31" width="12" height="9" rx="4" fill="${v("frog")}"/><rect class="lid" x="5" y="-31" width="12" height="9" rx="4" fill="${v("frog")}"/>
      <path d="M-8-12q8 6 16 0" fill="none" stroke="${v("frogd")}" stroke-width="2.4" stroke-linecap="round"/></g></g>`,
    sparks: (pts) => pts.map(([x, y], i) => `<circle class="spark" cx="${x}" cy="${y}" r="5" fill="#FFE58A" style="animation-delay:${(i * .47).toFixed(2)}s"/>`).join(""),
    /* A sign: the keyboard, with the keys a stop teaches in brass. 76 wide, 34 high, about its middle. */
    plate(keysOn, s = 1) {
      const on = new Set(keysOn);
      return `<g transform="scale(${s})"><rect x="-46" y="-26" width="92" height="46" rx="8" fill="${v("plate")}"/>${ROWS.map((r, j) => [...r.keys].map((ch, i) => `<rect x="${(-37 + (r.in + i) * 7.6).toFixed(1)}" y="${-18 + j * 11}" width="6" height="8" rx="1.5" fill="${on.has(ch) ? v("key-edge") : v("dot")}"/>`).join("")).join("")}</g>`;
    },
    /* The place of a lesson of lanterns: a rope between two trees over a brook, with a camp far off. 1200 by 500. */
    lanternScene(letters) {
      const W = 1200, H = 500, n = letters.length;
      const rope = (t) => [(1 - t) ** 2 * 262 + 2 * t * (1 - t) * 600 + t * t * 938, (1 - t) ** 2 * 92 + 2 * t * (1 - t) * 176 + t * t * 92];
      const span = Math.min(.148, .74 / Math.max(1, n - 1)), first = .5 - span * (n - 1) / 2;
      const lans = letters.map((ch, i) => { const [x, y] = rope(first + i * span); return `<g class="lan" data-ch="${ch}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${art.lantern(ch, { pool: 446 - y })}</g>`; }).join("");
      const flowers = letters.map((_, i) => art.flower(i, 600 + (i - (n - 1) / 2) * 99 + (i % 2 ? 8 : -6), 452 + (i % 3) * 9)).join("");
      const tufts = [60, 180, 300, 455, 520, 700, 760, 905, 1010, 1130].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${448 + (i % 3) * 8}l-7-18l6 10l2-20l4 20l6-12l-5 20z"/>`).join("");
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="sc-t"><title id="sc-t">Paper lanterns on a rope between two trees, over a brook in a meadow. A frog sits on a stone. Far off, a camp.</title>${art.defs()}
        ${art.sky(W, H)}
        <path fill="${v("mtnd")}" d="M0 300L120 214L210 262L330 176L450 268L560 220L690 290L820 206L930 262L1050 190L1200 280V500H0Z"/><path fill="${v("mtn")}" d="M330 176L372 208L352 214L400 250L450 268L330 240L290 250L310 212Z" opacity=".7"/>
        <rect class="pf" y="160" width="${W}" height="190" fill="url(#g-haze)"/>
        <path fill="${v("far")}" d="M0 330Q200 262 420 320T820 304T1200 310V500H0Z"/>
        ${art.pine(318, 306, .7)}${art.pine(352, 312, .9)}${art.pine(384, 316, .6)}${art.pine(846, 300, .8)}${art.pine(880, 304, .6)}${art.pine(500, 322, .5)}
        ${art.tent(668, 300, .78)}
        <path fill="${v("mid")}" d="M0 380Q250 326 520 372T1000 360T1200 372V500H0Z"/><path fill="${v("midd")}" d="M0 398Q260 350 520 392T1000 384T1200 392V500H0Z" opacity=".6"/>
        <path class="ff" fill="${v("water")}" d="M640 352q40 22-14 44q-70 30-30 104h130q-52-58 4-96q58-36-40-54z"/><path class="pf" fill="url(#g-water)" d="M640 352q40 22-14 44q-70 30-30 104h130q-52-58 4-96q58-36-40-54z"/>
        <path d="M642 372q14 8-2 18M620 438q-10 22 4 44M690 420q-16 20-6 44" fill="none" stroke="${v("waterl")}" stroke-width="4" stroke-linecap="round"/>
        <path class="ff" fill="${v("near")}" d="M0 436Q300 404 590 432L560 500H0ZM726 430Q960 410 1200 420V500H740Q700 460 726 430Z"/><path class="pf" fill="url(#g-ground)" d="M0 436Q300 404 590 432L560 500H0ZM726 430Q960 410 1200 420V500H740Q700 460 726 430Z"/>
        <path fill="${v("neard")}" d="M0 478Q300 456 574 474L566 500H0ZM728 470Q960 458 1200 466V500H742Z"/>
        ${tufts}${art.frog(672, 446, .9)}
        ${art.tree(250)}${art.tree(950, 0, 1, true)}
        <path d="M262 92Q600 260 938 92" fill="none" stroke="${v("rope")}" stroke-width="4"/>
        <rect class="pf cools" width="${W}" height="${H}" fill="${v("shade")}"/>
        ${lans}${flowers}
        <ellipse class="pf warms" cx="600" cy="300" rx="560" ry="300" fill="url(#g-glow)" opacity=".5"/><rect class="pf" width="${W}" height="${H}" fill="url(#g-vig)"/>
        ${art.sparks([[380, 300], [470, 350], [560, 280], [650, 340], [740, 290], [830, 350], [430, 250], [690, 240], [900, 280], [320, 340]])}</svg>`;
    },
  };
  /* The frog is glad for a moment. */
  function glad(scene) { const f = scene.querySelector(".frog"); if (!f) return; f.classList.add("is-glad"); setTimeout(() => f.classList.remove("is-glad"), 420); }

  return { $, still, prefs, theme, paint, NOTES, note, say, hush, flyTo, flyHide, ROWS, LEFT, HAND, board, keys, fit, go, art, glad };
})();
