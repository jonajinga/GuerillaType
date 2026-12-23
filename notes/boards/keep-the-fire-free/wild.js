/* Keep the Fire with the rules put aside (plans/keep-the-fire.md, part
   two): the creatures in full color, each with effects of its own at
   every moment, a camera, and a wood with real light. A sketch for the
   owner to judge, kept out of the build; nothing on the site loads it.

   One table, BEASTS, says for each creature what it looks like, how it
   walks, what flies off it when it is struck, how it leaves when it is
   beaten and what it does at the fire. The playable stage and the
   gallery both draw from it, so a creature is the same in both.

   The moments, the same eight for every creature:
     take    its first letter typed: it knows it has been chosen
     key     each right key: a spark lands
     miss    a wrong key: the spark falls short, and it answers
     near    beaten within a step of the fire
     beat    beaten
     clean   beaten with no wrong key
     chain   beaten as one of several in a row
     reach   it gets to the fire */
(function () {
  const TAU = Math.PI * 2;
  const hx = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const mix = (a, b, k) => `rgb(${[0, 1, 2].map((i) => Math.round(hx(a, i) + (hx(b, i) - hx(a, i)) * k)).join(",")})`;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const R = Math.random;
  const NIGHT = "#0a1020", MOON = "#7fa3c8", WARM = "#f0913c", GOLD = "#ffd27a", PALE = "#f6efd9";

  /* ---- the drawings. Seen from above, forward is up; from the side, it
     faces right. `q` gives a color as the light finds it; `a` is how the
     creature is holding itself: alert, hit, taunt, curl, each 0 to 1. ---- */
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); g.fill(); };
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const BEASTS = {
    moth: {
      name: "Moth", met: "The first wave of the first night", len: [3, 4], cross: 9.5, takes: 1, above: true,
      trick: "Quick, and it weaves. Nothing more: it is the first lesson.", beaten: "Type its word.",
      col: { wing: "#d9c9a0", spot: "#b5743a", body: "#6a5a48" }, bits: { shape: "dot", cols: ["#e9dcb8", "#cdb98a"], size: 2 }, exit: "flutter", reach: "burn",
      voice: { f: 1500, wave: "triangle", nz: 3400, cry: "flutter" },
      draw(g, q, t, a, s) {
        const f = 0.45 + 0.55 * Math.abs(Math.sin(t * 15 + s)) * (1 - a.alert * 0.7) + a.alert * 0.55;
        g.fillStyle = q("wing"); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -3); g.bezierCurveTo(d * 9 * f, -23, d * 28 * f, -18, d * 23 * f, -3); g.bezierCurveTo(d * 25 * f, 9, d * 12 * f, 17, 0, 5); g.closePath(); g.fill(); }
        g.fillStyle = q("spot"); for (const d of [-1, 1]) { ell(g, d * 14 * f, -9, 4 * f, 4); ell(g, d * 11 * f, 6, 2.6 * f, 2.6); }
        g.fillStyle = q("body"); ell(g, 0, 0, 3.4, 10);
      }, eyes: [[-2.2, -7, 1.3], [2.2, -7, 1.3]],
    },
    beetle: {
      name: "Beetle", met: "The first night, wave two", len: [5, 7], cross: 13.5, takes: 1, above: true,
      trick: "Steady and armored. Its shell rings at each key and cracks open at the last.", beaten: "Type its word. Each key shows as a crack.",
      col: { shell: "#2f7a72", sheen: "#7fd6c4", leg: "#17302e", head: "#1d3f3c" }, bits: { shape: "chip", cols: ["#7fd6c4", "#2f7a72"], size: 4 }, exit: "flip", reach: "roll",
      voice: { f: 320, wave: "square", nz: 1700, cry: "click" },
      draw(g, q, t, a, s, c) {
        const b = Math.sin(t * 9 + s);
        g.fillStyle = q("leg"); for (const d of [-1, 1]) for (let i = -1; i <= 1; i++) { const y = 3 + i * 10, w = b * 3 * (i % 2 ? 1 : -1); poly(g, [[d * 11, y], [d * 22, y + i * 5 + w], [d * 26, y + i * 5 + 5 + w], [d * 11, y + 3]]); }
        for (const d of [-1, 1]) poly(g, [[d * 3, -22], [d * (9 + a.alert * 5), -31 - a.alert * 4], [d * 2, -32], [d * 5, -27]]);
        g.fillStyle = q("head"); ell(g, 0, -17, 8, 7);
        g.fillStyle = q("shell"); ell(g, 0, 3, 14, 18);
        g.fillStyle = q("sheen"); ell(g, -5, -3, 3.4, 9, 0.2);
        g.strokeStyle = q("leg"); g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 20); g.stroke();
        /* A crack for each key struck. */
        const n = c && c.text ? Math.min(6, c.done) : 0; g.strokeStyle = PALE; g.lineWidth = 1.2; g.beginPath();
        for (let i = 0; i < n; i++) { const x0 = ((i * 37) % 17) - 8, y0 = ((i * 53) % 26) - 8; g.moveTo(x0, y0); g.lineTo(x0 + 4, y0 + 3); g.lineTo(x0 + 2, y0 + 7); } g.stroke();
      }, eyes: [[-3.2, -20, 1.6], [3.2, -20, 1.6]],
    },
    boar: {
      name: "Boar", met: "The first night, wave three", len: [8, 10], cross: 21, takes: 2,
      trick: "Slow among the trees. Once the light touches it, it charges at twice the speed. It takes two logs.", beaten: "Start its long word while it is still in the dark.",
      col: { hide: "#6b4a34", mane: "#3a281c", tusk: "#efe6cf", snout: "#8a6248" }, bits: { shape: "fur", cols: ["#8a6248", "#3a281c"], size: 6 }, exit: "skid", reach: "blast",
      voice: { f: 105, wave: "sawtooth", nz: 420, cry: "grunt" },
      draw(g, q, t, a, s, c) {
        const b = Math.sin(t * (c && c.charge ? 16 : 8) + s);
        g.fillStyle = q("mane"); for (const [x, d] of [[17, b], [9, -b], [-13, b], [-21, -b]]) poly(g, [[x + 3, 9], [x + 2 + d * 3, 23], [x - 3 + d * 3, 23], [x - 3, 9]]);
        g.fillStyle = q("hide"); g.beginPath(); g.moveTo(-28, 8); g.bezierCurveTo(-32, -14, -10, -24, 6, -20); g.lineTo(15, -18); g.bezierCurveTo(26, -14, 32, -4, 35, 5); g.lineTo(27, 11); g.lineTo(-24, 12); g.closePath(); g.fill();
        g.fillStyle = q("mane"); poly(g, [[-22, -16], [-14, -27 - a.alert * 5], [-8, -20], [-2, -29 - a.alert * 5], [4, -20], [9, -27 - a.alert * 4], [12, -18]]);
        g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-37, -6, -33, -12); g.quadraticCurveTo(-32, -5, -27, -3); g.fill();
        g.fillStyle = q("snout"); ell(g, 32, 4, 5, 5.5);
        g.fillStyle = q("tusk"); poly(g, [[27, 6], [31, -5], [24, 4]]);
      }, eyes: [[23, -7, 2]],
    },
    owl: {
      name: "Owl", met: "The second night", len: [4, 5], cross: 8.5, takes: 1, above: true,
      trick: "It glides in on a curve. One wrong key in its word and it veers away to come round again.", beaten: "Type its word once, cleanly. Slow is fine.",
      col: { wing: "#a8895a", bar: "#6f5636", belly: "#e7d8b0", face: "#d8c69a" }, bits: { shape: "feather", cols: ["#e7d8b0", "#a8895a"], size: 7 }, exit: "swoop", reach: "lift",
      voice: { f: 360, wave: "sine", nz: 900, cry: "hoot" },
      draw(g, q, t, a, s) {
        const f = 0.9 + 0.1 * Math.sin(t * 3 + s) - a.hit * 0.2;
        for (const d of [-1, 1]) { g.fillStyle = q("wing"); poly(g, [[d * 5, -6], [d * 22 * f, -16], [d * 40 * f, -11], [d * 47 * f, 1], [d * 39 * f, 3], [d * 37 * f, 10], [d * 29 * f, 7], [d * 26 * f, 14], [d * 17 * f, 9], [d * 8, 12]]); g.fillStyle = q("bar"); poly(g, [[d * 14 * f, -9], [d * 38 * f, -6], [d * 36 * f, -2], [d * 13 * f, -4]]); }
        g.fillStyle = q("wing"); poly(g, [[-7, 14], [0, 27], [7, 14]]);
        g.fillStyle = q("belly"); ell(g, 0, 3, 9, 13);
        g.fillStyle = q("face"); ell(g, 0, -11, 9.5, 8.5); g.fillStyle = q("wing"); for (const d of [-1, 1]) poly(g, [[d * 3, -17], [d * 10, -25 - a.alert * 4], [d * 8, -14]]);
        g.fillStyle = q("bar"); poly(g, [[-1.6, -9], [1.6, -9], [0, -5]]);
      }, eyes: [[-3.8, -12, 2.9], [3.8, -12, 2.9]],
    },
    fox: {
      name: "Fox", met: "The second night, wave two", len: [3, 4], cross: 12, takes: 1,
      trick: "A word in two halves. At the half it springs to another side of the wood.", beaten: "Type the first half, find it again, type the second.",
      col: { coat: "#d0662e", sock: "#3a241a", tip: "#f6ead6", ear: "#8a3d1c" }, bits: { shape: "fur", cols: ["#e98a4a", "#f6ead6"], size: 5 }, exit: "somersault", reach: "grab",
      voice: { f: 700, wave: "triangle", nz: 1500, cry: "yip" },
      draw(g, q, t, a, s) {
        const b = Math.sin(t * 10 + s), tail = Math.sin(t * 4 + s) * 4 + a.taunt * 10;
        g.fillStyle = q("sock"); for (const [x, d] of [[-17, b], [-11, -b], [9, -b], [15, b]]) poly(g, [[x + 2, 8], [x + 2 + d * 3, 22], [x - 2 + d * 3, 22], [x - 2, 8]]);
        g.fillStyle = q("coat"); g.beginPath(); g.moveTo(-20, 3); g.bezierCurveTo(-32, -2, -44, -16 - tail, -50, -5 - tail); g.bezierCurveTo(-48, 6, -34, 10, -21, 9); g.lineTo(22, 6); g.lineTo(36, 2); g.lineTo(27, -5); g.lineTo(12, -7); g.bezierCurveTo(2, -9, -12, -9, -20, 3); g.closePath(); g.fill();
        g.fillStyle = q("tip"); ell(g, -46, -8 - tail, 6, 5); poly(g, [[22, 6], [36, 2], [28, 0]]);
        g.fillStyle = q("ear"); poly(g, [[25, -5], [25, -18 - a.alert * 4], [20, -8]]); poly(g, [[18, -7], [15, -19 - a.alert * 4], [12, -7]]);
      }, eyes: [[26, -6, 1.7]],
    },
    toad: {
      name: "Toad", met: "The marsh, the third night", len: [3, 4], cross: 0, takes: 1,
      trick: "It sits quite still. It hops one long hop each time any other word is finished.", beaten: "Take it early, or it rides in on your own good typing.",
      col: { skin: "#6f8f3a", belly: "#cdd49a", wart: "#4c6626", throat: "#e9e2a8" }, bits: { shape: "drop", cols: ["#9fc25a", "#cdd49a"], size: 3 }, exit: "hop", reach: "sit",
      voice: { f: 110, wave: "square", nz: 300, cry: "croak" },
      draw(g, q, t, a, s) {
        const puff = 0.3 + 0.7 * Math.max(a.alert, Math.max(0, Math.sin(t * 2.2 + s)) * 0.5), sq = 1 - a.hop * 0.25;
        g.save(); g.scale(1 + a.hop * 0.12, sq);
        g.fillStyle = q("skin"); poly(g, [[-20, 12], [-30, 6], [-26, 16], [-14, 17]]); poly(g, [[14, 14], [26, 18], [30, 12], [18, 8]]);
        ell(g, 0, 4, 20, 13); ell(g, 14, -5, 10, 8);
        g.fillStyle = q("throat"); ell(g, 17, 3, 5 + puff * 6, 4 + puff * 5);
        g.fillStyle = q("belly"); ell(g, -2, 10, 14, 5);
        g.fillStyle = q("wart"); for (const [x, y] of [[-9, -2], [-2, 1], [-13, 5], [4, -4]]) ell(g, x, y, 2, 1.6);
        g.restore();
      }, eyes: [[17, -11, 2.4]],
    },
    bat: {
      name: "Bats", met: "The ridge, the fourth night", len: [3, 5], cross: 10, takes: 1, above: true,
      trick: "Two, one behind the other, with the same word.", beaten: "Type the word, then type it again from memory.",
      col: { wing: "#6c5a94", bone: "#3d3158", body: "#2c2440", ear: "#8f7cb8" }, bits: { shape: "ring", cols: ["#b9a8e0", "#6c5a94"], size: 4 }, exit: "tumble", reach: "carry",
      voice: { f: 2900, wave: "sine", nz: 5200, cry: "chirp" },
      draw(g, q, t, a, s) {
        const f = 0.55 + 0.45 * Math.sin(t * 13 + s) * (1 - a.alert);
        for (const d of [-1, 1]) { g.fillStyle = q("wing"); poly(g, [[0, -4], [d * 14, -16 * f - 4], [d * 34, -8 * f - 2], [d * 30, 4], [d * 22, 0], [d * 16, 8], [d * 9, 2], [0, 8]]); g.strokeStyle = q("bone"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -3); g.lineTo(d * 14, -16 * f - 4); g.lineTo(d * 34, -8 * f - 2); g.moveTo(d * 14, -16 * f - 4); g.lineTo(d * 22, 0); g.stroke(); }
        g.fillStyle = q("body"); ell(g, 0, 1, 5, 9); ell(g, 0, -8, 5, 4.6);
        g.fillStyle = q("ear"); for (const d of [-1, 1]) poly(g, [[d * 1.5, -11], [d * 5, -19], [d * 5.5, -9]]);
      }, eyes: [[-2, -9, 1.1], [2, -9, 1.1]],
    },
    hedgehog: {
      name: "Hedgehog", met: "The second night, wave three", len: [5, 6], cross: 15, takes: 1,
      trick: "A wrong key and it curls into a ball of quills for a moment. Nothing can be typed at it then.", beaten: "No wrong keys, or wait out the curl.",
      col: { quill: "#3f3027", tip: "#d8c7a6", face: "#b08a62", nose: "#241a14" }, bits: { shape: "quill", cols: ["#d8c7a6", "#7a5f48"], size: 9 }, exit: "roll", reach: "scatter",
      voice: { f: 520, wave: "square", nz: 5200, cry: "rattle" },
      draw(g, q, t, a, s) {
        const curl = a.curl, b = Math.sin(t * 12 + s) * (1 - curl);
        if (curl < 0.6) { g.fillStyle = q("nose"); for (const [x, d] of [[-10, b], [8, -b]]) poly(g, [[x + 2, 9], [x + 2 + d * 2, 17], [x - 2 + d * 2, 17], [x - 2, 9]]); g.fillStyle = q("face"); poly(g, [[10, -4], [26 - curl * 14, 5], [10, 11]]); g.fillStyle = q("nose"); ell(g, 25 - curl * 14, 5, 2, 2); }
        g.fillStyle = q("quill"); ell(g, -2 + curl * 2, 0, 17, 13 + curl * 3);
        g.strokeStyle = q("tip"); g.lineWidth = 1.5; g.beginPath();
        for (let i = 0; i < 15; i++) { const an = Math.PI * (1.05 + i / 14 * 0.95) + (curl ? i * 0.45 * curl : 0), r0 = 12, r1 = 19 + a.alert * 5 + curl * 4 + ((i * 7) % 3); g.moveTo(-2 + Math.cos(an) * r0, Math.sin(an) * r0 * 0.8); g.lineTo(-2 + Math.cos(an) * r1, Math.sin(an) * r1 * 0.8); }
        g.stroke();
      }, eyes: [[16, -1, 1.5]],
    },
    crow: {
      name: "Crow", met: "The ridge, the fourth night, wave two", len: [4, 6], cross: 7.5, takes: 1, above: true,
      trick: "The quickest thing in the wood. If it reaches the fire it flies off slowly with a burning log, and has a new word.", beaten: "Beat it on the way in, or on the way out to win the log back.",
      col: { wing: "#1d2230", sheen: "#48689c", beak: "#e0a030", tail: "#121620" }, bits: { shape: "feather", cols: ["#1d2230", "#48689c"], size: 8 }, exit: "drop", reach: "steal",
      voice: { f: 480, wave: "sawtooth", nz: 1200, cry: "caw" },
      draw(g, q, t, a, s, c) {
        const f = 0.6 + 0.4 * Math.sin(t * 11 + s) + a.alert * 0.3;
        g.fillStyle = q("tail"); poly(g, [[-6, 12], [0, 28], [6, 12]]);
        for (const d of [-1, 1]) { g.fillStyle = q("wing"); poly(g, [[d * 4, -6], [d * 20 * f, -14], [d * 38 * f, -4], [d * 34 * f, 4], [d * 28 * f, 1], [d * 24 * f, 9], [d * 18 * f, 4], [d * 12, 11], [d * 5, 9]]); g.fillStyle = q("sheen"); poly(g, [[d * 8, -6], [d * 24 * f, -10], [d * 22 * f, -5], [d * 8, -2]]); }
        g.fillStyle = q("wing"); ell(g, 0, 2, 7, 12); ell(g, 0, -11, 6, 6);
        g.fillStyle = q("beak"); poly(g, [[-2.4, -15], [0, -24 - a.alert * 3], [2.4, -15]]);
        if (c && c.carry) { g.strokeStyle = "#5a3a22"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(-10, 14); g.lineTo(10, 16); g.stroke(); g.fillStyle = WARM; ell(g, 10, 16, 3.5, 3.5); }
      }, eyes: [[-2.6, -12, 1.4], [2.6, -12, 1.4]],
    },
    snail: {
      name: "Snail", met: "The marsh, the third night, wave two", len: [11, 14], cross: 34, takes: 1,
      trick: "Very slow, with one very long word. It keeps what you have typed when you let it go.", beaten: "Type it in pieces, between other words.",
      col: { body: "#c9a27c", shell: "#a5523a", band: "#e3b58a", foot: "#9a7858" }, bits: { shape: "drop", cols: ["#bfe0d0", "#e3b58a"], size: 3 }, exit: "shell", reach: "douse",
      voice: { f: 170, wave: "sine", nz: 600, cry: "glide" },
      draw(g, q, t, a, s) {
        const st = Math.sin(t * 1.6 + s) * 2, hide = a.alert;
        g.fillStyle = q("foot"); g.beginPath(); g.moveTo(-22, 12); g.quadraticCurveTo(0, 16 + st * 0.3, 24 + st, 12); g.lineTo(26 + st, 6); g.lineTo(-18, 6); g.closePath(); g.fill();
        g.fillStyle = q("body"); ell(g, 20 + st - hide * 8, 2, 8 - hide * 4, 7);
        g.strokeStyle = q("body"); g.lineWidth = 2.2; g.lineCap = "round"; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(23 + st - hide * 8, -3); g.lineTo(26 + st + d * 3 - hide * 10, -14 + hide * 9); } g.stroke();
        g.fillStyle = q("shell"); ell(g, -4, -4, 17, 15);
        g.strokeStyle = q("band"); g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 40; i++) { const an = i * 0.36, r = 14 - i * 0.33; const x = -4 + Math.cos(an) * r, y = -4 + Math.sin(an) * r * 0.88; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      }, eyes: [],
    },
    firefly: {
      name: "Firefly", met: "The first night, wave four. A friend.", len: [5, 6], cross: 0, takes: 0, above: true, friend: true,
      trick: "It never harms the fire. It drifts round the edge of the light for ten seconds and goes.", beaten: "Its word widens the ring for a while. It costs the time a moth would take.",
      col: { body: "#2c2a1e", wing: "#cfd6c0", glow: "#ffe27a" }, bits: { shape: "star", cols: ["#ffe27a", "#fff6c8"], size: 4 }, exit: "join", reach: "join",
      voice: { f: 1320, wave: "sine", nz: 6000, cry: "bell" },
      draw(g, q, t, a, s) {
        const gl = 0.55 + 0.45 * Math.sin(t * 2.6 + s) + a.alert * 0.4;
        g.globalAlpha *= 0.22 * gl; g.fillStyle = "#ffe27a"; ell(g, 0, 6, 17, 17); g.globalAlpha /= 0.22 * gl;
        g.fillStyle = q("wing"); for (const d of [-1, 1]) ell(g, d * (6 + Math.sin(t * 30) * 1.2), -4, 6, 3, d * 0.5);
        g.fillStyle = q("body"); ell(g, 0, -1, 3, 6);
        g.fillStyle = "#ffe27a"; g.globalAlpha *= clamp(0.5 + 0.5 * gl); ell(g, 0, 6, 4.6, 5); g.globalAlpha = 1;
      }, eyes: [],
    },
    elder: {
      name: "The Elder", met: "The last wave of a night in the clearing. A great one, in three parts.", len: [12, 24], cross: 30, takes: 3, great: true,
      trick: "A phrase of three words. At each word done it gives ground, sheds leaves, and a pack of moths comes from behind it.", beaten: "The phrase, word by word, with the moths between.",
      col: { moss: "#3f5540", bark: "#2a3328", antler: "#d8c9a8", leaf: "#7da050" }, bits: { shape: "leaf", cols: ["#7da050", "#c9b24a", "#d8823a"], size: 6 }, exit: "kneel", reach: "crush", size: 1.2,
      voice: { f: 98, wave: "triangle", nz: 260, cry: "horn" },
      draw(g, q, t, a, s) {
        const sw = Math.sin(t * 1.2 + s) * 1.5, low = a.alert * 8;
        g.strokeStyle = q("antler"); g.lineWidth = 3.4; g.lineCap = "round"; g.beginPath();
        for (const d of [-1, 1]) for (const [x0, y0, x1, y1] of [[5, -43, 26, -70], [15, -56, 34, -54], [20, -63, 20, -83], [23, -68, 38, -76], [10, -50, 6, -66]]) { g.moveTo(d * x0, y0 + low); g.lineTo(d * x1 + sw, y1 + low); } g.stroke();
        g.fillStyle = q("moss"); g.beginPath(); g.moveTo(-32, 46); g.bezierCurveTo(-38, 2, -22, -16, -9, -18); g.lineTo(-10, -34 + low); g.lineTo(10, -34 + low); g.lineTo(9, -18); g.bezierCurveTo(22, -16, 38, 2, 32, 46); g.closePath(); g.fill();
        g.fillStyle = q("bark"); poly(g, [[0, -20 + low], [-10, -37 + low], [0, -47 + low], [10, -37 + low]]); for (const [x, y, w] of [[-18, 10, 9], [8, 22, 12], [-6, 34, 8], [16, 2, 7]]) ell(g, x, y, w, 3);
        g.fillStyle = q("leaf"); for (const [x, y] of [[-24, 0], [20, 14], [-12, 26], [26, 34], [-28, 30]]) ell(g, x, y, 4, 2.4, 0.6);
      }, eyes: [[-3.8, -37, 2.3], [3.8, -37, 2.3]],
    },
  };
  /* Kin: a creature that shares a body with another and differs in its
     coat, its size, its voice's pitch and, above all, its trick. This is
     how sixty can be drawn: a dozen bodies, five or so kin to each. */
  const kin = (base, o) => ({ ...BEASTS[base], family: base, ...o, col: { ...BEASTS[base].col, ...(o.col || {}) }, voice: { ...BEASTS[base].voice, ...(o.voice || {}) } });
  Object.assign(BEASTS, {
    luna: kin("moth", { name: "Luna moth", met: "The river, the second night there", len: [5, 6], cross: 11, size: 1.35, trick: "Beaten, it breaks into two small moths, each with a short word.", beaten: "Its word, and then the two.", col: { wing: "#a9d6a0", spot: "#e8e4a8", body: "#5d7a58" }, bits: { shape: "leaf", cols: ["#a9d6a0", "#e8e4a8"], size: 4 }, exit: "tumble", voice: { f: 1100 } }),
    scarab: kin("beetle", { name: "Scarab", met: "The ruins", trick: "It runs a little faster at every key that strikes it.", beaten: "All in one breath, or not begun.", col: { shell: "#b58a1a", sheen: "#f2d46a", head: "#5a430c", leg: "#3a2c08" }, bits: { shape: "chip", cols: ["#f2d46a", "#b58a1a"], size: 4 }, exit: "roll", voice: { f: 430 } }),
    hornet: kin("beetle", { name: "Hornet", met: "The old orchard", size: 0.62, len: [4, 5], cross: 9, trick: "Quicker with each wrong key typed at anything at all.", beaten: "Care, everywhere.", col: { shell: "#e0b020", sheen: "#fff0a0", head: "#2a2208", leg: "#2a2208" }, bits: { shape: "line", cols: ["#e0b020", "#fff0a0"], size: 2 }, exit: "flutter", reach: "burn", voice: { f: 660, cry: "rattle" } }),
    wolf: kin("fox", { name: "Wolf", met: "The mountain pass", size: 1.25, len: [4, 6], cross: 13, trick: "They come as two. When one is beaten the other howls and quickens.", beaten: "Both close together, so the howl comes late.", col: { coat: "#7d8794", sock: "#3a4048", tip: "#d9dee6", ear: "#4a525c" }, bits: { shape: "fur", cols: ["#9aa4b0", "#d9dee6"], size: 6 }, exit: "skid", voice: { f: 280, cry: "horn" } }),
    stoat: kin("fox", { name: "Stoat", met: "The snow", size: 0.8, len: [5, 6], cross: 9, trick: "Half typed, it darts back toward the trees, then comes again faster.", beaten: "The second half before it turns.", col: { coat: "#eef0ea", sock: "#cfd3c8", tip: "#1a1a1a", ear: "#cfd3c8" }, bits: { shape: "fur", cols: ["#eef0ea", "#9a9a92"], size: 4 }, exit: "flip", voice: { f: 1150 } }),
    frog: kin("toad", { name: "Tree frog", met: "The river", size: 0.8, len: [3, 4], trick: "It leaps a long way every two seconds, whatever you do.", beaten: "Between two leaps.", col: { skin: "#3fae6a", belly: "#e6f0b0", wart: "#2a7a48", throat: "#f0e070" }, bits: { shape: "drop", cols: ["#3fae6a", "#f0e070"], size: 3 }, exit: "somersault", voice: { f: 250 } }),
    pondsnail: kin("snail", { name: "Pond snail", met: "The river, wave three", len: [8, 9], cross: 20, trick: "Quick, for a snail. It keeps what you have typed, as its cousin does.", beaten: "In two pieces.", col: { body: "#8fb0a8", shell: "#3f6f78", band: "#9fd0c8", foot: "#6a8a84" }, bits: { shape: "drop", cols: ["#9fd0c8", "#3f6f78"], size: 3 }, exit: "flip", voice: { f: 250 } }),
    barnowl: kin("owl", { name: "Barn owl", met: "The ruins, wave two", trick: "It comes round twice: two clean words, the second a new one.", beaten: "Two clean words.", col: { wing: "#e6dcc6", bar: "#c9a66a", belly: "#fbf6ea", face: "#fbf6ea" }, bits: { shape: "feather", cols: ["#fbf6ea", "#c9a66a"], size: 7 }, exit: "drop", voice: { f: 540 } }),
    porcupine: kin("hedgehog", { name: "Porcupine", met: "The mountain pass, wave two", size: 1.35, len: [7, 8], cross: 18, takes: 2, trick: "A wrong key and it curls for three seconds, and keeps rolling toward the fire. It takes two logs.", beaten: "No wrong keys at all.", col: { quill: "#2a2420", tip: "#f2ead8", face: "#6a5240", nose: "#120e0c" }, bits: { shape: "quill", cols: ["#f2ead8", "#8a7a66"], size: 13 }, exit: "skid", reach: "blast", voice: { f: 300 } }),
  });
  const famOf = (kind) => BEASTS[kind].family || kind;
  const ORDER = ["moth", "luna", "beetle", "scarab", "hornet", "boar", "owl", "barnowl", "fox", "wolf", "stoat", "hedgehog", "porcupine", "toad", "frog", "snail", "pondsnail", "bat", "crow", "firefly", "elder"];
  const ROOM = { moth: [24, 20], beetle: [36, 26], boar: [34, 28], owl: [30, 32], fox: [26, 28], toad: [22, 24], bat: [26, 16], hedgehog: [26, 22], crow: [30, 32], snail: [26, 22], firefly: [14, 18], elder: [104, 60] };

  /* ---- what flies: one small engine, many shapes ---- */
  function makeFx() {
    const ps = [];
    function add(o) { if (ps.length < 700) ps.push({ life: 0.6, max: 0, vx: 0, vy: 0, g: 0, drag: 2.5, rot: R() * TAU, vr: (R() - 0.5) * 10, size: 3, a: 1, grow: 0, ...o, max: o.life || 0.6 }); }
    function burst(x, y, n, bits, { speed = 120, spread = TAU, dir = 0, g = 80, life = 0.6, even = false, size = 1 } = {}) {
      for (let i = 0; i < n; i++) { const an = even ? dir + (i / n) * TAU : dir + (R() - 0.5) * spread, v = even ? speed : speed * (0.35 + R() * 0.8); add({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, g, life: life * (0.7 + R() * 0.6), shape: bits.shape, color: bits.cols[i % bits.cols.length], size: bits.size * size }); }
    }
    function step(dt) { for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.life -= dt; if (p.life <= 0) { ps.splice(i, 1); continue; } const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.size += p.grow * dt; } }
    function draw(g, k) {
      for (const p of ps) {
        const u = p.life / p.max, s = p.size * k;
        g.globalAlpha = clamp(u * 1.6) * p.a; g.fillStyle = g.strokeStyle = p.color; g.lineCap = "round";
        g.save(); g.translate(p.x, p.y);
        if (p.shape === "dot") { g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); }
        else if (p.shape === "line") { g.lineWidth = s; g.beginPath(); g.moveTo(0, 0); g.lineTo(-p.vx * 0.04, -p.vy * 0.04); g.stroke(); }
        else if (p.shape === "ring") { g.lineWidth = 1.6 * k; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.stroke(); }
        else if (p.shape === "puff") { g.globalAlpha *= 0.5; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); }
        else { g.rotate(p.rot);
          if (p.shape === "feather") { g.beginPath(); g.ellipse(0, 0, s, s * 0.32, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); }
          else if (p.shape === "chip") { g.beginPath(); g.moveTo(-s, s * 0.6); g.lineTo(s * 0.9, s * 0.2); g.lineTo(-s * 0.1, -s); g.closePath(); g.fill(); }
          else if (p.shape === "leaf") { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.8, s, 0); g.quadraticCurveTo(0, s * 0.8, -s, 0); g.fill(); }
          else if (p.shape === "quill") { g.lineWidth = 1.6 * k; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); }
          else if (p.shape === "fur") { g.lineWidth = 1.8 * k; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.7, s, 0); g.stroke(); }
          else if (p.shape === "drop") { g.beginPath(); g.ellipse(0, 0, s * 0.7, s * 1.2, 0, 0, TAU); g.fill(); }
          else if (p.shape === "star") { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.4 : s * 1.3, an = (i / 8) * TAU; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); }
          else if (p.shape === "log") { g.lineWidth = 7 * k; g.strokeStyle = "#5a3a22"; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.fillStyle = WARM; g.beginPath(); g.arc(s, 0, 3 * k, 0, TAU); g.fill(); }
        }
        g.restore();
      }
      g.globalAlpha = 1;
    }
    return { add, burst, step, draw, get n() { return ps.length; } };
  }
  const SPARK = { shape: "line", cols: [GOLD, WARM], size: 2.2 }, ASH = { shape: "dot", cols: ["#8d8a80", "#b9b4a6"], size: 1.8 }, STAR = { shape: "star", cols: [GOLD, PALE], size: 4 }, DUST = { shape: "puff", cols: ["#8a7a66", "#6b5f50"], size: 5 };

  /* ---- a creature as it holds itself, and the eight moments ---- */
  const newPose = () => ({ alert: 0, hit: 0, taunt: 0, curl: 0, hop: 0 });
  function settle(c, dt) { const a = c.a; a.alert = Math.max(0, a.alert - dt * 2.2); a.hit = Math.max(0, a.hit - dt * 8); a.taunt = Math.max(0, a.taunt - dt * 2.5); a.hop = Math.max(0, a.hop - dt * 3); if (!(c.curlFor > 0)) a.curl = Math.max(0, a.curl - dt * 4); else a.curl = Math.min(1, a.curl + dt * 9); }
  /* `w`: where things are. x, y the creature; fx, fy the fire; k the size.
     `on` gets the things only the stage can do: a camera punch, a shake,
     an exit, a log flying. */
  function moment(F, what, c, w, on = {}) {
    const B = BEASTS[c.kind], { x, y, fx, fy, k } = w, away = Math.atan2(y - fy, x - fx), toward = away + Math.PI, a = c.a, kf = famOf(c.kind);
    const extra = B.bits;
    if (what === "take") {
      a.alert = 1;
      /* A ring closes on it, and it answers in its own way. */
      F.add({ x, y, shape: "ring", color: GOLD, size: 34, grow: -70, life: 0.32, drag: 0 });
      if (kf === "bat") for (let i = 0; i < 3; i++) F.add({ x, y, shape: "ring", color: "#b9a8e0", size: 6 + i * 9, grow: 60, life: 0.5, drag: 0, a: 0.7 });
      if (kf === "boar") F.burst(x - Math.cos(away) * 10 * k, y + 18 * k, 5, DUST, { speed: 40, g: -20, life: 0.6 });
      if (kf === "firefly") F.burst(x, y, 6, extra, { speed: 40, g: 0, life: 0.7 });
      if (kf === "elder") F.burst(x, y - 40 * k, 6, extra, { speed: 50, g: 60, life: 1.2 });
    } else if (what === "key") {
      a.hit = 1;
      F.burst(x, y, 4, SPARK, { speed: 110, dir: away, spread: 1.6, life: 0.3 });
      F.burst(x, y, kf === "hedgehog" ? 3 : 2, extra, { speed: 90, dir: away, spread: 2.2, life: 0.55 });
      if (kf === "beetle") F.add({ x, y, shape: "ring", color: "#7fd6c4", size: 8, grow: 90, life: 0.22, drag: 0 });
      if (kf === "snail") F.burst(x, y + 8 * k, 2, extra, { speed: 30, g: 120, life: 0.5 });
      if (kf === "toad") F.add({ x, y: y + 12 * k, shape: "ring", color: "#cdd49a", size: 6, grow: 50, life: 0.35, drag: 0, a: 0.6 });
    } else if (what === "miss") {
      a.taunt = 1;
      /* The spark falls short and goes to ash. */
      const mx = fx + (x - fx) * 0.62, my = fy + (y - fy) * 0.62;
      F.burst(mx, my, 6, ASH, { speed: 40, g: 140, life: 0.7 });
      if (kf === "boar") for (const d of [-1, 1]) F.add({ x: x + Math.cos(toward) * 30 * k, y: y + d * 4 * k, vx: Math.cos(toward) * 60, vy: -20, shape: "puff", color: "#d9d3c4", size: 4, grow: 14, life: 0.5 });
      if (kf === "hedgehog") { c.curlFor = c.kind === "porcupine" ? 3 : 1.4; F.burst(x, y, 10, extra, { speed: 70, even: true, g: 0, life: 0.35 }); }
      if (kf === "toad") F.add({ x: x + Math.cos(toward) * 20 * k, y, vx: Math.cos(toward) * 200, vy: Math.sin(toward) * 200, shape: "line", color: "#e58a9a", size: 3, life: 0.14, drag: 0 });
      if (kf === "crow" || kf === "owl") F.burst(x, y, 2, extra, { speed: 50, g: 60, life: 0.9 });
      if (kf === "moth") F.burst(x, y, 8, extra, { speed: 50, g: 20, life: 0.6 });
      if (kf === "elder") { on.shake && on.shake(0.5); F.add({ x, y: y + 44 * k, shape: "ring", color: "#8a7a66", size: 10, grow: 120, life: 0.5, drag: 0, a: 0.6 }); }
      if (kf === "snail") F.add({ x: x + 24 * k, y: y - 10 * k, shape: "ring", color: "#bfe0d0", size: 2, grow: 10, life: 0.6, drag: 0, vy: -20 });
      if (kf === "fox") F.burst(x - 40 * k, y, 3, extra, { speed: 40, g: 40 });
      if (kf === "bat") F.add({ x, y, shape: "ring", color: "#b9a8e0", size: 4, grow: 110, life: 0.25, drag: 0 });
      if (kf === "firefly") a.alert = 0;
      if (kf === "beetle") F.burst(x, y - 26 * k, 2, { shape: "line", cols: ["#7fd6c4"], size: 2 }, { speed: 60, dir: -Math.PI / 2, spread: 1 });
    } else if (what === "beat" || what === "clean" || what === "chain" || what === "near") {
      const n = B.great ? 36 : 14;
      if (what === "clean") {
        /* What flies off it leaves as one even ring, with a ring of gold. */
        F.burst(x, y, n, extra, { speed: 150, even: true, g: 0, life: 0.7, size: 1.2 });
        F.add({ x, y, shape: "ring", color: GOLD, size: 6, grow: 170, life: 0.45, drag: 0 }); F.burst(x, y, 5, STAR, { speed: 60, g: -30, life: 0.8 });
      } else F.burst(x, y, n, extra, { speed: 150, dir: away, spread: 3.4, life: 0.75 });
      F.burst(x, y, 8, SPARK, { speed: 170, life: 0.35 });
      if (what === "chain") { const steps = 7, px = w.fromX ?? fx, py = w.fromY ?? fy; for (let i = 0; i <= steps; i++) F.add({ x: px + (x - px) * (i / steps) + (R() - 0.5) * 14 * k, y: py + (y - py) * (i / steps) + (R() - 0.5) * 14 * k, shape: "star", color: i % 2 ? GOLD : WARM, size: 3, life: 0.25 + i * 0.04, drag: 0 }); }
      if (what === "near") { F.add({ x: fx, y: fy, shape: "ring", color: PALE, size: 12, grow: 320, life: 0.5, drag: 0 }); F.burst(x, y, 8, DUST, { speed: 60, dir: away, spread: 1.4, g: -10, life: 0.7 }); on.punch && on.punch(0.07); }
      if (kf === "toad") for (let i = 0; i < 3; i++) F.add({ x, y: y + 12 * k, shape: "ring", color: "#cdd49a", size: 4 + i * 8, grow: 70, life: 0.5 + i * 0.1, drag: 0, a: 0.6 });
      if (kf === "snail") F.burst(x, y, 10, extra, { speed: 80, g: 160, life: 0.7 });
      if (kf === "firefly") F.burst(x, y, 12, extra, { speed: 90, dir: toward, spread: 1, g: 0, life: 0.8 });
      if (kf === "elder") { on.shake && on.shake(0.8); F.burst(x, y - 50 * k, 40, extra, { speed: 130, g: 90, life: 1.6 }); }
      on.exit && on.exit(c, B.exit);
    } else if (what === "reach") {
      const way = B.reach;
      F.burst(fx, fy, B.takes > 1 ? 30 : 16, SPARK, { speed: 200, life: 0.5 });
      const log = (vx, vy, g = 200) => F.add({ x: fx, y: fy + 6 * k, vx, vy, g, shape: "log", size: 12, life: 1.1, drag: 0.6, vr: 6 });
      if (way === "burn") { F.burst(fx, fy - 20 * k, 14, extra, { speed: 70, g: -60, life: 0.8 }); F.add({ x: fx, y: fy - 20 * k, shape: "ring", color: "#e9dcb8", size: 4, grow: 80, life: 0.4, drag: 0 }); log(40, -30); }
      if (way === "roll") { log(Math.cos(away) * 130, Math.sin(away) * 60, 0); F.burst(fx, fy, 4, extra); }
      if (way === "blast") { log(-190, -120); log(200, -90); F.burst(fx, fy + 10 * k, 12, DUST, { speed: 120, g: -20, life: 0.8 }); on.shake && on.shake(0.7); }
      if (way === "lift") { log(Math.cos(away) * 60, -260, 20); F.burst(fx, fy - 30 * k, 6, extra, { speed: 60, g: 50, life: 1 }); }
      if (way === "grab") { log(Math.cos(away) * 240, Math.sin(away) * 120 - 60, 60); F.burst(fx, fy, 5, extra); }
      if (way === "sit") { F.burst(fx, fy - 10 * k, 12, { shape: "puff", cols: ["#d9e2e0", "#b9c6c8"], size: 6 }, { speed: 50, dir: -Math.PI / 2, spread: 1.2, g: -60, life: 1.1 }); log(30, -20); }
      if (way === "carry") { log(-70, -230, 10); F.add({ x: fx, y: fy, shape: "ring", color: "#b9a8e0", size: 6, grow: 140, life: 0.4, drag: 0 }); }
      if (way === "scatter") { F.burst(fx, fy, 16, extra, { speed: 170, even: true, g: 0, life: 0.5 }); F.burst(fx, fy, 14, { shape: "dot", cols: [WARM, "#e8502a"], size: 2.4 }, { speed: 160, g: 120, life: 0.9 }); log(120, -60); }
      if (way === "steal") { F.burst(fx, fy - 10 * k, 6, extra, { speed: 70, g: 50, life: 1 }); }
      if (way === "douse") { F.burst(fx, fy, 14, extra, { speed: 90, g: 200, life: 0.7 }); F.burst(fx, fy - 16 * k, 10, { shape: "puff", cols: ["#d9e2e0"], size: 7 }, { speed: 40, dir: -Math.PI / 2, spread: 1, g: -50, life: 1.3 }); log(-40, -20); }
      if (way === "crush") { log(-200, -150); log(210, -110); log(20, -260); on.shake && on.shake(1); F.burst(fx, fy, 30, extra, { speed: 160, g: 90, life: 1.5 }); }
      if (way === "join") F.burst(fx, fy - 20 * k, 10, extra, { speed: 60, g: -40, life: 0.9 });
    }
  }

  /* One creature, drawn. `lit` 0 to 1; `pose` an exit's own turn and fade. */
  function drawBeast(g, c, x, y, k, t, lit, toFire, pose = null) {
    const B = BEASTS[c.kind], a = c.a, dark = 0.5 - 0.44 * lit;
    const q = (name) => mix(B.col[name], NIGHT, dark);
    const size = (B.size || 1) * k * (pose ? pose.scale ?? 1 : 1);
    const push = a.hit * 4 * k, ox = -Math.cos(toFire) * push + (a.taunt ? Math.sin(t * 40) * a.taunt * 1.5 * k : 0), oy = -Math.sin(toFire) * push;
    g.save();
    g.translate(x + ox + (pose ? pose.dx : 0), y + oy + (pose ? pose.dy : 0));
    g.globalAlpha = pose ? pose.alpha : 1;
    const faceLeft = Math.cos(toFire) < 0;
    if (B.above) g.rotate(toFire + Math.PI / 2 + (pose ? pose.rot : 0));
    else { g.scale(faceLeft ? -1 : 1, 1); if (pose) g.rotate(pose.rot); }
    g.scale(size, size * (pose ? pose.sy ?? 1 : 1));
    if (!B.above && !pose) g.translate(0, -Math.abs(Math.sin(t * 8 + c.seed)) * (c.kind === "toad" || c.kind === "snail" ? 0 : 1.6));
    g.lineJoin = "round";
    /* In the dark the moon finds its edge, so it reads before its word is taken. */
    if (lit < 0.5 && !pose && !window.KTF2_PLAIN) { g.shadowColor = "rgba(140,180,220,.95)"; g.shadowBlur = 5; }
    B.draw(g, q, t, a, c.seed, c);
    g.shadowBlur = 0; g.shadowColor = "transparent";
    for (const [ex, ey, er] of B.eyes) {
      const blink = ((t * 0.31 + c.seed) % 1) > 0.965 && !a.alert;
      if (blink) continue;
      g.fillStyle = lit > 0.5 ? GOLD : PALE; g.beginPath(); g.arc(ex, ey, er * (1 + a.alert * 0.5), 0, TAU); g.fill();
      g.fillStyle = "#0b0f0e"; g.beginPath(); g.arc(ex + (B.above ? 0 : 0.5), ey, er * 0.45, 0, TAU); g.fill();
    }
    g.restore(); g.globalAlpha = 1;
  }
  /* How a beaten creature leaves, from u = 0 to 1. `away` is the way out. */
  function exitPose(type, u, away, k, seed) {
    const e = u * u, far = 260 * k, ax = Math.cos(away), ay = Math.sin(away), nx = -ay, ny = ax;
    const out = (d, side = 0, lift = 0) => ({ dx: ax * d + nx * side, dy: ay * d + ny * side - lift });
    let p = { dx: 0, dy: 0, rot: 0, alpha: clamp(1.3 - u * 1.3), scale: 1, sy: 1 };
    if (type === "flutter") Object.assign(p, out(far * e, Math.sin(u * 16 + seed) * 26 * k), { rot: Math.PI + Math.sin(u * 16) * 0.5 });
    else if (type === "flip") Object.assign(p, out(far * Math.max(0, u - 0.25) * 1.3), { rot: Math.PI * clamp(u * 4), sy: u < 0.25 ? 1 - Math.sin(u * 4 * Math.PI) * 0.4 : 1 });
    else if (type === "skid") Object.assign(p, out(u < 0.3 ? -18 * k * Math.sin(u / 0.3 * Math.PI / 2) : far * (u - 0.3) * 1.6), { rot: u < 0.3 ? -0.25 * (u / 0.3) : 0, flip: u >= 0.3 });
    else if (type === "swoop") Object.assign(p, out(far * e * 1.4, Math.sin(u * 3) * 60 * k), { rot: Math.PI * clamp(u * 3), scale: 1 + u * 0.5 });
    else if (type === "somersault") Object.assign(p, out(far * e, 0, Math.sin(clamp(u * 2.5) * Math.PI) * 34 * k), { rot: -TAU * clamp(u * 2.5), flip: u > 0.4 });
    else if (type === "hop") Object.assign(p, out(far * u, 0, Math.abs(Math.sin(u * Math.PI * 2.5)) * 40 * k), { sy: 0.8 + Math.abs(Math.sin(u * Math.PI * 2.5)) * 0.35, flip: true });
    else if (type === "tumble") Object.assign(p, out(far * e, Math.sin(u * 22 + seed) * 18 * k), { rot: u * 14 });
    else if (type === "roll") Object.assign(p, out(far * e), { rot: u * 22, curl: 1 });
    else if (type === "drop") Object.assign(p, out(far * e * 0.8, 0, u * 90 * k), { rot: Math.PI + Math.sin(u * 20) * 0.3, scale: 1 + u * 0.3 });
    else if (type === "shell") Object.assign(p, out(far * e * 0.5), { rot: u * 9, alert: 1 });
    else if (type === "join") Object.assign(p, out(-far * 0.28 * u, Math.sin(u * 10) * 24 * k * (1 - u)), { scale: 1 - u * 0.5, alpha: 1 });
    else if (type === "kneel") Object.assign(p, { dy: u * 26 * k, sy: 1 - u * 0.45, alpha: clamp(1.6 - u * 1.6), alert: 1 });
    return p;
  }

  window.KTF2 = { BEASTS, ORDER, ROOM, famOf, makeFx, moment, drawBeast, exitPose, newPose, settle, mix, clamp, NIGHT, MOON, WARM, GOLD, PALE, SPARK, DUST };
})();
