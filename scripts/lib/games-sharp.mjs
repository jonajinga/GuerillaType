/* How sharp every game is drawn: for scripts/check-games-sharp.mjs.

     GAMES            every game with a painted stage, and its page
     next()           in the page: the key the game waits for
     read(p)          { sheets, pictures }: every canvas on the stage with its
                      ratio, pixels to a point as it is shown, and every bitmap
                      that has been laid on one, or stands as an <img>, with
                      the least ratio it was laid at
     play(p, ms, gap)  type what the game asks for */
export const GAMES = [
  ["catch", "/practice/game/"], ["storm", "/practice/storm/"], ["ciphers", "/practice/ciphers/"], ["race", "/practice/race/"], ["boss", "/practice/boss/"],
  ["stars", "/practice/star-shooter/"], ["golf", "/practice/typing-golf/"], ["skyline", "/practice/guard/"], ["fireworks", "/practice/fireworks/"], ["fire", "/practice/keep-the-fire/"],
  ["starbystar", "/practice/star-by-star/"], ["worldbyworld", "/practice/world-by-world/"], ["wayout", "/practice/world-by-world/?world=outward"], ["moonwalk", "/practice/world-by-world/?world=landings"], ["offtheearth", "/practice/off-the-earth/"], ["crew", "/practice/all-hands/"], ["comingtolight", "/practice/coming-to-light/"],
];
/* The two played together, on the page that only the build with accounts has:
   its game, and how many seats. */
export const SHARED = [["raid", "raid", 4], ["tug", "tug", 2], ["tug4", "tug", 4]].map(([id, game, seats]) => [id, `/games/together/?game=${game}`, seats]);
export const next = () => {
  if (window.__ttRaid) {
    const s = window.__ttRaid.snapshot(); if (s.pair) { const i = s.mine ? s.mine - 1 : 1100 + s.pair[1].length * 260 < s.left ? 1 : 0; return [...s.pair[i]][s.typed]; }
    if (s.phase !== "fight" || !s.word || !(s.hearts > 0)) return null;
    return s.rally && !s.wind && (s.rally.typed || !s.typed) ? s.rally.word[s.rally.typed] : s.target === "guard" || (s.wind && [...s.word].length - s.typed > 3) ? [...s.guard][s.guarded] : [...s.word][s.typed];
  }
  const s = window.__ttGame.snapshot(), chars = (t) => [...(t || "")]; if (s.state !== "play") return null; const low = (l) => l.slice().sort((a, b) => b.p - a.p)[0], n = chars(s.buffer).length;
  if (s.game === "race") return s.next;
  if (s.game === "boss") return s.phase !== "fight" || !s.word ? null : s.guard && (s.target === "guard" || chars(s.word).length - s.typed > 1) ? chars(s.guard)[s.guarded] : chars(s.word)[s.typed];
  if (s.game === "ciphers") return (s.rest || [])[0] || null;
  if (s.game === "golf") return chars(s.text)[s.pos];
  if (s.game === "fireworks") return s.gap ? " " : chars(s.word)[s.at];
  if (s.game === "crew") return s.order && s.order.text ? chars(s.order.text)[s.order.typed] : null;
  if (s.fragments) { const f = low(s.fragments.filter((x) => x.text.startsWith(s.buffer))); return f ? chars(f.text)[n] : null; }
  if (s.rocks || s.words) { const all = s.rocks || s.words, w = (s.buffer && all.find((x) => x.text === s.target)) || low(all); return w ? chars(w.text)[n] : null; }
  if (s.game === "fire") { if (s.phase === "rest") return (s.card || (s.cards || [""])[0])[s.cardAt]; if (s.phase !== "wave") return null; if (s.flareAt) return "flare"[s.flareAt]; const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0]; return !c ? null : c.gnats ? c.gnats[0] : chars(c.text)[c.done]; }
  return s.text ? chars(s.text)[s.at] : null;
};
export async function play(p, ms, gap = 110) { for (const end = Date.now() + ms; Date.now() < end; ) { const k = await p.evaluate(next); if (k) await p.keyboard.press(k === " " ? "Space" : k).catch(() => p.keyboard.type(k)); await p.waitForTimeout(gap); } }
/* Put in before the page: what is laid on a canvas that is on the page, or is
   laid whole on one afterwards, is noted with how many of its own pixels it
   has to a point of the screen. */
export const watch = () => {
  window.LAID = new Map(); const P = CanvasRenderingContext2D.prototype, own = P.drawImage, dots = () => window.devicePixelRatio || 1;
  P.drawImage = function (img, ...a) {
    if (window.READ && this.canvas.isConnected && this.globalAlpha > 0.05) {
      const m = this.getTransform(), W = img.naturalWidth || img.videoWidth || img.width, H = img.naturalHeight || img.height, [sw, dw, dh, sh] = a.length === 8 ? [a[2], a[6], a[7], a[3]] : a.length === 4 ? [W, a[2], a[3], H] : [W, W, H, H], c = this.canvas, to = c.width / (c.offsetWidth || c.width / dots());
      const wide = (Math.abs(dw) * Math.hypot(m.a, m.b)) / to, tall = (Math.abs(dh) * Math.hypot(m.c, m.d)) / to, r = Math.min(sw / wide, sh / tall);
      if (wide > 14 && tall > 14) { const id = `${img.tagName || "BITMAP"} ${W}x${H}`, was = LAID.get(id); if (!was || r < was.r) LAID.set(id, { r, wide: Math.round(wide), tall: Math.round(tall), n: (was ? was.n : 0) + 1 }); else was.n++; }
    }
    return own.call(this, img, ...a);
  };
};
export const read = (p, within = "#gx-arena") => p.evaluate((within) => {
  const box = document.querySelector(within) || document.body, round = (v) => Math.round(v * 100) / 100, of = (e, W, H) => { const m = new DOMMatrix(getComputedStyle(e).transform), px = (k, v) => (/px$/.test(e.style[k]) ? parseFloat(e.style[k]) : v), w = px("width", e.offsetWidth) * (Math.hypot(m.a, m.b) || 1), h = px("height", e.offsetHeight) * (Math.hypot(m.c, m.d) || 1); return { r: round(Math.min(W / w, H / h)), at: `${Math.round(w)}x${Math.round(h)}`, area: w * h }; };
  const seen = (e) => e.offsetWidth > 1 && e.offsetHeight > 1 && getComputedStyle(e).display !== "none" && !/-9999/.test(e.style.transform);
  const sheets = [...box.querySelectorAll("canvas")].filter((c) => seen(c) && c.width > 1).map((c) => ({ mark: c.dataset.sharp || "", name: c.dataset.is || c.id || c.className.toString().split(" ")[0] || "canvas", ...of(c, c.width, c.height) })).sort((a, b) => b.area - a.area);
  const pictures = [...[...box.querySelectorAll("img")].filter((i) => seen(i) && i.naturalWidth && !/svg/.test(i.currentSrc)).map((i) => ({ name: "IMG " + i.currentSrc.split("/").pop().split("?")[0].slice(0, 40), ...of(i, i.naturalWidth, i.naturalHeight) })), ...[...(window.LAID || new Map())].map(([name, v]) => ({ name, r: round(v.r), at: `${v.wide}x${v.tall}`, area: v.wide * v.tall }))];
  const s = window.__ttGame ? window.__ttGame.snapshot() : {}; return { sheets, pictures, spare: s.spare ?? (s.scene || s.art || {}).spare ?? (s.art || {}).tier ?? null };
}, within);
