import { build } from "/home/user/gt-shells/node_modules/esbuild/lib/main.js"; import fs from "node:fs";
const D = "/tmp/claude-0/s/120198139861/scratchpad/shells/"; const r = await build({ entryPoints: [D + "page.js"], bundle: true, minify: true, format: "iife", write: false, logLevel: "error" });
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script"); fs.writeFileSync(D + "index.html", fs.readFileSync(D + "page.html", "utf8").replace("/*JS*/", () => js)); console.log(js.length);
