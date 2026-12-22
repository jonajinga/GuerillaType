/* The files of Correspondence and Myths (release 262): the records in
   src/assets/js/puzzles/pd-texts.js's few files, and meta.json with
   every id in order beside what the records share (their sources). */
import fs from "node:fs";
import path from "node:path";
import { PD_TEXTS, textShard } from "../../src/assets/js/puzzles/pd-texts.js";

export function shardFiles(kind, meta, records) {
  const n = PD_TEXTS[kind].shards;
  const files = Array.from({ length: n }, () => ({}));
  for (const r of records) {
    const { id, ...rest } = r;
    files[textShard(kind, id)][id] = rest;
  }
  const out = { "meta.json": JSON.stringify({ ...meta, ids: records.map((r) => r.id) }) + "\n" };
  files.forEach((f, i) => { out[`${i}.json`] = JSON.stringify(f) + "\n"; });
  return out;
}

export function writeShards(kind, dir, meta, records) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, body] of Object.entries(shardFiles(kind, meta, records))) fs.writeFileSync(path.join(dir, name), body);
}

export function shardsCurrent(kind, dir, meta, records) {
  if (!fs.existsSync(dir)) return false;
  const want = shardFiles(kind, meta, records);
  const have = fs.readdirSync(dir).sort();
  if (JSON.stringify(have) !== JSON.stringify(Object.keys(want).sort())) return false;
  return Object.entries(want).every(([name, body]) => fs.readFileSync(path.join(dir, name), "utf8") === body);
}

/* Every record back, in the order meta.json lists them. */
export function readShards(dir) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  const all = {};
  for (const f of fs.readdirSync(dir)) if (/^\d+\.json$/.test(f)) Object.assign(all, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
  return { meta, records: meta.ids.filter((id) => all[id]).map((id) => ({ id, ...all[id] })) };
}
