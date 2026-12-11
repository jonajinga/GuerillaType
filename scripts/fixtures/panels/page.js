/* The panels' test page (scripts/check-panels.mjs). Never part of the site: the gate serves it, with the built site behind
   it, on its own port while it runs. It mounts a panel (src/assets/js/panels/), with the options its place would give it, in a sheet, a <dialog>, with compact: true,
   as a world sheet will; destroys it; mounts it again; and mounts it twice on one element. Before each mount it keeps a
   ledger of every listener, interval and observer added from then on, and what was taken away again, so the gate can see
   that a destroyed panel leaves nothing behind. What it finds is kept on window.__panels for the gate to read. */

import { wireOpens } from "/assets/js/util/opens.js";

/* The document's one listener for data-opens, as main.js wires it on every page: the host's, not a panel's. */
wireOpens();

/* ---- the ledger ---- */
let tracking = false;
const live = new Set();
const add0 = EventTarget.prototype.addEventListener, rem0 = EventTarget.prototype.removeEventListener;
const capOf = (o) => (typeof o === "boolean" ? o : !!(o && o.capture));
let adds = 0;
EventTarget.prototype.addEventListener = function (type, fn, o) {
  add0.call(this, type, fn, o);
  if (!tracking || !fn) return;
  const sig = o && typeof o === "object" ? o.signal : null;
  if (sig && sig.aborted) return;
  const cap = capOf(o);
  for (const x of live) if (x.t === this && x.type === type && x.fn === fn && x.cap === cap) return;
  const e = { t: this, type, fn, cap, kind: "listener" };
  adds++;
  live.add(e);
  /* taken away by its signal, or, for a listener that runs once, when it has run */
  if (sig) add0.call(sig, "abort", () => live.delete(e), { once: true });
  if (o && typeof o === "object" && o.once) add0.call(this, type, () => live.delete(e), { once: true, capture: cap });
};
EventTarget.prototype.removeEventListener = function (type, fn, o) {
  rem0.call(this, type, fn, o);
  const cap = capOf(o);
  for (const x of live) if (x.kind === "listener" && x.t === this && x.type === type && x.fn === fn && x.cap === cap) live.delete(x);
};
const si0 = window.setInterval, ci0 = window.clearInterval;
window.setInterval = function (...a) {
  const id = si0.apply(window, a);
  if (tracking) live.add({ kind: "interval", id });
  return id;
};
window.clearInterval = function (id) {
  ci0.call(window, id);
  for (const x of live) if (x.kind === "interval" && x.id === id) live.delete(x);
};
for (const C of ["MutationObserver", "ResizeObserver", "IntersectionObserver"].map((n) => window[n]).filter(Boolean)) {
  const ob0 = C.prototype.observe, dc0 = C.prototype.disconnect;
  C.prototype.observe = function (target, ...rest) {
    ob0.call(this, target, ...rest);
    if (tracking) live.add({ kind: C.name, obs: this, t: target });
  };
  C.prototype.disconnect = function () {
    dc0.call(this);
    for (const x of live) if (x.obs === this) live.delete(x);
  };
}

/* What is still there that a panel added: a listener on the window, the document, a media query, or any node still in the
   page (one on a node the panel took out again goes with it); an interval; an observer still watching a node in the page. */
const nameOf = (t) => (t === window ? "window" : t === document ? "document" : t instanceof Element ? `${t.tagName.toLowerCase()}${t.id ? "#" + t.id : ""}${t.className && typeof t.className === "string" ? "." + t.className.trim().split(/\s+/)[0] : ""}` : t && t.constructor ? t.constructor.name : String(t));
function leftover() {
  const out = [];
  for (const x of live) {
    if (x.kind === "interval") { out.push("an interval"); continue; }
    if (x.kind !== "listener") { if (!(x.t instanceof Node) || x.t.isConnected) out.push(`a ${x.kind} on ${nameOf(x.t)}`); continue; }
    if (x.t instanceof Node && !x.t.isConnected) continue;
    out.push(`${x.type} on ${nameOf(x.t)}`);
  }
  return out;
}

const settle = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 400))));
const shown = (host, sel) => [...host.querySelectorAll(sel)].filter((e) => e.getClientRects().length).length;

/* One panel through its paces. `sel` is what its main content is; `root` the selector of its own element. */
async function run(name, sel, root, opts = {}) {
  const mod = await import(`/assets/js/panels/${name}.js`);
  /* A panel that lives inside the site's one sheet (the Depot's stock) is mounted in a copy of that sheet, read from its
     place's page, as the town's page mounts it: the panel's own element is the one it is given. */
  const { inSheet, ...mopts } = opts;
  opts = mopts;
  let dlg, host;
  if (inSheet) {
    const doc = new DOMParser().parseFromString(await (await fetch(inSheet)).text(), "text/html");
    dlg = document.importNode(doc.getElementById("item-sheet"), true);
    document.body.append(dlg);
    host = dlg.querySelector(root);
  } else {
    dlg = document.createElement("dialog");
    dlg.className = "panels-sheet";
    host = document.createElement("div");
    dlg.append(host);
    document.body.append(dlg);
    dlg.showModal();
  }
  const r = { name };
  /* The sheet's own wiring (social/item-sheet.js sheetCore) is made once for the page by whatever opens the sheet first and
     stays, as the town's one sheet does: the host's, not the panel's. A first mount and destroy makes it before the ledger. */
  if (inSheet) { const w = mod.mount(host, { compact: true, ...opts }); await w.ready; await settle(); w.destroy(); await settle(); }

  live.clear(); adds = 0; tracking = true;
  const a = mod.mount(host, { compact: true, ...opts });
  await a.ready;
  await settle();
  r.content = shown(host, sel);
  r.titleHidden = [...host.querySelectorAll(".ap-title, header.page-title")].every((h) => !h.getClientRects().length);
  r.roots = inSheet ? 1 : host.querySelectorAll(root).length;
  r.added = adds;
  a.destroy();
  await settle();
  r.left = leftover();
  r.empty = inSheet ? !dlg.open : host.childNodes.length === 0;

  /* again, then a second mount on the same element without a destroy between */
  live.clear(); adds = 0;
  const b = mod.mount(host, { compact: true, ...opts });
  await b.ready;
  await settle();
  r.again = shown(host, sel);
  const c = mod.mount(host, { compact: true, ...opts });
  await c.ready;
  await settle();
  /* the first mount's destroy closed the sheet, and that close event reaches the second's listener after it opened: open its stand again */
  if (inSheet && !shown(host, sel) && c.api) { c.api.open(opts.stand); await settle(); }
  r.twice = { content: shown(host, sel), roots: inSheet ? 1 : host.querySelectorAll(root).length };
  c.destroy();
  await settle();
  r.left2 = leftover();
  r.empty2 = inSheet ? !dlg.open : host.childNodes.length === 0;
  tracking = false;
  if (dlg.open) dlg.close();
  dlg.remove();
  return r;
}

window.__panels = { run, ready: true };
