/* One of the HTML minifier's worker threads (scripts/lib/html-min-cache.mjs):
   it is sent a page and answers with the page minified by the plugin's own
   transform, collected as the main thread collects it, so the options cannot
   drift between the two. */
import { parentPort } from "node:worker_threads";
import plugin from "@sardine/eleventy-plugin-tinyhtml";
import { transformOf } from "./html-min-cache.mjs";

const transform = transformOf(plugin);
parentPort.on("message", ({ html, outputPath }) => {
  try {
    parentPort.postMessage({ out: transform(html, outputPath) });
  } catch (e) {
    parentPort.postMessage({ error: String((e && e.stack) || e) });
  }
});
