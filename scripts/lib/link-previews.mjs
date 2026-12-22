/* The link previews of /d/<code> and /f/<code> (lib/og/link-meta.js and
   functions/d/, functions/f/), checked in Node with a fake ASSETS
   binding, a fake account service and a small stand-in for Cloudflare's
   HTMLRewriter. Shared by scripts/check-short-links.mjs (both links),
   scripts/check-open-duels.mjs (/d/) and scripts/check-friend-invites.mjs
   (/f/).

   What must hold, for each:
     - a person's browser (Sec-Fetch-Mode: navigate, Dest: document) gets
       the shell unchanged, never cached, and the service is not asked;
     - a link preview gets the shell with the title, description, card,
       address and canonical link filled from the service's answer for
       the code, and only those facts, cached for five minutes; the
       service is asked for that code's preview route only, with no
       cookie;
     - an unknown or closed code (the service's 404), no answer, an
       answer off-pattern, or a path that is not a code: the shell's own
       tags, the site's default preview, never cached;
     - a build without accounts (no shell): the site's 404 page. */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(new URL("../..", import.meta.url).pathname);

/* Enough of HTMLRewriter for these Functions: element handlers on
   `title`, `meta[name="…"]`, `meta[property="…"]` and `link[rel="…"]`. */
export class FakeRewriter {
  constructor() { this.rules = []; }
  on(selector, handler) { this.rules.push([selector, handler]); return this; }
  transform(resp) {
    const rules = this.rules;
    const p = resp.text().then((html) => applyRules(html, rules));
    const body = new ReadableStream({ async start(c) { c.enqueue(new TextEncoder().encode(await p)); c.close(); } });
    return new Response(body, { headers: resp.headers });
  }
}

function applyRules(html, rules) {
  let out = html;
  for (const [sel, h] of rules) {
    if (sel === "title") {
      out = out.replace(/<title>([\s\S]*?)<\/title>/i, (_, inner) => {
        let v = inner;
        h.element({ setInnerContent: (x) => { v = x; }, setAttribute() {} });
        return `<title>${v}</title>`;
      });
      continue;
    }
    const m = /^(meta|link)\[(name|property|rel)="([^"]+)"\]$/.exec(sel);
    if (!m) continue;
    const [, tag, attr, val] = m;
    const re = new RegExp(`<${tag}\\b[^>]*\\b${attr}=["']?${val.replace(/[.*+?^${}()|[\]\\:]/g, "\\$&")}["']?(?=[\\s>/])[^>]*>`, "gi");
    out = out.replace(re, (t) => {
      let s = t;
      h.element({
        setAttribute: (name, v) => {
          const q = String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
          const ar = new RegExp(`\\b${name}=(?:"[^"]*"|'[^']*'|[^\\s>]+)`, "i");
          s = ar.test(s) ? s.replace(ar, `${name}="${q}"`) : s.replace(/\s*\/?>$/, ` ${name}="${q}">`);
        },
        setInnerContent() {},
      });
      return s;
    });
  }
  return out;
}

const API = "https://api.example.test";
const SHELL = (prefix) => `<!doctype html><html lang="en"><title>The shell</title>
<meta name="description" content="Default description">
<meta name="gt-api" content="${API}">
<meta property="og:title" content="Default title"><meta property="og:description" content="Default description">
<meta property="og:url" content="https://guerillatype.com/${prefix}/"><meta property="og:image" content="https://guerillatype.com/assets/img/og-default.png">
<meta property="og:image:alt" content="Default alt"><meta name="twitter:title" content="Default title">
<meta name="twitter:description" content="Default description"><meta name="twitter:image" content="https://guerillatype.com/assets/img/og-default.png">
<meta name="twitter:image:alt" content="Default alt"><link rel="canonical" href="https://guerillatype.com/${prefix}/">
<body><p>shell</p>`;

const tagOf = (html, re) => ((html.match(re) || [])[0] || "");
const contentOf = (html, attr, val) => {
  const t = tagOf(html, new RegExp(`<meta\\b[^>]*\\b${attr}=["']?${val.replace(/:/g, "\\:")}["']?(?=[\\s>/])[^>]*>`, "i"));
  const m = t.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};

/* Run the Function for `prefix` ("d" or "f") through every case. `chk`
   is the gate's own; `label` starts each line. */
