/* The gates' local server (scripts/lib/prod-server.mjs), over HTTP/2 with
   TLS, as the live site is served: a browser asks for a hundred scripts
   at once on one connection, where HTTP/1.1 lets six through at a time,
   which made a throttled phone look slower than it is.
   node h2-server.mjs SITE_DIR PORT KEY CERT */
import http2 from "node:http2";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";

const [root, port] = [process.argv[2] || "_site", Number(process.argv[3] || 8790)];
const tls = { key: readFileSync(process.argv[4]), cert: readFileSync(process.argv[5]), allowHTTP1: true };
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".wasm": "application/wasm" };
const COMPRESS = /^(text\/|application\/(json|manifest\+json|xml|wasm)|image\/svg)/;

function parseHeaders() {
  const f = join(root, "_headers");
  if (!existsSync(f)) return [];
  const rules = []; let cur = null;
  for (const raw of readFileSync(f, "utf8").split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (!line || line.startsWith("#")) continue;
    if (!/^\s/.test(line)) { cur = { pattern: line.trim(), headers: [] }; rules.push(cur); continue; }
    const m = line.trim().match(/^([^:]+):\s*(.*)$/);
    if (m && cur) cur.headers.push([m[1], m[2]]);
  }
  return rules;
}
function parseRedirects() {
  const f = join(root, "_redirects");
  if (!existsSync(f)) return new Map();
  const map = new Map();
  for (const line of readFileSync(f, "utf8").split("\n")) {
    const t = line.trim(); if (!t || t.startsWith("#")) continue;
    const [from, to, code] = t.split(/\s+/); if (from && to) map.set(from, [to, Number(code || 301)]);
  }
  return map;
}
const headerRules = parseHeaders();
const redirects = parseRedirects();
const matches = (pattern, path) => pattern.endsWith("*") ? path.startsWith(pattern.slice(0, -1)) : pattern === path;
const cache = new Map();

http2.createSecureServer(tls, (req, res) => {
  const url = new URL(req.url, "http://x");
  let path = decodeURIComponent(url.pathname);
  if (redirects.has(path)) { const [to, code] = redirects.get(path); res.writeHead(code, { Location: to }); return res.end(); }
  let file = normalize(join(root, path));
  if (!file.startsWith(normalize(root))) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) { res.writeHead(308, { Location: path + "/" + url.search }); return res.end(); }
    file = join(file, "index.html");
  } else if (!existsSync(file) && existsSync(file + ".html")) file = file + ".html";
  let status = 200;
  if (!existsSync(file)) { status = 404; file = join(root, "404.html"); }
  const body = readFileSync(file);
  const type = TYPES[extname(file)] || "application/octet-stream";
  const headers = { "Content-Type": type };
  for (const r of headerRules) if (matches(r.pattern, path)) for (const [k, v] of r.headers) headers[k] = v;
  if (!headers["Cache-Control"]) headers["Cache-Control"] = "public, max-age=0, must-revalidate";
  /* STALE=1: scripts, styles and data as a browser holds them more than
     five minutes after it fetched them (src/_headers gives them
     max-age=300): each must be asked for again, and is answered 304. */
  if (process.env.STALE === "1" && /^\/(assets\/(js|css)|data)\//.test(path)) headers["Cache-Control"] = "public, max-age=0, must-revalidate";
  const etag = '"' + crypto.createHash("sha1").update(body).digest("hex").slice(0, 16) + '"';
  headers.ETag = etag;
  if (req.headers["if-none-match"] === etag && status === 200) { res.writeHead(304, headers); return res.end(); }
  const accept = String(req.headers["accept-encoding"] || "");
  let out = body;
  if (COMPRESS.test(type) && body.length > 1024) {
    const enc = /\bbr\b/.test(accept) ? "br" : /\bgzip\b/.test(accept) ? "gzip" : null;
    if (enc) {
      const key = enc + ":" + file + ":" + etag;
      if (!cache.has(key)) cache.set(key, enc === "br" ? zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : zlib.gzipSync(body, { level: 9 }));
      out = cache.get(key); headers["Content-Encoding"] = enc; headers.Vary = "Accept-Encoding";
    }
  }
  headers["Content-Length"] = out.length;
  delete headers.Connection;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : out);
}).listen(port, () => console.log(`serving ${root} on https://localhost:${port}`));
