/* /wikipedia/ (src/wikipedia.njk; the owner's answers of 7 November 2026):
   search English Wikipedia, today's featured article, a random vital
   article, and the articles opened before.

   Search runs on Enter or the Search button, never on each key, to spare
   the site's daily allowance of relay requests and Wikipedia. The words
   go to this site's relay only (wikipedia/client.js); they are not put in
   the address, and analytics never hear them. */

import { searchArticles, featuredOn, utcToday, failureText, WikiError } from "../wikipedia/client.js";
import { recentArticles, forgetArticle, wikiSlug } from "../wikipedia/store.js";
import { isRead } from "../engine/reading.js";
import { bookPlace, typedShare } from "../engine/resume-spot.js";
import { getActive } from "../profiles.js";
import { speedNow } from "../util/time-fill.js";
import { typeTime } from "../util/time-text.js";
import { icon } from "../util/icons.js";
import { confirmModal } from "../util/modal.js";

const LANG = "en";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const readHref = (id) => `/read/?wiki=${LANG}:${id}`;
/* Type names no page: the practice page types the article from where
   typing stopped in it, to the character, or from its start
   (practice-boot.js, continueWiki). */
const typeHref = (id) => `/practice/?book=${encodeURIComponent(wikiSlug(LANG, id))}`;

const status = $("wiki-status");
function say(html) { if (status) status.innerHTML = html ? `<p class="lib-summary__count">${html}</p>` : ""; }

/* One row: the title to read it, a quiet line, and Type. */
function row({ id, title, line, marks = "", extra = "", typeLabel = "Type" }) {
  const tid = `wt-${id}-${Math.random().toString(36).slice(2, 6)}`;
  return `<li class="lib-item wiki-row" data-id="${id}">`
    + `<div class="lib-item__main"><a class="lib-item__title" id="${tid}" href="${readHref(id)}">${esc(title)}</a>${line ? `<p class="lib-item__line">${esc(line)}</p>` : ""}</div>`
    + `<span class="lib-item__marks">${marks}</span>`
    + `<span class="wiki-row__acts"><a class="btn btn--small lib-item__type" href="${typeHref(id)}" aria-describedby="${tid}">${typeLabel}</a>${extra}</span>`
    + `</li>`;
}

/* ── Search ── */
const form = $("wiki-search");
const input = $("wiki-q");
const block = $("wiki-results-block");
const list = $("wiki-results");
let asking = 0;
async function search(q) {
  const words = String(q || "").trim();
  if (!words) { input.focus(); return; }
  const n = ++asking;
  say("Searching Wikipedia.");
  block.hidden = false;
  list.setAttribute("aria-busy", "true");
  try {
    const got = await searchArticles(LANG, words);
    if (n !== asking) return;
    const results = Array.isArray(got.results) ? got.results : [];
    list.innerHTML = results.map((r) => row({ id: r.id, title: r.title, line: r.description })).join("");
    say(results.length
      ? `${results.length === 1 ? "One article" : `${results.length} articles`} found. Open one to read it, or Type to type it.`
      : `No article matches “${esc(words)}”. Try other words.`);
  } catch (e) {
    if (n !== asking) return;
    list.innerHTML = "";
    say(failureText(e instanceof WikiError ? e.kind : "unreachable"));
  } finally {
    if (n === asking) list.removeAttribute("aria-busy");
  }
}
if (form) form.addEventListener("submit", (e) => { e.preventDefault(); search(input.value); });

/* ── Today's featured article ── */
async function featured() {
  const box = $("wiki-featured");
  if (!box) return;
  try {
    const got = await featuredOn(LANG, utcToday());
    const t = got && got.tfa;
    if (!t) { box.innerHTML = `<p class="wiki-featured__wait">Wikipedia has not chosen today's featured article yet. Try again later today.</p>`; return; }
    box.innerHTML = `<h3 class="wiki-featured__title"><a href="${readHref(t.id)}">${esc(t.title)}</a></h3>`
      + (t.description ? `<p class="wiki-featured__line">${esc(t.description)}</p>` : "")
      + (t.extract ? `<p class="wiki-featured__extract">${esc(t.extract)}</p>` : "")
      + `<p class="wiki-featured__acts"><a class="btn btn--primary" href="${readHref(t.id)}">${icon("book-open-text")}<span>Read</span></a><a class="btn" href="${typeHref(t.id)}">${icon("keyboard")}<span>Type</span></a></p>`;
  } catch (e) {
    box.innerHTML = `<p class="wiki-featured__wait">${failureText(e instanceof WikiError ? e.kind : "unreachable")}</p>`;
  }
}

/* ── Random: one of the vital articles, from the list built ahead
   (scripts/build-wikipedia-vital.mjs), fetched only when pressed. ── */
