/* Serve _site, appending a prototype's CSS to global.css, so the site's own gates can run against it. */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname } from "node:path";
const ROOT = new URL("../../../_site", import.meta.url).pathname;
const D = new URL(".", import.meta.url).pathname;
const extra = (await Promise.all((process.env.CSS || "").split(",").filter(Boolean).map((f) => readFile(D + f, "utf8")))).join("\n");
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = join(ROOT, p);
    if ((await stat(f)).isDirectory()) f = join(f, "index.html");
    let body = await readFile(f);
    if (p.endsWith("/assets/css/global.css") && extra) body = Buffer.concat([body, Buffer.from("\n" + extra)]);
    res.writeHead(200, { "content-type": T[extname(f)] || "application/octet-stream" }); res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
}).listen(Number(process.env.PORT), "127.0.0.1");
