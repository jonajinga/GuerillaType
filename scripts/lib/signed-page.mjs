/* A page of the built site in Chromium, signed in to a stand-in account
   service that the gate answers itself, with a profile in the browser.
   check-wishlist.mjs and check-gifts.mjs use it.

   answers: { "GET /path" | "POST /path": (body, url) => value | { status,
   body } }, looked up exactly, then by the longest path that starts it
   ("GET /gifts/*"). What was asked is kept in `asked`. */
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

export const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i), v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
export const readApi = (site) => (existsSync(join(site, "index.html")) ? apiOf(readFileSync(join(site, "index.html"), "utf8")) : null);

export async function signedPages({ base, api, shots = "", me = "QuietOtter214" }) {
  const { chromium } = await import("./gate-browser.mjs");
  const browser = await chromium.launch(), errors = [];
  if (shots) mkdirSync(shots, { recursive: true });
  const cors = { "access-control-allow-origin": new URL(base).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  async function open({ url, answers = {}, signedIn = !!api, width = 390, theme = "light", profile = null, still = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: shots ? 2 : 1, serviceWorkers: "block", ...(still ? { reducedMotion: "reduce" } : {}) });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage(), asked = [];
    p.on("pageerror", (e) => errors.push(`${url}: ${String(e).slice(0, 200)}`));
    const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
    if (api) await p.route(`${api}/**`, async (r) => {
      const req = r.request(), u = new URL(req.url()), m = req.method();
      if (m === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      let body = null;
      try { body = JSON.parse(req.postData() || "null"); } catch { /* a packed upload */ }
      if (u.pathname === "/auth/me") return signedIn ? json(r, { user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : json(r, { error: "unauthenticated" }, 401);
      asked.push(`${m} ${u.pathname}${body ? ` ${JSON.stringify(body)}` : ""}`);
      const key = `${m} ${u.pathname}`;
      const f = answers[key] || (Object.entries(answers).filter(([k]) => k.endsWith("*") && key.startsWith(k.slice(0, -1))).sort((a, b) => b[0].length - a[0].length)[0] || [])[1];
      if (!f) return u.pathname === "/inbox/count" ? json(r, { unseen: 0, groups: 0 }) : json(r, { error: "not_found", message: "No such endpoint." }, 404);
      const v = await f(body, u);
      return v && v.status ? json(r, v.body, v.status) : json(r, v);
    });
    /* A public page is served at its codename by a Pages function; here, the page itself. */
    await p.route(new RegExp(`^${base}/u/[A-Za-z0-9-]+/?$`), async (r) => r.fulfill({ response: await r.fetch({ url: `${base}/u/` }) }));
    await p.goto(`${base}/privacy/`, { waitUntil: "load" });
    if (signedIn) await p.evaluate((h) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: h }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), me);
    await p.evaluate(async (prof) => {
      const m = await import("/assets/js/profiles.js"), d = await import("/assets/js/engine/depot.js"), f = await import("/assets/js/util/format.js"), now = new Date(), banked = {};
      for (let k = 1; k <= (prof?.days ?? 30); k++) banked[`daily:${f.localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - k))}`] = 1;
      const bought = Object.fromEntries((prof?.own || []).map((id) => [id, { at: new Date(now - 3 * 864e5).toISOString(), price: d.priceOf(d.itemById(id)) }]));
      m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", ...(prof?.preferences || {}) }; x.depot = { bought, banked, drops: {} }; return x; });
    }, profile);
    await p.goto(`${base}${url}`, { waitUntil: "load" });
    await p.waitForTimeout(500);
    return { ctx, p, asked, shot: async (name) => { if (shots) await p.screenshot({ path: join(shots, `${name}.png`) }); } };
  }
  return { open, errors, close: () => browser.close() };
}
/* A page's own faults: anything to press under 44 px, sideways scroll. */
export const faultsOf = (p, scope) => p.evaluate((s) => {
  const small = [...document.querySelectorAll(s)].flatMap((r) => [...r.querySelectorAll("button, a, select, .switch")]).filter((b) => b.getClientRects().length && !b.closest("[inert]")).map((b) => { const r = (b.closest("label") || b).getBoundingClientRect(); return [(b.getAttribute("aria-label") || b.textContent).trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; }).filter((x) => x[1] < 43.5 || x[2] < 43.5);
  const cut = [...document.querySelectorAll(s)].flatMap((r) => [...r.querySelectorAll("span, p, button, a, h2, li")]).filter((e) => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 1 && getComputedStyle(e).overflowX !== "visible").map((e) => (e.className || e.tagName) + "").slice(0, 4);
  return { small, cut, wide: document.documentElement.scrollWidth > innerWidth + 1 };
}, scope);
export const settled = (p, sel = "#item-sheet") => p.waitForFunction((s) => { const d = document.querySelector(s); return !!d && d.getAnimations({ subtree: true }).every((a) => a.playState !== "running"); }, sel, { timeout: 5000 }).catch(() => {});
