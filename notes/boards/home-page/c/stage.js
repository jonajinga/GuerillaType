/* Sketch C, "A minute round the site": six rooms, one stage, one line.
   The key's path only changes numbers and the next line's letters; the
   stage is drawn in animation frames. */
(function () {
  "use strict";
  var C = window.C, typer = C.typer;
  var $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), under = $("under"), rail = $("rail"), door = $("door"),
    stay = $("stay"), endBox = $("end"), say = $("say");
  var still = GTSketch.still;
  var themeNow = GTSketch.theme($("b-theme"));
  var here = document.currentScript.src.replace(/[^/]*$/, "");

  /* The first line of each room goes round; the others come with "Stay". */
  var ROOMS = [
    { name: "Test", link: "/practice/", says: "Open the typing test", lines: [
      "time and light make every day feel new", "small words in a row make a quick start", "we read a line and then we write it down"] },
    { name: "Lesson", link: "/lessons/", says: "Open the lessons", lines: [
      "a lass had a flask as dad had a salad", "a lad had a flag as a lass had a glass", "all dads ask; a sad lad adds a dash"] },
    /* J. M. Barrie, Peter and Wendy: the book's own first sentences. */
    { name: "Book", link: "/library/", says: "Open the library", lines: [
      "All children, except one, grow up.", "They soon know that they will grow up,", "and the way Wendy knew was this."] },
    { name: "Game", link: "/games/", says: "Open the games", lines: [
      "send a small light up over the roofs", "each word you type sends another one up"] },
    { name: "Race", link: "/practice/race/", says: "Open Typing Race", lines: [
      "the long road runs beside the warm sea", "take the next bend and keep the pace up"] },
    /* The Crow and the Pitcher, the site's own words (art/stories/crow.mjs). */
    { name: "Story", link: "/picture-stories/", says: "Open picture stories", lines: [
      "A crow flew far in the summer heat.", "She found a pitcher with a little water.", "Her beak could not reach so low.",
      "She dropped a pebble in. Then another.", "Pebble by pebble, the water rose.", "At last she drank her fill.", "Little by little does the work."] }
  ];

  var room = 0, lineNo = 0, ended = false, done = [false, false, false, false, false, false];
  var at = 0, right = 0, words = 0, t0 = 0, tk = 0, total = 0;
  var round = { chars: 0, hit: 0, ms: 0 };
  var last = { wpm: 0 };
  var leaving = null;            /* the finished room's last state */
  var pressed = [], launches = [];
  var fresh = false;             /* a new line: a habit's space is let go */
  var dirty = true, queued = false, endAt = 0;

  function text() { var l = ROOMS[room].lines; return l[lineNo % l.length]; }
  function ask() { dirty = true; if (!queued) { queued = true; requestAnimationFrame(frame); } }
  function snap() { return { room: room, at: at, right: right, words: words, line: lineNo, text: text(), t0: t0, tk: tk, done: at >= total && total > 0 }; }

  function setLine() {
    var t = text();
    typer.reset(t);
    at = 0; right = 0; words = 0; t0 = 0; total = t.length;
    say.textContent = t;
    ask();
  }

  function enter(n, keepStay) {
    room = n; lineNo = 0; ended = false; fresh = false; endAt = 0;
    if (!keepStay) stay.setAttribute("aria-pressed", "false");
    under.classList.remove("is-end");
    endBox.hidden = true;
    pressed = []; launches = [];
    door.textContent = ROOMS[n].says;
    door.setAttribute("href", ROOMS[n].link);
    mark();
    setLine();
  }

  function mark() {
    var b = rail.querySelectorAll("button");
    for (var i = 0; i < b.length; i++) {
      if (!ended && i === room) b[i].setAttribute("aria-current", "step"); else b[i].removeAttribute("aria-current");
      b[i].classList.toggle("is-done", done[i]);
    }
    rail.querySelector(".rail-now").textContent = ended ? "" : ROOMS[room].name;
  }

  function goRound() { done = done.map(function () { return false; }); round = { chars: 0, hit: 0, ms: 0 }; leaving = null; enter(0); }

  /* ---- what the typer tells ---- */
  C.start = function () { t0 = tk = performance.now(); fresh = false; };
  C.key = function (k) {
    var spans = typer.el.querySelectorAll(".gt-ch");
    at = k.index; right = 0; tk = performance.now();
    for (var i = 0; i < at; i++) if (spans[i].classList.contains("is-right")) right++;
    ask();
  };
  C.word = function () { words++; if (room === 3) launches.push(words - 1); };
  C.done = function () {
    var now = performance.now();
    var hit = typer.el.querySelectorAll(".gt-ch.is-right").length;
    var ms = Math.max(now - t0, 1);
    round.chars += total; round.hit += hit; round.ms += ms;
    at = total; right = hit;
    done[room] = true;
    leaving = snap();
    if (stay.getAttribute("aria-pressed") === "true") { lineNo++; mark(); setLine(); }
    else if (room < 5) enter(room + 1);
    else finish();
    fresh = true;
  };

  function finish() {
    ended = true;
    var minutes = round.ms / 60000;
    var wpm = round.chars ? Math.round(round.chars / 5 / minutes) : 0;
    var acc = round.chars ? Math.round(100 * round.hit / round.chars) : 100;
    last.wpm = wpm;
    $("result").textContent = wpm + " wpm \u00b7 " + acc + "% accuracy";
    mark();
    under.classList.add("is-end");
    endBox.hidden = false;
    /* Nothing is left to type, so the crow may land before the doors come. */
    endAt = performance.now() + (still() || !round.chars ? 0 : 1300);
    ask();
  }

  /* A space struck out of habit after a line is not the next line's first key. */
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); goRound(); return; }
    if (ended) return;
    if (e.key === " " && fresh && !/^(BUTTON|A)$/.test(document.activeElement.tagName)) { fresh = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key.length === 1) { pressed.push(e.key.toLowerCase()); ask(); }
  }, true);
  typer.el.addEventListener("input", function (e) {
    var f = e.target;
    if (fresh && f.value.charAt(0) === " ") { f.value = f.value.slice(1); fresh = false; }
    if (f.value) { pressed.push(f.value.slice(-1).toLowerCase()); ask(); }
  }, true);

  /* ---- the layers ---- */
  var layer = null, shownRoom = -1;   /* -1: nothing yet; 6: the doors */

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  function keyboard() {
    var rows = [["`1234567890-=", 0, [2]], ["qwertyuiop[]\\", 1.5, []], ["asdfghjkl;'", 1.75, [2.25]], ["zxcvbnm,./", 2.25, [2.75]]];
    var out = "";
    function key(x, y, w, ch) {
      var home = ch && "asdfjkl;".indexOf(ch) >= 0;
      out += '<g class="k' + (home ? " home" : "") + '"' + (ch ? ' data-k="' + (ch === '"' ? "&quot;" : ch) + '"' : "") + ">" +
        '<rect class="side" x="' + (x + .05) + '" y="' + (y + .14) + '" width="' + (w - .1) + '" height=".84" rx=".14"/><g class="top">' +
        '<rect class="cap" x="' + (x + .05) + '" y="' + (y + .04) + '" width="' + (w - .1) + '" height=".82" rx=".14"/>' +
        (ch && ch !== " " ? '<text x="' + (x + w / 2) + '" y="' + (y + .59) + '">' + ch.toUpperCase() + "</text>" : "") +
        (ch === "f" || ch === "j" ? '<path class="bump" d="M' + (x + .37) + " " + (y + .74) + 'h.26"/>' : "") +
        "</g></g>";
    }
    rows.forEach(function (r, y) {
      var x = 0;
      if (y === 1) { key(0, y, 1.5, ""); x = 1.5; }
      if (y === 2) { key(0, y, 1.75, ""); x = 1.75; }
      if (y === 3) { key(0, y, 2.25, ""); x = 2.25; }
      Array.from(r[0]).forEach(function (ch) { var w = ch === "\\" ? 1.5 : 1; key(x, y, w, ch); x += w; });
      if (15 - x > .1) key(x, y, 15 - x, "");
    });
    [[0, 1.25], [1.25, 1.25], [2.5, 1.25], [10, 1.25], [11.25, 1.25], [12.5, 1.25], [13.75, 1.25]].forEach(function (k) { key(k[0], 4, k[1], ""); });
    key(3.75, 4, 6.25, " ");
    return '<svg class="kbd" data-lit viewBox="-.05 -.15 15.1 5.3" role="img" aria-label="Keyboard">' + out + "</svg>";
  }

  var crow = null;
  function loadCrow() {
    if (!crow) crow = Promise.all([import(here + "crow.js"), import(here + "shape.js")]).then(function (m) {
      var style = document.createElement("style");
      style.textContent = m[0].scene.css;
      document.head.appendChild(style);
      return { story: m[0].story, scene: m[0].scene, shape: m[1] };
    });
    return crow;
  }
  var uid = 0;
  function drawStory(host, words, box) {
    var api = { words: words, svg: null };
    loadCrow().then(function (c) {
      if (!host.isConnected) return;
      var r = host.getBoundingClientRect();
      var b = box || (r.width / r.height >= 1.35 ? "wide" : "narrow");
      host.innerHTML = c.shape.draw(c.scene, c.shape.stateAt(c.story, api.words).set, { box: b, uid: "c" + (++uid) });
      api.svg = host.firstElementChild;
      api.svg.classList.add("is-still");
      api.show = function (n) {
        api.words = n;
        var set = c.shape.stateAt(c.story, n).set, s = api.svg;
        s.classList.toggle("is-live", !still());
        s.classList.toggle("is-still", still());
        for (var k in set) if (s.dataset[k] !== String(set[k])) s.dataset[k] = set[k];
      };
    });
    return api;
  }
  function theme() { if (themeNow() === "dark") stage.setAttribute("data-theme", "dark"); else stage.removeAttribute("data-theme"); }
  theme();
  document.addEventListener("gt-theme", theme);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);

  /* Each maker returns { node, draw(state, now) -> wants another frame }. */
  var MAKE = [
    function test(node) {
      if (!node) node = el("div", "layer layer--test", '<div class="speed"><div class="speed__n"><span>0</span><small>wpm</small></div><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><line class="base" x1="0" y1="20" x2="100" y2="20" vector-effect="non-scaling-stroke"/><polyline class="run" points="" vector-effect="non-scaling-stroke"/></svg></div>');
      var num = node.querySelector(".speed__n span"), path = node.querySelector(".run");
      var pts = [], told = 0, on = -1, seen = 0;
      /* The line's height is the fastest so far, and never less than 60 wpm. */
      function plot() {
        var top = pts.reduce(function (m, p) { return Math.max(m, p[1]); }, 60) * 1.05;
        path.setAttribute("points", pts.map(function (p) { return p[0].toFixed(1) + "," + (20 - p[1] / top * 20).toFixed(1); }).join(" "));
      }
      return { node: node, draw: function (s, now) {
        if (on !== s.line || !s.at) {
          on = s.line; pts = []; told = 0; seen = 0; path.setAttribute("points", "");
          num.textContent = "0";
          if (!s.at) return false;
        }
        /* Reckoned at the last key, so the figure never moves by itself. A
           speed needs a few keys before it means anything. */
        var wpm = s.right < 2 ? 0 : Math.round(s.right / 5 / (Math.max(s.tk - s.t0, 1000) / 60000));
        if (s.at !== seen) {
          seen = s.at;
          pts.push([100 * s.at / s.text.length, wpm]);
          plot();
        }
        /* At most four changes a second. */
        if (num.textContent === String(wpm)) return false;
        if (now - told >= 250 || s.done) { told = now; num.textContent = String(wpm); return false; }
        return true;
      } };
    },
    function lesson() {
      var node = el("div", "layer", keyboard()), keys = {}, downs = [], next = null;
      node.querySelectorAll("[data-k]").forEach(function (g) { keys[g.getAttribute("data-k")] = g; });
      return { node: node, draw: function (s, now) {
        pressed.splice(0).forEach(function (c) { var g = keys[c]; if (g) { g.classList.add("down"); downs.push([g, now + 120]); } });
        downs = downs.filter(function (d) { if (now < d[1]) return true; d[0].classList.remove("down"); return false; });
        var g = s.done ? null : keys[s.text.charAt(s.at).toLowerCase()] || null;
        if (g !== next) { if (next) next.classList.remove("next"); if (g) g.classList.add("next"); next = g; }
        return downs.length > 0;
      } };
    },
    function book() {
      var node = el("div", "layer", '<div class="page" data-lit><img src="' + here + 'peter-and-wendy.webp" alt="Cover of Peter and Wendy"><div class="page__body"><p class="page__title">Peter and Wendy</p><p class="page__by">J. M. Barrie</p><p class="page__text"></p></div></div>');
      var p = node.querySelector(".page__text"), shown = "", spans = [];
      return { node: node, draw: function (s) {
        if (shown !== s.text) {
          shown = s.text; p.textContent = ""; spans = [];
          Array.from(s.text).forEach(function (c) { var x = document.createElement("span"); x.textContent = c; p.appendChild(x); spans.push(x); });
        }
        spans.forEach(function (x, i) { x.classList.toggle("in", i < s.at); });
        return false;
      } };
    },
    function game() {
      var node = el("div", "layer", '<img class="fill" src="' + here + 'skyline-dusk.webp" alt="A town\'s roofs at dusk"><canvas class="fill" aria-hidden="true"></canvas>');
      var cv = node.querySelector("canvas"), g = cv.getContext("2d");
      var wait = [], up = [], blooms = [], begun = -1e9, n = 0;
      var COLORS = ["#F2C14E", "#F08A65", "#7FD0C4", "#E7A6C8", "#C9DE84"];
      /* Places in the sky, as shares of the stage, so blooms do not heap up. */
      var SPOTS = [[.28, .26], [.68, .2], [.48, .34], [.82, .33], [.16, .17], [.58, .15], [.38, .2], [.74, .42]];
      function size() {
        var r = node.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
        if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
        g.setTransform(d, 0, 0, d, 0, 0);
        return r;
      }
      function sparks(sp, col, w) {
        var out = [];
        for (var i = 0; i < 40; i++) {
          var a = i / 40 * Math.PI * 2 + (i % 3) * .07, v = w * (i % 2 ? .095 : .14) * (.85 + ((i * 7) % 10) / 33);
          out.push([Math.cos(a) * v, Math.sin(a) * v]);
        }
        return { x: sp[0], y: sp[1], col: col, out: out };
      }
      function paintBloom(b, age, r) {
        var spread = .16 + .84 * (1 - Math.pow(1 - Math.min(age / 1.1, 1), 2.4)), fade = Math.max(0, 1 - age / 1.5);
        g.fillStyle = b.col; g.strokeStyle = b.col; g.lineWidth = 1.4; g.lineCap = "round";
        b.out.forEach(function (o) {
          var x = b.x * r.width + o[0] * spread, y = b.y * r.height + o[1] * spread + age * age * r.height * .035;
          g.globalAlpha = fade * .55; g.beginPath(); g.moveTo(x - o[0] * .16, y - o[1] * .16); g.lineTo(x, y); g.stroke();
          g.globalAlpha = Math.min(1, fade * 1.3); g.beginPath(); g.arc(x, y, Math.max(1.5, r.width * .0042), 0, 7); g.fill();
        });
        g.globalAlpha = 1;
      }
      return { node: node, draw: function (s, now) {
        var r = size();
        if (!r.width) return true;
        launches.splice(0).forEach(function () { wait.push(n++); });
        g.clearRect(0, 0, r.width, r.height);
        if (still()) {
          wait.splice(0).forEach(function (i) { blooms.push(sparks(SPOTS[i % 8], COLORS[i % 5], r.width)); });
          blooms.forEach(function (b) { paintBloom(b, .55, r); });
          return false;
        }
        /* No more than two begin in any second: the rest wait. */
        if (wait.length && now - begun >= 520) { begun = now; var i = wait.shift(); up.push({ i: i, t: now }); }
        up = up.filter(function (u) {
          var k = (now - u.t) / 700, sp = SPOTS[u.i % 8];
          if (k >= 1) { var b = sparks(sp, COLORS[u.i % 5], r.width); b.t = now; blooms.push(b); return false; }
          var e = 1 - (1 - k) * (1 - k), x = sp[0] * r.width, y = r.height * (.82 - (.82 - sp[1]) * e);
          var tail = g.createLinearGradient(x, y, x, y + 26);
          tail.addColorStop(0, "#F5D58A"); tail.addColorStop(1, "rgba(245,213,138,0)");
          g.fillStyle = tail; g.fillRect(x - 1.25, y, 2.5, 26);
          return true;
        });
        blooms = blooms.filter(function (b) { var age = (now - b.t) / 1000; if (age > 1.5) return false; paintBloom(b, age, r); return true; });
        return wait.length + up.length + blooms.length > 0;
      } };
    },
    function race() {
      var node = el("div", "layer", '<img class="fill" src="' + here + 'race-coast.webp" alt="A coast road by the sea"><div class="track" role="img" aria-label="Your runner and a rival at 45 wpm"><div class="track__line"></div><div class="marker marker--rival"></div><div class="marker marker--you"><svg aria-hidden="true"><use href="#gm"/></svg></div></div>');
      var track = node.querySelector(".track"), you = node.querySelector(".marker--you"), rival = node.querySelector(".marker--rival");
      var from = 0, gone = 0;
      return { node: node, draw: function (s, now) {
        var run = track.clientWidth - 44;
        if (!s.at) { from = 0; gone = 0; } else if (!from) from = s.t0;
        /* 45 wpm is 3.75 letters a second. */
        /* With reduced motion no frames run on their own, so the rival
           is stepped by the typist's own keys. */
        if (from) gone = Math.min(1, (now - from) / 1000 * 3.75 / s.text.length);
        you.style.transform = "translateX(" + run * s.right / s.text.length + "px)";
        rival.style.transform = "translateX(" + run * gone + "px)";
        return !still() && !!from && gone < 1 && !s.done;
      } };
    },
    function story() {
      var node = el("div", "layer", '<div class="story" role="img" aria-label="A crow flies to a tall pitcher"></div>');
      var api = null, line = -1;
      return { node: node, draw: function (s) {
        /* The story's beats count words over all its lines. */
        var lines = ROOMS[5].lines, before = 0;
        for (var i = 0; i < s.line % lines.length; i++) before += lines[i].split(" ").length;
        var n = before + s.words;
        if (!api) api = drawStory(node.firstChild, n);
        api.words = n;
        if (api.show) api.show(n);
        return false;
      } };
    }
  ];

  function doors() {
    var node = el("div", "layer"), box = el("div", "doors");
    var D = [["Typing test", "/practice/", '<span class="door__num">' + last.wpm + "<small>wpm</small></span>"],
      ["Lessons", "/lessons/", keyboard()],
      ["Library", "/library/", '<img class="book" src="' + here + 'peter-and-wendy.webp" alt="">'],
      ["Games", "/games/", '<img src="' + here + 'skyline-dusk.webp" alt="">'],
      ["Typing Race", "/practice/race/", '<img src="' + here + 'race-coast.webp" alt="">'],
      ["Picture stories", "/picture-stories/", '<div class="story"></div>']];
    D.forEach(function (d) {
      var a = el("a", "door", '<span class="door__pic" aria-hidden="true">' + d[2] + "</span><span>" + d[0] + "</span>");
      a.href = d[1];
      box.appendChild(a);
    });
    node.appendChild(box);
    return { node: node, draw: function () {
      var h = box.querySelector(".story");
      if (h && !h.dataset.on) { h.dataset.on = "1"; drawStory(h, 33, "cover"); }
      return false;
    } };
  }

  function swap(next) {
    var old = layer;
    layer = next;
    if (!old) return;
    if (old.node === next.node) return;
    old.node.style.pointerEvents = "none";
    old.node.setAttribute("aria-hidden", "true");
    if (still()) { stage.appendChild(next.node); old.node.remove(); return; }
    next.node.classList.add("is-new");
    stage.appendChild(next.node);
    next.node.getBoundingClientRect();
    next.node.classList.remove("is-new");
    setTimeout(function () { old.node.remove(); }, 320);
  }

  var firstNode = stage.querySelector("[data-first]");
  layer = MAKE[0](firstNode); shownRoom = 0;

  function frame(now) {
    queued = false;
    var more = false;
    /* The finished room shows its last key before it leaves. */
    if (leaving) { if (layer && shownRoom === leaving.room) layer.draw(leaving, now); leaving = null; }
    var want = ended ? (now >= endAt ? 6 : 5) : room;
    if (want !== shownRoom) {
      /* Jumping may leave old keys behind. */
      if (want !== 1) pressed = [];
      swap(want === 6 ? doors() : MAKE[want]());
      shownRoom = want;
    }
    if (ended && want !== 6) more = true;
    else more = layer.draw(snap(), now) || more;
    dirty = false;
    if (more && !queued) { queued = true; requestAnimationFrame(frame); }
  }

  /* ---- buttons ---- */
  /* A press keeps the field's focus, so a phone's keys stay up. */
  [rail, $("under")].forEach(function (p) {
    p.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) e.preventDefault(); });
  });
  function jump(n) {
    if (shownRoom === n) { swapSame(n); }
    enter(n);
  }
  /* Jumping to the room you are in starts its picture afresh too. */
  function swapSame() { shownRoom = -1; }
  rail.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    jump(+b.getAttribute("data-room"));
    if (e.detail) b.blur();
  });
  stay.addEventListener("click", function (e) {
    stay.setAttribute("aria-pressed", String(stay.getAttribute("aria-pressed") !== "true"));
    if (e.detail) stay.blur();
  });
  function phone() { if (matchMedia("(pointer: coarse)").matches) typer.focus(); }
  $("again").addEventListener("click", function () { this.blur(); goRound(); phone(); });
  $("back").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" });
    this.blur();
    typer.focus();
  });
  document.querySelectorAll("[data-jump]").forEach(function (b) {
    b.addEventListener("click", function () { b.blur(); jump(+b.getAttribute("data-jump")); window.scrollTo(0, 0); });
  });
  $("b-end").addEventListener("click", function () { this.blur(); done = done.map(function () { return true; }); leaving = null; finish(); window.scrollTo(0, 0); });
  $("b-over").addEventListener("click", function () { this.blur(); goRound(); window.scrollTo(0, 0); });
  $("b-acc").addEventListener("click", function () {
    var off = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", String(off));
    this.textContent = off ? "Accounts off: on" : "Accounts off";
    document.querySelectorAll("[data-accounts]").forEach(function (e) { e.hidden = off; });
    document.querySelector("[data-word-count]").textContent = String(GTSketch.words());
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a) return;
    e.preventDefault();
    $("b-link").textContent = a.getAttribute("href");
  });

  /* After the first frame: the crow's drawing, so it is there when asked. */
  requestAnimationFrame(function () { setTimeout(loadCrow, 200); });

  /* Keys struck before this script ran are already on the line. */
  total = text().length;
  if (typer.el.classList.contains("is-going")) {
    t0 = tk = performance.now();
    var early = typer.el.querySelectorAll(".gt-ch");
    early.forEach(function (c) { if (c.classList.contains("is-right")) { right++; at++; } else if (c.classList.contains("is-wrong")) at++; });
  }
  ask();
})();
