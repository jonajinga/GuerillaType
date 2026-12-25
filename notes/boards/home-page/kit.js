/* The boards' own small typing surface (plans/home-page.md). Written
   for the sketches alone: it is no part of the built site, and the site's
   engine is not used here, so that each sketch is one small page.

   GTSketch.typer(el, options) draws a text as letters and answers keys:

     text      the words to type
     onStart   called at the first key, with nothing
     onKey     called after every key: { index, right, done, total }
     onWord    called when a word is finished: (wordIndex, word)
     onDone    called at the end: { wpm, accuracy, seconds }

   A computer types straight at the page: the first key anywhere starts
   it. A phone has no keys until a field has the focus, so the text itself
   is the button, and a field with no look sits over it.

   Returns { reset(text), focus(), el }. */
(function () {
  "use strict";

  function typer(el, opt) {
    opt = opt || {};
    var chars = [], spans = [], at = 0, wrong = 0, t0 = 0, ended = false, wordAt = 0;

    /* The field a phone types into. It covers the text, so a tap on the
       text brings the phone's keyboard up with no second press. */
    var field = document.createElement("input");
    field.className = "gt-field";
    field.setAttribute("aria-label", opt.label || "Type the text");
    field.autocapitalize = "off";
    field.autocomplete = "off";
    field.spellcheck = false;
    field.setAttribute("autocorrect", "off");
    field.setAttribute("enterkeyhint", "done");

    var line = document.createElement("div");
    line.className = "gt-line";
    line.setAttribute("aria-hidden", "true");
    el.classList.add("gt-typer");
    el.appendChild(line);
    el.appendChild(field);

    function draw(text) {
      chars = Array.from(text);
      spans = [];
      at = 0; wrong = 0; t0 = 0; ended = false; wordAt = 0;
      line.textContent = "";
      var word = null;
      chars.forEach(function (c) {
        if (!word) { word = document.createElement("span"); word.className = "gt-word"; line.appendChild(word); }
        var s = document.createElement("span");
        s.className = "gt-ch";
        s.textContent = c === " " ? "\u00a0" : c;
        word.appendChild(s);
        spans.push(s);
        if (c === " ") word = null;
      });
      mark();
      el.classList.remove("is-done", "is-going");
      field.value = "";
    }

    function mark() {
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle("is-next", i === at && !ended);
    }

    function press(key) {
      if (ended) return;
      if (key === "Backspace") {
        if (at > 0) { at--; spans[at].classList.remove("is-right", "is-wrong"); mark(); }
        return;
      }
      if (key.length !== 1) return;
      if (!t0) { t0 = performance.now(); el.classList.add("is-going"); if (opt.onStart) opt.onStart(); }
      var want = chars[at], right = key === want;
      spans[at].classList.add(right ? "is-right" : "is-wrong");
      if (!right) wrong++;
      at++;
      if (want === " " || at === chars.length) {
        var w = chars.join("").split(" ")[wordAt];
        if (opt.onWord) opt.onWord(wordAt, w);
        wordAt++;
      }
      var done = at === chars.length;
      if (done) { ended = true; el.classList.add("is-done"); }
      mark();
      if (opt.onKey) opt.onKey({ index: at, right: right, done: done, total: chars.length });
      if (done && opt.onDone) {
        var seconds = (performance.now() - t0) / 1000;
        opt.onDone({
          wpm: Math.round((chars.length / 5) / (seconds / 60)),
          accuracy: Math.round(100 * (chars.length - wrong) / chars.length),
          seconds: Math.round(seconds)
        });
      }
    }

    /* A computer: keys anywhere on the page, unless a control has them. */
    function onKeydown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var a = document.activeElement;
      if (a && a !== field && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName) && e.key !== "Backspace" && (e.key === " " || e.key === "Enter")) return;
      if (a && a !== field && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      if (!typer.active || typer.active !== api) return;
      if (e.key.length === 1 || e.key === "Backspace") {
        if (a === field) return; /* the field's own input event answers */
        if (e.key === " ") e.preventDefault();
        press(e.key);
      }
    }
    document.addEventListener("keydown", onKeydown);

    /* A phone: the field tells what was typed. */
    field.addEventListener("beforeinput", function (e) {
      if (e.inputType === "deleteContentBackward") { press("Backspace"); e.preventDefault(); }
    });
    field.addEventListener("input", function () {
      var v = field.value;
      field.value = "";
      Array.from(v).forEach(press);
    });
    field.addEventListener("focus", function () { typer.active = api; el.classList.add("has-focus"); });
    field.addEventListener("blur", function () { el.classList.remove("has-focus"); });

    var api = {
      el: el,
      reset: function (text) { draw(text == null ? chars.join("") : text); },
      focus: function () { typer.active = api; try { field.focus({ preventScroll: true }); } catch (e) { field.focus(); } },
      press: press
    };
    if (!typer.active) typer.active = api;
    draw(opt.text || "");
    return api;
  }

  /* The theme: the viewer's, with a switch on each sketch. */
  function theme(button) {
    var root = document.documentElement;
    function now() {
      var t = root.getAttribute("data-theme");
      if (t) return t;
      return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    if (location.hash === "#dark" || location.hash === "#light") root.setAttribute("data-theme", location.hash.slice(1));
    if (button) button.addEventListener("click", function () {
      root.setAttribute("data-theme", now() === "dark" ? "light" : "dark");
      document.dispatchEvent(new CustomEvent("gt-theme"));
    });
    return now;
  }

  function still() {
    return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  window.GTSketch = { typer: typer, theme: theme, still: still };
})();

/* The count a board shows: the words of the interface on this page, each
   different string once, as a translator would meet them. What is typed,
   literature (data-lit), and the board's own notes (data-board) are left
   out, as `npm run words` leaves them out. */
(function () {
  "use strict";
  function words() {
    var seen = {}, n = 0;
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walk.nextNode())) {
      var p = node.parentElement;
      if (!p || p.closest("[data-lit],[data-board],.gt-line,script,style,[hidden]")) continue;
      var s = node.nodeValue.replace(/\s+/g, " ").trim();
      if (!s || seen[s]) continue;
      seen[s] = 1;
      n += s.split(" ").filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length;
    }
    document.querySelectorAll("[aria-label]").forEach(function (e) {
      if (e.closest("[data-lit],[data-board],.gt-typer")) return;
      var s = e.getAttribute("aria-label").trim();
      if (!s || seen[s]) return;
      seen[s] = 1;
      n += s.split(" ").length;
    });
    return n;
  }
  window.GTSketch.words = words;
  window.addEventListener("load", function () {
    var out = document.querySelector("[data-word-count]");
    if (out) out.textContent = String(words());
  });
})();
