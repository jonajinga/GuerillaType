/* How often the course's two stages flash, by the site's one counter
   (scripts/lib/flash.mjs), each played by itself for twenty seconds at 60
   frames a second with a wrong key now and then:
     node art/course/flash.mjs <the built page> [race|golf] [width] [height] [wpm] [light|dark]
   PLACE=city names the race's place, and ROUND=7-9 the holes. SKIP=town,near leaves planes out, to find which one it is.
   It ends with an error at more than two in a second. */
import { createRequire } from "node:module"; import path from "node:path"; import { counter } from "../../scripts/lib/flash.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), [file, game = "race", W = 390, H = 844, wpm = 100, theme = "light", mode = "pro"] = process.argv.slice(2);
const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}), p = await b.newPage({ viewport: { width: +W, height: +H }, colorScheme: theme }); p.on("pageerror", (e) => console.log(String(e.stack).slice(0, 400)));
await p.route(/^https?:/, (r) => r.abort()); await p.goto("file://" + path.resolve(file)); await p.waitForTimeout(900);
if (game === "race") { await p.click('[data-gx-fold="gx-modes"]'); await p.click(`#gx-modes [data-mode="${mode}"]`); if (process.env.PLACE) { await p.click('[data-gx-fold="gx-picks"]'); await p.click(`[data-gx-pick="${process.env.PLACE}"]`); } await p.waitForTimeout(700); } if (game === "golf" && process.env.ROUND) await p.selectOption("#golf-round", process.env.ROUND); await p.click(`#${game}-start`); await p.waitForTimeout(250);
const out = await p.evaluate(async ({ game, src, wpm, skip }) => {
  const make = new Function(`return (${src})`)(), it = window["__" + game], d = it.d; d.halt(); if (skip) it.road.state.skip = skip; const z = 5, w = d.stage.clientWidth, h = d.stage.clientHeight, cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true }), n = make(cw, ch, z), secs = 15, every = 60 / ((wpm * 5) / 60); let next = game === "race" ? 115 : 5, k = 0;
  const send = (key) => d.input.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true })); let f = 0; const t0 = performance.now();
  for (; f < secs * 60; f++) { while (f >= next) { next += every * (0.8 + ((k * 7) % 5) * 0.1); k++; if (game === "race") { if (it.cursor < it.text.length) { if (k % 23 === 0) send("#"); send(it.text[it.cursor]); } } else if (!(it.between > 0) && !it.ended) { if (it.err !== null) send("Backspace"); else if (k % 19 === 0) send("#"); else send(({ "\u2019": "'" })[it.text[it.pos]] || it.text[it.pos]); } } if (d.root.dataset.state === "end") break; d.halt(); d.frame(1 / 60); x.drawImage(it.whole(), 0, 0, cw, ch); n.see(x.getImageData(0, 0, cw, ch).data, f / 60); }
  return { ...n.sum(f / 60), seconds: +(f / 60).toFixed(1), took: Math.round(performance.now() - t0) };
}, { game, src: counter.toString(), wpm: +wpm, skip: process.env.SKIP || "" });
console.log(`${game} ${process.env.PLACE || ""} ${W} px, ${wpm} wpm, ${theme}: most in a second ${out.light.most} (red ${out.red.most}); a quarter is the line, and ${out.light.next} goes one more. ${JSON.stringify(out)}`); await b.close(); if (out.light.most > 2 || out.red.most > 2) process.exitCode = 1;
