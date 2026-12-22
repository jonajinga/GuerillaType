#!/usr/bin/env node
/* The common names of living things from ITIS, the Integrated Taxonomic
   Information System (https://www.itis.gov), for the themes that ask for
   them (themes.mjs, `itis`: the clades, by scientific name).

   ITIS is CC0 1.0: "This work (Integrated Taxonomic Information System
   (ITIS), by www.itis.gov), is free of known copyright restrictions"
   (https://www.itis.gov/citation.html, read December 22, 2026). It asks
   for a citation, which each list's page and THIRD-PARTY-NOTICES.md give.

   It reads the whole database, downloaded by hand from
   https://www.itis.gov/downloads/itisSqlite.zip and unzipped, and writes
   one compressed snapshot a theme, snapshots/itis-<slug>.json.gz: every
   accepted species of the clades with a common name in English, Spanish,
   French or Portuguese, one name a language (the approved one first).
   The lists are built from the snapshots, never from the database.

   Usage: node scripts/wordlists/fetch-itis.mjs <ITIS.sqlite> <release date> [slug ...] */
import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES } from "./themes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const [file, released, ...wanted] = process.argv.slice(2);
if (!file || !/^\d{4}-\d{2}-\d{2}$/.test(released || "")) { console.error("Usage: fetch-itis.mjs <ITIS.sqlite> <release date, YYYY-MM-DD> [slug ...]"); process.exit(2); }
const db = new DatabaseSync(file, { readOnly: true });
const LANG = { English: "en", Spanish: "es", French: "fr", Portuguese: "pt" };
const clade = db.prepare("SELECT tsn FROM taxonomic_units WHERE complete_name = ? AND name_usage IN ('valid','accepted')");
const species = db.prepare(`SELECT t.tsn, t.complete_name AS taxon FROM hierarchy h JOIN taxonomic_units t ON t.tsn = h.TSN
  WHERE t.rank_id = 220 AND t.name_usage IN ('valid','accepted') AND ('-' || h.hierarchy_string || '-') LIKE ?`);
const names = db.prepare("SELECT vernacular_name AS name, language, approved_ind AS ok FROM vernaculars WHERE tsn = ? ORDER BY CASE approved_ind WHEN 'Y' THEN 0 ELSE 1 END, vern_id");

for (const t of THEMES.filter((x) => x.itis && (!wanted.length || wanted.includes(x.slug)))) {
  const items = new Map();
  for (const c of t.itis) {
    const hit = clade.all(c);
    if (hit.length !== 1) throw new Error(`${t.slug}: ITIS has ${hit.length} accepted taxa named ${c}`);
    for (const s of species.all(`%-${hit[0].tsn}-%`)) {
      const labels = {};
      for (const n of names.all(s.tsn)) { const l = LANG[n.language]; if (l && !labels[l]) labels[l] = n.name.trim(); }
      if (Object.keys(labels).length) items.set(s.tsn, { id: `ITIS${s.tsn}`, taxon: s.taxon, labels });
    }
  }
  const list = [...items.values()].sort((a, b) => Number(a.id.slice(4)) - Number(b.id.slice(4)));
  const snap = {
    theme: t.slug, source: "ITIS, the Integrated Taxonomic Information System (https://www.itis.gov), CC0 1.0",
    retrieved: "2026-12-22", released, clades: t.itis,
    sha256: createHash("sha256").update(JSON.stringify(list)).digest("hex"),
  };
  writeFileSync(join(HERE, "snapshots", `itis-${t.slug}.json.gz`), gzipSync(JSON.stringify(snap, null, 1).replace(/\n\}$/, `,\n "items": [\n${list.map((i) => JSON.stringify(i)).join(",\n")}\n ]\n}\n`), { level: 9 }));
  console.log(`${t.slug}: ${list.length} species with a common name`);
}
