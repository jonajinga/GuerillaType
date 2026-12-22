const OUT = (process.env.GT_FILMS_OUT || require('path').join(require('os').tmpdir(), 'gt-films')).replace(/\/?$/, '/');
const REPO = require('path').join(__dirname, '..', '..') + '/';
const L = require('./lib.cjs'); const fmt = process.argv[2] || 'wide'; const only = (process.argv[3] || '').split(',').filter(Boolean);
const want = n => !only.length || only.includes(n);
const go = async (p, u) => { await p.goto(L.SITE + u, { waitUntil: 'load' }); await p.waitForTimeout(700); };
const glide = async (p, y, ms = 1200) => { await p.evaluate(([y, ms]) => new Promise(res => { const y0 = scrollY, t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, y0 + (y - y0) * e); k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); }), [y, ms]); };
(async () => { const s = await L.open(fmt); const p = s.p; const last = n => p.screenshot({ path: L.ROOT + fmt + '/' + n + '-last.png' });
  if (want('s02')) { await go(p, '/'); await L.ready(p);
    await L.take(s, 's02', async (p, mark) => { await p.waitForTimeout(1600); mark('type'); await L.typeTarget(p, { ms: 105, maxMs: 7500, slip: [17] }); }); await last('s02'); }
  if (want('s03')) { await go(p, '/practice/?mode=time&duration=15'); await L.ready(p);
    await L.take(s, 's03', async (p, mark) => { await L.typeTarget(p, { ms: 108, maxMs: 16500, slip: [30, 85] }); mark('done'); await p.waitForTimeout(6500); }); await last('s03'); }
  if (want('s04')) { await go(p, '/lessons/');
    await L.take(s, 's04a', async (p) => { await p.waitForTimeout(2600); await glide(p, 420, 1400); await p.waitForTimeout(1200); }); await last('s04a');
    await go(p, '/practice/?lesson=81'); await L.ready(p).catch(() => {});
    await L.take(s, 's04b', async (p) => { await p.waitForTimeout(900); await L.typeTarget(p, { ms: 150, maxMs: 5500 }); }); await last('s04b'); }
  if (want('s05')) { await go(p, '/library/');
    await L.take(s, 's05a', async (p) => { await p.waitForTimeout(2800); }); await last('s05a');
    await go(p, '/library/moby-dick/');
    await L.take(s, 's05b', async (p) => { await p.waitForTimeout(2200); }); await last('s05b');
    await Promise.all([p.waitForURL(/practice|read/, { timeout: 15000 }).catch(() => {}), p.click('#book-resume')]); await L.ready(p).catch(() => {}); await p.waitForTimeout(600);
    await L.take(s, 's05c', async (p) => { await p.waitForTimeout(700); await L.typeTarget(p, { ms: 100, maxMs: 6000 }); }); await last('s05c'); }
  if (want('s06')) { await go(p, '/facts/');
    await L.take(s, 's06a', async (p) => { await p.waitForTimeout(2800); }); await last('s06a');
    await go(p, '/songs/');
    await L.take(s, 's06b', async (p) => { await p.waitForTimeout(2800); }); await last('s06b'); }
  if (want('s07')) { await go(p, '/practice/star-shooter/');
    await L.take(s, 's07', async (p, mark) => { await p.waitForTimeout(900); await p.click('#game-start'); mark('play'); const t0 = Date.now(); let logged = false;
      while (Date.now() - t0 < 11000) { const snap = await p.evaluate(() => { try { return window.__ttGame.snapshot(); } catch (e) { return null; } });
        if (!logged) { console.log('snapshot', JSON.stringify(snap).slice(0, 700)); logged = true; }
        const list = snap && (snap.words || snap.targets || snap.enemies || snap.rocks || snap.items || []); const w = list && list.length ? (list[0].word || list[0].text || list[0].w || list[0]) : null;
        if (typeof w === 'string' && w) { await p.keyboard.type(w, { delay: 95 }); await p.keyboard.press('Enter').catch(() => {}); await p.waitForTimeout(350); } else await p.waitForTimeout(250); } }); await last('s07'); }
  if (want('s08')) { await go(p, '/wordlists/');
    await L.take(s, 's08', async (p) => { await p.waitForTimeout(1500); const sums = await p.$$('main summary'); if (sums[1]) { await sums[1].click(); await p.waitForTimeout(1600); await glide(p, 260, 900); await p.waitForTimeout(900); } if (sums[2]) { await sums[1].click(); await sums[2].click(); await p.waitForTimeout(1800); } }); await last('s08'); }
  if (want('s09')) { for (const [u, ms] of [['/practice/?mode=words&words=25', 120], ['/practice/?mode=time&duration=15', 100], ['/practice/?mode=words&words=25', 95], ['/practice/?mode=quote&quote=short', 110], ['/practice/?mode=time&duration=15', 90]]) { await go(p, u); await L.ready(p); await L.typeTarget(p, { ms, maxMs: 40000, slip: [12, 47, 70] }); await p.waitForTimeout(1500); }
    await go(p, '/stats/');
    await L.take(s, 's09', async (p) => { await p.waitForTimeout(2200); const h = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); await glide(p, Math.min(h * 0.4, 300), 2600); await p.waitForTimeout(1600); }); await last('s09'); }
  if (want('s11')) { await go(p, '/settings/look/');
    await L.take(s, 's11a', async (p) => { await p.waitForTimeout(1300); await p.click('#settings-theme-open'); await p.waitForTimeout(1500);
      await p.getByRole('button', { name: 'Dark', exact: true }).first().click().catch(e => console.log('no dark tab')); await p.waitForTimeout(1300); await p.locator('button.theme-card__pick', { hasText: 'Midnight' }).first().click().catch(e => console.log('no tile')); await p.waitForTimeout(1800); }); await last('s11a');
    await go(p, '/'); await L.ready(p);
    await L.take(s, 's11b', async (p) => { await p.waitForTimeout(700); await L.typeTarget(p, { ms: 105, maxMs: 4500 }); }); await last('s11b');
    console.log('tiles', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('main button, main label')].filter(e => e.offsetParent && /ty.?pe/i.test(e.textContent)).slice(0, 6).map(e => e.tagName + '.' + e.className + '|' + e.textContent.trim().slice(0, 30) + '|' + (e.dataset.theme || e.getAttribute('for') || '')))));
  }
  if (want('s12')) { await go(p, '/license/');
    await L.take(s, 's12', async (p) => { await p.waitForTimeout(4000); }); await last('s12'); }
  await s.b.close(); })().catch(e => { console.error('FAIL', e.stack.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
