/* /leaderboards/flags/: the Flags board (src/leaderboards-flags.njk;
   owner, December 20, 2026; plans/race-and-replay-polish.md, S3). Built
   only with accounts.

   GET /lb/flags: one row for each flag flown by someone with a rating
   this season, with the people flying it and their average rating. A
   flag's button opens the people flying it, by rating (GET /lb/flags/:cc),
   and ?flag=cc opens one from the address. A flag is an item anyone may
   fly; it says nothing about where a person lives, so nothing here says
   country. This season only. */

import { apiFetch } from "../net/api.js";
import { ordinal } from "../lb/boards.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import { flagNode } from "../social/name-flags.js";
import { countryName } from "../engine/countries.js";
import { barHtml, barNode } from "../util/figures.js";

const $ = (id) => document.getElementById(id);
const list = $("flags-list");
const status = $("flags-status");
const CC = /^[a-z]{2}$/;

const whole = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const average = (n) => (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const people = (n) => `${whole(n)} ${n === 1 ? "person" : "people"}`;
const say = (text) => { status.textContent = text; status.hidden = !text; };
const fail = () => say("The boards could not be reached. Try again in a moment.");
const get = (path) => apiFetch(path, { quiet: true });

let open = null;

function flagRow(f, top) {
  const li = document.createElement("li");
  li.dataset.flag = f.cc;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "glist__row";
  btn.setAttribute("aria-expanded", "false");
  const label = document.createElement("span");
  label.className = "glist__label";
  const flag = flagNode(f.cc);
  const name = document.createElement("span");
  if (flag) { flag.alt = ""; name.append(flag, " "); }
  name.append(countryName(f.cc) || f.cc.toUpperCase());
  label.append(name);
  const value = document.createElement("span");
  value.className = "glist__value";
  value.innerHTML = `<span class="visually-hidden">Average rating </span>${average(f.avg)}`;
  const sub = document.createElement("span");
  sub.className = "glist__sub";
  sub.textContent = people(f.people);
  label.append(sub);
  btn.classList.add("bar-row");
  btn.append(label, value, barNode(barHtml(f.avg, top)));
  const body = document.createElement("div");
  body.hidden = true;
  li.append(btn, body);
  btn.addEventListener("click", () => toggle(li));
  return li;
}

async function fill(li) {
  const body = li.lastElementChild;
  body.textContent = "Loading the people.";
  let d;
  try { d = await get(`/lb/flags/${li.dataset.flag}`); } catch { body.textContent = "The boards could not be reached. Try again in a moment."; return; }
  const entries = Array.isArray(d && d.entries) ? d.entries : [];
  const ol = document.createElement("ol");
  ol.className = "glist__rows";
  ol.append(...entries.map((e) => {
    const item = document.createElement("li");
    const row = document.createElement("div");
    row.className = "glist__row";
    const label = document.createElement("span");
    label.className = "glist__label";
    label.append(`${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo, PROVEN));
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = whole(e.points);
    row.append(label, value);
    item.append(row);
    return item;
  }));
  body.replaceChildren(ol);
}

function toggle(li, force) {
  const btn = li.firstElementChild;
  const body = li.lastElementChild;
  const want = force === undefined ? btn.getAttribute("aria-expanded") !== "true" : force;
  if (want && open && open !== li) toggle(open, false);
  btn.setAttribute("aria-expanded", String(want));
  body.hidden = !want;
  open = want ? li : (open === li ? null : open);
  if (want && !body.firstElementChild) fill(li);
  const url = new URL(location.href);
  if (want) url.searchParams.set("flag", li.dataset.flag); else url.searchParams.delete("flag");
  try { history.replaceState(null, "", url); } catch { /* the address stays as it is */ }
}

async function boot() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  let d;
  try { d = await get("/lb/flags"); } catch { fail(); return; }
  const flags = Array.isArray(d && d.flags) ? d.flags.filter((f) => f && CC.test(f.cc)) : [];
  if (!flags.length) { say("No one flies a flag on the rating yet this season."); return; }
  const top = Math.max(1, ...flags.map((f) => Number(f.avg) || 0)) * 1.04;
  list.replaceChildren(...flags.map((f) => flagRow(f, top)));
  list.hidden = false;
  say("");
  const want = new URLSearchParams(location.search).get("flag");
  const li = want && list.querySelector(`[data-flag="${want.toLowerCase()}"]`);
  if (li) toggle(li, true);
}

boot();
