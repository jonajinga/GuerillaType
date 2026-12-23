// Takes for the films of the keyboards (plans/keyboards-free.md, release 13). Real site, local build, made-up numbers only.
// Usage: node keyboards.cjs wide|tall [film,film]   then films.py, as for the other short films.
// Each film moves and never flashes: the lights stay on Steady, and nothing here changes the whole picture more than once a second.
const L = require('./lib.cjs'); const fmt = process.argv[2] || 'wide'; const only = (process.argv[3] || '').split(',').filter(Boolean);
const LETTERS = [...'abcdefghijklmnopqrstuvwxyz'], MS = [150, 240, 200, 170, 110, 180, 210, 160, 130, 300, 240, 170, 190, 140, 130, 220, 330, 140, 135, 115, 180, 230, 200, 320, 210, 340];
const HANDS = require('path').join(__dirname, '..', '..', 'src/assets/js/');
// The page's own clock runs `slow` times slower while it is filmed, and the frames are dated back to true speed, so a
// machine without a graphics card still films every step of a movement.
const slowly = (S) => { const t0 = performance.now(), d0 = Date.now(), pn = performance.now.bind(performance), dn = Date.now, raf = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window); performance.now = () => t0 + (pn() - t0) / S; Date.now = () => d0 + (dn() - d0) / S; window.requestAnimationFrame = (f) => raf((t) => f(t0 + (t - t0) / S)); window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) * S, ...a); };
const fs = require('fs');
async function film(name, fn, slow = 3) {
  if (only.length && !only.includes(name)) return;
  const s = await L.open(fmt), p = s.p, wait = (ms) => p.waitForTimeout(ms * slow), cdp = await s.ctx.newCDPSession(p);
  await s.ctx.addInitScript(slowly, slow); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow });
  p.on('pageerror', (e) => console.log('page:', e.message.slice(0, 160)));
  const go = async (u) => { await p.goto(L.SITE + u, { waitUntil: 'load' }); await wait(900); };
  /* Change the made-up profile, on a page that shows none of it. */
  const set = async (f, x) => { await go('/about/'); await p.evaluate(async ([src, a]) => { const v = [...document.scripts].find((q) => /\?v=/.test(q.src)), m = await import('/assets/js/profiles.js' + (v ? new URL(v.src).search : '')); m.updateActive((q) => { q.preferences = q.preferences || {}; new Function('q', 'x', src)(q, a); return q; }); }, [f, x]); };
  const bench = async (row) => { await go('/keyboard/'); await p.waitForFunction(() => document.querySelectorAll('#tt-live-keyboard-svg .live-kb__key').length > 20); if (row) { await p.click(`#wb-part-${row} > summary`); await wait(500); await p.evaluate(() => scrollTo(0, 0)); } await wait(700); };
  const slide = async (id, to, ms) => { await p.evaluate(([id, to, ms]) => new Promise((ok) => { const e = document.getElementById(id), a = Number(e.value), t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); e.value = a + (to - a) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2); e.dispatchEvent(new Event('input', { bubbles: true })); if (k < 1) requestAnimationFrame(f); else ok(); }; f(); }), [id, to, ms]); };
  const take = async (n, f) => { await L.take(s, `${name}-${n}`, f); const file = `${L.ROOT}${fmt}/${name}-${n}/meta.json`, m = JSON.parse(fs.readFileSync(file)), t0 = m.marks.start, back = (t) => t0 + (t - t0) / slow; fs.writeFileSync(file, JSON.stringify({ stamps: m.stamps.map(back), marks: Object.fromEntries(Object.entries(m.marks).map(([k, t]) => [k, back(t)])) })); };
  try { await fn({ p, go, set, bench, slide, take, wait }); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0].slice(0, 200)); }
  await s.b.close();
}
const wear = (parts, settings = {}) => ['q.preferences.keyboard = { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: x.parts, settings: x.settings }] }; q.depot = { bought: Object.fromEntries(x.parts.map((id) => [id, { at: "2026-12-01T00:00:00.000Z", price: 50 }])) };', { parts, settings: { light: { mode: 'steady' }, ...settings } }];
const OLIVE = ['keyboard-caps-olive', 'keyboard-case-walnut'], NAVY = ['keyboard-caps-navy'];
(async () => {
  await film('kb-morph', async ({ p, set, bench, slide, take, wait }) => {
    await set(...wear(OLIVE)); await bench('board');
    await take('a', async (p, mark) => { await wait(1200); for (const l of ['dvorak', 'colemak', 'azerty']) { mark(l); await p.selectOption('#wb-layout', l); await wait(2100); } mark('back'); await slide('wb-change', 0, 1700); await wait(300); await slide('wb-change', 100, 1700); await wait(900); });
  });
  await film('kb-free', async ({ p, set, bench, take, wait }) => {
    await set(...wear(OLIVE)); await bench('board'); await p.click('#wb-free-new'); await wait(300);
    await take('a', async (p, mark) => { await wait(700); await p.click('#wb-free-make'); mark('made'); await wait(2400); for (const [id, v] of [['wb-hand-angle', 20], ['wb-hand-angle', 6], ['wb-hand-angle', 14]]) { await p.evaluate(([i, v]) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, [id, v]); await wait(1500); }
      mark('drag'); const at = await p.evaluate(() => { const r = document.querySelector('#tt-live-keyboard-svg [data-place="_space"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.mouse.move(...at); await p.mouse.down(); for (let i = 1; i <= 30; i++) { await p.mouse.move(at[0] + i * 1.2, at[1] + i * 1.1); await wait(28); } await p.mouse.up(); await wait(1600); });
  });
  await film('kb-light', async ({ p, set, bench, take, wait }) => {
    await set(...wear(['keyboard-form-75', ...OLIVE, 'keyboard-profile-sculpted'])); await bench('case'); await p.click('#wb-depth-open'); await p.waitForSelector('#wb-depth[open]'); await wait(1200);
    await take('a', async (p, mark) => { await wait(700); const r = await p.evaluate(() => { const b = document.getElementById('wb-depth-glass').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width]; });
      const drag = async (dx, dy, n) => { await p.mouse.move(r[0], r[1]); await p.mouse.down(); for (let i = 1; i <= n; i++) { await p.mouse.move(r[0] + (dx * i) / n, r[1] + (dy * i) / n); await wait(33); } await p.mouse.up(); await wait(900); };
      await drag(r[2] * 0.26, 30, 60); mark('low'); await drag(-r[2] * 0.3, -70, 70); await drag(40, 110, 50); await wait(600); });
  }, 8);
  await film('kb-real', async ({ p, set, bench, take, wait }) => {
    await set(...wear(OLIVE)); await bench();
    await take('a', async () => { await wait(900); await p.evaluate(() => document.getElementById('wb-real-go').click()); await wait(3600); });
    await p.evaluate(async () => { const v = new URL([...document.scripts].find((q) => /keyboard-page/.test(q.src)).src).search, [m, h] = await Promise.all(['/assets/js/keyboards/make.js', '/assets/js/keyboards/hand-form.js'].map((x) => import(x + v))); document.body.innerHTML = `<div style="display:grid;place-items:center;min-height:100vh;background:#cfccc2"><div style="background:#fff;padding:3vmin;box-shadow:0 8px 40px #0003;max-width:92vw">${m.paperPages(h.handPlaces({}))[0].replace(/width="250mm" height="170mm"/, 'style="display:block;width:min(84vw,116vh);height:auto"')}</div></div>`; scrollTo(0, 0); });
    await take('b', async () => { await wait(3400); });
  });
  await film('kb-tune', async ({ p, go, set, take, wait }) => {
    await set('q.perCharDetail = Object.fromEntries(x.l.map((c, i) => [c, { n: 300, errors: 3, sumMs: 300 * x.ms[i], t: 300, tMs: 300 * x.ms[i] }])); q.lifetime = { ...(q.lifetime || {}), sessions: 9, chars: 9000 }; q.preferences.keyMonths = Object.fromEntries(["2026-09", "2026-10", "2026-11", "2026-12"].map((m, k) => [m, Object.fromEntries(x.l.map((c, i) => [c, [30 + k * 60, Math.round(30 * x.ms[i] * 2.1 + Array.from({ length: k }, (_, j) => 60 * (x.ms[i] * (1.9 - j * 0.3))).reduce((a, b) => a + b, 0))]]))]));', { l: LETTERS, ms: MS });
    await go('/stats/#keys-and-fingers'); await p.evaluate(() => { const d = document.getElementById('key-land'); d.open = true; }); await p.waitForSelector('#key-land-host svg'); await wait(700); await p.evaluate(() => document.getElementById('key-land').scrollIntoView({ block: 'center' })); await p.evaluate(() => { const r = document.getElementById('land-when'); r.value = 0; r.dispatchEvent(new Event('input')); }); await wait(900);
    await take('a', async () => { await wait(1400); const n = await p.evaluate(() => Number(document.getElementById('land-when').max)); for (let i = 1; i <= n; i++) { await p.evaluate((i) => { const r = document.getElementById('land-when'); r.value = i; r.dispatchEvent(new Event('input')); }, i); await wait(1500); } await wait(500); });
  });
  await film('kb-hands', async ({ p, set, go, take, wait }) => {
    await set(...wear(OLIVE)); await set('q.preferences.hands = { over: true, shift: true, hold: 0, quiet: 0 }; q.preferences.showVirtualKeyboard = true;');
    await go('/practice/?mode=words&words=10'); await L.ready(p); await p.waitForFunction(() => document.querySelectorAll('#tt-live-keyboard-svg .live-kb__key').length > 20); await p.focus('#tt-input'); await p.evaluate(() => { const r = document.getElementById('tt-live-keyboard').getBoundingClientRect(); scrollBy(0, Math.max(0, r.bottom - innerHeight + 24)); }); await wait(500);
    const { ACROSS } = await import('file://' + HANDS + 'keyboards/any-hand.js'), LEFT = new Set([...'QWERTASDFGZXCVB'].map((c) => 'Key' + c));
    await take('a', async () => { await wait(700); const text = (await p.evaluate(() => window.__tt.targetArr.join(''))).slice(0, 24);
      for (const ch of text) { const c = ch === ' ' ? 'Space' : 'Key' + ch.toUpperCase(); if (c === 'Space' || LEFT.has(c)) await p.keyboard.press(c, { delay: 200 }); else { await p.keyboard.down('Space'); await wait(200); await p.keyboard.press(ACROSS[c], { delay: 200 }); await wait(40); await p.keyboard.up('Space'); } await wait(90); } await wait(500); });
  });
  await film('kb-bridge', async ({ p, go, slide, take, wait }) => {
    await go('/lessons/layout/'); await p.waitForSelector('#br-steps'); await p.selectOption('#br-to', 'dvorak').catch(() => {}); await wait(600);
    await take('a', async (p, mark) => { await wait(900); const n = await p.evaluate(() => Number(document.getElementById('br-steps').max)); for (let i = 1; i <= Math.min(5, n); i++) { await p.evaluate((i) => { const r = document.getElementById('br-steps'); r.value = i; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, i); await wait(1000); } mark('begin'); await wait(300); await p.click('#br-start'); await p.evaluate(() => scrollTo(0, 0)); await wait(2400); });
  });
  await film('kb-wear', async ({ p, set, bench, take, wait }) => {
    const days = [['2026-12-01', [], ''], ['2026-12-05', ['keyboard-caps-navy'], ''], ['2026-12-11', ['keyboard-caps-navy'], '75'], ['2026-12-16', ['keyboard-caps-olive'], ''], ['2026-12-22', OLIVE, '']];
    await set(...wear([...OLIVE, ...NAVY])); await set('q.preferences.keyboard.builds[0].parts = x.now; q.preferences.keyboardLife = x.life; q.preferences.capWear = { caps: "olive|low", n: { KeyE: 26000, KeyT: 19000, KeyA: 17000, KeyO: 15000, KeyI: 15000, KeyN: 14000, KeyS: 12000, KeyR: 11000, Space: 40000 } };', { now: OLIVE, life: days.map(([d, parts]) => ({ d, parts, layout: 'qwerty' })) });
    await bench('case'); await take('a', async () => { await wait(800); await p.click('#wb-life'); await wait(9200); });
  });
  console.log('done', fmt);
})();
