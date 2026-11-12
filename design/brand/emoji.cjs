const m2 = require("fs").readFileSync(__dirname + "/avatars.cjs", "utf8");
const m3 = require("fs").readFileSync(__dirname + "/expressions-more.cjs", "utf8");
const a3 = m3.indexOf("const st ="); const pre3 = m3.slice(a3, m3.indexOf("(async () => {", a3));
eval(m2.slice(0, m2.indexOf("(async () => {")) + pre3 + `
for (const [k, v] of Object.entries(NEW)) EXPR[k] = v;
// render with a transparent outside: paper connected to the crop's edge becomes clear
async function renderEmoji(L, crop, S, [paper, ink, accent]) {
  const cx = tx(crop.left), cy = ty(crop.top), cw = crop.size * K;
  const lab = new Uint8Array(cw * cw);
  for (let y = 0; y < cw; y++) for (let x = 0; x < cw; x++) { const sy = cy + y, sx = cx + x;
    lab[y * cw + x] = sy >= 0 && sy < H && sx >= 0 && sx < W ? L[sy * W + sx] : 0; }
  const out = new Uint8Array(cw * cw), st = [];
  for (let i = 0; i < cw; i++) st.push(i, (cw - 1) * cw + i, i * cw, i * cw + cw - 1);
  while (st.length) { const p = st.pop(); if (out[p] || lab[p] !== 0) continue; out[p] = 1; const x = p % cw;
    if (x > 0) st.push(p - 1); if (x < cw - 1) st.push(p + 1); if (p >= cw) st.push(p - cw); if (p < cw * (cw - 1)) st.push(p + cw); }
  // a sticker outline: grow the figure outward by R pixels (at 4x) and paint that ring in the paper color
  const R = Math.round(cw * 0.022); let ring = new Uint8Array(cw * cw);
  for (let i = 0; i < cw * cw; i++) ring[i] = out[i] ? 0 : 1;
  for (let k = 0; k < R; k++) { const nx = ring.slice(); for (let i = 0; i < cw * cw; i++) if (!ring[i]) { const x = i % cw;
      if ((x > 0 && ring[i - 1]) || (x < cw - 1 && ring[i + 1]) || (i >= cw && ring[i - cw]) || (i < cw * (cw - 1) && ring[i + cw])) nx[i] = 1; } ring = nx; }
  const P = hex(paper), I = hex(ink), A = hex(accent || ink), buf = Buffer.alloc(cw * cw * 4);
  for (let i = 0; i < cw * cw; i++) { const l = lab[i], c = l === 2 ? A : l === 1 ? I : P;
    buf[i * 4] = c[0]; buf[i * 4 + 1] = c[1]; buf[i * 4 + 2] = c[2]; buf[i * 4 + 3] = out[i] && !ring[i] ? 0 : 255; if (out[i] && ring[i]) { buf[i * 4] = P[0]; buf[i * 4 + 1] = P[1]; buf[i * 4 + 2] = P[2]; } }
  return sharp(buf, { raw: { width: cw, height: cw, channels: 4 } }).resize(S, S, { kernel: "lanczos3" }).png().toBuffer();
}
(async () => {
  const grey = await baseMask();
  const ink = "#1b1d24", face = "#f3ead8";
  const set = [
    ["gt-hi", "original", "#1b1d24"], ["gt-grin", "grin", "#1b1d24"], ["gt-lol", "laughing", "#1b1d24"], ["gt-wink", "wink", "#1b1d24"],
    ["gt-locked-in", "determined", "#c8102e"], ["gt-wow", "shocked", "#1b1d24"], ["gt-sleepy", "sleepy", "#7b4bd0"], ["gt-pb", "proud", "#e8b934"],
    ["gt-tongue", "tongue out", "#e85a9a"], ["gt-worried", "worried", "#1b1d24"], ["gt-tired", "tired", "#2f6fd6"], ["gt-whistle", "whistling", "#1aa6a6"],
    ["gt-calm", "calm", "#2e9e5b"], ["gt-focus", "focused", "#e8702a"], ["gt-hmm", "skeptical", "#1b1d24"], ["gt-walk", "WHOLE", "#1b1d24"],
  ];
  const imgs = {};
  for (const [n, e, band] of set) {
    const whole = e === "WHOLE";
    const L = labels(await withExpression(grey, whole ? "original" : e), { band: band !== "#1b1d24", chinFill: !whole });
    imgs[n] = { big: await renderEmoji(L, whole ? WHOLE : HEAD, 112, [face, ink, band]), small: await renderEmoji(L, whole ? WHOLE : HEAD, 26, [face, ink, band]) };
  }
  const text = (t, x, y, size, color, weight = 400) => ({ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="' + (size + 12) + '"><text x="0" y="' + size + '" font-family="sans-serif" font-size="' + size + '" font-weight="' + weight + '" fill="' + color + '">' + t + '</text></svg>'), left: x, top: y });
  for (const [mode, bg, fg, sub] of [["light", "#ffffff", "#1d1c1d", "#616061"], ["dark", "#1a1d21", "#d1d2d3", "#9a9b9c"]]) {
    const comps = [text("GuerillaType emoji set (mockup)", 24, 18, 26, fg, 700)];
    set.forEach(([n], i) => { const c = i % 8, r = (i / 8) | 0, x = 24 + c * 136, y = 70 + r * 160;
      comps.push({ input: imgs[n].big, left: x + 6, top: y }); comps.push(text(":" + n + ":", x, y + 118, 15, sub)); });
    // a chat thread using them inline
    const lines = [
      ["Ada", "just hit 92 wpm on the daily quote", ["gt-pb", "gt-lol"]],
      ["Sam", "how?? I keep missing the semicolons", ["gt-wow", "gt-worried"]],
      ["Ada", "drills on the right pinky, every morning", ["gt-locked-in"]],
      ["Sam", "ok, one more run before bed", ["gt-tired", "gt-sleepy"]],
    ];
    let y = 420;
    comps.push({ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1092" height="2"><rect width="1092" height="2" fill="' + sub + '" opacity="0.3"/></svg>'), left: 24, top: y - 16 });
    for (const [who, msg, emo] of lines) {
      comps.push(text(who, 24, y, 17, fg, 700)); comps.push(text(msg, 24, y + 24, 17, fg));
      const w = Math.round(msg.length * 8.6) + 34; emo.forEach((e, k) => comps.push({ input: imgs[e].small, left: w + k * 32, top: y + 22 }));
      y += 62;
    }
    await sharp({ create: { width: 1140, height: y + 10, channels: 4, background: bg } }).composite(comps).png().toFile(D + "/emoji-" + mode + ".png");
  }
  console.log("ok");
})();`);
