/* Classes, /classes/, and one class, /classes/class/?id=<id> (release
   75; plans/boards.md, "School features", S.2 A to S.6 A, and the
   board's second and fourth screens). Builds with accounts only, mounted
   by pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row; Join a class, which needs no account, is a link on
   /classes/ either way.

   /classes/: the classes this account made (GET /classes), a row each,
   with how many pupils; and Make a class, which opens the board's sheet:
   what you will see of each pupil, and the box to tick, which Make the
   class needs (S.2 A). The new class opens at once.

   /classes/class/: its name, its code with Copy code, the address to
   join at with Copy link and Show large, how many pupils,
   Start the lesson, for the big screen (pages/class-lesson.js),
   Another name; the work set now and how many have done it, with the
   sheet that sets it (S.5 A: a lesson stage, a test, Training or
   adaptive practice) or takes it away; and the pupils, each with lessons
   passed, minutes this week, speed and accuracy (S.4 A). A pupil's row
   opens their five weakest keys and Take out of the class. Close the
   class and Take out ask for a typed word: both delete for good. Every
   row is built with DOM calls. While the page is looked at, the class is
   read again every half minute (util/follow.js), and only what changed is
   drawn, so focus, the place on the page and an open sheet stay. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive } from "../profiles.js";
import { $ } from "../util/dom.js";
import { defaultPicture } from "../util/default-picture.js";
import { follow } from "../util/follow.js";
import { iconNode } from "../util/icons.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { keyLine } from "../social/progress-link.js";
import { setCount } from "../util/count.js";
import { MAX_PUPILS, byWork, didWork, doneShort, doneText, pupilLines, pupilsText, workText } from "../social/classes.js";
import { wireWorkSheet } from "./work-sheet.js";
import { barHtml, barNode, marksHtml } from "../util/figures.js";

let api = null;
const loadApi = () => (api ||= import("../net/classes-api.js"));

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
/* Beside a pupil's numbers: a check for the work done, and the word for a
   screen reader either way. */
function doneMark(done) {
  const s = document.createElement("span");
  s.className = "class-done";
  if (done) {
    const i = iconNode("check");
    i.setAttribute("aria-hidden", "true");
    s.append(i);
  }
  s.append(span("visually-hidden", done ? "Done" : "Not done"));
  return s;
}

/* Sign in leads back to this page, its ?id= and all (the page as built
   knows only its path). */
function signInBack() {
  const a = $("#account-signed-out a");
  if (a) a.href = `/you/account/?from=${encodeURIComponent(location.pathname + location.search)}`;
}

/* ------------------------------------------------------------ /classes/ */

export function mountClasses() {
  const list = $("#classes-list");
  const status = $("#classes-status");
  const make = $("#classes-make");
  const sheet = $("#classes-new");
  const adult = $("#classes-adult");
  const create = $("#classes-create");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };

  async function paint() {
    if (!getAccount()) return;
    const m = await loadApi();
    try {
      const data = await m.getClasses();
      const rows = (data.classes || []).map((c) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "glist__row";
        a.href = `/classes/class/?id=${encodeURIComponent(c.id)}`;
        a.dataset.classId = c.id;
        a.append(span("glist__label", c.name), span("glist__value", pupilsText(c.pupils)), chevron());
        li.append(a);
        return li;
      });
      if (!rows.length) {
        const li = document.createElement("li");
        li.className = "glist__row";
        li.append(span("glist__label", "None yet"));
        rows.push(li);
      }
      list.replaceChildren(...rows);
      list.setAttribute("aria-busy", "false");
    } catch (e) {
      list.setAttribute("aria-busy", "false");
      say(m.classErrorText(e));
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
      const c = await m.makeClass();
      sheet.close();
      location.assign(`/classes/class/?id=${encodeURIComponent(c.id)}`);
    } catch (e) {
      sheet.close();
      say(m.classErrorText(e));
    } finally {
      create.disabled = !adult.checked;
    }
  });

  onAccountChange(paint);
  bootAccount().then(paint);
}

/* -------------------------------------------------------- /classes/class/ */

