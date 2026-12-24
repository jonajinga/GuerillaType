/* What is heard: the real score, run by its own code in a context that is
   rendered and not played, with each game's own key sounds typed into it at 40,
   80, and 120 wpm. Gives the loudness of the keys and of the score, and the
   greatest change in the score's loudness as layers come and go.
     node plans/games-score/page/mix.mjs <the built page, whole path> [themes] [a folder for recordings] */
import { createRequire } from "node:module"; import { open } from "./hand.mjs"; import { loud, mean } from "../measure.mjs"; import { compose as write, themeOf } from "../notes.js"; import { readFileSync, writeFileSync } from "node:fs";
const PLACES = new Function(`return ${readFileSync(new URL("../../../src/assets/js/games/bout/sound.js", import.meta.url), "utf8").match(/const PLACES = (\{[\s\S]*?\n\});/)[1]}`)();
const { chromium } = createRequire(import.meta.url)("playwright"), [file, only = "fire,press,forge,belfry,race", wav] = process.argv.slice(2), THEMES = only.split(","), { b, p, errors } = await open(chromium, file);
const RATE = 24000, SECS = 40, cases = [];
for (const theme of THEMES) for (const [wpm, scored] of [[0, true], [40, false], [80, false], [120, false], [80, true], [12, false], [12, true]]) cases.push({ theme, wpm, scored });
const run = async ({ theme, wpm, scored }) => {
  const got = await p.evaluate(async ({ theme, wpm, scored, RATE, SECS }) => {
    const { bench, compose } = __trial, c = new OfflineAudioContext(1, RATE * SECS, RATE); Object.defineProperty(c, "state", { get: () => "running" });
    const play = bench(c, theme), at = [], s = play.score;
    if (scored) { await s.theme(theme); s.ready(); s.parts.begin(); clearInterval(s.parts.timer); }
    /* Calm to 10 s, danger to 20, the last to 32, then the end. */
    if (scored) for (let t = 0.15; t < 32; t += 0.12) at.push([t, () => { s.follow({ danger: t > 10 && t < 32 ? 0.9 : 0, progress: t / 32, last: t > 20 }); s.parts.tick(); }]);
    if (scored) at.push([32, () => s.end(true)]);
    if (wpm) for (let t = 0.6, i = 0; t < 32; t += 12 / wpm * (0.88 + Math.random() * 0.24), i++) at.push([t, () => play.key(i % 6 === 5)]);
    at.sort((x, y) => x[0] - y[0]); const by = new Map(); for (const [t, f] of at) { const q = Math.round((t * RATE) / 128) * 128 / RATE; if (!by.has(q)) by.set(q, []); by.get(q).push(f); }
    for (const [q, fs] of by) c.suspend(q).then(() => { for (const f of fs) f(); return c.resume(); });
    const d = (await c.startRendering()).getChannelData(0); let str = ""; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode(...u.subarray(i, i + 32768)); return { d: btoa(str), log: s.state.log };
  }, { theme, wpm, scored, RATE, SECS });
  const raw = Buffer.from(got.d, "base64"), d = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)); return { d, log: got.log };
};
const part = (d, a, z) => mean(loud([d.subarray(a * RATE, z * RATE)], RATE)), peak = (d) => d.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
/* A click is a jump from one sample to the next far beyond its neighbors. */
const clicks = (d) => { let n = 0; for (let i = 12; i < d.length - 12; i++) { const j = Math.abs(d[i] - 2 * d[i - 1] + d[i - 2]); if (j < 0.02) continue; let near = 0; for (let k = 3; k < 11; k++) near = Math.max(near, Math.abs(d[i - k] - 2 * d[i - k - 1] + d[i - k - 2])); if (j > near * 12) n++; } return n; };
for (const theme of THEMES) {
  const mine = cases.filter((x) => x.theme === theme), out = []; for (const x of mine) out.push({ ...x, ...(await run(x)) });
  const s = out[0].d, l = loud([s.subarray(2 * RATE, 32 * RATE)], RATE, 3), jump = l.reduce((m, v, i) => (i > 7 ? Math.max(m, Math.abs(v - l[i - 4])) : m), 0), f = (v) => v.toFixed(1);
  console.log(`${theme}\n  score   calm ${f(part(s, 3, 10))}  danger ${f(part(s, 13, 20))}  last ${f(part(s, 23, 32))}  end ${f(part(s, 32.4, 35))}  in the silence ${(20 * Math.log10(Math.max(1e-6, peak(s.subarray(32.12 * RATE, 32.4 * RATE)) / peak(s)))).toFixed(0)} dB under its peak  peak ${peak(s).toFixed(3)}  most change over 3 s ${f(jump)}  clicks ${clicks(s)}`);
  console.log(`  keys    ${out.slice(1, 4).map((o) => `${o.wpm} wpm ${f(part(o.d, 3, 32))}`).join("  ")}  peak ${peak(out[2].d).toFixed(3)}`); console.log(`  both    80 wpm calm ${f(part(out[4].d, 3, 10))} last ${f(part(out[4].d, 23, 32))}  peak ${peak(out[4].d).toFixed(3)}`);
  /* A key a second: the median of what each one adds, at its loudest. */
  const each = (d) => { const got = []; for (let i = 0; i < 28; i++) got.push(Math.max(...loud([d.subarray(Math.round((0.5 + i) * RATE), Math.round((1.5 + i) * RATE))], RATE))); return got.sort((a, b) => a - b)[14]; }, sung = Float32Array.from(out[6].d, (v, i) => v - out[0].d[i]);
  const m = write(themeOf(theme, PLACES), RATE), beat = Math.max(...loud(m.layers.near, RATE)) + 20 * Math.log10(m.level * 0.3), one = each(out[5].d), with1 = each(sung); console.log(`  one beat of the pulse ${f(beat)}, one key ${f(one)}, or ${f(with1)} with the score, so ${f(with1 - beat)} under`);
  console.log("  " + out[0].log.map(([t, k, on]) => `${t.toFixed(2)} ${on ? "" : "-"}${k}`).join(", "));
  if (wav) { const d = out[4].d, h = Buffer.alloc(44 + d.length * 2); h.write("RIFF"); h.writeUInt32LE(36 + d.length * 2, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(d.length * 2, 40); d.forEach((v, i) => h.writeInt16LE(Math.max(-32768, Math.min(32767, v * 32767)), 44 + i * 2)); writeFileSync(`${wav}/${theme}.wav`, h); }
}
if (errors.length) console.log(errors); await b.close();
