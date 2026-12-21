/* npm run serve: serves the built site, _site, on http://127.0.0.1:8765,
   the same command on every system (plans/open-source.md, angle 3).
   PORT changes the port; SITE changes the folder. A folder's address
   serves its index.html; an address with no file serves 404.html with
   status 404. Nothing else: no redirects and no Pages functions, which
   a local copy does not run (docs/start.md says what that leaves out). */
import { createServer } from "node:http";
import { createReadStream, statSync, existsSync } from "node:fs";
import { join, resolve, extname, sep } from "node:path";

const ROOT = resolve(process.env.SITE || "_site");
const PORT = Number(process.env.PORT) || 8765;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4",
  ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".gz": "application/gzip",
};

if (!existsSync(ROOT)) {
  console.error(`serve: there is no ${ROOT}. Build the site first: npm run build (or GT_SMALL=1 npm run build).`);
  process.exit(1);
}

const fileFor = (url) => {
  let p;
  try { p = decodeURIComponent(new URL(url, "http://x").pathname); } catch { return null; }
  const full = resolve(join(ROOT, p));
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null;
  try {
    const st = statSync(full);
    if (st.isFile()) return full;
    if (st.isDirectory() && existsSync(join(full, "index.html"))) return join(full, "index.html");
  } catch {}
  if (existsSync(full + ".html")) return full + ".html";
  return null;
};

createServer((req, res) => {
  const file = fileFor(req.url);
  const status = file ? 200 : 404;
  const send = file || (existsSync(join(ROOT, "404.html")) ? join(ROOT, "404.html") : null);
  if (!send) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("Not found"); }
  res.writeHead(status, { "content-type": TYPES[extname(send).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" });
  if (req.method === "HEAD") return res.end();
  createReadStream(send).pipe(res);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Serving ${ROOT} at http://127.0.0.1:${PORT}/ (Ctrl+C stops it)`);
});
