#!/usr/bin/env node
/* check-picture-address: a person's picture at an address of its own
   (plans/avatar-engine.md, 2.6; lib/og/u-picture.js; functions/u/).

     1. What is sent: the picture the public profile's answer names, drawn
        byte for byte as the site draws it, on its own paper in fixed ink,
        with what the answer says is worn; the dark theme and a size within
        bounds; nothing that could run.
     2. Who is shown: nobody the public profile does not show. No answer,
        No picture, a background, a cover, or a handle that is not one
        all give the same 404.
     3. The tag: made from what is drawn; an address that names it may be
        kept for a year; If-None-Match answers 304.
     4. Each thing worn is read from its own file: every file in
        lib/og/depot-items/ reads back as the catalog's own record, in the
        source and, where the site is built, as it is served.
     5. The Function itself, run here with stand-ins for the assets and the
        account service: the address is answered, the page beside it is
        untouched, and the account service is asked once.
     6. What it costs: the account service carries nothing for it, and the
        Function's part, bundled, stays small.

     npm run picture-address     (Node alone; reads _site when it is there) */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { join, resolve } from "node:path";
import { PICTURE_PATH_RE, PICTURE_SIZE, WORN_MOST, pictureHandle, pictureParts, pictureAnswer, pictureNotFound, pictureTag, itemFile, itemFromFile } from "../lib/og/u-picture.js";
import { markSvg } from "../lib/og/picture.js";
import { outfitSvg } from "../lib/og/outfit.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { COATS } from "../lib/og/body.js";

