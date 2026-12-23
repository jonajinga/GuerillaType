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
  /* ---- Fireworks' sky and Guard's city, drawn plainly for the stills ---- */
  const picJobs = [];
  const pic = (name, cls = "") => { const id = `pc${picJobs.length}`; picJobs.push([id, name]); return `<div class="m-stage m-pic ${cls}"><canvas id="${id}"></canvas></div>`; };
  const FW = ["#f7f4ea", "#55c08d", "#eebb45", "#ee6a50", "#86b4f4"];
  function skyline(x, w, h, base, x0, x1, seed) {
    let a = seed, r = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
    x.fillStyle = "#04060c"; x.strokeStyle = "#33415f"; x.lineWidth = 1.2;
    for (let px = x0; px < x1;) { const bw = 28 + r() * 46, bh = 26 + r() * 54, roof = r() < 0.4; x.beginPath(); x.moveTo(px, base); x.lineTo(px, base - bh); if (roof) x.lineTo(px + bw / 2, base - bh - 18); x.lineTo(px + bw, base - bh); x.lineTo(px + bw, base); x.closePath(); x.fill(); x.stroke(); px += bw + 3 + r() * 8; }
    x.fillRect(x0, base, x1 - x0, h - base);
  }
  function burst(x, bx, by, r, colors, n = 18) {
    colors.forEach((color, i) => { const rr = r * (1 - i * 0.24); x.strokeStyle = color; x.fillStyle = color; x.lineWidth = 2; x.lineCap = "round"; for (let j = 0; j < n; j++) { const a = (j / n) * 6.283 + i * 0.17; x.beginPath(); x.moveTo(bx + Math.cos(a) * rr * 0.45, by + Math.sin(a) * rr * 0.45); x.lineTo(bx + Math.cos(a) * rr * 0.92, by + Math.sin(a) * rr * 0.92 + rr * 0.05); x.stroke(); x.beginPath(); x.arc(bx + Math.cos(a) * rr, by + Math.sin(a) * rr + rr * 0.08, 2, 0, 6.283); x.fill(); } });
  }
  const stars = (x, w, h) => { x.fillStyle = "#c9cfde"; for (let i = 0; i < 90; i++) x.fillRect((i * 733) % w, (i * 397) % (h * 0.8), 1.4, 1.4); };
  const crowd = (x, x0, x1, y, n) => { x.fillStyle = "#f7f4ea"; for (let i = 0; i < n; i++) { const px = x0 + ((i * 61) % 100) / 100 * (x1 - x0), py = y + ((i * 37) % 9); x.beginPath(); x.arc(px, py, 2.6, 0, 6.283); x.fill(); x.fillRect(px - 2, py + 2.5, 4, 6); } };
  const PAINT = {
    /* One show: every seat's rockets in one sky, and the burst they make together. */
    sky(x, w, h) {
      const k = Math.min(1, w / 900);
      x.fillStyle = "#0c1220"; x.fillRect(0, 0, w, h); stars(x, w, h); skyline(x, w, h, h - 44, 0, w, 7); crowd(x, w * 0.1, w * 0.9, h - 34, w > 600 ? 84 : 36);
      burst(x, w * 0.2, h * 0.34, 62 * k, [FW[1]]); burst(x, w * 0.8, h * 0.3, 70 * k, [FW[2]]); burst(x, w * 0.36, h * 0.6, 44 * k, [FW[0]], 14);
      burst(x, w * 0.56, h * 0.3, 118 * k, [FW[0], FW[1], FW[2]], 26);
      x.strokeStyle = FW[2]; x.lineWidth = 2.5; x.beginPath(); x.moveTo(w * 0.7, h - 60); x.quadraticCurveTo(w * 0.71, h * 0.7, w * 0.69, h * 0.56); x.stroke();
    },
    /* Two shows across the harbor, and one crowd on the water between. */
    harbor(x, w, h) {
      const k = Math.min(1, w / 900);
      x.fillStyle = "#0c1220"; x.fillRect(0, 0, w, h); stars(x, w, h);
      x.fillStyle = "#0a1322"; x.fillRect(0, h - 70, w, 70); skyline(x, w, h, h - 64, 0, w * 0.34, 5); skyline(x, w, h, h - 64, w * 0.66, w, 11);
      x.strokeStyle = "#33415f"; x.setLineDash([4, 6]); x.beginPath(); x.moveTo(w / 2, h - 66); x.lineTo(w / 2, h - 6); x.stroke(); x.setLineDash([]);
      for (let i = 0; i < 9; i++) { const bx = w * (0.36 + ((i * 53) % 100) / 100 * 0.2), by = h - 52 + (i % 3) * 14; x.fillStyle = "#04060c"; x.strokeStyle = "#33415f"; x.beginPath(); x.moveTo(bx - 14, by); x.lineTo(bx + 14, by); x.lineTo(bx + 9, by + 7); x.lineTo(bx - 9, by + 7); x.closePath(); x.fill(); x.stroke(); crowd(x, bx - 8, bx + 8, by - 8, 3); }
      for (let i = 0; i < 3; i++) { const bx = w * (0.57 + i * 0.03), by = h - 46 + (i % 2) * 16; x.fillStyle = "#04060c"; x.beginPath(); x.moveTo(bx - 14, by); x.lineTo(bx + 14, by); x.lineTo(bx + 9, by + 7); x.lineTo(bx - 9, by + 7); x.closePath(); x.fill(); x.stroke(); crowd(x, bx - 8, bx + 8, by - 8, 3); }
      burst(x, w * 0.17, h * 0.3, 84 * k, [FW[0], FW[1]], 22); burst(x, w * 0.3, h * 0.52, 46 * k, [FW[1]], 14);
      burst(x, w * 0.82, h * 0.34, 58 * k, [FW[3]], 16); burst(x, w * 0.7, h * 0.56, 34 * k, [FW[4]], 12);
    },
    /* Guard: the city in ink and paper, shared out in parts. `far` is the other city, small. */
    city(x, w, h, cs, far) {
      const ink = cs.getPropertyValue("--fg-0").trim(), paper = cs.getPropertyValue("--bg-0").trim(), dim = cs.getPropertyValue("--fg-2").trim(), soft = cs.getPropertyValue("--bg-2").trim();
      const seat = [ink, cs.getPropertyValue("--seat-1").trim(), cs.getPropertyValue("--seat-2").trim(), cs.getPropertyValue("--seat-3").trim()];
      x.fillStyle = paper; x.fillRect(0, 0, w, h);
      const base = h - 30, n = 6, gap = w / n, fs = far ? 13 : w < 500 ? 17 : 20;
      x.strokeStyle = dim; x.setLineDash([6, 8]); x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, h * 0.62); x.lineTo(w, h * 0.62); x.stroke(); x.setLineDash([]);
      for (let i = 0; i < n; i++) {
        const cx0 = gap * (i + 0.5), down = far ? i === 1 || i === 4 : i === 3;
        for (const [dx, bw, bh] of [[-0.3, 0.2, 42], [-0.08, 0.24, 68], [0.18, 0.16, 30]]) {
          const tx = cx0 + dx * gap, tw = bw * gap, th = bh * (far ? 0.6 : 1) * (down ? 0.22 : 1);
          if (down) { x.strokeStyle = dim; x.setLineDash([3, 3]); x.strokeRect(tx, base - th, tw, th); x.setLineDash([]); } else { x.fillStyle = ink; x.fillRect(tx, base - th, tw, th); }
        }
        const owner = far ? 1 : Math.floor(i / 2);
        x.fillStyle = seat[owner]; x.fillRect(cx0 - gap * 0.36, base + 8, gap * 0.72, 4);
      }
      x.fillStyle = ink; x.fillRect(0, base, w, 2);
      x.font = `${fs}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; x.textBaseline = "middle";
      const words = far ? [[0.5, 0.3, "harbor", 0, 1], [3.5, 0.55, "signal", 3, 1], [5.5, 0.2, "street", 0, 1]] : [[0.5, 0.36, "window", 3, 0, 1], [1.5, 0.16, "bridge", 0, 0], [2.5, 0.48, "lantern", 0, 1], [3.5, 0.74, "raise", 2, 2], [4.5, 0.28, "market", 2, 2], [5.5, 0.7, "tram", 0, 2, 0, 1]];
      for (const [slot, fy, text, done, owner, target, help] of words) {
        if (!far && w < 500 && (slot === 1.5 || slot === 4.5)) continue;
        const tw = x.measureText(text).width + 16 + fs * 0.9, th = fs * 1.5, px = Math.max(4, Math.min(w - tw - 4, gap * (slot + 0.5) - tw / 2)), py = h * fy;
        x.strokeStyle = soft; x.lineWidth = 3; x.beginPath(); x.moveTo(px + tw / 2, py - 34); x.lineTo(px + tw / 2, py - th / 2); x.stroke();
        x.globalAlpha = !far && owner !== 0 && !help && text !== "raise" ? 0.55 : 1;
        x.fillStyle = paper; x.strokeStyle = target ? ink : help ? seat[0] : dim; x.lineWidth = target || help ? 2.5 : 1; x.beginPath(); x.rect(px, py - th / 2, tw, th); x.fill(); x.stroke();
        x.fillStyle = seat[owner]; x.beginPath(); x.arc(px + 8 + fs * 0.28, py, fs * 0.26, 0, 6.283); x.fill();
        const dw = x.measureText(text.slice(0, done)).width; x.fillStyle = dim; x.fillText(text.slice(0, done), px + 8 + fs * 0.9, py + 1); if (done) x.fillRect(px + 8 + fs * 0.9, py + th / 2 - 5, dw, 2);
        x.fillStyle = ink; x.fillText(text.slice(done), px + 8 + fs * 0.9 + dw, py + 1); x.globalAlpha = 1;
      }
    },
    cityfar(x, w, h, cs) { PAINT.city(x, w, h, cs, true); },
  };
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
  const fwline = (i, name, typed, rest, me) => `<div class="m-fwline${me ? " is-me" : ""}">${MARK[i]}<span class="m-fwname">${name}</span><span class="m-fwtext"><span class="m-typed">${typed}</span>${me ? '<span class="m-cursor"></span>' : ""}<span class="m-rest">${rest}</span></span></div>`;
  Object.assign(SCREENS, {
    fwone: (wide) => `${top(wide)}${hud("One show", [["Act", "2 of 3"], ["Held", "1,240"], ["Score", "9,860"]])}
      ${pic("sky")}
      <div class="m-fuse"><span>Seven in the volley, all three of you in it</span><i><b style="width:58%"></b></i><span class="m-btn m-btn--small">Set off</span></div>
      <div class="m-fwlines">${fwline(0, "You", "Neighbors bring ", "chairs out to the square.", 1)}${fwline(1, "Amber Finch", "The band ", "tunes up.")}${fwline(2, "Slate Otter", "Lanterns sway along ", "the pier.")}</div>
      ${says(wide ? ["Hold", "Set it off", "In step.", "Well lit"] : ["Hold", "Set it off"])}`,
    fwtwo: (wide) => `${top(wide)}${hud("Across the harbor", [["Part", "3"], ["Your bank", "58"], ["Their bank", "42"]])}
      ${pic("harbor")}
      <p class="m-note m-note--row">One crowd, on the water. Clean words draw the boats to your bank. Nothing is aimed at the other show.</p>
      <div class="m-fwlines">${fwline(0, "You", "The ferry rings ", "its bell twice.", 1)}${fwline(1, "Amber Finch", "Ropes creak ", "at the quay.")}</div>`,
    guardone: (wide) => `${top(wide)}${hud("One city", [["Wave", "4"], ["Towers", "5 of 6"], ["Score", "3,180"]])}
      <div class="m-with ${wide ? "is-wide" : ""}">${pic("city")}
      <aside class="m-side"><h4>On the wall</h4>${seats([[0, "You", "pace 50, the west towers"], [1, "Amber Finch", "pace 35, the middle"], [2, "Slate Otter", "pace 70, the east"]])}
      <p class="m-note">Below the dashed line a word is anyone's. A fallen tower rises sooner when a neighbor types its word.</p></aside></div>
      ${says(wide ? ["I have this one", "Help below the line", "Raise mine", "Well held"] : ["Help below the line", "Raise mine"])}
      ${line("win", "dow")}`,
    guardtwo: (wide) => `${top(wide)}${hud("Two cities", [["Wave", "4"], ["Your towers", "5"], ["Their towers", "4"]])}
      <div class="m-two ${wide ? "is-wide" : ""}"><section class="m-camp"><h4>${MARK[0]} Your city <span>3,180</span></h4>${pic("city")}</section>
      <section class="m-camp m-camp--far"><h4>${MARK[1]} The other city <span>2,640</span></h4>${pic("cityfar", "is-small")}<p class="m-note m-far">Five clean words in a row send one word across, sized to the pace of whoever must type it.</p></section></div>
      ${line("win", "dow")}`,
    lobby: (wide) => `${top(wide)}<div class="m-page"><p class="m-back">Games</p><h3>Play together</h3>
      <div class="m-field"><span>Game</span><span class="m-pop">Keep the Fire <i></i></span></div>
      <div class="m-field"><span>How</span><div class="m-seg m-seg--small"><span class="is-on">One fire</span><span>Two camps</span></div></div>
      <h4 class="m-h4">Seats</h4>${seats([[0, "You", "pace 50, ready"], [1, "Amber Finch", "pace 35, ready"], [2, "Open", "the game will play this seat"], [3, "Open", "the game will play this seat"]])}
      <div class="m-field"><span>Your pace</span><span class="m-stepper"><i>&minus;</i><b>50 wpm</b><i>+</i></span></div>
      <div class="m-buttons m-buttons--left"><span class="m-btn">Copy the link</span><span class="m-btn">Ask a friend</span><span class="m-btn">Play now with anyone</span></div>
      <div class="m-start">Start</div><p class="m-foot">The same room serves Boss raid, Tug of War, Keep the Fire, Fireworks and Guard. Nobody waits: the game plays every open seat.</p></div>`,
    endwith: (wide) => `${top(wide)}<div class="m-page m-page--end"><h3 class="m-endtitle">The fire lasted till dawn</h3><p class="m-points"><b>31,480</b> points together</p>
      <table class="m-table m-table--left"><thead><tr><th>Seat</th><th class="n">Pace</th><th class="n">Scattered</th>${wide ? '<th class="n">Helped</th>' : ""}<th>Typed by</th></tr></thead><tbody>
      <tr class="is-me"><td>${MARK[0]} You</td><td class="n">50</td><td class="n">118</td>${wide ? '<td class="n">9</td>' : ""}<td>A person</td></tr>
      <tr><td>${MARK[1]} Amber Finch</td><td class="n">35</td><td class="n">82</td>${wide ? '<td class="n">2</td>' : ""}<td>A person</td></tr>
      <tr><td>${MARK[2]} Slate Otter</td><td class="n">60</td><td class="n">131</td>${wide ? '<td class="n">14</td>' : ""}<td>The game</td></tr></tbody></table>
      <div class="m-buttons"><span class="m-btn is-main">Again, together</span><span class="m-btn">Change the game</span><span class="m-btn">Leave</span></div>
      <p class="m-lede m-lede--c">Logs left: 3. Nights played together are on no board.</p></div>`,
  });
  const TITLES = {
    shared: ["One fire, side by side", "Two to four people keep one fire. The wood is shared out in sides, one for each person, sized to that person's pace. Inside the ring, anyone may take anything."],
    versus: ["Two camps, two fires", "The same night comes to both fires. Nothing is thrown at the other camp. Each camp sees how the other fire stands."],
    tend: ["A watch shared through the night", "One person is on watch for each wave. The others tend the fire with plain lines, typed cleanly, which keep the ring wide. The watch passes on at each rest."],
    board: ["The board", "Tonight's night, ranked by score, opening on the people near your pace. The watch has a board of its own, ranked by the pace reached."],
    start: ["The start screen", "The three tabs become one list of nights, so the page gains two nights and no control."],
    end: ["The end card", "One line says where the night stands on the board."],
    lobby: ["The one lobby", "One page for every game played together. Seats, each seat's own pace, a link, a friend's ask, and Play now. The maker starts, and the game plays every open seat."],
    endwith: ["The one end card", "Each seat's part, its pace, and whether a person typed it or the game played it."],
    fwone: ["Fireworks: one show", "Each person types a line of their own, cut from one sentence to the size of their pace, and every rocket goes up into one sky. A volley is everyone's, and so is the choice to hold it or set it off."],
    fwtwo: ["Fireworks: two shows across the harbor", "Two banks, one crowd on the water between. The boats drift to the bank whose words are cleaner for its own pace."],
    guardone: ["Guard: one city", "The skyline is shared out, two towers each. Your own words are plain, a neighbor's are dim, and below the dashed line any word is anyone's."],
    guardtwo: ["Guard: two cities", "The same storm falls on both. Care, not speed, sends a word across."],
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
      for (const [id, name] of picJobs) {
        const cv = document.getElementById(id); if (!cv) continue;
        const box = cv.parentElement, cs = getComputedStyle(cv.closest(".shell")), w = box.clientWidth, h = box.clientHeight, x = cv.getContext("2d");
        cv.width = w * 2; cv.height = h * 2; x.setTransform(2, 0, 0, 2, 0, 0); PAINT[name](x, w, h, cs);
      }
      fit();
    };
    drawAll(); setTimeout(drawAll, 500); window.addEventListener("load", () => setTimeout(drawAll, 200));
    new ResizeObserver(fit).observe(host);
  }
  window.KTF = Object.assign(window.KTF || {}, { buildStills: build });
})();
