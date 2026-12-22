const OUT = (process.env.GT_FILMS_OUT || require('path').join(require('os').tmpdir(), 'gt-films')).replace(/\/?$/, '/');
const REPO = require('path').join(__dirname, '..', '..') + '/';
const L = require('./lib.cjs'); const fmt = process.argv[2] || 'wide'; const tag = process.argv[3] || String(Date.now() % 100000);
const api = (p, m, path, b) => p.evaluate(async ([a, m, path, b]) => { const r = await fetch(a + path, { method: m, credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, t: (await r.text()).slice(0, 200) }; }, [L.API, m, path, b]);
(async () => { const A = await L.open(fmt), B = await L.open('tall'); const pA = A.p, pB = B.p; const shot = n => pA.screenshot({ path: L.ROOT + fmt + '/s10-' + n + '.png' });
  const a = await L.signIn(pA, `video-a-${tag}@example.test`), b = await L.signIn(pB, `video-b-${tag}@example.test`);
  console.log('handles', a.handle, b.handle);
  console.log(JSON.stringify([await api(pA, 'POST', '/friends/' + b.handle), await api(pB, 'POST', '/friends/' + a.handle)]));
  await pA.goto(L.SITE + '/practice/?mode=words&words=10', { waitUntil: 'load' }); await L.ready(pA); await L.typeTarget(pA, { ms: 100, maxMs: 20000 });
  await pA.waitForSelector('#tt-results:not([hidden]):not([data-guard])', { timeout: 20000 });
  await pA.click('#tt-duel'); await pA.waitForSelector(`#duel-sheet [data-handle="${b.handle}"]`, { timeout: 10000 }); await pA.waitForTimeout(500); await shot('sheet');
  await Promise.all([pA.waitForURL(/\/practice\/\?live=/, { timeout: 25000 }), pA.click(`#duel-sheet [data-handle="${b.handle}"]`)]);
  const code = new URL(pA.url()).searchParams.get('live'); console.log('code', code);
  await pB.goto(L.SITE + '/practice/?live=' + code, { waitUntil: 'load' }); await pB.waitForSelector('#tt-lr-ready', { timeout: 15000 });
  await pA.waitForTimeout(1200);
  await L.take(A, 's10-race', async (p, mark) => {
    await p.waitForTimeout(1500); await shot('lobby'); await pA.click('#tt-lr-ready'); await pA.waitForTimeout(700); await pB.click('#tt-lr-ready');
    for (const q of [pA, pB]) await q.waitForSelector('#tt-stage[data-live-go]', { timeout: 20000 });
    mark('go'); await Promise.all([L.typeTarget(pA, { ms: 105, maxMs: 30000 }), L.typeTarget(pB, { ms: 125, maxMs: 30000 })]);
    await pA.waitForSelector('#tt-lr-actions', { timeout: 40000 }); mark('finish'); await pA.waitForTimeout(3500); await shot('finish');
    const btns = await pA.evaluate(() => [...document.querySelectorAll('#tt-lr-actions button, #tt-lr-actions a')].map(e => e.textContent.trim() + '#' + e.id)); console.log(JSON.stringify(btns));
    const rep = await pA.$('#tt-lr-actions :is(button,a):has-text("Replay")'); if (rep) { await rep.click(); mark('replay'); await pA.waitForTimeout(1500); const pl = await pA.$('#tt-lr button[aria-label*="lay" i], button[aria-label="Play"]'); console.log('play btn', !!pl); if (pl) await pl.click(); await pA.waitForTimeout(4000); await shot('replay1'); await pA.waitForTimeout(5500); await shot('replay2'); console.log('url', pA.url()); }
  });
  await A.b.close(); await B.b.close(); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });
