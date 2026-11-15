/* Your word lists (the owner's request of 9 November 2026, after the
   configurable test's custom word mode): a list of words or phrases a
   person makes under Your texts (pages/custom-boot.js), typed in a time
   or word test, zen or adaptive practice like any of the site's lists,
   from the Word list menu on the practice page (practice-boot.js).

   Kept in this browser, under tt:word-lists, and never sent to
   analytics (analytics.js reads every own list's id as "own"). Signed
   in, they also go to the person's account, which keeps them for the
   whole account as the browser does (release 41c; sync/keep.js), so
   every profile and every device signed in sees them. A run on one keeps the list's id, an
   opaque "own-" and eight letters or digits, so each list keeps its own
   personal bests, setup by setup, like any list. The word filter never
   reads them: a person's own words are theirs (engine/wordfilter.js).

   A list record: { id, name, raw, split, order, at }
     raw    what was typed, pasted or read from a file
     split  how raw becomes items: "words" (at spaces and new lines),
            "lines" (each line one item), "pipe" (between | signs, so
            the words of a phrase stay together)
     order  how a test draws them: "shuffle" (every item once in a new
            order, then again), "random" (any item at any time), "order"
            (as written, from the start, looping) */

import { noteGone, touched } from "../sync/keep-marks.js";

const KEY = "tt:word-lists";
export const OWN_PREFIX = "own-";
export const SPLITS = ["words", "lines", "pipe"];
export const ORDERS = ["shuffle", "random", "order"];
export const LIMITS = { lists: 50, items: 10000, item: 100, raw: 200000, name: 60 };

export const isOwnList = (id) => typeof id === "string" && id.startsWith(OWN_PREFIX) && /^own-[a-z0-9]{4,16}$/.test(id);

/* Characters no one types: control characters and the zero-width ones a
   paste can bring. */
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‍⁠﻿]/g;

export function parseItems(raw, split) {
  const s = String(raw == null ? "" : raw).normalize("NFC").replace(INVISIBLE, "").replace(/\r\n?/g, "\n");
  let parts;
  if (split === "pipe") parts = s.split("|");
  else if (split === "lines") parts = s.split("\n");
  else parts = s.split(/\s+/);
  const out = [];
  for (const p of parts) {
    const item = p.replace(/\s+/g, " ").trim();
    if (!item) continue;
    out.push(item.length > LIMITS.item ? item.slice(0, LIMITS.item).trim() : item);
    if (out.length >= LIMITS.items) break;
  }
  return out;
}

function readAll() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((l) => l && isOwnList(l.id) && typeof l.raw === "string") : [];
  } catch { return []; }
}
function writeAll(lists) {
  try { localStorage.setItem(KEY, JSON.stringify(lists)); return true; } catch { return false; }
}
function clean(l) {
  const split = SPLITS.includes(l.split) ? l.split : "words";
  const items = parseItems(l.raw, split);
  return {
    id: l.id,
    name: String(l.name || "").replace(/\s+/g, " ").trim().slice(0, LIMITS.name) || "My words",
    raw: l.raw,
    split,
    order: ORDERS.includes(l.order) ? l.order : "shuffle",
    at: l.at || null,
    items,
  };
}

/* Every list, newest first. */
export function listWordLists() {
  return readAll().map(clean).sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
}
export function getWordList(id) {
  if (!isOwnList(id)) return null;
  const l = readAll().find((x) => x.id === id);
  return l ? clean(l) : null;
}
/* "Your list: Spanish verbs", for a run's setup and a best. */
export function ownListName(id) {
  const l = getWordList(id);
  return l ? `Your list: ${l.name}` : isOwnList(id) ? "One of your word lists" : null;
}

function newId() {
  const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(8);
  try { crypto.getRandomValues(bytes); } catch { for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256); }
  return OWN_PREFIX + [...bytes].map((b) => abc[b % abc.length]).join("");
}

/* Save a new list, or change one (`id`). Returns { list } or { error },
   the error a sentence to show beside the form. */
export function saveWordList({ id, name, raw, split, order }) {
  const text = String(raw == null ? "" : raw);
  if (text.length > LIMITS.raw) return { error: `That is too long for one list. Keep it under ${LIMITS.raw.toLocaleString("en-US")} characters.` };
  const sp = SPLITS.includes(split) ? split : "words";
  const items = parseItems(text, sp);
  if (!items.length) return { error: "The list has no words yet. Type or paste some, or add a file." };
  const lists = readAll();
  const i = id ? lists.findIndex((x) => x.id === id) : -1;
  if (i < 0 && lists.length >= LIMITS.lists) return { error: `You have ${LIMITS.lists} word lists, the most this browser keeps. Delete one to make room.` };
  const rec = { id: i >= 0 ? lists[i].id : newId(), name: String(name || "").replace(/\s+/g, " ").trim().slice(0, LIMITS.name) || "My words", raw: text, split: sp, order: ORDERS.includes(order) ? order : "shuffle", at: new Date().toISOString() };
  if (i >= 0) lists[i] = rec; else lists.push(rec);
  if (!writeAll(lists)) return { error: "This browser would not save the list. It may be out of room, or set to keep nothing." };
  touched();
  return { list: clean(rec) };
}

export function deleteWordList(id) {
  const lists = readAll();
  const next = lists.filter((x) => x.id !== id);
  if (next.length === lists.length) return false;
  if (!writeAll(next)) return false;
  noteGone("l", id);
  return true;
}

/* The words of a test, drawn in the list's order: next(n) gives n more,
   joined by spaces, carrying on from the last call (a timed test asks
   for more as the cursor nears the end). */
export function ownDraw(items, order, rng = Math.random) {
  const list = (items || []).filter(Boolean);
  let pos = 0;
  let round = [];
  let last = null;
  const shuffled = () => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    /* The seam between two rounds never repeats an item when it can. */
    if (a.length > 1 && a[0] === last) [a[0], a[1]] = [a[1], a[0]];
    return a;
  };
  function one() {
    if (order === "order") { const w = list[pos % list.length]; pos++; return w; }
    if (order === "random") {
      let w = list[Math.floor(rng() * list.length)];
      for (let t = 0; t < 4 && list.length > 1 && w === last; t++) w = list[Math.floor(rng() * list.length)];
      return w;
    }
    if (!round.length) round = shuffled();
    return round.shift();
  }
  return {
    next(n) {
      const want = Math.max(0, Math.floor(Number(n) || 0));
      if (!list.length || !want) return "";
      const out = [];
      for (let i = 0; i < want; i++) { const w = one(); out.push(w); last = w; }
      return out.join(" ");
    },
  };
}
