/* Keep the Fire, design boards: the playable stage (plans/keep-the-fire.md,
   sections 3 to 5). A sketch, kept out of the build: its rules are a
   short loop made to show the drawing, the light, three new creatures
   and the sounds, not the game's own balance. Three waves, the Elder in
   the third, dawn, and round again.

   The three new creatures, each with a way of typing of its own:
     owl      one wrong key in its word and it veers away to come round
              again, so it asks for a clean word
     fox      a word in two halves: at the half it springs to another
              side, and has to be found again
     firefly  never harms the fire, and is gone in ten seconds; its word
              widens the light for a while, so it is a choice */
(function () {
  const K = window.KTF, TAU = Math.PI * 2;
  const WORDS = ("ash oak elm fir dew fog log moss fern pine bark root leaf wind rain star moon path hill pond reed twig seed nest wing glow dusk cold warm dark mist calm wild deer hare wren lark song hush turn keep hold burn coal heat damp soft slow east west tall deep near sky sun ice mud bud bee ant web den dry wet low hum " +
    "ember flame smoke spark cedar birch maple alder hazel thorn brook creek ridge stone shade night light frost cloud quiet still watch guard tinder kindle hollow meadow forest branch timber shadow winter autumn spring summer lantern thicket bramble feather whisper evening morning horizon journey shelter blanket crackle glimmer flicker " +
    "campfire moonlight starlight woodsmoke firewood clearing evergreen mountain midnight twilight footpath hillside riverbank waterfall wilderness stillness nightfall daybreak kindling woodland treeline overnight firelight snowdrift").split(" ");
  const ELDERS = ["bark over bone", "cold moss rising", "pines bow down", "old wood remembers", "quiet heavy steps"];
  const KINDS = {
    moth: { len: [3, 4], cross: 9.5, takes: 1 }, beetle: { len: [5, 7], cross: 13.5, takes: 1 }, boar: { len: [8, 10], cross: 19, takes: 2 },
    owl: { len: [4, 5], cross: 8.5, takes: 1 }, fox: { len: [3, 4], cross: 12, takes: 1 }, firefly: { len: [5, 6], cross: 0, takes: 0 },
    gnats: { len: [1, 1], cross: 15, takes: 1 }, elder: { len: [12, 24], cross: 26, takes: 3 },
  };
  const SAYS = { moth: "A moth", beetle: "A beetle", boar: "A boar", owl: "An owl", fox: "A fox", firefly: "A firefly", elder: "The Elder" };

  function start(root) {
    const $ = (s) => root.querySelector(s);
    const canvas = $("canvas"), input = $("[data-play='line']"), titleEl = $("[data-play='title']"), hud = (k, v) => { const e = $(`[data-hud='${k}']`); if (e && e.textContent !== v) e.textContent = v; };
    let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, palette = "five", pace = 50, auto = true, narrow = false;
    const scene = K.createScene(canvas, { palette, reduced });
    const s = { t: 0, logs: 5, score: 0, combo: 0, light: 0.45, creatures: [], phase: "wave", wave: 1, waveT: 0, flares: 1, flareAt: 0, weather: "", dawn: 0, glow: 0 };
    let target = null, id = 0, credit = 4, gnatsIn = 9, wait = 0, elderDue = false, titleLeft = 0, slipped = false;
    let crackle = 2, hum = 0, cricket = 3, beat = 0, stepT = 0, bird = 2, typeIn = 0.8, look = 0;
    const rand = Math.random, pickOf = (a) => a[Math.floor(rand() * a.length)];
    const title = (text, ms = 2200) => { titleEl.textContent = text; titleEl.classList.add("is-on"); titleLeft = ms; };
    const cross = () => Math.pow(40 / pace, 0.6);
    const taken = (ch) => (ch === "f" && s.flares > 0) || s.creatures.some((c) => (c.gnats ? c.gnats.includes(ch) : c.text[0] === ch));
    function word(kind) {
      const [a, b] = KINDS[kind].len, pool = WORDS.filter((x) => x.length >= a && x.length <= b && !taken(x[0]));
      return pool.length ? pickOf(pool) : null;
    }
    function angle() {
      let best = 0, far = -1;
      for (let i = 0; i < 9; i++) { const a = rand() * TAU, near = s.creatures.reduce((d, c) => Math.min(d, Math.abs(Math.atan2(Math.sin(a - c.at), Math.cos(a - c.at)))), Math.PI), sc = near * (0.7 + rand() * 0.6); if (sc > far) { far = sc; best = a; } }
      return best;
    }
    function add(kind, text, p = 1.06) {
      const level = 1 + (s.wave - 1) * 0.16;
      const c = { id: ++id, kind, text, done: 0, p, at: angle(), seed: rand() * 100, speed: KINDS[kind].cross ? level * (0.92 + rand() * 0.16) / (KINDS[kind].cross * cross()) : 0, born: s.t, target: false };
      s.creatures.push(c); return c;
    }
    function come(kind) {
      if (kind === "gnats") {
        const free = [..."aeiosdhjklnrtuwcgmp"].filter((c) => !taken(c)); if (free.length < 4) return;
        const kinds = []; while (kinds.length < 3) { const c = pickOf(free); if (!kinds.includes(c)) kinds.push(c); }
        const c = add("gnats", "", 1); c.gnats = Array.from({ length: narrow ? 4 : 6 }, (_, i) => kinds[i % 3]); return c;
      }
      const text = kind === "elder" ? pickOf(ELDERS.filter((x) => !taken(x[0]))) : word(kind);
      if (!text) return null;
      const c = add(kind, text);
      if (kind === "firefly") { c.p = 0.7; c.leave = s.t + 10; }
      if (kind === "owl") K.sound("owlCome", { pan: Math.cos(c.at) * 0.6 });
      if (kind === "fox") K.sound("foxCome", { pan: Math.cos(c.at) * 0.6 });
      if (kind === "elder") { K.sound("elder"); title("The Elder comes"); }
      if (kind === "firefly") title("A firefly", 1500);
      return c;
    }
    function choose() {
      const r = rand(), fly = s.creatures.some((c) => c.kind === "firefly");
      if (!fly && r < 0.07) return "firefly";
      return r < 0.22 ? "owl" : r < 0.37 ? "fox" : r < 0.47 && s.wave > 1 ? "boar" : r < 0.75 ? "moth" : "beetle";
    }
    function gone(c, late = 0) {
      s.creatures.splice(s.creatures.indexOf(c), 1);
      if (target === c) target = null;
      const n = c.gnats ? 1 : c.text.replace(/ /g, "").length, mult = s.combo >= 20 ? 3 : s.combo >= 10 ? 2 : s.combo >= 5 ? 1.5 : 1;
      s.score += Math.round(n * 10 * mult * (pace / 40) + (c.kind === "elder" ? 500 : 0));
      scene.scatter(c, late);
      K.sound(c.kind === "elder" ? "elderGone" : c.kind, { pan: Math.cos(c.at) * 0.6 * Math.min(1, c.p + 0.2) });
    }
    function finish(c) {
      if (c.kind === "fox" && !c.leapt) {
        /* The half: it springs to another side with the rest of its word. */
        const q = scene.place(c); scene.pop(q.x, q.y);
        c.leapt = true; c.at += 1.9 + rand() * 1.2; c.p = Math.min(0.95, c.p + 0.14); c.done = 0; c.target = false; c._px = c._py = null; target = null;
        c.text = word("fox") || "den"; K.sound("foxLeap", { pan: Math.cos(c.at) * 0.6 });
        return;
      }
      const was = s.combo; s.combo++;
      if ((was < 5 && s.combo >= 5) || (was < 10 && s.combo >= 10) || (was < 20 && s.combo >= 20)) { K.sound("streak"); title(s.combo >= 20 ? "Streak: three times" : s.combo >= 10 ? "Streak: double" : "Streak: half again", 1300); }
      if (c.kind === "firefly") { s.glow = s.t + 10; title("The light widens", 1500); }
      gone(c);
    }
    function slip() {
      slipped = true; s.combo = 0; scene.miss(target); K.sound("slip");
      if (target && target.kind === "owl") {
        /* The owl veers away and comes round again. */
        const c = target; c.p = Math.min(1, c.p + 0.24); c.at += 0.9; c.done = 0; c.target = false; c._px = c._py = null; target = null;
        K.sound("owlVeer", { pan: Math.cos(c.at) * 0.6 });
      }
    }
    function key(ch) {
      if (s.phase !== "wave") return;
      slipped = false;
      if (s.flareAt) {
        if (ch !== "flare"[s.flareAt]) return slip();
        s.flareAt++; scene.key(null); K.sound("key", { step: s.flareAt });
        if (s.flareAt === 5) { s.flareAt = 0; s.flares--; scene.flare(); K.sound("flare"); for (const c of s.creatures.filter((x) => x.p <= s.light + 0.12 && x.kind !== "firefly")) { if (c.kind === "elder") c.p = Math.min(1, s.light + 0.3); else gone(c, 0.25 * c.p); } }
        return;
      }
      let c = target;
      if (!c) {
        c = s.creatures.find((x) => !x.gnats && x.p <= 1 && x.text[x.done] === ch);
        if (!c) {
          if (ch === "f" && s.flares > 0) { s.flareAt = 1; scene.key(null); K.sound("key"); return; }
          let popped = 0;
          for (const g of s.creatures.filter((x) => x.gnats)) {
            const at = scene.gnatPlaces(g), left = [];
            g.gnats.forEach((x, i) => { if (x === ch) { popped++; scene.pop(at[i][0], at[i][1]); } else left.push(x); });
            g.gnats = left; if (!left.length) s.creatures.splice(s.creatures.indexOf(g), 1);
          }
          if (!popped) { if (ch !== " ") slip(); return; }
          s.score += popped * 10; K.sound("gnat", { step: Math.min(6, popped - 1) }); scene.key(null); return;
        }
        target = c; c.target = true;
      }
      if (c.text[c.done] !== ch) return slip();
      c.done++; scene.key(c); K.sound("key", { step: Math.min(10, c.done - 1), pan: Math.cos(c.at) * 0.4 });
      if (c.done >= c.text.length) finish(c);
      else if (c.kind === "elder" && c.text[c.done - 1] === " ") { c.p = Math.min(1, c.p + 0.07); K.sound("elderWord"); }
    }
    function letGo() { if (target) { target.done = 0; target.target = false; } target = null; s.flareAt = 0; slipped = false; }
    function again() { Object.assign(s, { logs: 5, score: 0, combo: 0, creatures: [], phase: "wave", wave: 1, waveT: 0, flares: 1, flareAt: 0, dawn: 0, glow: 0 }); target = null; credit = 4; gnatsIn = 9; elderDue = false; title("Wave 1 of 3"); }

    /* The scripted typist: the most urgent creature, at the chosen speed,
       with a look between words and one wrong key in 25. */
    function typist(dt) {
      typeIn -= dt; if (typeIn > 0 || s.phase !== "wave") return;
      const gap = (12 / pace) * (0.75 + rand() * 0.5);
      if (!target && !s.flareAt) {
        if (look <= 0) { look = 1; typeIn = 0.25 + 12 / pace; return; }
        look = 0;
        const near = s.creatures.filter((c) => c.p <= s.light && c.kind !== "firefly").length;
        if (s.flares > 0 && near >= 3) { key("f"); typeIn = gap; return; }
        const c = s.creatures.filter((x) => x.p <= 1).sort((a, b) => (a.kind === "firefly" ? 9 : a.p / (a.speed || 1)) - (b.kind === "firefly" ? 9 : b.p / (b.speed || 1)))[0];
        if (!c) { typeIn = 0.1; return; }
        key(c.gnats ? c.gnats[0] : c.text[c.done]); typeIn = gap; return;
      }
      if (rand() < 1 / 25) { key("q"); typeIn = gap * 1.6; return; }
      key(s.flareAt ? "flare"[s.flareAt] : target.text[target.done]); typeIn = gap;
    }

    function step(dt) {
      s.t += dt;
      const wide = s.glow > s.t ? 0.56 : 0.45; if (wide !== s.light) s.light = wide;
      if (titleLeft > 0 && (titleLeft -= dt * 1000) <= 0) titleEl.classList.remove("is-on");
      if (s.phase === "out" || s.phase === "dawn" || s.phase === "rest") {
        if (s.phase === "dawn" && (bird -= dt) <= 0) { bird = 0.7 + rand() * 1.6; K.sound("bird", { pan: rand() * 1.6 - 0.8, soft: 0.8 }); }
        if ((wait -= dt) <= 0) { if (s.phase === "rest") { s.phase = "wave"; s.wave++; s.waveT = 0; credit = 5; title(s.wave === 3 ? "The last wave" : `Wave ${s.wave} of 3`); elderDue = s.wave === 3; } else again(); }
        return;
      }
      if (auto) typist(dt);
      s.waveT += dt;
      const at = s.waveT / 34, walkers = s.creatures.filter((c) => !c.gnats && c.kind !== "elder").length, most = narrow ? 3 : 6;
      s.dawn = s.wave === 3 ? Math.min(0.55, at * 0.55) : 0;
      if (at < 1) {
        credit = Math.min(22, credit + dt * (pace * 5 / 60) * (0.74 + 0.08 * s.wave));
        if (walkers < most && (credit >= 6 || walkers < 1)) { const kind = choose(), c = come(kind); if (c) credit -= kind === "firefly" ? 2 : c.text.length + 2; }
        if ((gnatsIn -= dt) <= 0 && !s.creatures.some((c) => c.gnats)) { come("gnats"); gnatsIn = 13 + rand() * 5; }
        if (elderDue && at > 0.5 && come("elder")) elderDue = false;
      }
      for (const c of s.creatures.slice()) {
        if (c.kind === "firefly") { c.at += dt * 0.32; c.p += Math.sin(s.t * 1.3 + c.seed) * dt * 0.05; if (s.t > c.leave) { c.p += dt * 0.5; if (c.p > 1.05) { s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null; } } continue; }
        if (c.kind === "owl") c.at += dt * 0.42 * Math.min(1, c.p * 1.6);
        c.p -= c.speed * (c.p <= s.light ? 0.75 : 1) * dt;
        if (c.p > 0) continue;
        s.creatures.splice(s.creatures.indexOf(c), 1); if (target === c) target = null;
        s.logs = Math.max(0, s.logs - KINDS[c.kind].takes); s.combo = 0;
        for (const x of s.creatures) if (x.p <= s.light && x.kind !== "firefly") x.p += 0.3;
        scene.lost(); K.sound("logLost");
        if (!s.logs) { s.phase = "out"; wait = 4.5; s.creatures.length = 0; target = null; title("The fire is out", 4000); K.sound("out"); return; }
        if (s.logs === 1) title("One log left", 1800);
      }
      if (at >= 1 && !s.creatures.some((c) => c.kind !== "firefly") && !elderDue) {
        if (s.wave >= 3) { s.phase = "dawn"; wait = 7; s.creatures.length = 0; title("Dawn", 5000); K.sound("dawn"); }
        else { s.phase = "rest"; wait = 3.2; s.logs = Math.min(5, s.logs + 1); title("The fire burns up", 2600); K.sound("restIn"); }
      }
      /* The bed. */
      const elder = s.creatures.find((c) => c.kind === "elder");
      if (s.logs && (crackle -= dt) <= 0) { crackle = (2.4 + rand() * 4) * (s.logs > 3 ? 0.7 : 1); K.sound("crackle", { soft: 0.5 }); }
      if (s.logs && (hum -= dt) <= 0) { hum = 0.33; K.sound("hum", { soft: 0.35 + 0.1 * s.logs }); if (s.logs === 1) K.sound("wind", { soft: 0.6 }); }
      if (!elder && s.logs > 1 && (cricket -= dt) <= 0) { cricket = 1.6 + rand() * 3.4; K.sound("cricket", { pan: rand() * 1.8 - 0.9, soft: 0.5 + rand() * 0.5, step: rand() < 0.5 ? 0 : -2 }); }
      if (s.logs === 1 && (beat -= dt) <= 0) { beat = 2; K.sound("low"); }
      if (elder && (stepT -= dt) <= 0) { stepT = 1.1; K.sound("elderStep", { soft: 1.1 - elder.p * 0.7, pan: Math.cos(elder.at) * 0.5 }); }
      if (s.wave === 3 && at > 0.6 && (bird -= dt) <= 0) { bird = 2 + rand() * 4; K.sound("bird", { pan: rand() * 1.6 - 0.8, soft: 0.6 }); }
    }

    function paint() {
      hud("wave", `${s.wave} of 3`); hud("logs", String(s.logs)); hud("score", s.score.toLocaleString("en-US"));
      hud("streak", s.combo >= 5 ? `${s.combo}, ${s.combo >= 20 ? "three times" : s.combo >= 10 ? "double" : "half again"}` : String(s.combo));
      const c = target, text = s.flareAt ? "flare" : c ? c.text : "", at = s.flareAt || (c ? c.done : 0);
      const want = text ? `${text.slice(0, at)}|${text.slice(at)}` : "";
      if (input.dataset.shown !== want) { input.dataset.shown = want; input.placeholder = text ? `${text.slice(0, at)} \u2502 ${text.slice(at)}` : auto ? "Type here to take over" : "Type a word you see"; }
      input.toggleAttribute("data-bad", slipped);
      const fl = $("[data-play='flare']"); if (fl) fl.textContent = s.flares > 0 ? `flare${s.flares > 1 ? " x" + s.flares : ""}` : "";
    }

    /* ---- the page around it ---- */
    function fit() {
      const r = canvas.getBoundingClientRect(); narrow = r.width < 560;
      scene.resize(r.width, r.height);
      const cs = getComputedStyle(root);
      scene.set({ plate: { bg: cs.getPropertyValue("--bg-0").trim() || "#fff", fg: cs.getPropertyValue("--fg-0").trim() || "#111", dim: cs.getPropertyValue("--fg-2").trim() || "#555" } });
    }
    new ResizeObserver(fit).observe(canvas); fit();
    let last = 0, seen = true, shown = true;
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(root);
    document.addEventListener("visibilitychange", () => { shown = !document.hidden; });
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      if (!seen || !shown) return;
      step(dt); scene.step(dt, s); scene.draw(s); paint();
    }
    requestAnimationFrame(frame);
    title("Wave 1 of 3");

    input.addEventListener("input", () => {
      const v = input.value.toLowerCase(); input.value = "";
      if (!v) return;
      if (auto) { auto = false; sync(); letGo(); }
      for (const ch of v) if (/^[a-z ]$/.test(ch)) key(ch);
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "Backspace") { e.preventDefault(); letGo(); } });
    canvas.addEventListener("click", () => input.focus());
    const sync = () => {
      root.querySelectorAll("[data-set]").forEach((b) => {
        const [k, v] = b.dataset.set.split(":"), cur = { palette, pace: String(pace), motion: reduced ? "off" : "on", sound: K.sounding() ? "on" : "off", auto: auto ? "on" : "off", shell: root.dataset.theme, weather: s.weather || "still" }[k];
        b.setAttribute("aria-pressed", String(cur === v));
      });
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-set],[data-do]"); if (!b) return;
      if (b.dataset.do) {
        const what = b.dataset.do;
        if (what === "low") { s.logs = 1; title("One log left", 1800); }
        if (what === "elder" && s.phase === "wave") come("elder");
        if (what === "dawn") { s.phase = "dawn"; wait = 7; s.creatures.length = 0; target = null; title("Dawn", 5000); K.sound("dawn"); }
        if (what === "out") { s.logs = 0; s.phase = "out"; wait = 4.5; s.creatures.length = 0; target = null; title("The fire is out", 4000); K.sound("out"); }
        if (what === "firefly" && s.phase === "wave") come("firefly");
        if (what === "owl" && s.phase === "wave") come("owl");
        if (what === "fox" && s.phase === "wave") come("fox");
        return;
      }
      const [k, v] = b.dataset.set.split(":");
      if (k === "palette") { palette = v; scene.set({ palette }); }
      if (k === "pace") pace = Number(v);
      if (k === "motion") { reduced = v === "off"; scene.set({ reduced }); }
      if (k === "sound") K.soundOn(v === "on");
      if (k === "auto") { auto = v === "on"; letGo(); if (!auto) input.focus(); }
      if (k === "shell") { root.dataset.theme = v; fit(); }
      if (k === "weather") s.weather = v === "still" ? "" : v;
      sync();
    });
    sync();
    window.KTF.play = { state: s, key, scene };
  }
  window.KTF = Object.assign(window.KTF || {}, { startPlay: start, SAYS });
})();
