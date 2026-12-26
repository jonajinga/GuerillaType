/* What's new (src/changelog.njk): the newest day is in the page, and the
   rest is on a page for each week (/changelog/2026-12-21/), read here
   when it is wanted, once:

     a day of the calendar pressed     its week, and the day's entries;
       (/changelog/#day-2026-12-23)    the address then names the day;
     a search, a filter, a sort        every week, so all are found;
     an address that names an entry    /changelog/days.json, which says
       (/changelog/#release-47)        its day; the day opens, and the
                                       entry in it.

   The calendar is the one Stats has (stats/viz-month.js). It is in the
   page's HTML, each day a link to its week's page, so with scripts off
   it still leads to every entry. */

import { mountListControls } from "../util/list-controls.js";
import { changesLook, renderMonth, weekOf } from "../stats/viz-month.js";
import { icon } from "../util/icons.js";

const changes = (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "change" : "changes"}`;

export function mountWhatsNew() {
  const list = document.getElementById("changelog-list");
  const host = document.getElementById("changelog-month");
  const when = document.getElementById("changelog-when");
  const head = document.getElementById("changelog-day");
  if (!list || !host || !head) return null;
  const counts = JSON.parse(host.dataset.days);
  const days = Object.keys(counts).sort().reverse();
  const weeks = [...new Set(days.map(weekOf))];
  const total = days.reduce((n, d) => n + counts[d], 0);
  const newest = days[0];

  /* A row as the list controls read one. */
  const rowOf = (el) => ({
    id: el.id, el, home: list, group: null, prog: null, hay: null, sv: {}, slot: null, day: el.dataset.date,
    facets: { label: (el.dataset.fLabel || "").split(" "), kind: (el.dataset.fKind || "").split(" ") },
  });
  const own = [...list.children].map(rowOf);
  const read = new Map();
  /* A week's entries, from its page. The newest day's are the page's own. */
  function weekRows(key) {
    if (!read.has(key)) {
      const got = fetch(`/changelog/${key}/`).then((r) => { if (!r.ok) throw new Error(`the week ${key}: ${r.status}`); return r.text(); })
        .then((html) => [...new DOMParser().parseFromString(html, "text/html").querySelectorAll(".changelog__entry")]
          .filter((el) => el.dataset.date !== newest).map((el) => rowOf(document.adoptNode(el))));
      read.set(key, got);
      /* A read that failed is asked for again the next time. */
      got.catch(() => read.delete(key));
    }
    return read.get(key);
  }

  let day = newest;
  const chosen = (s) => !!s.q.trim() || !!s.sort || Object.keys(s.f).length > 0;
  /* What a day or a search shows: a day has its first entry open; a
     search has all of them open, since what was found is in their lines. */
  let named = "", shownFor = newest;
  async function load(state) {
    if (chosen(state)) {
      const all = [...own, ...(await Promise.all(weeks.map(weekRows))).flat()];
      for (const r of all) r.el.firstElementChild.open = true;
      shownFor = "";
      return all;
    }
    const rows = day === newest ? own : (await weekRows(weekOf(day))).filter((r) => r.day === day);
    if (shownFor !== day) rows.forEach((r, i) => { r.el.firstElementChild.open = i === 0 || r.id === named; });
    shownFor = day;
    /* The newest day's rows stand in the page already: none is moved. */
    return day === newest ? null : rows;
  }

  const controls = mountListControls({
    root: document.querySelector('[data-lc="changelog"]'),
    results: document.querySelector("[data-lc-results]"),
    box: list, load, total, moreSize: 200, spare: 3,
    onRender: () => { when.hidden = head.hidden = chosen(controls ? controls.state : first()); },
  });
  function first() {
    const q = new URLSearchParams(location.search);
    return { q: q.get("q") || "", sort: q.get("sort") || "", f: q.get("label") || q.get("kind") ? { on: 1 } : {} };
  }

  function say() {
    const date = new Date(`${day}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" });   // the calendar says the year
    head.innerHTML = `<time datetime="${day}">${date}</time> <span>${changes(counts[day])}</span>`;
  }
  const [y, m, d] = newest.split("-").map(Number);
  const calendar = renderMonth(host, Object.fromEntries(days.map((k) => [k, { sessions: counts[k], chars: counts[k] }])), {
    now: new Date(y, m - 1, d), drawn: true, chosen: newest,
    look: { icon: (name) => icon(name), ...changesLook(days) },
    onDay: (k) => {
      day = k; named = "";
      say();
      /* The day can be shared; Back is not filled with days. */
      history.replaceState(history.state, "", `#day-${k}`);
      controls.restart();
    },
  });

  /* An address that names an entry opens that entry, wherever it is. */
  async function toNamed() {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
    if (!/^[\w-]+$/.test(id) || (document.getElementById(id) && !list.contains(document.getElementById(id)))) return;
    /* An address that names a day opens the day. */
    const asDay = /^day-(\d{4}-\d\d-\d\d)$/.exec(id);
    if (asDay) {
      /* A search or a filter in the same address is what was asked for. */
      if (!counts[asDay[1]] || chosen(controls.state)) return;
      named = ""; day = asDay[1];
      say(); calendar.go(day);
      return controls.restart();
    }
    let row = own.find((r) => r.id === id);
    if (!row) try {
      const on = Object.entries(await (await fetch("/changelog/days.json")).json()).find(([, names]) => names.includes(id));
      row = on && (await weekRows(weekOf(on[0]))).find((r) => r.id === id);
    } catch { return; }
    if (!row) return;
    named = id;
    if (row.day !== day) { day = row.day; say(); calendar.go(day); }
    await controls.restart(id);
    row.el.firstElementChild.open = true;
    /* The address again, now that its entry is in the page, so that the
       entry is the page's target and wears its plate. */
    if (!row.el.matches(":target")) { const at = location.hash; history.replaceState(history.state, "", "#"); location.replace(at); }
    row.el.scrollIntoView();
  }
  addEventListener("hashchange", toNamed);
  if (location.hash.length > 1) toNamed();
  return controls;
}
