// Recorder for the introduction video: real site, local build, made-up runs only.
const OUT = (process.env.GT_FILMS_OUT || require('path').join(require('os').tmpdir(), 'gt-films')).replace(/\/?$/, '/');
const REPO = require('path').join(__dirname, '..', '..') + '/';
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = OUT + 'takes/';
const SITE = 'http://localhost:8765', API = 'http://localhost:8787';
const FORMATS = { wide: { win: [1280, 727], scale: 1.5 }, tall: { win: [500, 787], scale: 2.16 } };
async function open(fmt, { dark = false } = {}) {
  const f = FORMATS[fmt];
  const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: [`--window-size=${f.win[0]},${f.win[1]}`, `--force-device-scale-factor=${f.scale}`, '--hide-scrollbars'] });
  const ctx = await b.newContext({ viewport: null, colorScheme: dark ? 'dark' : 'light' });
  await ctx.route(/bunny\.net|umami|challenges\.cloudflare/, r => r.fulfill({ status: 200, body: '' }));
  // The owner, December 22: no figure about other people that made-up runs produced may show.
  await ctx.route(/localhost:8787\/(totals|help\/presence|ribbons)/, r => r.abort());
  const p = await ctx.newPage();
  return { b, ctx, p, fmt };
}
async function take(s, name, fn) {
  const dir = ROOT + s.fmt + '/' + name + '/'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const cdp = await s.ctx.newCDPSession(s.p); let n = 0; const stamps = []; const marks = {};
  cdp.on('Page.screencastFrame', f => { const i = n++; stamps.push(f.metadata.timestamp); fs.writeFileSync(dir + String(i).padStart(5, '0') + '.jpg', Buffer.from(f.data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 93, everyNthFrame: 1 });
  const mark = (label) => { marks[label] = Date.now() / 1000; };
  mark('start');
  try { await fn(s.p, mark); } finally { mark('end'); await s.p.waitForTimeout(150); await cdp.send('Page.stopScreencast').catch(() => {}); await cdp.detach().catch(() => {}); }
  fs.writeFileSync(dir + 'meta.json', JSON.stringify({ stamps, marks }));
  console.log(name, 'frames', n, 'seconds', (marks.end - marks.start).toFixed(1));
}
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector('#tt-text .tt-char'), null, { timeout: 30000 });
// Types the text the page asks for, at a human pace, with small pauses between words.
async function typeTarget(p, { ms = 75, maxMs = 8000, maxChars = 1e9, slip = [] } = {}) {
  const t0 = Date.now(); let typed = 0;
  while (Date.now() - t0 < maxMs && typed < maxChars) {
    const st = await p.evaluate(() => window.__tt ? { c: window.__tt.cursor, t: window.__tt.target, done: document.getElementById('tt-stage') && document.getElementById('tt-stage').dataset.state } : null);
    if (!st || st.c >= st.t.length || /done|finished|result/.test(st.done || '')) break;
    const ch = st.t[st.c];
    if (slip.includes(typed)) { await p.keyboard.type('x'); await p.waitForTimeout(260); await p.keyboard.press('Backspace'); await p.waitForTimeout(160); slip = slip.filter(x => x !== typed); }
    if (ch === '\n') await p.keyboard.press('Enter'); else await p.keyboard.type(ch);
    typed++;
    await p.waitForTimeout(ms * (0.6 + Math.random() * 0.8) + (ch === ' ' ? ms * 0.5 : 0));
  }
  return typed;
}
async function signIn(p, email) {
  await p.goto(SITE + '/you/account/', { waitUntil: 'load' });
  const asked = await p.evaluate(async ([api, address]) => (await fetch(api + '/auth/email', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: address, redirect: '/you/account/' }) })).json(), [API, email]);
  if (!asked || !asked.devLink) throw new Error('no dev link ' + JSON.stringify(asked));
  await p.goto(asked.devLink, { waitUntil: 'load' }); await Promise.all([p.waitForURL(u => u.origin === SITE, { timeout: 20000 }), p.click('button[type=submit]')]); await p.waitForFunction(() => !!localStorage.getItem('tt:session.v1'), null, { timeout: 15000 }); return p.evaluate(async api => (await (await fetch(api + '/auth/me', { credentials: 'include' })).json()).user, API);
}
module.exports = { open, take, ready, typeTarget, signIn, SITE, API, ROOT };