const ROOT = resolve(".");
let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { if (ok) { pass++; console.log(`  PASS  ${what}`); } else { fail++; console.log(`  FAIL  ${what}${more ? "  " + more : ""}`); } };
function settled(svg) {
  const seen = new Map();
  for (const m of svg.matchAll(/\bid="([^"]+)"/g)) if (!seen.has(m[1])) seen.set(m[1], `i${seen.size}`);
  if (!seen.size) return svg;
  const ids = [...seen.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return svg.replace(new RegExp(`(\\bid="|url\\(#|href="#)(${ids.join("|")})(?=["')])`, "g"), (_, pre, id) => pre + seen.get(id));
}
const same = (a, b) => settled(a) === settled(b);
const artOf = (id) => DEPOT_ART[id] || null;
const H = "SwiftOtter211";
const of = (data, opts = {}) => pictureAnswer(pictureParts(data), { artOf, ...opts });

console.log("check-picture-address: a person's picture at an address of its own\n");
console.log("1. What is sent");
{
  const a = of({ handle: H, pic: "m:head:grin:teal:chimpanzee" });
  chk(a.status === 200 && a.headers["Content-Type"] === "image/svg+xml; charset=utf-8" && a.headers["X-Content-Type-Options"] === "nosniff" && /default-src 'none'/.test(a.headers["Content-Security-Policy"]) && a.headers["Cache-Control"] === "public, max-age=300", "an SVG, for five minutes, that a browser may not take for anything else");
  chk(same(a.body, markSvg({ cut: "head", face: "grin", band: "teal", who: "chimpanzee", size: 256, ink: "#111111", paper: "#ffffff", label: H })), "the picture as the site draws it, in the light theme's ink on its own paper, at 256");
  chk(a.body.startsWith("<svg ") && a.body.endsWith("</svg>") && !/<script|\son\w+=|javascript:|var\(--pic-|href="(?!#)/i.test(a.body) && a.body.includes(`aria-label="${H}"`), "it is one drawing that names the person, with nothing that could run and no color left to a page");
  const w = of({ handle: H, pic: "m:head:calm:red", worn: ["head-cap", "frame-rope", "flag-cc-fr", "no-such-thing", "head-cap", 7] });
  chk(same(w.body, outfitSvg({ cut: "head", face: "calm", band: "red", worn: ["head-cap", "frame-rope"], size: 256, ink: "#111111", paper: "#ffffff", label: H })), "it wears what the answer names, each thing once; a country flag and a thing the site lacks are left off");
  const d = of({ handle: H, pic: "m:head:proud:gold:orangutan" }, { search: "theme=dark&size=64" });
  chk(same(d.body, markSvg({ cut: "head", face: "proud", band: "gold", who: "orangutan", size: 64, ink: "#ececec", paper: "#111111", label: H })), "the dark theme's ink and paper, and a size");
  const sizes = [["size=99999", PICTURE_SIZE.most], ["size=3", 256], ["size=abc", 256], ["size=-40", 256], ["theme=neon", 256], ["size=100.6", 101]];
  chk(sizes.every(([q, px]) => of({ handle: H, pic: "m:head:grin:teal" }, { search: q }).body.includes(`width="${px}"`)), `a size is kept between ${PICTURE_SIZE.least} and ${PICTURE_SIZE.most}, and anything else is 256 in the light theme`);
  chk(same(of({ handle: H, pic: "m:whole:grin:teal", worn: ["head-cap"] }).body, markSvg({ cut: "whole", face: "grin", band: "teal", size: 256, ink: "#111111", paper: "#ffffff", label: H })), "the whole mark is drawn as it is, wearing nothing");
  /* The coat (the body's release 3): the answer names the body beside the
     picture, and the head is drawn in the coat's fur for the theme, since
     no page's styles reach an address of its own. */
  {
    const moss = "b1:oak:kkkkk:moss:-:-:ready", who = { handle: H, pic: "m:head:grin:teal:chimpanzee", worn: ["head-cap"], body: moss };
    const light = of(who), dark = of(who, { search: "theme=dark" });
    chk(same(light.body, outfitSvg({ cut: "head", face: "grin", band: "teal", who: "chimpanzee", worn: ["head-cap"], size: 256, ink: COATS.moss.light, paper: "#ffffff", label: H })) && same(dark.body, outfitSvg({ cut: "head", face: "grin", band: "teal", who: "chimpanzee", worn: ["head-cap"], size: 256, ink: COATS.moss.dark, paper: "#111111", label: H })), "the head is in the coat's fur: the deep one on the light paper, the pale one on the dark");
    chk(!/data-coat|var\(--pic-/.test(light.body) && light.headers["X-Picture-Tag"] !== of({ ...who, body: "" }).headers["X-Picture-Tag"] && light.headers["X-Picture-Tag"] !== of({ ...who, body: "b1:oak:kkkkk:plum:-:-:ready" }).headers["X-Picture-Tag"], "the coat is in the drawing itself, and in the tag");
    const plainTag = of({ handle: H, pic: "m:head:grin:teal:chimpanzee", worn: ["head-cap"] }).headers["X-Picture-Tag"];
    chk([{ ...who, body: "b1:oak:kkkkk:ink:-:-:ready" }, { ...who, body: "nonsense" }, { ...who, body: 7 }, { ...who, body: "b1:" + "x".repeat(80) }].every((d) => of(d).headers["X-Picture-Tag"] === plainTag) && same(of({ ...who, pic: "m:head:grin:teal:orangutan" }).body, outfitSvg({ cut: "head", face: "grin", band: "teal", who: "orangutan", worn: ["head-cap"], size: 256, ink: "#111111", paper: "#ffffff", label: H })), "the theme's ink, a body that does not read, and an orangutan's own hair are drawn as before");
  }
  const many = pictureParts({ handle: H, pic: "m:head:grin:teal", worn: Array.from({ length: 40 }, (_, i) => `thing-${i}`) });
  chk(many.worn.length === WORN_MOST, `at most ${WORN_MOST} things are read for one picture`);
}

console.log("\n2. Who is shown");
{
  const none = [null, undefined, {}, { handle: H }, { handle: H, pic: null }, { handle: H, pic: "" }, { handle: H, pic: "bg:twilight" }, { handle: H, pic: "bg:cover:moby-dick" }, { handle: H, pic: "m:head:nope:teal" }, { handle: H, pic: "owner" }, { handle: "a b", pic: "m:head:grin:teal" }, { handle: "<svg>", pic: "m:head:grin:teal" }, { pic: "m:head:grin:teal" }, "m:head:grin:teal", 7];
  const answers = none.map((d) => of(d));
  chk(answers.every((a) => a === pictureNotFound() && a.status === 404 && a.body === "No such picture."), "no answer, No picture, a background, a cover, an unknown picture, and a handle that is not one give one and the same 404");
  chk(["/u/SwiftOtter211/picture.svg"].every((p) => pictureHandle(p) === H) && ["/u/SwiftOtter211", "/u/SwiftOtter211/", "/u/SwiftOtter211/picture.png", "/u/a%20b/picture.svg", "/u/%E0%A4%A/picture.svg", "/u//picture.svg", "/u/x/y/picture.svg", "/u/SwiftOtter211/picture.svg/"].every((p) => pictureHandle(p) === null), "only /u/<handle>/picture.svg is a picture's address");
  chk(PICTURE_PATH_RE.test("/u/SwiftOtter211/picture.svg") && !PICTURE_PATH_RE.test("/u/SwiftOtter211"), "and the page's own address is not one");
  const src = readFileSync(join(ROOT, "lib/og/u-picture.js"), "utf8");
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "");
  chk(!/depot-art\.js"|look-figure|body-figure|body-record|\/figure\.js"/.test(code) && /import \{ drawLook \} from "\.\/look\.js"/.test(code) && !/outfitSvgWith|markSvg\(/.test(code), "it draws by the one call, with no catalog and none of the modules that draw a body");
}

console.log("\n3. The tag");
{
  const a = of({ handle: H, pic: "m:head:grin:teal" }), tag = a.headers["X-Picture-Tag"];
  chk(/^[0-9a-f]{16}$/.test(tag) && a.headers.ETag === `"${tag}"`, "a tag of sixteen letters and digits, also the answer's ETag", tag);
  chk(of({ handle: H, pic: "m:head:grin:teal" }, { search: `v=${tag}` }).headers["Cache-Control"] === "public, max-age=31536000, immutable" && of({ handle: H, pic: "m:head:grin:teal" }, { search: "v=0000000000000000" }).headers["Cache-Control"] === "public, max-age=300", "an address that names the tag may be kept for a year; one that names another, five minutes");
  const again = of({ handle: H, pic: "m:head:grin:teal" }, { ifNone: `"${tag}"` });
  chk(again.status === 304 && again.body === null && again.headers.ETag === `"${tag}"`, "If-None-Match with the tag is answered 304, with nothing drawn");
  const other = [of({ handle: H, pic: "m:head:wink:teal" }), of({ handle: H, pic: "m:head:grin:teal" }, { search: "theme=dark" }), of({ handle: H, pic: "m:head:grin:teal" }, { search: "size=64" }), of({ handle: H, pic: "m:head:grin:teal", worn: ["head-cap"] })].map((x) => x.headers["X-Picture-Tag"]);
  chk(new Set([tag, ...other]).size === 5, "another face, theme, size, or thing worn has another tag");
  chk(of({ handle: "OtherName99", pic: "m:head:grin:teal" }).headers["X-Picture-Tag"] === tag && pictureTag("a") !== pictureTag("b") && pictureTag("a") === pictureTag("a"), "the tag is the drawing's and not the person's");
  chk(of({ handle: H, pic: "m:head:grin:teal", worn: ["no-such-thing"] }).headers["X-Picture-Tag"] === tag, "a thing that could not be read changes nothing");
}

console.log("\n4. Each thing worn is read from its own file");
{
  const dir = join(ROOT, "lib/og/depot-items"), files = readdirSync(dir).filter((f) => f.endsWith(".js"));
  const WORN = new Set(["frame", "band", "gear", "look"]);
  let ok = true, n = 0, bad = "";
  for (const f of files) {
    const id = f.slice(0, -3), mine = itemFromFile(readFileSync(join(dir, f), "utf8")), theirs = (await import(`../lib/og/depot-items/${f}`)).default;
    if (!WORN.has(theirs.kind)) { if (mine !== null) { ok = false; bad ||= `${id} is not worn and was read`; } continue; }
    if (!mine || JSON.stringify(mine) !== JSON.stringify(theirs) || itemFile(id) !== `/assets/js/og/depot-items/${id}.js`) { ok = false; bad ||= id; }
    n++;
  }
  const wornIds = Object.keys(DEPOT_ART).filter((id) => WORN.has(DEPOT_ART[id].kind));
  chk(ok && n === wornIds.length, `every worn thing's own file reads back as the record its module exports (${n})`, bad);
  let drawn = true, first = "";
  for (const id of wornIds) {
    const fromFile = itemFromFile(readFileSync(join(dir, `${id}.js`), "utf8"));
    for (const who of ["gorilla", "chimpanzee"]) {
      const a = pictureAnswer(pictureParts({ handle: H, pic: `m:head:original:red${who === "gorilla" ? "" : ":" + who}`, worn: [id] }), { artOf: (x) => (x === id ? fromFile : null), search: "size=128" });
      const b = outfitSvg({ cut: "head", face: "original", band: "red", who, worn: [id], size: 128, ink: "#111111", paper: "#ffffff", label: H });
      /* An item's own file may hold a smaller drawing the catalog lacks; at 128 both draw the one drawing. */
      if (!same(a.body, b)) { drawn = false; first ||= `${id} on ${who}`; }
    }
  }
  chk(drawn, "and drawn from its file, each is the drawing the catalog gives, on the gorilla and on a head with its own fit", first);
  const spoiled = ['export default Object.freeze({"kind":"gear","draw":"<script>1</script>"});', 'export default Object.freeze({"kind":"gear","draw":"<path onload=\\"x()\\"/>"});', 'export default Object.freeze({"kind":"cursor","draw":"<path/>"});', "export default 7;", "", 'export default Object.freeze({"kind":"gear","byWho":{"chimpanzee":"<image href=\\"x\\"/>"}});', "Object.freeze({not json})"];
  chk(spoiled.every((t) => itemFromFile(t) === null) && itemFile("../../secret") === "" && itemFile("Head Cap") === "", "a file that is not a worn thing's drawing, or holds what a drawing may not, is not read, and a name that is not an id has no file");
  const built = join(ROOT, "_site/assets/js/og/depot-items");
  if (existsSync(built)) {
    const off = wornIds.filter((id) => { try { return JSON.stringify(itemFromFile(readFileSync(join(built, `${id}.js`), "utf8"))) !== JSON.stringify(DEPOT_ART[id].kind ? (itemFromFile(readFileSync(join(dir, `${id}.js`), "utf8"))) : null); } catch { return true; } });
    chk(!off.length, `as the site serves them, the files read the same (${wornIds.length})`, off.slice(0, 5).join(" "));
  } else console.log("  skip  the site is not built here, so the served files are not read");
}

console.log("\n5. The Function, with stand-ins for the assets and the account service");
{
  const F = await import(join(ROOT, "functions/u/[[handle]].js"));
  const asked = [], assets = [];
  const env = { ASSETS: { fetch: async (req) => { const u = new URL(req.url); assets.push(u.pathname); if (u.pathname === "/u/") return new Response(`<title>x</title><meta content="https://api.test/" name=gt-api>`); try { return new Response(readFileSync(join(ROOT, "lib/og", u.pathname.replace("/assets/js/og/", "")), "utf8")); } catch { return new Response("no", { status: 404 }); } } } };
  const profile = { handle: H, pic: "m:head:grin:teal:chimpanzee", worn: ["head-cap", "frame-rope", "flag-cc-fr", "no-such-thing"], summary: {} };
  const real = globalThis.fetch;
  let mode = "ok";
  globalThis.fetch = async (u) => { asked.push(String(u)); if (mode === "down") throw new Error("down"); if (mode === "500") return new Response("x", { status: 500 }); return String(u) === `https://api.test/u/${H}` ? new Response(JSON.stringify(profile)) : new Response("{}", { status: 404 }); };
  try {
    const get = (path, headers = {}) => F.onRequestGet({ request: new Request("https://site.test" + path, { headers }), env });
    const r = await get(`/u/${H}/picture.svg`), svg = await r.text();
    chk(r.status === 200 && r.headers.get("Content-Type") === "image/svg+xml; charset=utf-8" && same(svg, outfitSvg({ cut: "head", face: "grin", band: "teal", who: "chimpanzee", worn: ["head-cap", "frame-rope"], size: 256, ink: "#111111", paper: "#ffffff", label: H })), "the address is answered with the picture and what it wears");
    chk(asked.length === 1 && asked[0] === `https://api.test/u/${H}` && assets.filter((p) => p.startsWith("/assets/")).sort().join() === "/assets/js/og/depot-items/frame-rope.js,/assets/js/og/depot-items/head-cap.js,/assets/js/og/depot-items/no-such-thing.js", "the account service is asked once, for the public profile, and only the files of the things worn are read; the flag's is not", asked.join(" ") + " | " + assets.join(" "));
    const tag = r.headers.get("X-Picture-Tag");
    chk((await get(`/u/${H}/picture.svg`, { "If-None-Match": `"${tag}"` })).status === 304 && (await get(`/u/${H}/picture.svg?v=${tag}`)).headers.get("Cache-Control") === "public, max-age=31536000, immutable", "the tag works through the Function");
    const miss = await get("/u/Nobody123/picture.svg"), bad = await get("/u/a%20b/picture.svg");
    chk(miss.status === 404 && bad.status === 404 && (await miss.text()) === (await bad.text()) && miss.headers.get("X-Robots-Tag") === "noindex", "a handle that is nobody's and one that is no handle answer the same 404");
    mode = "500"; const five = await get(`/u/${H}/picture.svg`);
    mode = "down"; const down = await get(`/u/${H}/picture.svg`);
    chk(five.status === 503 && down.status === 503 && five.headers.get("Cache-Control") === "no-store" && /Try again later\.$/.test(await five.text()), "when the account service cannot be asked, it says so and what to do, and nothing is kept");
    mode = "ok";
    const src = readFileSync(join(ROOT, "functions/u/[[handle]].js"), "utf8");
    chk(/if \(PICTURE_PATH_RE\.test\(url\.pathname\)\) return picture\(request, env, url\);/.test(src) && src.indexOf("PICTURE_PATH_RE.test(url.pathname)") < src.indexOf("new HTMLRewriter()"), "the address is answered before the page's own work begins, so the page is as it was");
    chk(JSON.parse(readFileSync(join(ROOT, "src/_routes.json"), "utf8")).include.includes("/u/*"), "the site routes /u/* to the Function");
  } finally { globalThis.fetch = real; }
}

console.log("\n6. What it costs");
{
  const api = readFileSync(join(ROOT, "workers/api/src/index.ts"), "utf8");
  chk(!/picture\.svg|u-picture|depot-art/.test(api) && !existsSync(join(ROOT, "workers/api/src/profile/picture.ts")), "the account service carries nothing for it");
  try {
    const out = execFileSync(join(ROOT, "node_modules/.bin/esbuild"), [join(ROOT, "lib/og/u-picture.js"), "--bundle", "--minify", "--format=esm", "--log-level=error"], { encoding: "buffer", maxBuffer: 1 << 26 });
    const kib = gzipSync(out, { level: 9 }).length / 1024;
    chk(kib < 40 && !out.includes("p1boonie") && !out.includes("data-figure"), `the Function's part, bundled and compressed, is ${kib.toFixed(1)} KiB, under 40, with no worn thing's drawing and no body's drawing in it`);
  } catch (e) { chk(false, "the Function's part can be bundled", String(e).slice(0, 200)); }
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