export async function checkPreviews(chk, prefix, { label = "", shell = null } = {}) {
  const fn = await import(join(ROOT, `functions/${prefix}/[[code]].js`));
  const meta = await import(join(ROOT, "lib/og/link-meta.js"));
  const L = (s) => `${label}${s}`;
  const html = shell || SHELL(prefix);
  const code = "ABCD-EFGH";
  const handle = "BrassKestrel482";
  const good = prefix === "d" ? { handle, wpm: 87.4, words: 25 } : { handle };
  const asked = [];
  let answer = { status: 200, body: good };
  const fetcher = async (u, init) => {
    asked.push({ u: String(u), init });
    if (answer === "throw") throw new Error("down");
    return new Response(JSON.stringify(answer.body), { status: answer.status, headers: { "Content-Type": "application/json" } });
  };
  const env = (has = true) => ({
    ASSETS: { fetch: async (req) => {
      const p = new URL(req.url).pathname;
      if (p === "/404.html") return new Response("<p>site 404</p>", { status: 200 });
      return has && p === `/${prefix}/` ? new Response(html, { status: 200 }) : new Response("nope", { status: 404 });
    } },
  });
  const nav = { "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Dest": "document", Cookie: "gt=secret" };
  const bot = { "User-Agent": "Slackbot-LinkExpanding 1.0", Cookie: "gt=secret" };
  const run = (path, headers, e = env()) => meta.servePage({
    request: new Request(`https://guerillatype.com${path}`, { headers }), env: e, prefix, fetcher, Rewriter: FakeRewriter,
  });

  // A person's browser.
  let r = await run(`/${prefix}/${code}`, nav);
  let body = await r.text();
  chk(r.status === 200 && body === html && asked.length === 0, L("a person's browser gets the page as built, and the service is not asked"));
  chk(r.headers.get("Cache-Control") === "no-store" && /noindex/.test(r.headers.get("X-Robots-Tag") || "") && r.headers.get("Referrer-Policy") === "no-referrer", L("never cached, noindex, no referrer"));

  // A link preview.
  r = await run(`/${prefix}/abcd-efgh`, bot);
  body = await r.text();
  const want = prefix === "d" ? `${handle} challenges you: 87.40 wpm` : `${handle} invites you to GuerillaType`;
  chk(r.status === 200 && new RegExp(`<title>${want}</title>`).test(body) && contentOf(body, "property", "og:title") === want && contentOf(body, "name", "twitter:title") === want,
    L(`a link preview reads "${want}"`), tagOf(body, /<title>[^<]*<\/title>/));
  chk(contentOf(body, "property", "og:url") === `https://guerillatype.com/${prefix}/${code}` && /href="https:\/\/guerillatype\.com\/[df]\/ABCD-EFGH"/.test(tagOf(body, /<link\b[^>]*\brel=["']?canonical["']?[^>]*>/i)),
    L("its address is the link itself, with the code as the site writes it"));
  const img = contentOf(body, "property", "og:image");
  /* A duel of 25 words: the build's words card (release 218: a result
     card a mode, the speed in the title). */
  chk(prefix === "d" ? img === "https://guerillatype.com/og/run/words.png" : img === "https://guerillatype.com/assets/img/og-default.png",
    L(prefix === "d" ? "its card is the build's card for a words test" : "its card is the site's own"), img);
  chk(r.headers.get("Cache-Control") === "public, max-age=300", L("cached for five minutes"), r.headers.get("Cache-Control"));
  const q = asked[0];
  const route = prefix === "d" ? `${API}/duels/open/${code}/preview` : `${API}/friends/invite/${code}/preview`;
  chk(asked.length === 1 && q.u === route && !(q.init && q.init.headers && (q.init.headers.Cookie || q.init.headers.cookie)) && q.init.cf && q.init.cf.cacheTtl === 300,
    L("the service is asked once, for that code's preview, with no cookie, cached at the edge"), q && q.u);
  if (prefix === "d") {
    const dsc = contentOf(body, "property", "og:description");
    chk(dsc.startsWith(`${handle} challenges you: 87.40 wpm on 25 words. `), L("its description says the length: \"challenges you: 87.40 wpm on 25 words.\""), dsc);
  }
  const words = [contentOf(body, "property", "og:description"), contentOf(body, "property", "og:image:alt"), want].join(" ");
  chk(!/[–—]/.test(words) && !/\bsession\b/i.test(words), L("its words have no dash and no \"session\""), words.slice(0, 160));

  // Nothing to show: the site's default preview.
  for (const [what, a] of [["an unknown or closed code", { status: 404, body: { error: "gone" } }], ["no answer", "throw"],
    ["an answer off-pattern", { status: 200, body: prefix === "d" ? { handle: "<b>x</b>", wpm: 87 } : { handle: "a b c" } }],
    ...(prefix === "d" ? [["a speed out of range", { status: 200, body: { handle, wpm: 9000 } }]] : [])]) {
    answer = a;
    r = await run(`/${prefix}/${code}`, bot);
    body = await r.text();
    chk(body === html && r.headers.get("Cache-Control") === "no-store", L(`${what}: the site's default preview, never cached`));
  }
  answer = { status: 200, body: good };
  const before = asked.length;
  r = await run(`/${prefix}/not-a-code`, bot);
  chk((await r.text()) === html && asked.length === before, L("a path that is not a code: the default preview, and the service is not asked"));
  r = await run(`/${prefix}/${code}`, bot, env(false));
  chk(r.status === 404 && /site 404/.test(await r.text()), L("a build without accounts: the site's 404 page"));
  // HEAD, as some fetchers ask first.
  const h = await fn.onRequestHead({ request: new Request(`https://guerillatype.com/${prefix}/${code}`, { headers: nav }), env: env() });
  chk(h.status === 200 && (await h.text()) === "", L("HEAD answers the same, with no body"));
}

/* The real shell, from a build with accounts on, or null. */
export function builtShell(prefix) {
  const p = join(ROOT, "_site", prefix, "index.html");
  return existsSync(p) ? readFileSync(p, "utf8") : null;
}