export function mountClass() {
  const view = $("#class-view");
  const status = $("#class-status");
  if (!view) return;
  const id = new URLSearchParams(location.search).get("id") || "";
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const sp = (w) => speedText(w, speedUnit(getActive()));
  signInBack();
  let data = null;
  let pupilOpen = null;
  let lesson = null;
  /* What is drawn now, how many reads have been asked, and a row for each
     pupil, kept so that a read only touches what changed. */
  let shown = "", asked = 0, failed = false;
  const rowOf = new Map();

  function draw() {
    const d = data;
    document.title = `${d.name} | GuerillaType`;
    $("#you-title").textContent = d.name;
    $("#class-code").textContent = d.code;
    $("#class-large-code").textContent = d.code;
    const n = d.pupils.length;
    $("#class-count").textContent = `${n} of ${d.max || MAX_PUPILS}`;
    const w = d.work;
    $("#class-work-what").textContent = w ? workText(w.work) : "None set";
    const done = d.pupils.filter((p) => didWork(p, w)).length;
    if (w) setCount($("#class-work-done"), doneShort(done, n), doneText(done, n)); else $("#class-work-done").textContent = "";
    /* The same count as marks, or as a bar for a class of more than thirty. */
    $("#class-work-marks").innerHTML = !w || !n ? "" : n <= 30 ? marksHtml(done, n, { row: Math.min(n, 15), wide: true }) : `<span class="fig-bar fig-bar--track">${barHtml(done, n)}</span>`;
    $("#class-work-act").textContent = w ? "Change" : "Set work";
    drawRows(d, w);
    view.hidden = false;
    if (pupilOpen && $("#class-pupil").open) {
      const p = d.pupils.find((x) => x.id === pupilOpen.id);
      if (p) fillPupil(p);
    }
  }

  function drawRows(d, w) {
    const list = $("#class-pupils");
    /* A bar of speed for each pupil, all on one scale, with a mark at the
       middle of the class once three have a speed. Only the teacher has
       this page; the bars keep the rows' order and name nobody last. */
    const speeds = d.pupils.map((p) => (p.summary && p.summary.wpm) || 0).filter((x) => x > 0).sort((a, b) => a - b), n = speeds.length;
    const middle = n > 2 ? (speeds[(n - 1) >> 1] + speeds[n >> 1]) / 2 : null, top = (speeds[n - 1] || 1) * 1.04;
    const key = $("#class-middle");
    key.hidden = middle == null;
    key.lastElementChild.textContent = middle == null ? "" : `The middle of the class, ${sp(middle)}`;
    const rows = byWork(d.pupils, w).map((p) => {
      let r = rowOf.get(p.id);
      if (!r) {
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.type = "button";
        b.className = "glist__row bar-row";
        b.dataset.pupil = p.id;
        b.setAttribute("aria-haspopup", "dialog");
        b.addEventListener("click", () => openPupil(p.id));
        li.append(b);
        rowOf.set(p.id, (r = { li, b, was: "" }));
      }
      const lines = pupilLines(p.summary, sp);
      const wpm = (p.summary && p.summary.wpm) || 0, is = JSON.stringify([p.name, lines, w && didWork(p, w), wpm && [middle, top]]);
      if (r.was !== is) {
        r.was = is;
        const label = span("glist__label", p.name);
        label.append(span("glist__sub", lines.sub));
        r.b.replaceChildren(label);
        if (lines.value) r.b.append(span("glist__value", lines.value));
        if (w) r.b.append(doneMark(didWork(p, w)));
        if (wpm) r.b.append(barNode(barHtml(wpm, top, { usual: middle })));
      }
      return r.li;
    });
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "glist__row";
      li.append(span("glist__label", `No pupils yet. Give them the code, ${d.code}, for Join a class.`));
      rows.push(li);
    }
    /* A row is moved only when it is out of place; a moved row drops
       focus, which is given back. */
    const held = document.activeElement;
    rows.forEach((li, i) => { if (list.children[i] !== li) list.insertBefore(li, list.children[i] || null); });
    while (list.children.length > rows.length) list.lastElementChild.remove();
    if (held && held !== document.activeElement && list.contains(held)) held.focus({ preventScroll: true });
  }

  function openPupil(pupil) {
    const p = data.pupils.find((x) => x.id === pupil);
    if (!p) return;
    fillPupil(p);
    $("#class-pupil").showModal();
  }

  function fillPupil(p) {
    pupilOpen = p;
    $("#class-pupil-title").textContent = p.name;
    const w = data.work;
    $("#class-pupil-work").hidden = !w;
    if (w) {
      $("#class-pupil-work-what").textContent = workText(w.work);
      $("#class-pupil-done").textContent = didWork(p, w) ? "Done" : "Not done yet";
    }
    const keys = (p.summary && p.summary.keys) || [];
    const rows = keys.map((k) => {
      const li = document.createElement("li");
      li.className = "glist__row";
      const kb = document.createElement("kbd");
      kb.textContent = k.k;
      const l = document.createElement("span");
      l.className = "glist__label";
      l.append(kb);
      li.append(l, span("glist__value", keyLine(k, sp)));
      return li;
    });
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "glist__row";
      li.append(span("glist__label", "None yet. A key is named after 20 presses."));
      rows.push(li);
    }
    $("#class-pupil-keys").replaceChildren(...rows);
  }

  async function act(fn, done) {
    const m = await loadApi();
    try {
      await fn(m);
      say(done || "");
    } catch (e) {
      say(m.classErrorText(e));
    }
    await paint();
  }

  /* One read of the class. A read that a later one has overtaken draws
     nothing. A failure leaves what is drawn, unless there is nothing yet,
     the class is gone or the sign-in has ended. */
  async function read() {
    if (!getAccount()) return;
    const m = await loadApi();
    if (!id) { say("That is no longer there."); return; }
    const n = ++asked;
    let next = null;
    try {
      next = await m.getClass(id);
    } catch (e) {
      if (n === asked && (!data || e.status === 401 || e.status === 404)) {
        view.hidden = true;
        failed = true;
        shown = "";
        say(m.classErrorText(e));
      }
      throw e;
    }
    if (n !== asked) return;
    data = next;
    if (failed) { failed = false; say(""); }
    const is = JSON.stringify(next);
    if (is !== shown) { shown = is; draw(); if (lesson) lesson.update(); }
  }
  const paint = () => read().catch(() => {});

  $("#class-copy").addEventListener("click", async () => {
    if (!data) return;
    try { await navigator.clipboard.writeText(data.code); say("The code is copied."); }
    catch { say(`The code is ${data.code}.`); }
  });
  $("#class-link").addEventListener("click", async () => {
    if (!data) return;
    const url = `${$("#class-link").dataset.join}?code=${data.code}`;
    try { await navigator.clipboard.writeText(url); say("The link is copied."); }
    catch { say(`The link is ${url}`); }
  });
  $("#class-large-open").addEventListener("click", () => { if (data) $("#class-large").showModal(); });
  /* Start the lesson: the big screen's five steps (pages/class-lesson.js),
     loaded when it is first pressed. */
  $("#lesson-open").addEventListener("click", async () => {
    if (!data) return;
    if (!lesson) {
      const [m, { discNode }] = await Promise.all([import("./class-lesson.js"), import("../social/person.js")]);
      lesson ||= m.wireLesson({
        data: () => data,
        read: paint,
        /* The picture everyone starts with, its bandana from the name. */
        head: (name) => discNode(name, "", defaultPicture(name), undefined, { patch: false }),
        setWork: async (w) => {
          const a = await loadApi();
          try { await a.setWork(id, w); } catch (e) { throw new Error(a.classErrorText(e)); }
          await paint();
        },
      });
    }
    lesson.open();
  });
  /* The name before the first Another name, kept while the page is open,
     so that Undo gives the pupils back the one they knew. */
  let was = null;
  $("#class-rename").addEventListener("click", () => {
    if (!data) return;
    const before = was || data.name;
    act(async (m) => {
      const r = await m.renameClass(id);
      was = before;
      $("#class-renamed-what").textContent = `${before} is now ${r.name}.`;
      $("#class-renamed").hidden = false;
    }, "");
  });
  $("#class-undo").addEventListener("click", () => act(async (m) => {
    if (!was) return;
    await m.renameClass(id, was);
    was = null;
    $("#class-renamed").hidden = true;
    $("#class-rename").focus();
  }, ""));
  /* Set work: the sheet a family's maker has too (pages/work-sheet.js). */
  wireWorkSheet({
    opener: $("#class-work-open"),
    current: () => (data && data.work && data.work.work) || null,
    set: (w) => act((m) => m.setWork(id, w), `The work is set: ${workText(w)}.`),
    clear: () => act((m) => m.clearWork(id), "The work is taken away."),
  });
  $("#class-pupil-out").addEventListener("click", async () => {
    const p = pupilOpen;
    $("#class-pupil").close();
    if (!p) return;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Take ${p.name} out?`,
      message: "Their numbers are deleted for good. They can join again with the code, under a new name.",
      confirmLabel: "Take out",
      danger: true,
      typed: "remove",
    });
    if (ok) act((m) => m.removePupil(id, p.id), `${p.name} is out of the class.`);
  });
  $("#class-close").addEventListener("click", async () => {
    if (!data) return;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Close ${data.name}?`,
      message: "The class and every pupil's numbers are deleted for good. Each pupil is told when they next open Practice or Join a class.",
      confirmLabel: "Close the class",
      danger: true,
      typed: "close",
    });
    if (!ok) return;
    const m = await loadApi();
    try {
      await m.closeClass(id);
      location.assign("/classes/");
    } catch (e) {
      say(m.classErrorText(e));
    }
  });

  onAccountChange(paint);
  bootAccount().then(paint);
  follow(() => (lesson && lesson.quiet() ? Promise.resolve() : read()));
}
