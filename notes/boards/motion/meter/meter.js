/* Page-change meter. Two pairs of pages change into each other, one pair with
   the browser's view transition and one without. Each arrival records the time
   from leaving the last page to this page's first frame. State rides in
   window.name, which survives a page change in the same frame. */
(function () {
  var RUNS = 12;
  var here = document.documentElement.getAttribute("data-page");      // "a" or "b"
  var mode = document.documentElement.getAttribute("data-mode");      // "vt" or "plain"
  var st; try { st = JSON.parse(window.name || "{}"); } catch (e) { st = {}; }
  if (!st || st.k !== "gt-meter") st = { k: "gt-meter", vt: [], plain: [], run: null, t0: 0, saw: false };
  var out = document.getElementById("out"), btn = document.getElementById("go");
  var save = function () { window.name = JSON.stringify(st); };
  var med = function (a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s.length ? s[Math.floor(s.length / 2)] : null; };
  var other = function (m, p) { return m + "-" + (p === "a" ? "b" : "a") + ".html"; };
  var show = function () {
    var p = med(st.plain), v = med(st.vt), lines = [];
    lines.push("Without a transition: " + (p == null ? "not measured" : p + " ms to the first frame (median of " + st.plain.length + ")"));
    lines.push("With the transition: " + (v == null ? "not measured" : v + " ms to the first frame (median of " + st.vt.length + ")"));
    if (p != null && v != null) lines.push("The transition adds " + (v - p) + " ms on this device." + (st.saw ? "" : " This browser did not run a transition, so the two are the same page change."));
    out.textContent = lines.join("\n");
    btn.hidden = !!st.run; if (st.run) out.textContent += "\nMeasuring, " + (st[st.run].length) + " of " + RUNS + " ...";
  };
  addEventListener("pagereveal", function (e) { if (e.viewTransition) { st.saw = true; save(); } });
  var step = function () {
    if (!st.run) return show();
    if (st[st.run].length >= RUNS) {
      if (st.run === "plain") { st.run = "vt"; st.t0 = 0; save(); location.href = "vt-a.html"; return; }
      st.run = null; save(); return show();
    }
    show(); st.t0 = Date.now(); save(); location.href = other(st.run, here);
  };
  requestAnimationFrame(function () {
    if (st.run && st.run === mode && st.t0) { st[st.run].push(Date.now() - st.t0); st.t0 = 0; save(); }
    setTimeout(step, 250);
  });
  btn.addEventListener("click", function () { st = { k: "gt-meter", vt: [], plain: [], run: "plain", t0: 0, saw: false }; save(); location.href = "plain-a.html"; });
  show();
})();
