/* The built site once more, on a port of its own, speaking to an account
   service on another port than the one the build names.

   A build names one address for the account service (the gt-api tag), so
   two gates that each start a local service could not run beside each
   other: both would want that one port. The second of them serves _site
   itself through this, with every mention of the service's host and port
   put to its own, and starts its service there. Nothing on disk changes.

   secondSite(root, api) -> { base, api, stop }
     root  the repository
     api   the service's address as the build names it, a localhost URL
   The site and the service each take a port the system has free. */
import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4",
  ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".gz": "application/gzip",
};
/* The kinds of file that may name the service. */
const TEXT = new Set([".html", ".js", ".mjs", ".css", ".json", ".xml", ".txt", ".webmanifest"]);

const freePort = () => new Promise((ok, no) => {
  const s = createServer();
  s.once("error", no);
  s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => ok(port)); });
});

export async function secondSite(root, api) {
  const SITE = resolve(join(root, "_site"));
  const was = new URL(api);
  if (was.hostname !== "localhost" || was.protocol !== "http:") throw new Error(`this build points at ${api}, not at this machine`);
  const apiPort = await freePort();
  const from = was.host, to = `localhost:${apiPort}`;
  const fileFor = (url) => {
    let p;
    try { p = decodeURIComponent(new URL(url, "http://x").pathname); } catch { return null; }
    const full = resolve(join(SITE, p));
    if (full !== SITE && !full.startsWith(SITE + sep)) return null;
    try {
      const st = statSync(full);
      if (st.isFile()) return full;
      if (st.isDirectory() && existsSync(join(full, "index.html"))) return join(full, "index.html");
    } catch { /* no such file */ }
    if (existsSync(full + ".html")) return full + ".html";
    return null;
  };
  const server = createServer((req, res) => {
    const file = fileFor(req.url);
    const send = file || (existsSync(join(SITE, "404.html")) ? join(SITE, "404.html") : null);
    if (!send) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("Not found"); }
    const ext = extname(send).toLowerCase();
    res.writeHead(file ? 200 : 404, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store" });
    if (req.method === "HEAD") return res.end();
    if (TEXT.has(ext)) return res.end(readFileSync(send, "utf8").split(from).join(to));
    createReadStream(send).pipe(res);
  });
  await new Promise((ok, no) => { server.once("error", no); server.listen(0, "127.0.0.1", ok); });
  return { base: `http://localhost:${server.address().port}`, api: `http://${to}`, stop: () => { try { server.close(); } catch { /* gone */ } } };
}
