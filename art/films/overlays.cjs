// Draws the caption overlays (transparent PNGs) and the title and closing cards for both cuts.
const OUT = (process.env.GT_FILMS_OUT || require('path').join(require('os').tmpdir(), 'gt-films')).replace(/\/?$/, '/');
const REPO = require('path').join(__dirname, '..', '..') + '/';
const { chromium } = require('playwright'); const fs = require('fs');
const DIR = OUT + (process.argv[3] || 'overlays') + '/'; fs.mkdirSync(DIR, { recursive: true });
const CAPTIONS = JSON.parse(fs.readFileSync(process.argv[2] || require('path').join(__dirname, 'captions.json'), 'utf8'));
const MARK = 'data:image/png;base64,' + fs.readFileSync(REPO + 'src/assets/img/gt-icon-512.png').toString('base64');
const GEO = { wide: { W: 1920, H: 1080, cap: { left: 80, top: 934, width: 1760, height: 130, size: 52 } }, tall: { W: 1080, H: 1920, cap: { left: 100, top: 250, width: 880, height: 215, size: 50 } } };
const BG = '#f1f0ec', INK = '#111111';
const base = (g) => `<style>*{margin:0;box-sizing:border-box}html,body{width:${g.W}px;height:${g.H}px;background:transparent;font-family:Inter,sans-serif;color:${INK}}
.cap{position:absolute;left:${g.cap.left}px;top:${g.cap.top}px;width:${g.cap.width}px;height:${g.cap.height}px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:600;font-size:${g.cap.size}px;line-height:1.28;letter-spacing:-0.01em;text-wrap:balance}
.card{position:absolute;inset:0;background:${BG};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 ${g.W * 0.1}px}
.card img{mix-blend-mode:multiply;width:${Math.round(g.W > g.H ? 300 : 380)}px;height:auto}
.card h1{font-weight:700;font-size:${g.W > g.H ? 104 : 108}px;letter-spacing:-0.03em;margin-top:28px}
.card p{font-weight:500;font-size:${g.W > g.H ? 50 : 54}px;line-height:1.3;margin-top:22px;text-wrap:balance}
.card p.url{font-family:"JetBrains Mono",monospace;font-weight:500;font-size:${g.W > g.H ? 44 : 48}px;margin-top:44px}</style>`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
  for (const fmt of ['wide', 'tall']) { const g = GEO[fmt];
    const p = await (await b.newContext({ viewport: { width: g.W, height: g.H }, deviceScaleFactor: 1 })).newPage();
    for (const [id, text] of Object.entries(CAPTIONS.captions)) {
      await p.setContent(base(g) + `<div class="cap">${text}</div>`); await p.evaluate(() => document.fonts.ready);
      const over = await p.evaluate(() => { const c = document.querySelector('.cap'); const r = document.createRange(); r.selectNodeContents(c); const b = r.getBoundingClientRect(), cb = c.getBoundingClientRect(); return b.height > cb.height + 1 || b.width > cb.width + 1; });
      if (over) console.log('CAPTION OVERFLOWS', fmt, id);
      await p.screenshot({ path: DIR + fmt + '-cap-' + id + '.png', omitBackground: true });
    }
    for (const [id, c] of Object.entries(CAPTIONS.cards)) {
      await p.setContent(base(g) + `<div class="card"><img src="${MARK}" alt=""><h1>${c.h}</h1>${c.p ? `<p>${c.p}</p>` : ''}${c.url ? `<p class="url">${c.url}</p>` : ''}</div>`); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: DIR + fmt + '-card-' + id + '.png' });
    }
  }
  await b.close(); console.log('overlays done');
})();
