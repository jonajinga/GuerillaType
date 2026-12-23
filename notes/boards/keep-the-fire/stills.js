/* Keep the Fire, design boards: the stills (plans/keep-the-fire.md,
   sections 6 and 7). Each screen is built four times, at 390 and 1440 px
   in both themes, as real markup at its true size and then scaled to fit
   the page. The names are made up, in the form the site's generated
   handles take. A sketch, kept out of the build. */
(function () {
  const K = window.KTF, PI = Math.PI;
  const c = (kind, at, p, text, more = {}) => ({ kind, at, p, text, done: 0, seed: at * 7.3, ...more });
  const g = (at, p, letters) => ({ kind: "gnats", at, p, text: "", gnats: letters.split(""), seed: 2.2 });
  /* ---- the woods the stills show ---- */
  const WOODS = {
    solo: { logs: 4, combo: 12, light: 0.45, creatures: [c("beetle", 0.5, 0.52, "lantern", { done: 3, target: true }), c("moth", 2.4, 0.78, "dusk"), c("owl", 3.9, 0.6, "wren"), c("fox", 5.5, 0.4, "pine"), g(1.5, 0.66, "naks")] },
    shared: {
      logs: 4, combo: 7, light: 0.5, arcs: [[PI / 6, (5 * PI) / 6], [(5 * PI) / 6, (3 * PI) / 2], [(3 * PI) / 2, (13 * PI) / 6]],
      creatures: [c("beetle", 1.2, 0.66, "lantern", { done: 3, target: true, seat: 0 }), c("moth", 2.2, 0.9, "dusk"), c("boar", 3.5, 0.74, "moonlight", { done: 4, seat: 1 }), c("moth", 4.3, 0.9, "fern"),
        c("fox", 5.6, 0.72, "wren", { seat: 2, done: 1 }), c("beetle", 5.05, 0.3, "shadow"), g(0.25, 0.8, "eoe")],
    },
    mine: { logs: 4, combo: 9, light: 0.45, creatures: [c("beetle", 0.9, 0.5, "hollow", { done: 2, target: true }), c("moth", 2.6, 0.72, "reed"), c("boar", 4.2, 0.8, "starlight"), c("owl", 5.4, 0.55, "glow")] },
    theirs: { logs: 3, combo: 0, light: 0.45, creatures: [c("beetle", 0.9, 0.34, "hollow"), c("moth", 2.6, 0.5, "reed"), c("boar", 4.2, 0.8, "starlight", { done: 5, target: true }), c("owl", 5.4, 0.42, "glow")] },
    tend: { logs: 5, combo: 4, light: 0.56, creatures: [c("moth", 0.7, 0.7, "bark", { done: 2, target: true, seat: 1 }), c("beetle", 2.9, 0.84, "timber"), c("fox", 4.6, 0.6, "hush"), c("elder", 5.6, 0.92, "pines bow down")] },
  };
  const stageJobs = [];
  const stage = (wood, cls = "") => { const id = `st${stageJobs.length}`; stageJobs.push([id, wood]); return `<div class="m-stage ${cls}"><canvas id="${id}"></canvas></div>`; };
  const MARK = ['<svg viewBox="0 0 12 12" class="m-mark"><circle cx="6" cy="6" r="4.6"/></svg>', '<svg viewBox="0 0 12 12" class="m-mark m-mark--1"><rect x="1.6" y="1.6" width="8.8" height="8.8"/></svg>', '<svg viewBox="0 0 12 12" class="m-mark m-mark--2"><path d="M6 1 11 10.4H1z"/></svg>', '<svg viewBox="0 0 12 12" class="m-mark m-mark--3"><path d="M6 .6 11.4 6 6 11.4.6 6z"/></svg>'];
  const top = (wide) => `<header class="m-top"><span class="m-brand">GuerillaType</span>${wide ? '<span class="m-nav"><span>Practice</span><span class="is-on">Compete</span><span>Library</span><span>Learn</span></span>' : ""}</header>`;
  const hud = (name, cells, right = "") => `<div class="m-hud"><span class="m-hudname"><span class="m-pause"></span>${name}</span><span class="m-cells">${cells.map(([l, v]) => `<span class="m-cell"><small>${l}</small><b>${v}</b></span>`).join("")}</span><span class="m-hudright">${right}</span></div>`;
  const line = (typed, rest) => `<div class="m-line"><span class="m-typed">${typed}</span><span class="m-cursor"></span><span class="m-rest">${rest}</span></div>`;
  const seats = (rows) => `<ul class="m-seats">${rows.map(([i, name, note]) => `<li>${MARK[i]}<span class="m-seatname">${name}</span><span class="m-seatnote">${note}</span></li>`).join("")}</ul>`;
  const says = (list) => `<div class="m-says"><span class="m-sayslabel">Say</span>${list.map((s) => `<span class="m-say">${s}</span>`).join("")}</div>`;

  const SCREENS = {
    /* A. One fire, side by side. */
    shared: (wide) => `${top(wide)}${hud("One fire", [["Wave", "3 of 5"], ["Logs", "4"], ["Score", "8,420"]], wide ? "" : "")}
      <div class="m-with ${wide ? "is-wide" : ""}">${stage("shared")}
      <aside class="m-side"><h4>At the fire</h4>${seats([[0, "You", "pace 50, the south side"], [1, "Amber Finch", "pace 35, the west side"], [2, "Slate Otter", "played by the game"]])}
      <p class="m-note">A word someone has begun carries their mark. Inside the ring, any word is anyone's.</p></aside></div>
      ${says(wide ? ["I take the left", "Help in the ring", "Use the flare", "Well kept"] : ["Help in the ring", "Use the flare"])}
      ${line("lan", "tern")}`,
    /* B. Two camps, two fires. */
    versus: (wide) => `${top(wide)}${hud("Two camps", [["Wave", "3 of 5"], ["Your logs", "4"], ["Their logs", "3"]])}
      <div class="m-two ${wide ? "is-wide" : ""}"><section class="m-camp"><h4>${MARK[0]} Your camp <span>6,120</span></h4>${stage("mine")}</section>
      <section class="m-camp m-camp--far"><h4>${MARK[1]} The other camp <span>5,480</span></h4>${stage("theirs", "is-small")}<p class="m-note m-far">Their fire is shown small, and makes no sound. Their words are theirs to type.</p></section></div>
      <p class="m-note m-note--row">The same night comes to both fires, each at its own camp's pace. The camp with more logs at dawn wins.</p>
      ${line("ho", "llow")}`,
    /* C. A watch shared through the night. */
    tend: (wide) => `${top(wide)}${hud("The long watch", [["Wave", "4 of 8"], ["Logs", "5"], ["Ring", "Wide"]])}
      <div class="m-with ${wide ? "is-wide" : ""}">${stage("tend")}
      <aside class="m-side"><h4>Tonight's watches</h4>${seats([[1, "Amber Finch", "on watch now"], [0, "You", "tending, on watch next"], [2, "Slate Otter", "tending"]])}
      <p class="m-note">Whoever is on watch types the creatures. Everyone else tends: each clean line keeps the ring wide for them.</p></aside></div>
      <div class="m-tend"><span class="m-tendlabel">Tend the fire</span><div class="m-ringbar" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i></div></div>
      ${line("dry wood on the coals and ", "a long night ahead")}`,
    /* D. The board. */
    board: (wide) => `${top(wide)}<div class="m-page"><p class="m-back">Leaderboards</p><h3>Keep the Fire</h3>
      <div class="m-seg"><span class="is-on">Tonight</span><span>The watch</span></div>
      <div class="m-row"><div class="m-seg m-seg--small"><span class="is-on">Today</span><span>All time</span></div><span class="m-pop">Near your pace <i></i></span></div>
      <p class="m-lede">Tonight is the marsh, in fog. The same night for everyone, once a day. A new night comes at midnight, UTC.</p>
      <table class="m-table"><thead><tr><th>Place</th><th>Name</th><th class="n">Score</th><th class="n">Pace</th>${wide ? '<th class="n">Logs left</th><th class="n">Clean words</th>' : ""}</tr></thead><tbody>
      ${[[1, "Brisk Marten", "16,940", 55, 6, "97%"], [2, "Quiet Heron", "15,310", 50, 5, "94%"], [3, "You", "14,120", 50, 4, "96%", 1], [4, "Pale Kestrel", "13,870", 55, 2, "88%"], [5, "North Wren", "12,460", 45, 5, "98%"], [6, "Grey Alder", "11,930", 45, 3, "91%"], [7, "Still Brook", "10,280", 40, 4, "95%"], [8, "Tall Cedar", "9,640", 40, 1, "86%"]]
    .map(([n, name, score, pace, logs, clean, me]) => `<tr${me ? ' class="is-me"' : ""}><td>${n}</td><td>${name}</td><td class="n">${score}</td><td class="n">${pace}</td>${wide ? `<td class="n">${logs}</td><td class="n">${clean}</td>` : ""}</tr>`).join("")}
      </tbody></table><p class="m-foot">Among everyone you are 12th of 41. Every night here was played again by the service, key for key, before it was listed.</p></div>`,
    /* E. The start screen, with the nights in one list. */
    start: (wide) => `${top(wide)}<div class="m-page m-page--start"><p class="m-back">Games</p><h3 class="m-title">Keep the Fire</h3>
      <p class="m-lede">Type a creature's word before it reaches the fire. Last until dawn.</p>
      <div class="m-field"><span>Night</span><span class="m-pop m-pop--open">Tonight <i></i></span></div>
      <ul class="m-menu"><li class="is-on"><b>Tonight</b><span>The marsh, in fog. The same night for everyone.</span></li><li><b>Short night</b><span>Five waves, about four minutes.</span></li><li><b>Long night</b><span>Eight waves, about six and a half minutes.</span></li><li><b>The watch</b><span>Each wave is quicker than the last. How far can you go?</span></li><li><b>One at a time</b><span>No clock. One creature comes, and waits for you.</span></li></ul>
      <div class="m-field"><span>Pace</span><span class="m-stepper"><i>&minus;</i><b>50 wpm</b><i>+</i></span></div>
      <div class="m-start">Start</div><p class="m-link">Keep one fire together</p></div>`,
    /* F. The end card, with the board's line. */
    end: (wide) => `${top(wide)}<div class="m-page m-page--end"><h3 class="m-endtitle">The fire lasted till dawn</h3><p class="m-points"><b>14,120</b> points</p>
      <div class="m-stats">${[["Waves", "5 of 5"], ["Logs left", "4"], ["Scattered", "131"], ["Clean words", "96%"], ["Best streak", "23"], ["Pace", "50 wpm"]].map(([l, v]) => `<div><small>${l}</small><b>${v}</b></div>`).join("")}</div>
      <p class="m-rank">Tonight: 3rd of 9 near your pace, 12th of 41 among everyone.</p>
      <div class="m-buttons"><span class="m-btn is-main">See the board</span><span class="m-btn">Play it again for practice</span><span class="m-btn">All games</span></div>
      <p class="m-lede m-lede--c">You lost two logs to the owl. A wrong key sends it round again: type its word slowly, once.</p></div>`,
  };
  const TITLES = {
    shared: ["One fire, side by side", "Two to four people keep one fire. The wood is shared out in sides, one for each person, sized to that person's pace. Inside the ring, anyone may take anything."],
    versus: ["Two camps, two fires", "The same night comes to both fires. Nothing is thrown at the other camp. Each camp sees how the other fire stands."],
    tend: ["A watch shared through the night", "One person is on watch for each wave. The others tend the fire with plain lines, typed cleanly, which keep the ring wide. The watch passes on at each rest."],
    board: ["The board", "Tonight's night, ranked by score, opening on the people near your pace. The watch has a board of its own, ranked by the pace reached."],
    start: ["The start screen", "The three tabs become one list of nights, so the page gains two nights and no control."],
    end: ["The end card", "One line says where the night stands on the board."],
  };

  function build(host, only) {
    const keys = only || Object.keys(SCREENS);
    host.innerHTML = keys.map((key) => `<section class="still" id="still-${key}"><h3>${TITLES[key][0]}</h3><p>${TITLES[key][1]}</p>
      <div class="still__grid">${["light", "dark"].map((theme) => [1440, 390].map((w) => `<figure class="still__fig still__fig--${w}"><div class="still__fit"><div class="shell m-screen m-screen--${w}" data-theme="${theme}" data-w="${w}">${SCREENS[key](w === 1440)}</div></div><figcaption>${w} px, ${theme}</figcaption></figure>`).join("")).join("")}</div></section>`).join("");
    const fit = () => host.querySelectorAll(".still__fit").forEach((f) => { const inner = f.firstElementChild, w = Number(inner.dataset.w), k = f.clientWidth / w; inner.style.transform = `scale(${k})`; f.style.height = `${inner.offsetHeight * k}px`; });
    const drawAll = () => {
      for (const [id, wood] of stageJobs) {
        const cv = document.getElementById(id); if (!cv) continue;
        const shell = cv.closest(".shell"), cs = getComputedStyle(shell), box = cv.parentElement;
        const scene = K.createScene(cv, { palette: "five", reduced: false, plateScale: box.classList.contains("is-small") ? 0.8 : 1 });
        scene.set({ plate: { bg: cs.getPropertyValue("--bg-0").trim(), fg: cs.getPropertyValue("--fg-0").trim(), dim: cs.getPropertyValue("--fg-2").trim() } });
        scene.resize(box.clientWidth, box.clientHeight, 2);
        const st = { phase: "wave", weather: "", dawn: 0, still: true, ...WOODS[wood], creatures: WOODS[wood].creatures.map((x) => ({ ...x, gnats: x.gnats ? x.gnats.slice() : undefined })) };
        scene.time = 3.3; for (let i = 0; i < 40; i++) scene.step(0.05, st);
        scene.draw(st);
      }
      fit();
    };
    drawAll(); setTimeout(drawAll, 500); window.addEventListener("load", () => setTimeout(drawAll, 200));
    new ResizeObserver(fit).observe(host);
  }
  window.KTF = Object.assign(window.KTF || {}, { buildStills: build });
})();
