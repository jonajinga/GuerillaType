#!/usr/bin/env node
/* The digits of the endless runs (plans/boards.md, "Endless runs"):
   pi, e, the golden ratio and the square root of 2, each to DIGITS
   places after the point, written in chunks of CHUNK to
   src/data/digits/<id>-<n>.json, which the run page loads one at a time
   as a person nears the end of what it has (pages/endless-mode.js), and
   which the account service imports to check a run against the same
   digits (workers/api/src/lb/sequence-digits.ts, written here too).

   To ship more digits, change DIGITS below and run this script again:
   it writes every chunk and the service's list of them. Nothing else
   changes, since the page and the service read the count from the
   files.

   Arithmetic is BigInt, all of it written here:
     pi     Chudnovsky's series, summed by binary splitting, and checked
            against Machin's formula to CROSS places;
     e      the sum of 1/k!;
     phi    (1 + sqrt 5) / 2, by an integer square root;
     sqrt2  an integer square root.
   Each is worked to GUARD places more than it keeps, and cut, never
   rounded. Before anything is written, the first 100 places of each are
   held to the published values below, and pi's places 762 to 767 to
   the six nines found there; a constant that differs stops the script.

   Usage: node scripts/build-digits.mjs */

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/* The one line to change for more digits. */
export const DIGITS = 100000;
export const CHUNK = 10000;
const GUARD = 20;
const CROSS = 3000;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data/digits");
const WORKER = join(ROOT, "workers/api/src/lb/sequence-digits.ts");

/* The first 100 places of each, as published. */
const PUBLISHED = {
  pi: "1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679",
  e: "7182818284590452353602874713526624977572470936999595749669676277240766303535475945713821785251664274",
  phi: "6180339887498948482045868343656381177203091798057628621354486227052604628189024497072072041893911374",
  sqrt2: "4142135623730950488016887242096980785696718753769480731766797379907324784621070388503875343276415727",
};
const LEAD = { pi: "3", e: "2", phi: "1", sqrt2: "1" };

const ten = (n) => 10n ** BigInt(n);

function isqrt(n) {
  if (n < 2n) return n;
  /* A first guess from the bit length, then Newton's steps down. */
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

/* pi * 10^d, cut, by Chudnovsky's series. */
function chudnovsky(d) {
  const C3 = 640320n ** 3n / 24n;
  function split(a, b) {
    if (b - a === 1n) {
      if (a === 0n) return [1n, 1n, 13591409n];
      const p = (6n * a - 5n) * (2n * a - 1n) * (6n * a - 1n);
      const q = a * a * a * C3;
      let t = p * (13591409n + 545140134n * a);
      if (a & 1n) t = -t;
      return [p, q, t];
    }
    const m = (a + b) / 2n;
    const [p1, q1, t1] = split(a, m);
    const [p2, q2, t2] = split(m, b);
    return [p1 * p2, q1 * q2, q2 * t1 + p1 * t2];
  }
  const terms = BigInt(Math.ceil(d / 14.18) + 2);
  const [, q, t] = split(0n, terms);
  const s = isqrt(10005n * ten(2 * d));
  return (426880n * s * q) / t;
}

/* pi * 10^d by Machin: 16 atan(1/5) - 4 atan(1/239). The check. */
function machin(d) {
  const one = ten(d + 10);
  const atanInv = (x) => {
    let sum = 0n, term = one / x, n = 1n, sign = 1n;
    const x2 = x * x;
    while (term) { sum += sign * (term / n); term /= x2; n += 2n; sign = -sign; }
    return sum;
  };
  return (16n * atanInv(5n) - 4n * atanInv(239n)) / ten(10);
}

/* e * 10^d: the sum of 10^d / k!. */
function eDigits(d) {
  const one = ten(d);
  let sum = 0n, term = one, k = 1n;
  while (term) { sum += term; term /= k; k++; }
  return sum;
}

const places = (n, lead) => {
  const s = n.toString();
  if (!s.startsWith(lead)) throw new Error(`a constant begins ${s.slice(0, 4)}, not ${lead}`);
  return s.slice(lead.length);
};

function work() {
  const d = DIGITS + GUARD;
  const out = {};
  let at = Date.now();
  const say = (id) => { console.log(`  ${id}: ${((Date.now() - at) / 1000).toFixed(1)} s`); at = Date.now(); };
  out.pi = places(chudnovsky(d), "3").slice(0, DIGITS); say("pi");
  out.e = places(eDigits(d), "2").slice(0, DIGITS); say("e");
  out.phi = places((ten(d) + isqrt(5n * ten(2 * d))) / 2n, "1").slice(0, DIGITS); say("phi");
  out.sqrt2 = places(isqrt(2n * ten(2 * d)), "1").slice(0, DIGITS); say("sqrt2");
  return out;
}

function check(all) {
  const bad = [];
  for (const [id, want] of Object.entries(PUBLISHED)) {
    if (all[id].length !== DIGITS || !/^\d+$/.test(all[id])) bad.push(`${id}: ${all[id].length} places`);
    if (!all[id].startsWith(want)) bad.push(`${id}: the first 100 places differ from the published ones`);
  }
  if (all.pi.slice(761, 767) !== "999999") bad.push("pi: places 762 to 767 are not six nines");
  const m = places(machin(CROSS), "3");
  if (!all.pi.startsWith(m.slice(0, CROSS - 5))) bad.push(`pi: Chudnovsky and Machin differ within ${CROSS} places`);
  return bad;
}

function write(all) {
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) if (f.endsWith(".json")) rmSync(join(OUT, f));
  const imports = [], lists = [];
  for (const id of Object.keys(PUBLISHED)) {
    const names = [];
    for (let n = 0; n * CHUNK < DIGITS; n++) {
      const name = `${id}-${String(n).padStart(2, "0")}`;
      writeFileSync(join(OUT, `${name}.json`), JSON.stringify({ id, lead: LEAD[id], from: n * CHUNK, total: DIGITS, digits: all[id].slice(n * CHUNK, (n + 1) * CHUNK) }) + "\n");
      const v = name.replace(/-/g, "_");
      imports.push(`import ${v} from "../../../../src/data/digits/${name}.json";`);
      names.push(v);
    }
    lists.push(`  ${id}: [${names.join(", ")}].map((c) => c.digits).join(""),`);
  }
  writeFileSync(WORKER, `/* Written by scripts/build-digits.mjs: do not edit by hand. The digits
   of the endless runs after the point, the same files the run page
   loads (src/data/digits/), so a run is checked against what was shown. */
${imports.join("\n")}

export const SEQUENCE_DIGITS: Record<string, string> = {
${lists.join("\n")}
};
`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`Working ${DIGITS.toLocaleString("en-US")} places of each constant`);
  const all = work();
  const bad = check(all);
  if (bad.length) { console.error("Not written:\n  " + bad.join("\n  ")); process.exit(1); }
  write(all);
  console.log(`Written: ${Object.keys(all).length} constants, ${Math.ceil(DIGITS / CHUNK)} chunks each, in src/data/digits/`);
}