const randomBtn = $("wiki-random");
let vital = null;
if (randomBtn) randomBtn.addEventListener("click", async () => {
  randomBtn.setAttribute("aria-disabled", "true");
  try {
    if (!vital) {
      const r = await fetch("/data/wikipedia/vital-en.json", { cache: "default" });
      if (!r.ok) throw new Error(String(r.status));
      vital = await r.json();
    }
    const pick = vital[Math.floor(Math.random() * vital.length)];
    if (pick) location.assign(readHref(pick[0]));
  } catch {
    say("The list of vital articles did not load. Check your connection, then try again.");
  } finally {
    randomBtn.removeAttribute("aria-disabled");
  }
});

/* How far typing has come in an article: "page 3 of 12, 41% typed",
   from its record's paragraph counts (wikipedia/store.js) and the place
   and marks the profile keeps (engine/resume-spot.js). The page is the
   one typing stopped on, or the next when it stopped at a page's end.
   Null when nothing of it is typed. */
function typedLine(prof, a) {
  const slug = wikiSlug(a.lang, a.id);
  const counts = a.paras;
  const place = bookPlace(prof, slug);
  if (!counts) {
    /* A record from before the counts were kept: the paragraphs typed. */
    const bp = prof.bookProgress && prof.bookProgress[slug];
    const typed = bp && bp.typed ? Object.keys(bp.typed).length : 0;
    return typed ? `${typed === 1 ? "one paragraph" : `${typed} paragraphs`} typed` : null;
  }
  const share = typedShare(prof, slug, counts);
  if (!place && !share.done) return null;
  let ch = place && place.ch < counts.length ? place.ch : 0;
  if (place && place.kind === "after" && place.para + 1 >= counts[ch] && ch + 1 < counts.length) ch++;
  return `page ${ch + 1} of ${counts.length}, ${share.pct}% typed`;
}

/* How long an article takes to type at the person's recent speed
   (util/time-fill.js), or the time left while it is part typed: "about
   25 minutes to type", "about 10 minutes left". Null for a record from
   before its length was kept. */
function timeOf(prof, a, wpm) {
  if (!a.chars) return null;
  if (a.paras) {
    const share = typedShare(prof, wikiSlug(a.lang, a.id), a.paras);
    if (share.total && share.done >= share.total) return null;
    if (share.done > 0 && share.total) return typeTime(a.chars, wpm, Math.round(a.chars * (1 - share.done / share.total)));
  }
  return typeTime(a.chars, wpm);
}

/* ── Recent articles: this profile's, newest first, each with its read
   mark and how far it was typed, and Delete. ── */
function recent() {
  const ul = $("wiki-recent");
  const block = $("wiki-recent-block");
  if (!ul) return;
  const items = recentArticles();
  const prof = getActive() || {};
  const wpm = speedNow(prof).wpm;
  ul.innerHTML = items.map((a) => {
    const key = `${a.lang}:${a.id}`;
    const read = isRead(prof, "wiki", key);
    const typed = typedLine(prof, a);
    const when = new Date(a.at);
    const line = [`Opened ${Number.isNaN(when.getTime()) ? "" : when.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}`, typed || "", timeOf(prof, a, wpm) || ""].filter(Boolean).join(" · ");
    const marks = read ? `<span class="lib-item__mark" data-tip="You read this article to the end">${icon("book-open-check")}<span class="visually-hidden">Read to the end</span></span>` : "";
    const del = `<button type="button" class="btn btn--small wiki-row__delete" data-delete="${esc(key)}" aria-label="Delete ${esc(a.title)}">Delete</button>`;
    return row({ id: a.id, title: a.title, line, marks, extra: del, typeLabel: bookPlace(prof, wikiSlug(a.lang, a.id)) ? "Continue" : "Type" });
  }).join("");
  if (block) block.hidden = items.length === 0;
}
const recentList = $("wiki-recent");
if (recentList) recentList.addEventListener("click", async (e) => {
  const b = e.target.closest && e.target.closest("[data-delete]");
  if (!b) return;
  const [lang, id] = b.dataset.delete.split(":");
  const title = b.closest(".wiki-row").querySelector(".lib-item__title").textContent;
  const ok = await confirmModal({
    title: "Delete this article?",
    message: `“${title}” goes from Recent articles, with your place in it, its read mark and what you typed of it. You can open it again from Wikipedia.`,
    confirmLabel: "Delete",
    danger: true,
    typed: "delete",
  });
  if (!ok) return;
  await forgetArticle(lang, Number(id));
  recent();
  say(`“${esc(title)}” is deleted.`);
  const next = $("wiki-recent").querySelector("a, button") || input;
  next.focus();
});

recent();
featured();
/* A search sent before this script ran (?q=, the form's own way): asked
   now, and the words taken back out of the address. */
{
  const q0 = new URLSearchParams(location.search).get("q");
  if (q0 && input) {
    input.value = q0.slice(0, 100);
    try { history.replaceState(history.state, "", location.pathname); } catch {}
    search(input.value);
  }
}
addEventListener("pageshow", (e) => { if (e.persisted) recent(); });
