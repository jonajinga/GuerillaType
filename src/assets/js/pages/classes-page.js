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

   /classes/class/: its name, its code with Copy code, how many pupils,
   Another name; the work set now and how many have done it, with the
   sheet that sets it (S.5 A: a lesson stage, a test, Training or
   adaptive practice) or takes it away; and the pupils, each with lessons
   passed, minutes this week, speed and accuracy (S.4 A). A pupil's row
   opens their five weakest keys and Take out of the class. Close the
   class and Take out ask for a typed word: both delete for good. Every
   row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { getActive } from "../profiles.js";
import { $ } from "../util/dom.js";
import { iconNode } from "../util/icons.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { keyLine } from "../social/progress-link.js";
import { MAX_PUPILS, TEST_SETUPS, doneText, pupilLines, pupilsText, workText } from "../social/classes.js";
import { STAGES } from "../engine/course.js";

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
  let data = null;
  let pupilOpen = null;

  /* The work sheet's choices: the course's stages and the tests. */
  const kind = $("#class-work-kind");
  const stage = $("#class-work-stage");
  const test = $("#class-work-test");
  stage.replaceChildren(...STAGES.map((s, i) => new Option(s.label, String(i + 1))));
  const tests = [];
  for (const mode of ["time", "words"]) for (const n of TEST_SETUPS[mode]) tests.push({ kind: "test", mode, n });
  test.replaceChildren(...tests.map((t, i) => new Option(workText(t), String(i))));
  const showKind = () => {
    $("#class-work-stage-row").hidden = kind.value !== "stage";
    $("#class-work-test-row").hidden = kind.value !== "test";
  };
  kind.addEventListener("change", showKind);
  const chosen = () => (kind.value === "stage" ? { kind: "stage", stage: Number(stage.value) }
    : kind.value === "test" ? tests[Number(test.value)] : { kind: kind.value });

  function draw() {
    const d = data;
    document.title = `${d.name} | GuerillaType`;
    $("#you-title").textContent = d.name;
    $("#class-code").textContent = d.code;
    const n = d.pupils.length;
    $("#class-count").textContent = `${n} of ${d.max || MAX_PUPILS}`;
    const w = d.work;
    $("#class-work-what").textContent = w ? workText(w.work) : "None set";
    const done = w ? d.pupils.filter((p) => p.summary && p.summary.done === w.id).length : 0;
    $("#class-work-done").textContent = w ? doneText(done, n) : "";
    $("#class-work-act").textContent = w ? "Change" : "Set work";
    const rows = d.pupils.map((p) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row";
      b.dataset.pupil = p.id;
      b.setAttribute("aria-haspopup", "dialog");
      const lines = pupilLines(p.summary, sp);
      const label = span("glist__label", p.name);
      label.append(span("glist__sub", lines.sub));
      b.append(label);
      if (lines.value) b.append(span("glist__value", lines.value));
      b.addEventListener("click", () => openPupil(p));
      li.append(b);
      return li;
    });
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "glist__row";
      li.append(span("glist__label", `No pupils yet. Give them the code, ${d.code}, for Join a class.`));
      rows.push(li);
    }
    $("#class-pupils").replaceChildren(...rows);
    view.hidden = false;
  }

  function openPupil(p) {
    pupilOpen = p;
    $("#class-pupil-title").textContent = p.name;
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
    $("#class-pupil").showModal();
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

  async function paint() {
    if (!getAccount()) return;
    const m = await loadApi();
    if (!id) { say("That class is gone."); return; }
    try {
      data = await m.getClass(id);
      draw();
    } catch (e) {
      view.hidden = true;
      say(m.classErrorText(e));
    }
  }

  $("#class-copy").addEventListener("click", async () => {
    if (!data) return;
    try { await navigator.clipboard.writeText(data.code); say("The code is copied."); }
    catch { say(`The code is ${data.code}.`); }
  });
  $("#class-rename").addEventListener("click", () => act((m) => m.renameClass(id), ""));
  $("#class-work-open").addEventListener("click", () => {
    const w = data && data.work && data.work.work;
    if (w) {
      kind.value = w.kind;
      if (w.kind === "stage") stage.value = String(w.stage);
      if (w.kind === "test") test.value = String(tests.findIndex((t) => t.mode === w.mode && t.n === w.n));
    }
    showKind();
    $("#class-work-clear").hidden = !w;
    $("#class-work-sheet").showModal();
  });
  $("#class-work-set").addEventListener("click", () => {
    $("#class-work-sheet").close();
    const w = chosen();
    act((m) => m.setWork(id, w), `The work is set: ${workText(w)}.`);
  });
  $("#class-work-clear").addEventListener("click", () => {
    $("#class-work-sheet").close();
    act((m) => m.clearWork(id), "The work is taken away.");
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
      message: "The class and every pupil's numbers are deleted for good. Pupils see that the class was closed.",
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
}
