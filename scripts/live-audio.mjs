#!/usr/bin/env node
/* Asks the live site for part of a recording, after a deploy
   (npm run live-audio). A station starts in the middle of a piece, which
   works only where the middle can be asked for by itself: the answer
   must be 206, with the bytes asked for and no others. It asks for one
   of each kind the pages play from the data host: the site's own music,
   and a piece of each maker or collection. BASE_URL names another site.

   It reads the live network, so no release run calls it. Behind a proxy:
   NODE_USE_ENV_PROXY=1. */
import { BG_MUSIC } from "../src/assets/js/engine/bg-catalog.js";
import { HOSTED } from "../src/assets/js/engine/bg-hosted.js";

const BASE = process.env.BASE_URL || "https://guerillatype.com";
let failed = 0;
const chk = (ok, what, note = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !note ? "" : `  ${note}`}`); if (!ok) failed++; };

const page = await (await fetch(new URL("/settings/sound/", BASE))).text();
const meta = (/<meta[^>]*name="?gt-data"?[^>]*>/.exec(page) || [""])[0];
const host = (/content="?(https?:\/\/[^"\s>]+)/.exec(meta) || [])[1] || "";
chk(!!host, "the live pages name a data host", meta);
if (host) {
  const makers = new Map(HOSTED.map((s) => [s.base + s.artist, `${s.pieces[0][0]}-${s.pieces[0][1]}.m4a`]));
  const files = [...BG_MUSIC.map((t) => t.file.split("/").pop()), ...makers.values()];
  await Promise.all(files.map(async (f) => {
    const r = await fetch(`${host}/audio/${f}`, { headers: { Range: "bytes=300000-300099" } }).catch((e) => ({ status: e.message, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0) }));
    const n = r.status === 206 ? (await r.arrayBuffer()).byteLength : 0;
    chk(r.status === 206 && n === 100 && /^bytes 300000-300099\//.test(r.headers.get("content-range") || ""), `${f} gives the part asked for`, `${r.status}, ${n} bytes`);
  }));
}
console.log(`live-audio: ${failed ? `${failed} failed` : "PASS"}`);
process.exitCode = failed ? 1 : 0;
