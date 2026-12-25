/* The welcome page: the village, the six rooms, the shelf, the states and
   the board strip. The text and its first key are wired by the small script
   in the page itself, before this one arrives. A key's path here only
   changes numbers and posts a message; every picture is drawn in a frame or
   off the page's thread. */
(function () {
  "use strict";
  var W = window.W, typer = W.typer, root = document.documentElement, body = document.body;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var here = document.currentScript.src.replace(/[^/]*$/, "");
  var themeNow = GTSketch.theme($("b-theme"));
  var say = $("say"), stage = $("stage"), typerEl = $("typer"), foot = $("foot"), pause = $("pause");
  var result = $("result"), again = $("again"), sayit = $("sayit");

  function has(s) { return (" " + (root.getAttribute("data-state") || "") + " ").indexOf(" " + s + " ") >= 0; }
  function still() { return has("motion-off") || GTSketch.still(); }
  var touch = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);

  /* ---- the words ---- */
  var LINES = [W.FIRST,
    "the sun goes down behind the hills while you type this short line",
    "snow lies on every roof and the windows wait for your next word"];
  var lineAt = 0;

  /* ---- the village ---- */
  var scene = null, queued = [], paused = false, ready = false, seen = true;
  /* The picture's name says the hour it shows, as the painter turns it. */
  var HOURS = ["A snow village in the late afternoon", "A snow village at sunset", "A snow village at dusk", "A snow village at night"], hourNow = 0;
  function hour(a) {
    var n = a[0] === "reset" ? 0 : a[0] === "finish" || a[0] === "night" ? 3 : a[0] === "progress" ? (a[3] >= 0.62 ? 2 : a[3] >= 0.3 ? 1 : 0) : hourNow;
    if (n !== hourNow) { hourNow = n; $("art").setAttribute("aria-label", HOURS[n]); }
  }
  function send() { var a = Array.prototype.slice.call(arguments); hour(a); if (scene) scene(a); else queued.push(a); }
  function size() { send("size", stage.clientWidth, stage.clientHeight, window.devicePixelRatio || 1); }
  function begin(post) {
    scene = post;
    var later = queued.splice(0);
    send("reduced", still());
    if (stage.clientWidth) size();
    later.forEach(function (a) { post(a); });
  }
  function onStats(s) { W.sceneStats = s; }
  function canvasFor(id) { var c = document.createElement("canvas"); c.id = id; c.setAttribute("aria-hidden", "true"); var old = $(id); old.parentNode.replaceChild(c, old); return c; }
  function onPage() {
    W.sceneWhere = "page";
    var out = canvasFor("cv-scene"), fx = canvasFor("cv-fx");
    import(here + "place.js").then(function (m) {
      var p = m.createPlace({ out: out, fx: fx, canvas: function () { return document.createElement("canvas"); }, onStats: onStats });
      begin(function (a) { p[a[0]].apply(p, a.slice(1)); });
      ready = true; pauseShown();
    });
  }
  function startScene() {
    if (scene || W.sceneAsked || has("returning")) return;
    W.sceneAsked = true; W.sceneAskedAt = performance.now();
    var cv = $("cv-scene");
    if (!window.Worker || !window.OffscreenCanvas || !cv.transferControlToOffscreen || /noworker/.test(location.search)) return onPage();
    var failed = false;
    function fail() { if (failed) return; failed = true; scene = null; onPage(); }
    try {
      var wk = new Worker(here + "scene-worker.js", { type: "module" });
      wk.onerror = fail;
      wk.onmessage = function (e) {
        if (e.data[0] === "ready") { ready = true; pauseShown(); }
        else if (e.data[0] === "failed") { console.warn(e.data[1]); wk.terminate(); fail(); }
        else if (e.data[0] === "stats") onStats(e.data[1]);
      };
      var a = cv.transferControlToOffscreen(), b = $("cv-fx").transferControlToOffscreen();
      wk.postMessage(["init", a, b], [a, b]);
      W.sceneWhere = "worker";
      begin(function (m) { wk.postMessage(m); });
    } catch (e) { fail(); }
  }
  function sceneSeen() {
    send("visible", seen && !document.hidden && !has("returning") && (room === null || room === "game"));
  }
  function pauseShown() {
    /* Only where something moves by itself. */
    pause.hidden = !(ready && !still() && (room === null || room === "game" || room === "race" || room === "story" || room === "child"));
  }

  /* ---- the rooms ---- */
  var ROOMS = {
    learn: { stage: "lesson", href: "/lessons/", says: "Open the lessons", lines: ["a lass had a flask as dad had a salad", "a lad had a flag as a lass had a glass", "all dads ask; a sad lad adds a dash"] },
    faster: { stage: "speed", href: "/practice/", says: "Open the typing test", lines: ["time and light make every day feel new", "small words in a row make a quick start", "we read a line and then we write it down"] },
    /* J. M. Barrie, Peter and Wendy: the book's own first sentences. */
    book: { stage: "book", href: "/library/", says: "Open the library", lit: true, lines: ["All children, except one, grow up.", "They soon know that they will grow up,", "and the way Wendy knew was this."] },
    game: { stage: "night", href: "/games/", says: "Open the games", lines: ["send a small light up over the roofs", "each word you type sends another one up"] },
    race: { stage: "race", href: "/race/", says: "Start a race", lines: ["the long road runs beside the far hills", "take the next bend and keep the pace up"] },
    /* The Crow and the Pitcher, the site's own words (art/stories/crow.mjs). */
    story: { stage: "story", href: "/picture-stories/", says: "Open picture stories", lit: true, lines: ["A crow flew far in the summer heat.", "She found a pitcher with a little water.", "Her beak could not reach so low.", "She dropped a pebble in. Then another.", "Pebble by pebble, the water rose.", "At last she drank her fill.", "Little by little does the work."] }
  };
  ROOMS.child = { stage: "story", href: "/first-keys/", says: "Open First keys", lit: true, lines: ROOMS.story.lines };
  ROOMS["class"] = { stage: "lesson", href: "/classes/", says: "Open classes", lines: ROOMS.learn.lines };
  var BOOK = { title: "Peter and Wendy", author: "J. M. Barrie", cover: "w/img/cover-peter.webp", lines: ROOMS.book.lines };

  var room = null, roomLine = 0, book = BOOK, layer = null;
  var at = 0, right = 0, words = 0, count = 0, t0 = 0, tk = 0, pressed = [], fresh = false, idleTimer = 0;
  var dirty = false;

  function roomText() { var l = room === "book" ? book.lines : ROOMS[room].lines; return l[roomLine % l.length]; }
  function current() { return has("returning") ? W.RET : room === null ? LINES[lineAt % LINES.length] : roomText(); }
  function snap() { var t = current(); return { at: at, right: right, words: words, line: roomLine, text: t, t0: t0, tk: tk, done: at >= t.length }; }

  /* A line longer than its box is set a little smaller: nothing is cut off
     and nothing below moves. */
  function fit() {
    say.style.removeProperty("--fit");
    var line = typerEl.querySelector(".gt-line");
    line.style.maxWidth = line.style.margin = "";
    if (has("returning") || !say.clientHeight) return;
    for (var k = 0.95; line.offsetHeight > say.clientHeight + 1 && k > 0.45; k -= 0.05) say.style.setProperty("--fit", k.toFixed(2));
    /* The rows are evened out, so that no word is left alone on the last. */
    var tall = line.offsetHeight, lo = line.offsetWidth * 0.4, hi = line.offsetWidth;
    line.style.margin = "0 auto";
    for (var i = 0; i < 7; i++) { var mid = (lo + hi) / 2; line.style.maxWidth = mid + "px"; if (line.offsetHeight > tall) lo = mid; else hi = mid; }
    line.style.maxWidth = Math.ceil(hi) + 1 + "px";
  }
  /* One place says what has happened; another, a wrong key. */
  var status = $("status"), nudge = $("nudge"), telling = 0, nudged = -1e9;
  var NAMES = { " ": "space", ",": "comma", ".": "period", ";": "semicolon", ":": "colon", "'": "apostrophe", "-": "hyphen" };
  function hush() { clearTimeout(telling); status.textContent = ""; }
  function tellRoom(id) {
    var name = document.querySelector('[data-door="' + id + '"] .door__label').textContent;
    hush(); telling = setTimeout(function () { status.textContent = name; }, 100);
  }
  function wrongKey(i) {
    var now = performance.now();
    if (now - nudged < 1000) return;
    nudged = now;
    var c = sayit.textContent.charAt(i);
    nudge.textContent = "";
    setTimeout(function () { nudge.textContent = "Expected " + (NAMES[c] || c); }, 50);
  }
  function setText(text, cap, lit) {
    hush(); nudge.textContent = "";
    if (document.activeElement === again) typer.focus();
    typer.reset(text);
    typerEl.classList.toggle("is-cap", !!cap && !has("returning"));
    typerEl.toggleAttribute("data-lit", true);
    say.classList.remove("is-result");
    result.hidden = true;
    at = 0; right = 0; words = 0; t0 = 0; count = text.split(" ").length;
    sayit.textContent = text;
    fit();
  }
  function quiet() { clearTimeout(idleTimer); body.classList.remove("going"); }
  function tag(id) {
    all(".door__tag").forEach(function (t) { t.hidden = true; });
    all(".door").forEach(function (d) { d.removeAttribute("aria-describedby"); });
    if (!id) return;
    var t = document.querySelector('[data-door="' + id + '"] .door__tag');
    if (t) { t.hidden = false; t.closest(".door").setAttribute("aria-describedby", "suggested"); }
  }
  function pressedDoor() { all(".door").forEach(function (d) { if (d.tagName === "BUTTON") d.setAttribute("aria-pressed", String(d.getAttribute("data-door") === room)); }); }

  var last = null;
  function village() {
    last = null; fresh = false; tag(null); quiet();
    setText(LINES[lineAt % LINES.length], true);
  }
  function leaveRoom() {
    room = null; if (layer) { layer.node.remove(); layer = null; }
    stage.classList.remove("has-book"); $("art").removeAttribute("aria-hidden");
    foot.classList.remove("in-room");
    $("room-link").hidden = true; $("back-village").hidden = true;
    pressedDoor();
  }
  function enter(id, bk) {
    var was = room;
    room = id; roomLine = 0; last = null; fresh = false; pressed = [];
    if (id === "book") book = bk || BOOK;
    quiet(); tag(null); pressedDoor();
    foot.classList.add("in-room");
    var a = $("room-link");
    a.textContent = ROOMS[id].says; a.href = ROOMS[id].href; a.hidden = false;
    a.toggleAttribute("data-accounts", id === "class" || id === "race");
    $("back-village").hidden = false;
    if (layer) { layer.node.remove(); layer = null; }
    stage.classList.toggle("has-book", id === "book");
    if (ROOMS[id].stage === "night") $("art").removeAttribute("aria-hidden"); else $("art").setAttribute("aria-hidden", "true");
    setText(roomText(), false);
    tellRoom(id);
    if (ROOMS[id].stage === "night") send("night", count);
    else {
      if (was === null || was === "game") send("reset", 0);
      layer = STAGES[ROOMS[id].stage]();
      layer.node.classList.add("room");
      stage.insertBefore(layer.node, pause);
      layer.draw(snap(), performance.now());
    }
    sceneSeen(); pauseShown(); ask();
  }
  function back() {
    if (room === null) return;
    var was = room;
    leaveRoom(); sceneSeen(); send("reset", 500); village(); tellRoom(was); pauseShown();
  }

  /* ---- what the typer tells ---- */
  W.start = function () { t0 = tk = performance.now(); fresh = false; startScene(); };
  W.key = function (k) {
    at = k.index; tk = performance.now();
    var spans = typerEl.getElementsByClassName("is-right"); right = spans.length;
    if (!body.classList.contains("going")) body.classList.add("going");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(quiet, 3000);
    if (!k.right) wrongKey(k.index - 1);
    if (has("returning")) return;
    if (room === null) { if (!k.done) send("progress", words, count, k.index / k.total); }
    else { send("key"); ask(); }
  };
  W.word = function () { words++; if (room === "game") send("rocket"); };
  W.done = function (r) {
    fresh = true; last = r;
    if (room !== null) {
      /* The room shows the line it has, then the next one comes at once. */
      if (layer) layer.draw(snap(), performance.now());
      roomLine++;
      setText(roomText(), false);
      ask();
      return;
    }
    quiet(); show(r);
    /* Focus stays where it is. Keys typed with nothing focused leave it on
       the page itself, so the field takes it, and Tab goes on to the button. */
    setTimeout(function () {
      if (document.activeElement && document.activeElement !== body) return;
      typer.focus(); typerEl.classList.remove("kb-ring");
    }, 0);
    if (!has("returning")) { send("finish", count, true); }
  };
  function show(r) {
    $("wpm").textContent = r.wpm; $("acc").textContent = r.accuracy + "%";
    again.textContent = has("returning") ? "Next test" : "Type another line";
    say.classList.add("is-result"); result.hidden = false;
    status.textContent = r.wpm + " wpm, " + r.accuracy + "% accuracy";
    typerEl.classList.remove("is-cap");
    if (has("returning")) return;
    var race = !has("accounts-off") && !has("child");
    var quicker = has("class") && !has("accounts-off") ? "class" : "faster";
    tag(r.accuracy < 92 ? "learn" : r.wpm >= 60 ? (race ? "race" : "game") : quicker);
  }
  again.addEventListener("click", function (e) {
    /* A mouse or a finger lets go of the button; a key moves to the words. */
    if (e.detail) again.blur(); else typer.focus();
    if (has("returning")) { setText(W.RET, false); if (touch) typer.focus(); return; }
    lineAt++; fresh = false;
    village(); send("reset", 900);
    if (touch) typer.focus();
  });

  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (room !== null) { var d = document.querySelector('[data-door="' + room + '"]'); back(); if (e.target.closest && e.target.closest(".door,#foot") && d) d.focus(); }
      else if (!has("returning")) { village(); send("reset", 500); }
      else setText(W.RET, false);
      return;
    }
    /* A space struck out of habit after a line is not the next line's first key. */
    if (e.key === " " && fresh && !/^(BUTTON|A)$/.test(document.activeElement.tagName)) { fresh = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key.length === 1) pressed.push(e.key.toLowerCase());
  }, true);
  typerEl.addEventListener("input", function (e) {
    var f = e.target;
    if (fresh && f.value.charAt(0) === " ") { f.value = f.value.slice(1); fresh = false; }
    if (f.value) pressed.push(f.value.slice(-1).toLowerCase());
  }, true);
  function used() { body.classList.add("touched"); }
  typerEl.addEventListener("focusin", used);
  typerEl.addEventListener("pointerdown", used);

  /* The ring is drawn only when a key has moved the focus to the words. */
  var byKeys = false;
  window.addEventListener("keydown", function (e) {
    if (e.key === "Tab" || ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("button,a"))) byKeys = true;
  }, true);
  window.addEventListener("pointerdown", function () { byKeys = false; typerEl.classList.remove("kb-ring"); }, true);
  typerEl.addEventListener("focusin", function (e) { typerEl.classList.toggle("kb-ring", byKeys && e.target.matches(":focus-visible")); });
  typerEl.addEventListener("focusout", function () { typerEl.classList.remove("kb-ring"); });

  /* ---- the stages ---- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function ask() { if (!dirty) { dirty = true; requestAnimationFrame(frame); } }
  function frame(now) {
    dirty = false;
    var more = layer ? layer.draw(snap(), now) : false;
    pressed = layer ? pressed : [];
    if (more) ask();
  }

  function keyboard() {
    var rows = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"], lead = [0, 1.5, 1.75, 2.25], out = "";
    function key(x, y, w, ch) {
      var home = ch && "asdfjkl;".indexOf(ch) >= 0;
      out += '<g class="k' + (home ? " home" : "") + '"' + (ch ? ' data-k="' + ch + '"' : "") + ">" +
        '<rect class="side" x="' + (x + .05) + '" y="' + (y + .14) + '" width="' + (w - .1) + '" height=".84" rx=".14"/><g class="top">' +
        '<rect class="cap" x="' + (x + .05) + '" y="' + (y + .04) + '" width="' + (w - .1) + '" height=".82" rx=".14"/>' +
        (ch && ch !== " " ? '<text x="' + (x + w / 2) + '" y="' + (y + .59) + '">' + ch.toUpperCase() + "</text>" : "") +
        (ch === "f" || ch === "j" ? '<path class="bump" d="M' + (x + .37) + " " + (y + .74) + 'h.26"/>' : "") +
        "</g></g>";
    }
    rows.forEach(function (r, y) {
      var x = 0;
      if (lead[y]) { key(0, y, lead[y], ""); x = lead[y]; }
      Array.from(r).forEach(function (ch) { var w = ch === "\\" ? 1.5 : 1; key(x, y, w, ch); x += w; });
      if (15 - x > .1) key(x, y, 15 - x, "");
    });
    [0, 1.25, 2.5, 10, 11.25, 12.5, 13.75].forEach(function (x) { key(x, 4, 1.25, ""); });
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

  var STAGES = {
    speed: function () {
      var node = el("div", "speed-room", '<div class="speed"><div class="speed__n"><span>0</span> <small>wpm</small></div><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><line class="base" x1="0" y1="20" x2="100" y2="20" vector-effect="non-scaling-stroke"/><polyline class="run" points="" vector-effect="non-scaling-stroke"/></svg></div>');
      var num = node.querySelector(".speed__n span"), path = node.querySelector(".run"), pts = [], told = 0, on = -1, was = 0;
      function plot() {
        var top = pts.reduce(function (m, p) { return Math.max(m, p[1]); }, 60) * 1.05;
        path.setAttribute("points", pts.map(function (p) { return p[0].toFixed(1) + "," + (20 - p[1] / top * 20).toFixed(1); }).join(" "));
      }
      return { node: node, draw: function (s, now) {
        if (on !== s.line) { on = s.line; if (s.at) { pts = []; was = 0; } }
        /* The last line's figure stays until the next line's first key. */
        if (!s.at) return false;
        if (s.at < was) { pts = []; }
        var wpm = s.right < 2 ? 0 : Math.round(s.right / 5 / (Math.max(s.tk - s.t0, 1000) / 60000));
        if (s.at !== was) { if (was === 0) pts = []; was = s.at; pts.push([100 * s.at / s.text.length, wpm]); plot(); }
        /* At most four changes a second. */
        if (num.textContent === String(wpm)) return false;
        if (now - told >= 250 || s.done) { told = now; num.textContent = String(wpm); return false; }
        return true;
      } };
    },
    lesson: function () {
      var node = el("div", "lesson-room", keyboard()), keys = {}, downs = [], next = null;
      node.querySelectorAll("[data-k]").forEach(function (g) { keys[g.getAttribute("data-k")] = g; });
      return { node: node, draw: function (s, now) {
        pressed.splice(0).forEach(function (c) { var g = keys[c]; if (g) { g.classList.add("down"); downs.push([g, now + 120]); } });
        downs = downs.filter(function (d) { if (now < d[1]) return true; d[0].classList.remove("down"); return false; });
        var g = s.done ? null : keys[s.text.charAt(s.at).toLowerCase()] || null;
        if (g !== next) { if (next) next.classList.remove("next"); if (g) g.classList.add("next"); next = g; }
        return downs.length > 0;
      } };
    },
    book: function () {
      var node = el("div", "book-room", '<div class="page" data-lit><img alt=""><div class="page__body"><p class="page__title"></p><p class="page__by"></p><p class="page__text"></p></div></div>');
      var img = node.querySelector("img"), p = node.querySelector(".page__text");
      img.src = book.cover; img.alt = "Cover of " + book.title;
      node.querySelector(".page__title").textContent = book.title;
      node.querySelector(".page__by").textContent = book.author;
      return { node: node, draw: function (s) {
        /* The book's page: the sentence whole, in full ink. */
        if (p.textContent !== s.text) { p.textContent = s.text; p.classList.toggle("is-long", s.text.length > 80); }
        return false;
      } };
    },
    race: function () {
      var node = el("div", "race-room", '<img class="fill" src="w/img/race-wide.webp" alt="Two cars on a road through the mountains"><div class="track" role="img" aria-label="Your marker and a rival at 45 wpm"><div class="track__line"></div><div class="marker marker--rival"></div><div class="marker marker--you"><svg aria-hidden="true" viewBox="0 0 512 512"><use href="#mark"/></svg></div></div>');
      var track = node.querySelector(".track"), you = node.querySelector(".marker--you"), rival = node.querySelector(".marker--rival");
      var from = 0, gone = 0, was = 0;
      return { node: node, draw: function (s, now) {
        var run = track.clientWidth - 32;
        if (!s.at) { from = 0; was = 0; return false; }
        if (!from) { from = s.t0; gone = 0; was = now; }
        /* 45 wpm is 3.75 letters a second. Still or paused, the rival is
           stepped by the typist's own keys. */
        var self = !still() && !paused;
        if (self) gone = Math.min(1, gone + (now - (was || now)) / 1000 * 3.75 / s.text.length);
        else gone = Math.min(1, (now - from) / 1000 * 3.75 / s.text.length);
        was = now;
        you.style.transform = "translateX(" + run * s.right / s.text.length + "px)";
        rival.style.transform = "translateX(" + run * gone + "px)";
        return self && gone < 1 && !s.done;
      } };
    },
    story: function () {
      var node = el("div", "story-room", '<div class="story" role="img" aria-label="A crow flies to a tall pitcher"></div>');
      var host = node.firstChild, svg = null, c = null, n = 0, told = -1;
      /* The room's sky and ground run on past the drawing's own edges. */
      function put() {
        if (!c || !host.isConnected || !host.clientHeight) return;
        var ratio = host.clientWidth / host.clientHeight;
        host.innerHTML = c.shape.draw(c.scene, c.shape.stateAt(c.story, n).set, { box: "wide", uid: "c" + (++uid) });
        svg = host.firstElementChild;
        /* A narrow box holds the pitcher and the crow. */
        if (ratio < 1.6) svg.setAttribute("viewBox", "140 84 " + Math.round(630 * ratio) + " 630");
        svg.classList.add("is-still");
        told = n;
      }
      loadCrow().then(function (m) { c = m; put(); theme(); });
      return { node: node, draw: function (s) {
        var lines = ROOMS.story.lines, before = 0;
        for (var i = 0; i < s.line % lines.length; i++) before += lines[i].split(" ").length;
        n = before + s.words;
        if (!svg) return false;
        if (n !== told) {
          told = n;
          var set = c.shape.stateAt(c.story, n).set, moving = !still() && !paused;
          svg.classList.toggle("is-live", moving);
          svg.classList.toggle("is-still", !moving);
          for (var k in set) if (svg.dataset[k] !== String(set[k])) svg.dataset[k] = set[k];
        }
        return false;
      } };
    }
  };
  function theme() { if (themeNow() === "dark") stage.setAttribute("data-theme", "dark"); else stage.removeAttribute("data-theme"); }
  theme();
  document.addEventListener("gt-theme", theme);
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);

  /* ---- doors, pause, back ---- */
  /* A press keeps a phone's keys up if they are up. */
  [document.querySelector(".doors"), foot, pause].forEach(function (p) {
    p.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) e.preventDefault(); });
  });
  document.querySelector(".doors").addEventListener("click", function (e) {
    var b = e.target.closest("button.door");
    if (!b) return;
    enter(b.getAttribute("data-door"));
    /* By keyboard the focus goes to the text, so that Space types. */
    if (!e.detail) typer.focus(); else b.blur();
    typer.el.classList.toggle("has-focus", false);
  });
  $("back-village").addEventListener("click", function (e) {
    var d = document.querySelector('[data-door="' + room + '"]');
    if (e.detail) this.blur(); back();
    if (!e.detail && d) d.focus();
  });
  pause.addEventListener("click", function (e) {
    paused = !paused; send("pause", paused);
    pause.setAttribute("aria-label", paused ? "Play the scene" : "Pause the scene");
    $("i-pause").toggleAttribute("hidden", paused); $("i-play").toggleAttribute("hidden", !paused);
    var svg = stage.querySelector(".story svg");
    if (svg && paused) { svg.classList.remove("is-live"); svg.classList.add("is-still"); }
    if (e.detail) pause.blur(); ask();
  });

  /* ---- the shelf ---- */
  var shelf = $("shelf"), prev = $("prev"), next = $("next");
  all("#shelf a.book").forEach(function (a) {
    var b = document.createElement("button");
    b.type = "button"; b.className = a.className;
    Array.prototype.slice.call(a.attributes).forEach(function (x) { if (x.name !== "href") b.setAttribute(x.name, x.value); });
    while (a.firstChild) b.appendChild(a.firstChild);
    a.replaceWith(b);
  });
  shelf.addEventListener("click", function (e) {
    var b = e.target.closest(".book");
    if (!b) return;
    if (e.detail) b.blur();
    enter("book", { title: b.getAttribute("data-title"), author: b.getAttribute("data-author"), cover: b.querySelector("img").getAttribute("src"), lines: [b.getAttribute("data-text")] });
    scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" });
    typer.focus();
    if (!touch && e.detail) document.activeElement.blur();
  });
  function arrows() {
    prev.disabled = shelf.scrollLeft < 4;
    next.disabled = shelf.scrollLeft > shelf.scrollWidth - shelf.clientWidth - 4;
  }
  function slide(d) { shelf.scrollBy({ left: d * (shelf.clientWidth + 16), behavior: still() ? "auto" : "smooth" }); }
  prev.addEventListener("click", function () { slide(-1); });
  next.addEventListener("click", function () { slide(1); });
  shelf.addEventListener("scroll", arrows, { passive: true });

  $("totext").addEventListener("click", function (e) {
    if (e.detail) this.blur();
    scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" });
    typer.focus();
    if (!touch && e.detail) document.activeElement.blur();
  });

  /* Keys go to the text only while it is on the screen. */
  new IntersectionObserver(function (es) { GTSketch.typer.active = es[es.length - 1].intersectionRatio > 0.3 ? typer : null; }, { threshold: [0, 0.3, 0.6] }).observe(say);
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sceneSeen(); }).observe(stage);
  document.addEventListener("visibilitychange", sceneSeen);
  var resizing = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizing);
    resizing = setTimeout(function () {
      /* A phone's address bar changes the height a little: leave it be. */
      if (stage.clientWidth && (stage.clientWidth !== W.sw || Math.abs(stage.clientHeight - W.sh) > 60)) { W.sw = stage.clientWidth; W.sh = stage.clientHeight; size(); }
      fit(); arrows();
    }, 200);
  });

  /* ---- states and the board ---- */
  /* The words a person sees, each different string once: names said only to
     a screen reader, literature, and this strip are left out. */
  function tally() {
    var seen = {}, n = 0, walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), node;
    while ((node = walk.nextNode())) {
      var p = node.parentElement, s = node.nodeValue.replace(/\s+/g, " ").trim();
      if (!s || seen[s] || p.closest("[data-lit],[data-board],[hidden],.gt-line,.sr-only,svg,script,style,noscript")) continue;
      if (!p.getClientRects().length || getComputedStyle(p).visibility === "hidden" || p.offsetWidth === 1) continue;
      seen[s] = 1;
      n += s.split(" ").filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length;
    }
    document.querySelector("[data-word-count]").textContent = n;
  }
  window.addEventListener("load", function () { setTimeout(tally, 50); });
  var STATES = ["returning", "child", "accounts-off", "motion-off", "line", "class"];
  function apply(changed) {
    var off = has("accounts-off"), child = has("child"), cls = has("class") && !off, ret = has("returning");
    all("[data-accounts]").forEach(function (e) { e.hidden = off; });
    all('[data-door="race"],[data-child-away]').forEach(function (e) { e.hidden = child || (off && e.hasAttribute("data-accounts")); });
    all('[data-door="story"]').forEach(function (e) { e.hidden = !(off || child); });
    all('[data-door="class"]').forEach(function (e) { e.hidden = !cls; });
    all('[data-door="faster"]').forEach(function (e) { e.hidden = cls; });
    all("[data-state-btn]").forEach(function (b) { b.setAttribute("aria-pressed", String(has(b.getAttribute("data-state-btn")))); });
    $("newcomer").hidden = !has("line") || ret;
    all("[data-welcome]").forEach(function (e) { e.hidden = ret; });
    all("[data-return]").forEach(function (e) { e.hidden = !ret; });
    if (!changed) return;
    lineAt = 0; paused = false; send("pause", false);
    $("i-pause").removeAttribute("hidden"); $("i-play").setAttribute("hidden", "");
    leaveRoom(); quiet(); tag(null); last = null;
    if (changed === "returning" || changed === "all") {
      setText(ret ? W.RET : LINES[0], !ret);
    } else if (!ret) setText(LINES[0], true);
    if (!ret) {
      send("reduced", still()); startScene();
      W.sw = stage.clientWidth; W.sh = stage.clientHeight;
      size(); send("reset", 0);
    }
    sceneSeen(); pauseShown(); arrows();
    tally();
  }
  function set(name, on) {
    var list = STATES.filter(function (s) { return s === name ? on : has(s); });
    if (list.length) root.setAttribute("data-state", list.join(" ")); else root.removeAttribute("data-state");
    apply(name);
  }
  all("[data-state-btn]").forEach(function (b) {
    b.addEventListener("click", function () { b.blur(); var s = b.getAttribute("data-state-btn"); set(s, !has(s)); scrollTo(0, 0); });
  });
  $("b-over").addEventListener("click", function () {
    this.blur(); root.removeAttribute("data-state"); apply("all"); shelf.scrollLeft = 0; scrollTo(0, 0);
  });
  $("b-night").addEventListener("click", function () {
    this.blur(); if (has("returning")) set("returning", false);
    leaveRoom(); village(); show({ wpm: 58, accuracy: 96 }); send("finish", count, true); sceneSeen(); pauseShown(); scrollTo(0, 0);
  });
  $("b-stats").addEventListener("click", function () {
    this.blur(); send("stats");
    setTimeout(function () { var s = W.sceneStats; $("b-went").textContent = s ? "scene " + W.sceneWhere + ": " + s.average + " ms a frame, " + (s.twenty ? "20" : "30") + " a second" : "no scene"; }, 200);
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || a.getAttribute("href").charAt(0) === "#") return;
    e.preventDefault(); $("b-went").textContent = a.getAttribute("href");
  });
  window.addEventListener("hashchange", function () {
    var h = location.hash.slice(1);
    if (STATES.indexOf(h) >= 0 && !has(h)) set(h, true);
  });

  if (window.matchMedia) matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function () { send("reduced", still()); pauseShown(); });

  apply(false);
  W.sw = stage.clientWidth; W.sh = stage.clientHeight;
  W.enter = enter; W.back = back; W.scene = send;
  sayit.textContent = current(); count = current().split(" ").length; fit(); arrows();
  /* Keys typed before this script came are still on the page. */
  var early = typerEl.querySelectorAll(".is-right,.is-wrong").length;
  if (early) { at = early; words = current().slice(0, early).split(" ").length - 1; send("progress", words, count, early / current().length); }
  /* The village is asked for after the text has been painted. */
  var went = false;
  function go() { if (went) return; went = true; setTimeout(startScene, 0); }
  try {
    new PerformanceObserver(function (list) { if (list.getEntriesByName("first-contentful-paint").length) go(); }).observe({ type: "paint", buffered: true });
    setTimeout(go, 1000);
  } catch (e) { requestAnimationFrame(function () { requestAnimationFrame(go); }); }
})();
