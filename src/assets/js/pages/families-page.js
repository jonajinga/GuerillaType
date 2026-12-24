/* Families, /families/, and one family, /families/family/?id=<id>
   (release 70; plans/boards.md, "School features", 70.6 A, and 70.2 A
   to 70.5 A, and the board's last screen), on Classes' pattern
   (pages/classes-page.js). Builds with accounts only, mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row; Join a family, which a child needs no account for, is a
   link on /families/ either way.

   /families/: the families this account made (GET /families), a row
   each with how many members; Make a family, the sheet with what you
   will see of each member and the box "I am an adult in this household."
   (70.6 A), after which the new family opens; and the families this
   account is in, each a row to its place on Join a family.

   /families/family/: its name; the line that everyone was told (70.3
   A); the code, which works once and ends in seven days, with New code
   and Copy code (70.4 A); the goal and Change the goal (70.5 A); the
   work, on the sheet a class has (pages/work-sheet.js); and this week:
   You first, worked out in this browser and sent nowhere, then each
   member's minutes against the goal, speed and accuracy (70.2 A). A
   member's row asks, with a typed word, to take them out. Close the
   family asks for a typed word too. Every row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive, getProfiles } from "../profiles.js";
import { SPEAKS_EVENT, speaker } from "../social/speaks.js";
import { $ } from "../util/dom.js";
import { iconNode } from "../util/icons.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { buildSummary } from "../stats/class-summary.js";
import { setCount } from "../util/count.js";
import { doneShort, doneText, workText } from "../social/classes.js";
import { FAMILY_FIELDS, GOALS, goalText, memberLines, untilText } from "../social/families.js";
import { wireWorkSheet } from "./work-sheet.js";
import { barHtml, barNode } from "../util/figures.js";
import { readRoom } from "../room.js";
import { begin, forget, gain, gainText, setOn } from "../key-weeks.js";

let api = null;
const loadApi = () => (api ||= import("../net/families-api.js"));

function chevron() {
  const s = document.createElement("span");
  s.className = "glist__chevron";
  s.setAttribute("aria-hidden", "true");
  s.append(iconNode("chevron-right"));
  return s;
}
function span(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}
function linkRow(label, value, href) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.className = "glist__row";
  a.href = href;
  a.append(span("glist__label", label));
  if (value) a.append(span("glist__value", value));
  a.append(chevron());
  li.append(a);
  return li;
}
/* "1 member", "3 members". */
const membersText = (n) => `${n} ${n === 1 ? "member" : "members"}`;

/* ----------------------------------------------------------- /families/ */

export function mountFamilies() {
  const made = $("#families-made");
  const joined = $("#families-joined");
  const status = $("#families-status");
  const make = $("#families-make");
  const sheet = $("#families-new");
  const adult = $("#families-adult");
  const create = $("#families-create");
  if (!made) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };

  async function paint() {
    if (!getAccount()) return;
    const m = await loadApi();
    try {
      const data = await m.getFamilies();
      const rows = (data.made || []).map((f) => linkRow(f.name, membersText(f.members), `/families/family/?id=${encodeURIComponent(f.id)}`));
      /* With no family there is no page to show a child's gains, and none
         are counted (key-weeks.js). */
      if (!rows.length) forget();
      if (!rows.length) {
        const li = document.createElement("li");
        li.className = "glist__row";
        li.append(span("glist__label", "None yet"));
        rows.push(li);
      }
      made.replaceChildren(...rows);
      made.setAttribute("aria-busy", "false");
      joined.replaceChildren(...(data.joined || []).map((f) => linkRow(f.name, f.me, `/families/join/?id=${encodeURIComponent(f.id)}`)));
      $("#families-in").hidden = !(data.joined || []).length;
    } catch (e) {
      made.setAttribute("aria-busy", "false");
      say(m.familyErrorText(e));
      if (m.notReady(e)) make.hidden = true;
    }
  }

  if (adult && create) adult.addEventListener("change", () => { create.disabled = !adult.checked; });
  if (make && sheet) make.addEventListener("click", () => {
    adult.checked = false;
    create.disabled = true;
    sheet.showModal();
  });
  if (create) create.addEventListener("click", async () => {
    if (!adult.checked) return;
    create.disabled = true;
    const m = await loadApi();
    try {
      const f = await m.makeFamily();
      sheet.close();
      location.assign(`/families/family/?id=${encodeURIComponent(f.id)}`);
    } catch (e) {
      sheet.close();
      say(m.familyErrorText(e));
    } finally {
      create.disabled = !adult.checked;
    }
  });

  onAccountChange(paint);
  bootAccount().then(paint);
}

