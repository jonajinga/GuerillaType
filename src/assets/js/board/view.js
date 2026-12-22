/* What the board's pages draw (release 47): a row of Ideas and problems,
   and a post's page. The build draws the same markup from its copy
   (src/board.njk, src/_includes/partials/board/post.njk); this draws it
   again from the account service's latest. Everything a post holds is
   set as text. */

import { BOARDS, STATUSES, STATUS_ORDER, subLine, countLine, countsText, estimateLine } from "./fields.js";
import { icon } from "../util/icons.js";

/* The labels' names and What's new's entries, from the page (the build
   writes them from src/_data/changeLabels.js and the entries). */
function pageJson(id) {
  try { return JSON.parse(document.getElementById(id).textContent) || {}; } catch { return {}; }
}
export const labelNames = () => pageJson("board-labels");
export const changelogTitles = () => pageJson("board-entries");

export function dateText(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/* One row of the list: the title, the board and labels under it, and the
   status, opening the post. Its data attributes are what the shared
   list controls filter, sort and search by (util/list-controls.js). */
export function rowEl(p, names) {
  const li = el("li", "lc-row board-row");
  li.dataset.id = String(p.n);
  li.dataset.fBoard = p.board;
  li.dataset.fStatus = p.status;
  li.dataset.fLabel = (p.labels || []).join(" ");
  li.dataset.sStatus = String(STATUS_ORDER.indexOf(p.status));
  /* Most votes (release 48); the service sends a count from 1 (92). */
  if (p.votes) li.dataset.sVotes = String(p.votes);
  li.dataset.more = [p.summary, p.response || ""].join(" ");
  const a = el("a", "glist__row");
  a.href = `/board/${p.n}/`;
  const label = el("span", "glist__label lib-item__main");
  label.append(el("span", "board-row__title", p.title), el("span", "glist__sub", subLine(p, (id) => names[id] || id)));
  /* Its votes and follows, from 1 (release 92). */
  const counts = countsText(p);
  if (counts) label.append(el("span", "glist__sub board-row__counts", counts));
  const ch = el("span", "glist__chevron");
  ch.setAttribute("aria-hidden", "true");
  ch.innerHTML = icon("chevron-right");
  a.append(label, el("span", "glist__value", STATUSES[p.status] || ""), ch);
  li.append(a);
  return li;
}

/* An update's words: the owner's, or the status it was set to. */
export const updateText = (u) => (u.body ? u.body : `${STATUSES[u.status] || ""}.`);

/* A post's page, from the service's latest: the same parts the build
   drew (partials/board/post.njk), found by id. */
export function drawPost(p, names, entries) {
  const $ = (id) => document.getElementById(id);
  $("board-post-title").textContent = p.title;
  document.title = document.title.replace(/^[^|]*/, `${p.title} `);
  const tags = $("board-post-tags");
  tags.textContent = "";
  for (const t of [STATUSES[p.status], BOARDS[p.board], ...(p.labels || []).map((id) => names[id] || id)]) {
    if (t) { tags.append(el("span", "board-tag", t)); tags.append(" "); }
  }
  /* The owner's rough estimate (release 50), only while it is to come. */
  const est = $("board-post-estimate");
  if (est) {
    est.textContent = estimateLine(p);
    est.hidden = !est.textContent;
  }
  /* Votes, follows and asks from 1 (release 92; the asks since
     22 November 2026). */
  const counts = $("board-post-counts");
  if (counts) {
    counts.textContent = countLine(p);
    counts.hidden = !counts.textContent;
  }
  const resp = $("board-post-response");
  resp.hidden = !p.response;
  $("board-post-response-label").textContent = p.responseAt ? `My response, ${dateText(p.responseAt)}` : "My response";
  $("board-post-response-text").textContent = p.response || "";
  const live = $("board-post-live");
  live.hidden = !(p.status === "live" && p.changelog);
  if (!live.hidden) {
    const a = live.querySelector("a");
    a.href = `/changelog/#${encodeURIComponent(p.changelog)}`;
    a.textContent = entries[p.changelog] ? `What's new: ${entries[p.changelog]}` : "What's new";
  }
  $("board-post-summary").textContent = p.summary;
  const list = $("board-post-updates");
  list.textContent = "";
  for (const u of p.updates || []) {
    const li = el("li");
    li.append(el("p", "board-updates__date", dateText(u.at)), el("p", "board-updates__text", updateText(u)));
    list.append(li);
  }
  $("board-post-updates-box").hidden = !(p.updates || []).length;
  $("board-post-body").hidden = false;
}
