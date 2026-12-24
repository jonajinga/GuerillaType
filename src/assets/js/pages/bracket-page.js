/* The Bracket page, /bracket/?g=<group id> (release 68; plans/boards.md,
   "Release 68, brackets and relays").

   Builds with accounts only (src/bracket.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in, with a group in the address: GET /groups/:id/bracket, then
   the way back takes the group's name, and the bracket is drawn as the
   board drew it: when the round ends, a group of rows for each round
   (the duels, who played whom, who went through; social/bracket.js says
   each row), a row for each round not yet open, Type your duel while
   yours is open, and Leave the bracket. For the group's maker when no
   bracket is under way, the Handicap switch (off, 68.4 A) and Start a
   bracket. Without a group, or one you are not in, a row for each of
   your groups (GET /groups). Every row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { setCount } from "../util/count.js";
import { endedLine, matchRow, roundLine, endsText, roundName } from "../social/bracket.js";
import { drawTree } from "../social/bracket-tree.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

function row(label, value, tag = "li") {
  const li = document.createElement(tag);
  li.className = "glist__row";
  const l = document.createElement("span");
  l.className = "glist__label";
  l.textContent = label;
  li.append(l);
  if (value != null) {
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = value;
    li.append(v);
  }
  return li;
}

function section(title, id, rows) {
  const sec = document.createElement("section");
  sec.className = "glist__group";
  const h = document.createElement("h2");
  h.className = "glist__title";
  h.id = id;
  h.textContent = title;
  sec.setAttribute("aria-labelledby", id);
  const ul = document.createElement("ul");
  ul.className = "glist__rows";
  ul.append(...rows);
  sec.append(h, ul);
  return sec;
}

/* The rounds of a bracket, each a group of rows, then one row for each
   round not open yet. */
export function drawRounds(b) {
  const out = [];
  for (const r of b.list || []) {
    const rows = (r.matches || []).map((m) => {
      const [label, value] = matchRow(m);
      const li = row(label, value);
      li.dataset.match = m.id;
      if (m.open) li.setAttribute("aria-current", "true");
      return li;
    });
    out.push(section(roundName(r.round, b.rounds), `bracket-round-${r.round}`, rows));
  }
  const opened = (b.list || []).length;
  if (opened < b.rounds) {
    const rows = [];
    for (let n = opened + 1; n <= b.rounds; n++) rows.push(row(roundName(n, b.rounds), "To be decided"));
    out.push(section("Still to come", "bracket-later", rows));
  }
  return out;
}

export function mountBracket() {
  const list = $("#bracket-list");
  const when = $("#bracket-when");
  const status = $("#bracket-status");
  const typeGroup = $("#bracket-type-group");
  const type = $("#bracket-type");
  const leaveGroup = $("#bracket-leave-group");
  const leave = $("#bracket-leave");
  const startGroup = $("#bracket-start-group");
  const start = $("#bracket-start");
  const handicap = $("#bracket-handicap");
  const back = document.querySelector(".page-title__back span");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const groupId = new URLSearchParams(location.search).get("g");
  let current = null;

  function hideAll() {
    for (const el of [when, typeGroup, leaveGroup, startGroup]) if (el) el.hidden = true;
  }

  function draw(data) {
    hideAll();
    const { group, bracket: b } = data || {};
    if (!group) return;
    current = data;
    if (back) back.textContent = group.name;
    const parts = [];
    if (b) {
      if (b.ended) when.textContent = endedLine(b.winner);
      else setCount(when, endsText(b.endsAt), roundLine(b.round, b.rounds, b.endsAt));
      when.hidden = false;
      /* The tree for the eye, and the same in rows for a screen reader. */
      const said = document.createElement("div");
      said.className = "visually-hidden";
      said.append(...drawRounds(b));
      parts.push(drawTree(b, people), said);
      const mine = (b.list || []).flatMap((r) => r.matches || []).find((m) => m.open);
      if (mine) {
        type.href = `/practice/?bracket=${encodeURIComponent(mine.id)}`;
        typeGroup.hidden = false;
      }
      leaveGroup.hidden = b.ended || !b.playing;
    } else {
      when.textContent = group.mine ? "No bracket yet." : "No bracket yet. The person who made the camp starts one.";
      when.hidden = false;
    }
    startGroup.hidden = !(group.mine && (!b || b.ended));
    list.replaceChildren(...parts);
    list.setAttribute("aria-busy", "false");
  }

  /* No group in the address, or one that is gone: your groups. */
  async function drawGroups(m) {
    hideAll();
    if (back) back.textContent = "Camps";
    const data = await m.getGroups();
    const groups = (data && data.groups) || [];
    const rows = groups.map((g) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = `/bracket/?g=${encodeURIComponent(g.id)}`;
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = g.name;
      a.append(l);
      li.append(a);
      return li;
    });
    list.replaceChildren(rows.length ? section("Your camps", "bracket-groups", rows) : section("Your camps", "bracket-groups", [row("You are in no camp. Make one on Camps.")]));
    list.setAttribute("aria-busy", "false");
  }

  /* The camp's members with their pictures, as Camps shows them. Without
     them the tree still stands, with each one's first letter. */
  const people = new Map();
  async function readPeople(m) {
    try {
      const { groups = [] } = await m.getGroups();
      for (const p of (groups.find((g) => g.id === groupId) || {}).members || []) people.set(p.handle, p);
    } catch { /* letters, then */ }
  }

  let seq = 0;
  async function paint() {
    if (!getAccount()) return;
    const mine = ++seq;
    const m = await loadApi();
    try {
      if (!groupId || !ID_RE.test(groupId)) { await drawGroups(m); return; }
      const [data] = await Promise.all([m.getBracket(groupId), people.size ? null : readPeople(m)]);
      if (mine !== seq) return;
      draw(data);
    } catch (e) {
      if (mine !== seq) return;
      list.setAttribute("aria-busy", "false");
      if (e && e.status === 404 && !m.notReady(e)) {
        say("That camp is gone, or you are no longer in it.");
        try { await drawGroups(m); } catch {}
        return;
      }
      hideAll();
      list.replaceChildren();
      say(m.bracketErrorText(e));
    }
  }

  async function act(fn, done) {
    const m = await loadApi();
    try {
      const data = await fn(m);
      draw(data);
      say(typeof done === "function" ? done(data) : done || "");
    } catch (e) {
      say(m.bracketErrorText(e));
    }
  }

  if (start) start.addEventListener("click", () => {
    if (!current) return;
    start.disabled = true;
    act((m) => m.startBracket(current.group.id, handicap && handicap.checked),
      (d) => `The bracket is on. ${roundLine(d.bracket.round, d.bracket.rounds, d.bracket.endsAt)}`)
      .finally(() => { start.disabled = false; });
  });
  if (leave) leave.addEventListener("click", async () => {
    if (!current || !current.bracket) return;
    const { confirmModal } = await import("../util/modal.js");
    if (!(await confirmModal({
      title: "Leave the bracket?",
      message: "You cannot come back to it, and your opponent goes through.",
      confirmLabel: "Leave the bracket",
    }))) return;
    act((m) => m.leaveBracket(current.bracket.id), "You left the bracket.");
  });

  onAccountChange(() => { say(""); paint(); });
  bootAccount().then(paint);
}

export default { mountBracket, drawRounds };