/* ---------------------------------------------------- /families/family/ */

export function mountFamily() {
  const view = $("#family-view");
  const status = $("#family-status");
  if (!view) return;
  const id = new URLSearchParams(location.search).get("id") || "";
  /* Sign in leads back here, the ?id= and all. */
  const signIn = $("#account-signed-out a");
  if (signIn) signIn.href = `/you/account/?from=${encodeURIComponent(location.pathname + location.search)}`;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const sp = (w) => speedText(w, speedUnit(getActive()));
  let data = null, week = [0];

  const pick = $("#family-goal-pick");
  pick.replaceChildren(...GOALS.map((g) => new Option(`${g} minutes`, String(g))));

  function memberRow(label, s, onClick, none) {
    const li = document.createElement("li");
    const el = document.createElement(onClick ? "button" : "div");
    if (onClick) { el.type = "button"; el.addEventListener("click", onClick); }
    el.className = "glist__row";
    const lines = none ? { sub: none, value: "" } : memberLines(s, data.goal, sp);
    const l = span("glist__label", label);
    l.append(span("glist__sub", lines.sub));
    el.append(l);
    if (lines.value) el.append(span("glist__value", lines.value));
    /* Minutes toward the goal, never one person's speed against another's. */
    if (!none && s) { el.classList.add("bar-row"); el.append(barNode(barHtml(s.mins || 0, Math.max(data.goal, ...week) * 1.04, { usual: data.goal }))); }
    li.append(el);
    return li;
  }

  function draw() {
    const d = data;
    document.title = `${d.name} | GuerillaType`;
    $("#you-title").textContent = d.name;
    $("#family-code").textContent = d.code || "None";
    $("#family-code-note").textContent = d.code ? `${untilText(d.until)}. It works once.` : "Used or ended. Make a new one.";
    $("#family-goal").textContent = goalText(d.goal);
    const w = d.work;
    $("#family-work-what").textContent = w ? workText(w.work) : "None set";
    const done = w ? d.members.filter((p) => p.summary && p.summary.done === w.id).length : 0;
    if (w) setCount($("#family-work-done"), doneShort(done, d.members.length), doneText(done, d.members.length)); else $("#family-work-done").textContent = "";
    $("#family-work-act").textContent = w ? "Change" : "Set work";
    $("#family-week-title").textContent = `This week, goal ${d.goal} minutes each`;
    /* You: from this browser, sent nowhere, and only from the profile
       that speaks for your account (social/speaks.js). The open one may
       be someone else's. */
    const who = speaker();
    const me = who && getProfiles().find((p) => p.id === who.id);
    const mine = me && buildSummary(me, null, FAMILY_FIELDS);
    week = [mine, ...d.members.map((p) => p.summary)].map((s) => (s && s.mins) || 0);
    $("#family-goal-key").textContent = `The goal, ${d.goal} minutes`;
    const rows = [memberRow("You", mine, null, me ? "" : "Not on this device")];
    for (const p of d.members) {
      const row = memberRow(p.name, p.summary, () => takeOut(p));
      row.firstChild.dataset.member = p.id;
      rows.push(row);
    }
    if (!d.members.length) {
      const li = document.createElement("li");
      li.className = "glist__row";
      li.append(span("glist__label", d.code ? `Nobody has joined yet. Give someone the code, ${d.code}, for Join a family.` : "Nobody has joined yet. Make a new code for Join a family."));
      rows.push(li);
    }
    $("#family-members").replaceChildren(...rows);
    drawGains();
    view.hidden = false;
  }

  /* The children who have a place on this computer, each with the one
     letter that has become surer (key-weeks.js). A child with none is not
     named, so that nobody is shown to have fallen short. */
  function drawGains() {
    const kids = (readRoom() || { kids: [] }).kids, box = $("#family-gains");
    box.hidden = !kids.length;
    if (!kids.length) return;
    const kept = begin() || { on: false, kids: {} };
    $("#family-gains-on").checked = kept.on;
    const rows = kids.map((k) => [k.name, gain(kept.kids[k.id])]).filter(([, c]) => c).map(([name, c]) => {
      const li = document.createElement("li"), l = span("glist__label", name);
      li.className = "glist__row"; l.append(span("glist__sub", gainText(c))); li.append(l); return li;
    });
    if (!rows.length && kept.on) { const li = document.createElement("li"); li.className = "glist__row"; li.append(span("glist__label", "None to name yet")); rows.push(li); }
    $("#family-gains-list").replaceChildren(...rows);
  }

  async function act(fn, done) {
    const m = await loadApi();
    try {
      await fn(m);
      say(done || "");
    } catch (e) {
      say(m.familyErrorText(e));
    }
    await paint();
  }

  async function takeOut(p) {
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Take ${p.name} out?`,
      message: "Their numbers are deleted for good. They can join again with a new code.",
      confirmLabel: "Take out",
      danger: true,
      typed: "remove",
    });
    if (ok) act((m) => m.removeMember(id, p.id), `${p.name} is out of the family.`);
  }

  async function paint() {
    if (!getAccount()) return;
    const m = await loadApi();
    if (!id) { say("That is no longer there."); return; }
    try {
      data = await m.getFamily(id);
      draw();
    } catch (e) {
      view.hidden = true;
      say(m.familyErrorText(e));
    }
  }

  /* Which profile speaks can be settled after the page is drawn. */
  window.addEventListener(SPEAKS_EVENT, () => { if (data && !view.hidden) draw(); });
  $("#family-gains-on").addEventListener("change", (e) => { setOn(e.target.checked); drawGains(); });
  $("#family-new-code").addEventListener("click", () => act((m) => m.newCode(id), "A new code is made. The old one no longer works."));
  $("#family-copy").addEventListener("click", async () => {
    if (!data || !data.code) { say("There is no code now. Make a new one."); return; }
    try { await navigator.clipboard.writeText(data.code); say("The code is copied."); }
    catch { say(`The code is ${data.code}.`); }
  });
  $("#family-goal-open").addEventListener("click", () => {
    if (data) pick.value = String(data.goal);
    $("#family-goal-sheet").showModal();
  });
  $("#family-goal-set").addEventListener("click", () => {
    $("#family-goal-sheet").close();
    const g = Number(pick.value);
    act((m) => m.setGoal(id, g), `The goal is ${goalText(g)}.`);
  });
  /* Set work: the sheet a class has (pages/work-sheet.js). */
  wireWorkSheet({
    opener: $("#family-work-open"),
    current: () => (data && data.work && data.work.work) || null,
    set: (w) => act((m) => m.setWork(id, w), `The work is set: ${workText(w)}.`),
    clear: () => act((m) => m.clearWork(id), "The work is taken away."),
  });
  $("#family-close").addEventListener("click", async () => {
    if (!data) return;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Close ${data.name}?`,
      message: "The family and every member's numbers are deleted for good. Each member is told when they next open Practice or Join a family.",
      confirmLabel: "Close the family",
      danger: true,
      typed: "close",
    });
    if (!ok) return;
    const m = await loadApi();
    try {
      await m.closeFamily(id);
      const left = await m.getFamilies().catch(() => null);
      if (left && !(left.made || []).length) forget();
      location.assign("/families/");
    } catch (e) {
      say(m.familyErrorText(e));
    }
  });

  onAccountChange(paint);
  bootAccount().then(paint);
}

