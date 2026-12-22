// Later stages of the three games. Usage: node games.cjs wide|tall [star,catch,golf] [seconds]
const OUT = (process.env.GT_FILMS_OUT || require('path').join(require('os').tmpdir(), 'gt-films')).replace(/\/?$/, '/');
const REPO = require('path').join(__dirname, '..', '..') + '/';
const L = require('./lib.cjs'); const fmt = process.argv[2] || 'wide'; const only = (process.argv[3] || 'star,catch,golf').split(','); const SECS = Number(process.argv[4] || 80);
const snapOf = (p) => p.evaluate(() => { try { return window.__ttGame.snapshot(); } catch (e) { return null; } });
async function run(name, url, play) {
  if (!only.includes(name)) return;
  const s = await L.open(fmt); const p = s.p;
  await p.goto(L.SITE + url, { waitUntil: 'load' }); await p.waitForTimeout(900);
  await L.take(s, name + '-late', async (p, mark) => { await p.click('#game-start'); mark('play'); await play(p, mark); mark('stop'); await p.waitForTimeout(400); });
  const snap = await snapOf(p); console.log(name, fmt, 'end', JSON.stringify(snap).slice(0, 260));
  await p.screenshot({ path: L.ROOT + fmt + '/' + name + '-late-last.png' });
  await s.b.close();
}
(async () => {
  await run('star', '/practice/star-shooter/', async (p, mark) => { const t0 = Date.now(); let logged = false;
    while (Date.now() - t0 < SECS * 1000) { const snap = await snapOf(p); if (!snap) break; if (snap.state === 'over' || snap.state === 'end') { mark('over'); break; }
      const rocks = (snap.rocks || []).filter(r => r && (r.word || r.text));
      if (!logged && rocks.length) { console.log('rock', JSON.stringify(rocks[0]).slice(0, 200)); logged = true; }
      const key = r => (r.dist != null ? r.dist : r.d != null ? r.d : r.r != null ? r.r : (r.p != null ? -r.p : 0));
      rocks.sort((a, b) => key(a) - key(b)); const w = rocks[0] && (rocks[0].word || rocks[0].text);
      if (w) { await p.keyboard.type(w, { delay: 62 }); await p.waitForTimeout(140); } else await p.waitForTimeout(120); } });
  await run('catch', '/practice/game/', async (p, mark) => { const t0 = Date.now();
    while (Date.now() - t0 < SECS * 1000) { const snap = await snapOf(p); if (!snap) break; if (snap.state === 'over' || snap.state === 'end') { mark('over'); break; }
      const late = Date.now() - t0 > 45000; const ws = (snap.words || []).slice().sort((a, b) => b.p - a.p); const hold = late ? 0.62 : 0.4;
      const w = ws[0] && ws[0].p > hold ? ws[0].text : null;
      if (w) { await p.keyboard.type(w, { delay: 58 }); await p.waitForTimeout(90); } else await p.waitForTimeout(90); } });
  await run('golf', '/practice/typing-golf/', async (p, mark) => { await p.waitForTimeout(1400); const t0 = Date.now(); let last = -1;
    while (Date.now() - t0 < 150000) { const snap = await snapOf(p); if (!snap) break; if (snap.state !== 'play') { if (/card|over|end|done/.test(snap.state || '')) { mark('card'); await p.waitForTimeout(6500); break; } await p.waitForTimeout(250); continue; }
      if (snap.bad) { await p.keyboard.press('Backspace'); await p.waitForTimeout(150); continue; }
      const text = snap.text || '', at = (snap.buffer || '').length; if (!text || at >= text.length) { await p.waitForTimeout(250); continue; }
      if (snap.hole !== last) { last = snap.hole; mark('hole' + snap.hole); }
      const hole = snap.hole; for (let i = at; i < text.length; i++) { await p.keyboard.type(text[i]); await p.waitForTimeout(62 + Math.random() * 60); }
      for (let k = 0; k < 40; k++) { const s2 = await snapOf(p); if (!s2 || s2.state !== 'play' || s2.hole !== hole) break; await p.waitForTimeout(150); } await p.waitForTimeout(350); } });
  console.log('done', fmt);
})();
