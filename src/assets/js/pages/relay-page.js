/* The Relay page, /relay/?g=<group id> (release 68; plans/boards.md,
   "Release 68, brackets and relays").

   Builds with accounts only (src/relay.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in, with a group in the address: GET /groups/:id/relay, then
   the way back takes the group's name, and the relay is drawn as the
   board drew it: a row for each part in order, who holds it and its
   time once typed (social/relay.js says each row), Type part N when the
   part open now is yours, the total so far, and Leave the relay. For the
   group's maker when no relay is under way, Start a relay. Without a
   group, or one you are not in, a row for each of your groups (GET
   /groups). Every row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { nameOf } from "../social/bracket.js";
import { partRow, timeText, turnLine } from "../social/relay.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

function row(label, value) {
  const li = document.createElement("li");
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

function section(title, id, rows, note) {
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
  if (note) {
    const p = document.createElement("p");
    p.className = "glist__footnote";
    p.textContent = note;
    sec.append(p);
  }
  return sec;
}

/* The parts, in order, each a row. */
export function drawParts(r) {
  const rows = (r.list || []).map((p) => {
    const [label, value] = partRow(p, nameOf(p.holder));
    const li = row(label, value);
    li.dataset.part = String(p.idx);
    if (p.turn) li.setAttribute("aria-current", "step");
    return li;
  });
  const now = (r.list || []).find((p) => p.turn);
  const note = r.ended
    ? (r.finished ? "Every part is typed." : "The relay ended before every part was typed: nobody was left to take the next one.")
    : now && r.turnEndsAt ? `Part ${now.idx + 1} is ${turnLine(r.turnEndsAt).replace(/^Open/, "open")}.` : "";
  const sec = section("Parts", "relay-parts-h", rows, note);
  sec.querySelector("ul").before(track(r.list || []));
  return sec;
}

/* The relay as a track: a block for each part, filled once typed, ringed
   while it is open, with You under yours. The rows under it say the
   same, so it is out of a screen reader's sight. */
function track(parts) {
  const el = document.createElement("div");
  el.className = "relay-track";
  el.setAttribute("aria-hidden", "true");
  for (const p of parts) {
    const b = document.createElement("span");
    b.className = p.typed ? "is-on" : p.turn ? "is-open" : "";
    b.textContent = nameOf(p.holder) === "You" ? "You" : "";
    el.append(b);
  }
  return el;
}

export function mountRelay() {
  const list = $("#relay-list");
  const lede = $("#relay-lede");
  const status = $("#relay-status");
  const typeGroup = $("#relay-type-group");
  const type = $("#relay-type");
  const totalGroup = $("#relay-total-group");
  const totalLabel = $("#relay-total-label");
  const total = $("#relay-total");
  const leaveGroup = $("#relay-leave-group");
  const leave = $("#relay-leave");
  const startGroup = $("#relay-start-group");
  const start = $("#relay-start");
  const back = document.querySelector(".page-title__back span");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const groupId = new URLSearchParams(location.search).get("g");
  let current = null;

  function hideAll() {
    for (const el of [lede, typeGroup, totalGroup, leaveGroup, startGroup]) if (el) el.hidden = true;
  }

  function draw(data) {
    hideAll();
    const { group, relay: r } = data || {};
    if (!group) return;
    current = data;
    if (back) back.textContent = group.name;
    lede.hidden = false;
    const parts = [];
    if (r) {
      parts.push(drawParts(r));
      if (r.open && r.part != null) {
        type.href = `/practice/?relay=${encodeURIComponent(r.id)}`;
        type.textContent = `Type part ${r.part + 1}`;
        typeGroup.hidden = false;
      }
      totalLabel.textContent = r.ended && r.finished ? "Total" : "Total so far";
      total.textContent = timeText(r.totalMs);
      totalGroup.hidden = false;
      leaveGroup.hidden = r.ended || !r.playing;
    } else {
      parts.push(section("Parts", "relay-parts-h", [row(group.mine ? "No relay yet." : "No relay yet. The person who made the camp starts one.")]));
    }
    startGroup.hidden = !(group.mine && (!r || r.ended));
    list.replaceChildren(...parts);
    list.setAttribute("aria-busy", "false");
  }

  async function drawGroups(m) {
    hideAll();
    if (back) back.textContent = "Camps";
    const data = await m.getGroups();
    const groups = (data && data.groups) || [];
    const rows = groups.map((g) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "glist__row";
      a.href = `/relay/?g=${encodeURIComponent(g.id)}`;
      const l = document.createElement("span");
      l.className = "glist__label";
      l.textContent = g.name;
      a.append(l);
      li.append(a);
      return li;
    });
    list.replaceChildren(section("Your camps", "relay-groups", rows.length ? rows : [row("You are in no camp. Make one on Camps.")]));
    list.setAttribute("aria-busy", "false");
  }

  let seq = 0;
  async function paint() {
    if (!getAccount()) return;
    const mine = ++seq;
    const m = await loadApi();
    try {
      if (!groupId || !ID_RE.test(groupId)) { await drawGroups(m); return; }
      const data = await m.getGroupRelay(groupId);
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
      say(m.relayErrorText(e));
    }
  }

  async function act(fn, done) {
    const m = await loadApi();
    try {
      const data = await fn(m);
      draw(data);
      say(done || "");
    } catch (e) {
      say(m.relayErrorText(e));
    }
  }

  if (start) start.addEventListener("click", () => {
    if (!current) return;
    start.disabled = true;
    act((m) => m.startRelay(current.group.id), "The relay is on. Each part opens when the one before it is typed.")
      .finally(() => { start.disabled = false; });
  });
  if (leave) leave.addEventListener("click", async () => {
    if (!current || !current.relay) return;
    const { confirmModal } = await import("../util/modal.js");
    if (!(await confirmModal({
      title: "Leave the relay?",
      message: "You cannot come back to it, and the next member takes any part of yours not typed yet.",
      confirmLabel: "Leave the relay",
    }))) return;
    act((m) => m.leaveRelay(current.relay.id), "You left the relay. The next member takes your part.");
  });

  onAccountChange(() => { say(""); paint(); });
  bootAccount().then(paint);
}

export default { mountRelay, drawParts };
