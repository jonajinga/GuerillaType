// Takes for the nine short films. Real site, local build, made-up runs only. Usage: node shorts.cjs wide|tall [film,film]
const OUT = (process.env.GT_FILMS_OUT || require('path').join(require('os').tmpdir(), 'gt-films')).replace(/\/?$/, '/');
const REPO = require('path').join(__dirname, '..', '..') + '/';
const L = require('./lib.cjs'); const fmt = process.argv[2] || 'wide'; const only = (process.argv[3] || '').split(',').filter(Boolean);
const want = n => !only.length || only.includes(n);
const glide = async (p, y, ms = 1200) => { await p.evaluate(([y, ms]) => new Promise(res => { const y0 = scrollY, t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, y0 + (y - y0) * e); k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); }), [y, ms]); };
async function film(name, fn) {
  if (!want(name)) return;
  const s = await L.open(fmt); const p = s.p;
  const go = async (u) => { await p.goto(L.SITE + u, { waitUntil: 'load' }); await p.waitForTimeout(700); };
  const take = (n, f) => L.take(s, name + '-' + n, f);
  try { await fn({ s, p, go, take }); await p.screenshot({ path: L.ROOT + fmt + '/' + name + '-last.png' }); }
  catch (e) { console.log('FAIL', name, e.message.split('\n')[0].slice(0, 200)); }
  await s.b.close();
}
(async () => {
  await film('book', async ({ p, go, take }) => {
    await go('/library/'); await take('a', async () => { await p.waitForTimeout(1600); await glide(p, 260, 1500); await p.waitForTimeout(900); });
    await go('/library/moby-dick/'); await take('b', async () => { await p.waitForTimeout(2600); });
    await Promise.all([p.waitForURL(/practice|read/, { timeout: 15000 }).catch(() => {}), p.click('#book-resume')]); await L.ready(p); await p.waitForTimeout(600);
    await take('c', async () => { await p.waitForTimeout(600); await L.typeTarget(p, { ms: 92, maxMs: 12500 }); });
  });
  await film('lesson', async ({ p, go, take }) => {
    await go('/lessons/'); await take('a', async () => { await p.waitForTimeout(2200); await glide(p, 420, 1400); await p.waitForTimeout(1400); });
    await go('/practice/?lesson=81'); await L.ready(p);
    await take('b', async (p, mark) => { await p.waitForTimeout(4200); const start = p.getByRole('button', { name: 'Start', exact: true }); if (await start.count()) await start.first().click().catch(() => {}); await p.waitForTimeout(700); mark('typing'); await L.typeTarget(p, { ms: 135, maxMs: 40000 }); mark('done'); await p.waitForTimeout(5000); });
  });
  await film('themes', async ({ p, go, take }) => {
    await go('/settings/look/'); await p.click('#settings-theme-open'); await p.waitForTimeout(900);
    const tab = async (n) => { await p.getByRole('button', { name: n, exact: true }).first().click().catch(() => console.log('no tab', n)); await p.waitForTimeout(700); };
    const pick = async (n) => { const t = p.locator('button.theme-card__pick', { hasText: n }).first(); await t.scrollIntoViewIfNeeded().catch(() => {}); await t.click().catch(() => console.log('no tile', n)); await p.waitForTimeout(1250); };
    await take('a', async () => { await p.waitForTimeout(900); await tab('Light'); for (const n of ['Bond Paper', 'Apricot Jam', 'Peony Petal', 'Wisteria Arbor']) await pick(n); await tab('Dark'); for (const n of ['Midnight', 'Espresso Bar', 'Late Shift']) await pick(n); });
    await go('/'); await L.ready(p); await take('b', async () => { await p.waitForTimeout(600); await L.typeTarget(p, { ms: 100, maxMs: 5500 }); });
  });
  await film('catch', async ({ p, go, take }) => {
    await go('/practice/game/');
    await take('a', async (p, mark) => { await p.waitForTimeout(900); await p.click('#game-start'); mark('play'); const t0 = Date.now();
      while (Date.now() - t0 < 14000) { const snap = await p.evaluate(() => { try { return window.__ttGame.snapshot(); } catch (e) { return null; } }); const ws = (snap && snap.words || []).slice().sort((a, b) => b.p - a.p); const w = ws[0] && ws[0].p > 0.12 ? ws[0].text : null;
        if (w) { await p.keyboard.type(w, { delay: 100 }); await p.waitForTimeout(380); } else await p.waitForTimeout(200); } });
  });
  await film('golf', async ({ p, go, take }) => {
    await go('/practice/typing-golf/');
    await take('a', async (p, mark) => { await p.waitForTimeout(900); await p.click('#game-start'); mark('play'); await p.waitForTimeout(1500); const t0 = Date.now(); let holes = 0;
      while (Date.now() - t0 < 16000 && holes < 3) { const snap = await p.evaluate(() => window.__ttGame.snapshot()); if (snap.state !== 'play' || !snap.text) { await p.waitForTimeout(300); continue; }
        const text = snap.text, at = (snap.buffer || '').length; if (at >= text.length) { await p.waitForTimeout(400); continue; }
        for (let i = at; i < text.length; i++) { await p.keyboard.type(text[i]); await p.waitForTimeout(70 + Math.random() * 70); } holes++; await p.waitForTimeout(1900); } });
  });
  await film('public', async ({ p, go, take }) => {
    await go('/license/'); await take('a', async () => { await p.waitForTimeout(3600); await glide(p, 220, 1600); await p.waitForTimeout(2600); });
    await go('/why-contribute/'); await take('b', async () => { await p.waitForTimeout(4200); });
  });
  await film('results', async ({ p, go, take }) => {
    await go('/practice/?mode=time&duration=15'); await L.ready(p);
    await take('a', async (p, mark) => { await L.typeTarget(p, { ms: 112, maxMs: 16500, slip: [25, 70, 110] }); mark('done'); await p.waitForTimeout(13000); });
  });
  await film('stats', async ({ p, go, take }) => {
    for (const [u, ms] of [['/practice/?mode=words&words=25', 125], ['/practice/?mode=time&duration=15', 105], ['/practice/?mode=words&words=25', 100], ['/practice/?mode=quote&quote=short', 115], ['/practice/?mode=time&duration=15', 95]]) { await go(u); await L.ready(p); await L.typeTarget(p, { ms, maxMs: 40000, slip: [12, 47, 70] }); await p.waitForTimeout(1500); }
    await go('/stats/');
    await take('a', async () => { await p.waitForTimeout(2200); const el = p.locator('a.stats-next__go').first(); const y = await el.evaluate(e => e.getBoundingClientRect().top + scrollY - innerHeight * 0.6).catch(() => 250); await glide(p, Math.max(0, y), 2200); await p.waitForTimeout(2400); });
    await p.locator('a.stats-next__go').first().click({ timeout: 4000 }).catch(() => {}); await p.waitForURL(/mode=adaptive/, { timeout: 4000 }).catch(async () => { await p.goto(L.SITE + '/practice/?mode=adaptive', { waitUntil: 'load' }); }); await L.ready(p).catch(() => {}); await p.waitForTimeout(500);
    await take('b', async () => { await p.waitForTimeout(900); await L.typeTarget(p, { ms: 105, maxMs: 6000 }); });
  });
  for (const m of ['morse', 'math', 'numpad', 'riddle', 'pi']) await film('mode-' + m, async ({ p, go, take }) => {
    await go('/practice/?mode=' + m); await p.waitForTimeout(600);
    await take('a', async () => { await p.waitForTimeout(m === 'riddle' ? 3600 : 2000);
      if (m === 'pi') { for (const ch of '3.14159265358979323846264338327950288419') { await p.keyboard.type(ch); await p.waitForTimeout(150 + Math.random() * 90); } }
      else if (m === 'riddle') { await L.typeTarget(p, { ms: 170, maxMs: 4000 }); await p.waitForTimeout(2600); }
      else await L.typeTarget(p, { ms: m === 'math' ? 420 : 125, maxMs: 7000 });
      await p.waitForTimeout(600); });
  });
  console.log('done', fmt);
})();
