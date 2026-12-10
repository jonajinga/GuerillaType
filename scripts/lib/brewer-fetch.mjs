/* Fetching Brewer's Dictionary of Phrase and Fable (1898) from English
   Wikisource for scripts/import-brewer.mjs (release 395), on the
   pattern of scripts/lib/eb1911-fetch.mjs. Every answer is saved under
   .cache/brewer/ (git ignores .cache) and read from there the next
   time, so nothing is downloaded twice. Requests go one at a time, at
   most about one a second, and wait longer when Wikisource asks for
   less (HTTP 429 with Retry-After, or maxlag). The user agent is a
   generic one that names no person.

   The downloads are data: this file reads them and runs nothing from
   them. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const API = "https://en.wikisource.org/w/api.php";
export const CACHE = ".cache/brewer";
const UA = "public-domain-text-import/1.0 (offline batch import; one request at a time)";
const GAP_MS = 1100;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;

const keyOf = (params) => crypto.createHash("sha1").update(JSON.stringify(params)).digest("hex").slice(0, 20);

/* One API call, from the cache when it is there. `group` names the
   cache's folder. */
export async function api(group, params) {
  const dir = path.join(CACHE, group);
  const file = path.join(dir, keyOf(params) + ".json");
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  if (process.env.BREWER_OFFLINE) throw new Error(`not in the cache: ${group} ${keyOf(params)}`);
  fs.mkdirSync(dir, { recursive: true });
  const body = new URLSearchParams({ format: "json", formatversion: "2", maxlag: "5", ...params });
  for (let attempt = 0; ; attempt++) {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    let text = "", status = 0, retry = 0;
    try {
      const res = await fetch(`${API}?${body}`, { headers: { "User-Agent": UA } });
      status = res.status;
      retry = Number(res.headers.get("retry-after")) || 0;
      text = await res.text();
    } catch {
      status = -1;
    }
    let json = null;
    try { json = JSON.parse(text); } catch {}
    const lagged = json && json.error && json.error.code === "maxlag";
    if (status === 200 && json && !lagged) {
      if (json.error) throw new Error(`${group}: ${json.error.code} ${json.error.info}`);
      fs.writeFileSync(file, JSON.stringify(json));
      return json;
    }
    if (attempt >= 40) throw new Error(`${group}: gave up after ${attempt} tries (HTTP ${status}) ${text.slice(0, 120)}`);
    const back = retry ? (retry + 1) * 1000 : Math.min(120000, 5000 * 2 ** Math.min(attempt, 4));
    process.stderr.write(`  ${group}: HTTP ${status}${lagged ? " (maxlag)" : ""}, waiting ${Math.round(back / 1000)} s\n`);
    await sleep(back);
  }
}

/* Every page of a list query, following `continue`. */
export async function apiAll(group, params, take) {
  let cont = {};
  for (;;) {
    const json = await api(group, { ...params, ...cont });
    take(json);
    if (!json.continue) return;
    cont = json.continue;
  }
}
