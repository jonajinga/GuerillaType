/* Sketch A: the result, the doors' tag, the shelf, the lit keys, the board. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var T = window.T, still = window.GTSketch.still;
  var stage = $("stage"), result = $("result"), source = $("source"), textBox = $("text");
  var off = $("off"), body = document.body;
  var FIRST = textBox.querySelector(".gt-line").textContent.replace(/\u00a0/g, " ");
  var current = FIRST, last = null, tabbed = false;

  /* Short, plain words, so that a phone holds the text in three lines. */
  var POOL = "a all and are as at be big but by can car day do dry end far few for get go got had has her him his how if in is it its job let low man map may me new no not now of off old on one or our out own put ran red run saw say see she sit six so sun ten the to top two up us use was way we who why yes yet you".split(" ");
  function words() {
    var out = [], w;
    while (out.length < 22) { w = POOL[Math.floor(Math.random() * POOL.length)]; if (out.indexOf(w) < 0) out.push(w); }
    return out.join(" ");
  }

  function tag(r) {
    document.querySelectorAll(".door-tag").forEach(function (t) { t.hidden = true; });
    if (!r) return;
    var id = r.accuracy < 92 ? "learn" : r.wpm >= 60 ? (off.checked ? "game" : "race") : "faster";
    document.querySelector(".door--" + id + " .door-tag").hidden = false;
  }

  window.gtDone = function (r) {
    last = r; tabbed = false;
    $("wpm").textContent = r.wpm;
    $("acc").textContent = r.accuracy + "%";
    stage.classList.add("is-result");
    result.hidden = false;
    body.classList.remove("going");
    tag(r);
    if (document.activeElement && textBox.contains(document.activeElement)) document.activeElement.blur();
  };

  function load(text, book) {
    current = text; last = null; tabbed = false;
    stage.classList.remove("is-result");
    result.hidden = true;
    body.classList.remove("going");
    tag(null);
    source.hidden = !book;
    if (book) {
      source.querySelector("cite").textContent = book.title;
      source.querySelector("span").textContent = book.author;
      textBox.setAttribute("data-lit", "");
    } else textBox.removeAttribute("data-lit");
    T.reset(text);
    typer(true);
  }
  function typer(on) { window.GTSketch.typer.active = on ? T : null; }
  function book() { return source.hidden ? null : { title: source.querySelector("cite").textContent, author: source.querySelector("span").textContent }; }
  function next(refocus) { load(words()); if (refocus) T.focus(); }
  function repeat(refocus) { load(current, book()); if (refocus) T.focus(); }
  var touch = window.matchMedia && matchMedia("(pointer:coarse)").matches;
  $("again").addEventListener("click", function () { this.blur(); next(touch); });
  $("repeat").addEventListener("click", function () { this.blur(); repeat(touch); });

  /* The kit stops a space's default on the way to the document, which
     would keep it out of the focused field. Stop it short of there. */
  textBox.addEventListener("keydown", function (e) {
    if (e.key === " " && e.target.classList.contains("gt-field")) e.stopPropagation();
  });

  /* Tab then Enter starts again; Escape ends a test. Bare Enter does nothing. */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (body.classList.contains("going")) repeat(false); return; }
    var a = document.activeElement, here = a === body || textBox.contains(a);
    if (e.key === "Tab" && !e.shiftKey && here && T === window.GTSketch.typer.active) {
      if (!result.hidden) { e.preventDefault(); $("again").focus(); return; }
      if (body.classList.contains("going") && !tabbed) { e.preventDefault(); tabbed = true; return; }
    }
    if (e.key === "Enter" && tabbed) { e.preventDefault(); next(false); return; }
    if (e.key !== "Shift") tabbed = false;
    light(e);
  });

  /* The lessons keyboard: a key lights for 300 ms while no test is going. */
  var keys = {}, timers = {};
  document.querySelectorAll(".kb-key").forEach(function (k) {
    keys[k.getAttribute("data-k")] = k;
    k.addEventListener("pointerdown", function () { flash(k.getAttribute("data-k")); });
  });
  function flash(id) {
    var k = keys[id];
    if (!k || body.classList.contains("going")) return;
    k.classList.add("is-lit");
    clearTimeout(timers[id]);
    timers[id] = setTimeout(function () { k.classList.remove("is-lit"); }, 300);
  }
  var SHIFTED = { "~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" };
  function light(e) {
    var k = e.key;
    if (k === "Shift" || k === "Control" || k === "Alt" || k === "Meta") k = e.code;
    else if (k.length === 1) k = SHIFTED[k] || k.toLowerCase();
    flash(k);
  }
  /* While the text is off the screen, keys belong to the keyboard below. */
  if (window.IntersectionObserver) new IntersectionObserver(function (es) {
    if (!body.classList.contains("going")) typer(es[0].isIntersecting);
  }, { threshold: .5 }).observe(stage);

  function top() {
    window.scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" });
    typer(true);
  }
  $("back").addEventListener("click", function () { this.blur(); top(); T.focus(); });

  /* The shelf. */
  var shelf = $("shelf"), prev = $("prev"), nxt = $("next");
  shelf.addEventListener("click", function (e) {
    var b = e.target.closest(".book");
    if (!b) return;
    load(b.getAttribute("data-text"), { title: b.getAttribute("data-title"), author: b.getAttribute("data-author") });
    b.blur(); top(); T.focus();
  });
  function arrows() {
    prev.disabled = shelf.scrollLeft < 4;
    nxt.disabled = shelf.scrollLeft > shelf.scrollWidth - shelf.clientWidth - 4;
  }
  function turn(d) { shelf.scrollBy({ left: d * (shelf.clientWidth + 16), behavior: still() ? "auto" : "smooth" }); }
  prev.addEventListener("click", function () { turn(-1); });
  nxt.addEventListener("click", function () { turn(1); });
  shelf.addEventListener("scroll", arrows, { passive: true });
  window.addEventListener("resize", arrows);
  window.addEventListener("load", arrows);

  /* The board strip. */
  window.GTSketch.theme($("theme"));
  function accounts() {
    document.querySelectorAll("[data-accounts]").forEach(function (e) { e.hidden = off.checked; });
    document.querySelectorAll("[data-accounts-off]").forEach(function (e) { e.hidden = !off.checked; });
    if (last) tag(last);
    document.querySelector("[data-word-count]").textContent = window.GTSketch.words();
  }
  off.addEventListener("change", accounts);
  $("show").addEventListener("click", function () {
    this.blur(); window.gtDone({ wpm: 62, accuracy: 97 }); window.scrollTo(0, 0);
  });
  $("over").addEventListener("click", function () {
    this.blur(); off.checked = false; accounts(); load(FIRST); shelf.scrollLeft = 0; window.scrollTo(0, 0);
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a) return;
    e.preventDefault();
    $("went").textContent = a.getAttribute("href");
  });
})();
