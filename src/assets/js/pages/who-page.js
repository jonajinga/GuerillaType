/* Who is typing?, /who/ (src/who.njk): the people who share this
   computer. In the adult's own room it opens a child's place, makes one,
   or takes one out. In a child's it opens another child's at a press, and
   the adult's when the account service says that the person proved who
   they are (net/place-api.js). */

import { inChildRoom, KEY_LAST, readRoom } from "../room.js";
import { $ } from "../util/dom.js";
import { wireOpens } from "../util/opens.js";

const _v = new URL(import.meta.url).search;
const api = () => import("../net/place-api.js");
const mover = () => import("../room-move.js" + _v);
const children = () => import("../child-room.js" + _v);

const say = (msg) => { const p = $("#who-said"); p.textContent = msg || ""; p.hidden = !msg; };
const FULL_TEXT = "This browser has too little space to change places, so nothing was changed. Delete a text or a file you no longer need, and try again.";
const failText = (e) => (e && e.offline ? "There is no connection. Your place opens only with one." : (e && e.message) || "That did not work. Try again.");

/* Six digits that are not the first ones anybody tries. */
export function badNumbers(a, b) {
  if (!/^\d{6}$/.test(a)) return "Type six numbers.";
  if (/^(\d)\1{5}$/.test(a) || "01234567890".includes(a) || "09876543210".includes(a)) return "Choose numbers that are harder to guess.";
  if (a !== b) return "The two do not match. Type them again.";
  return "";
}

function face(name, sub, press, { mark = name, tone = 0 } = {}) {
  const li = document.createElement("li"), b = document.createElement("button");
  b.type = "button";
  b.className = "glist__row who__face";
  const d = document.createElement("span"), l = document.createElement("span");
  d.className = "disc disc--big";
  d.dataset.tone = String(tone);
  d.setAttribute("aria-hidden", "true");
  d.textContent = [...mark][0].toUpperCase();
  l.className = "glist__label";
  l.textContent = name;
  if (sub) { const s = document.createElement("span"); s.className = "glist__sub"; s.textContent = sub; l.append(s); }
  b.append(d, l);
  b.addEventListener("click", press);
  li.append(b);
  return li;
}
function row(label, press, id) {
  const li = document.createElement("li"), b = document.createElement("button"), l = document.createElement("span");
  b.type = "button";
  b.className = "glist__row";
  b.id = id;
  l.className = "glist__label";
  l.textContent = label;
  b.append(l);
  b.addEventListener("click", press);
  li.append(b);
  return li;
}
/* Whose place it is, by their address, mixed so that it cannot be read. */
const mailMark = async (email, tag) => (await api()).secretFrom(String(email || "").toLowerCase(), tag);
const whoOf = async (user) => { const tag = (await api()).newSalt(); return { user: user.id, handle: user.handle, tag, mail: await mailMark(user.email, tag) }; };
const show = (rows) => { $("#who-list").replaceChildren(...rows); $("#who-faces").hidden = !rows.length; };

/* ── In a child's place ───────────────────────────────────────────── */

async function childRoom() {
  const { getActiveId, setActiveId } = await import("../profiles.js");
  (await mover()).settleHighlights().catch(() => {});
  const now = getActiveId(), r = readRoom();
  show([
    ...r.kids.map((k, i) => face(k.name, k.id === now ? "Open now" : "", () => { setActiveId(k.id); location.assign("/child/"); }, { tone: i % 3 })),
    face(r.who ? r.who.handle : "Your own place", "Put away", () => comeBack(), { tone: 2 }),
  ]);

  const back = $("#who-back"), note = $("#who-back-note"), numbers = $("#who-numbers"), code = $("#who-code");
  const tell = (m) => { note.textContent = m || ""; };
  let ref = null;

  /* The adult is let in: their own room is put back, and the page opens
     in it, asking the service who is signed in. */
  async function home(to = "/?auth=ok") {
    const { moveTo } = await mover();
    localStorage.setItem(KEY_LAST, String(Date.now()));
    try { await moveTo("own", { ref: null, owed: null, lost: null }); }
    catch { tell("This browser could not put your place back just now. Nothing is lost. Reload the page and try again."); return; }
    location.replace(to);
  }

  /* The same address, where the account itself was deleted since from
     another device and a link by email has made it anew. */
  async function sameMail(who) {
    if (!who.mail) return false;
    const { user } = await (await import("../net/api.js")).getMe({ quiet: true });
    return (await mailMark(user.email, who.tag)) === who.mail;
  }

  async function comeBack({ quiet = false } = {}) {
    const open = !back.hidden;
    back.hidden = false;
    if (!quiet && !open) $("#who-back-h").focus();
    tell("One moment…");
    const m = await api();
    let s;
    try {
      await (await import("../room-watch.js" + _v)).settleOwed();
      if (readRoom().owed) throw Object.assign(new Error(), { offline: true });
      s = await m.placeState();
      const who = readRoom().who || {};
      if (s.here && (s.here.user === who.user || await sameMail(who))) {
        if (s.here.open) return home();
        /* A sign-in that proved nothing is put away at once. */
        const { ref: put } = await m.putAway();
        (await mover()).writeRoom({ ref: put });
        s = await m.placeState();
      } else if (s.here) {
        await (await import("../net/api.js")).logout();
        tell(`That is a different account. This place is ${who.handle}'s.`);
        return undefined;
      }
      const mine = s.away.find((p) => p.user === who.user) || null;
      const { passkeysSupported } = await import("../auth/passkey.js");
      ref = mine && mine.ref;
      const can = mine ? mine.ways : { passkey: true, email: false };
      $("#who-in").hidden = !(mine && mine.letIn);
      $("#who-passkey").hidden = !(can.passkey && passkeysSupported());
      numbers.hidden = !(mine && mine.left);
      $("#who-mail").hidden = !can.email;
      $("#who-sign").hidden = !!mine;
      (await mover()).writeRoom({ lost: mine ? undefined : true });
      tell(!mine ? "Your sign-in had ended before your place was put away, so sign in to open it."
        : `${mine.left === 0 ? "The six numbers no longer work here. " : ""}On another device where you are signed in, You → Account can open it too.`);
      if (!quiet && !numbers.hidden) code.focus();
    } catch (e) {
      for (const id of ["who-in", "who-passkey", "who-numbers", "who-mail", "who-sign"]) document.getElementById(id).hidden = true;
      tell(failText(e));
    }
    return undefined;
  }

  const press = async (b, work) => {
    b.disabled = true;
    try { await work(); } catch (e) { if (!(e && e.cancelled)) tell(failText(e)); } finally { b.disabled = false; }
  };
  /* The adult has an account, so the page to sign in on need not ask
     whether they are 13. The answer is theirs and not the child's, so it
     is gone again by the next time this page opens. */
  localStorage.removeItem("tt:age13");
  $("#who-sign").addEventListener("click", () => { localStorage.setItem("tt:age13", "yes"); location.assign("/you/account/?from=/who/"); });
  $("#who-in").addEventListener("click", (e) => press(e.currentTarget, async () => { await (await api()).openPlace(ref); await home(); }));
  $("#who-passkey").addEventListener("click", (e) => press(e.currentTarget, async () => {
    await (await import("../auth/passkey.js")).signInWithPasskey({ place: true });
    await comeBack({ quiet: true });
  }));
  $("#who-mail").addEventListener("click", (e) => press(e.currentTarget, async () => {
    await (await api()).mailPlace(ref);
    tell("A link is on its way to your account's address. Open it in this browser. It works once, for fifteen minutes.");
  }));
  numbers.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const typed = code.value;
    if (!/^\d{6}$/.test(typed)) { tell("Type your six numbers."); code.focus(); return; }
    press($("#who-code-go"), async () => {
      const m = await api();
      code.value = "";
      try {
        await m.openPlace(ref, await m.secretFrom(typed, readRoom().salt));
        await home();
      } catch (e) {
        if (!e || e.status !== 403) throw e;
        const left = Number(e.body && e.body.left) || 0;
        if (left) { tell(`Those are not the numbers. ${left === 1 ? "One try is" : `${left} tries are`} left.`); code.focus(); }
        else await comeBack({ quiet: true });
      }
    });
  });

  const q = new URLSearchParams(location.search);
  if (q.has("full")) say(FULL_TEXT);
  if (q.has("not")) say("That page is not part of a child's place.");
  if (q.has("need")) say("On this computer, that way of signing in is not enough. Use one of these.");
  if (q.has("auth") || q.has("need")) comeBack({ quiet: true });
  if (location.search) history.replaceState(history.state, "", location.pathname);
}

/* ── In the adult's own room ──────────────────────────────────────── */

async function ownRoom() {
  const { bootAccount, getAccount } = await import("../account.js");
  await bootAccount();
  const user = getAccount() && getAccount().user;
  const r = readRoom(), kids = (r && r.kids) || [];
  let here = null, asked = true;
  if (user) { try { here = (await (await api()).placeState()).here; if (here && !(r && r.salt)) here.numbers = false; } catch { asked = false; } }

  const openChild = async (id) => {
    const { runningProfileId } = await import("../profiles.js");
    if (runningProfileId()) { say("A run is going on in another tab. Finish it first."); return; }
    say("One moment…");
    try {
      await (await children()).choose(id);
      await (await mover()).moveTo("child", { owed: true, ...(user ? { who: await whoOf(user) } : {}) });
      location.assign("/child/");
    } catch { say(FULL_TEXT); }
  };
  const takeOut = async (k) => {
    const { confirmModal } = await import("../util/modal.js"), last = kids.length === 1;
    const ok = await confirmModal({
      title: `Delete ${k.name}'s place?`,
      message: [`Everything ${k.name} typed here, with their lessons, stats, and settings, is deleted for good.`, ...(last ? ["With no child's place left, yours is no longer put away on this computer."] : [])],
      confirmLabel: "Delete the place", danger: true, typed: "delete",
    });
    if (ok) { await (await children()).removeChild(k.id); location.reload(); }
  };

  if (new URLSearchParams(location.search).has("full")) { say(FULL_TEXT); history.replaceState(history.state, "", location.pathname); }
  const make = $("#who-make"), first = $("#who-first");
  const paint = () => {
    if (kids.length) {
      show([
        face(user ? user.handle : (r.who && r.who.handle) || "You", "Open now", () => location.assign("/practice/"), { tone: 2 }),
        ...kids.map((k, i) => face(k.name, "", () => openChild(k.id), { tone: i % 3 })),
        row("Add another child", () => { make.hidden = false; $("#who-name").focus(); }, "who-add"),
        ...(user ? [row(here && here.numbers ? "Change the six numbers" : "Choose six numbers", openChange, "who-change-row")] : []),
        ...kids.map((k) => row(`Delete ${k.name}'s place`, () => takeOut(k), `who-delete-${k.id}`)),
      ]);
      if (here && !here.numbers && !here.ways.passkey) say("Your six numbers are not set in this browser. Choose six, or come back by email.");
    }
    const needs = !user ? ["Sign in", "An adult signs in first."]
      : asked && here && !here.ways.passkey && !here.ways.email ? ["Add a passkey", "First you need a way back that does not hang on six numbers: a passkey, or one sign-in with a link by email."] : null;
    if (needs) {
      $("#who-first-go .glist__label").textContent = needs[0];
      $("#who-first-go").href = needs[0] === "Sign in" ? "/you/account/?from=/who/" : "/you/account/passkeys/";
      $("#who-first-note").textContent = needs[1];
    }
    first.hidden = !needs;
    make.hidden = !!needs || kids.length > 0 || !asked;
    if (!asked) say("The service could not be reached. Check your connection and try again.");
  };

  const change = $("#who-change");
  function openChange() { change.showModal(); $("#who-new").focus(); }
  change.querySelector("[data-closes]").addEventListener("click", () => change.close());
  const keepNumbers = async (six) => {
    const m = await api(), salt = m.newSalt();
    await m.setNumbers(await m.secretFrom(six, salt));
    (await mover()).writeRoom({ salt });
  };
  $("#who-change-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const a = $("#who-new"), b = $("#who-new-again"), bad = badNumbers(a.value, b.value), note = $("#who-change-note");
    if (bad) { note.textContent = bad; return; }
    try { await keepNumbers(a.value); a.value = b.value = ""; change.close(); say("The new numbers are set for this browser."); if (here) here.numbers = true; paint(); }
    catch (e) { note.textContent = failText(e); }
  });

  if (user) {
    const sel = $("#who-from"), have = (await children()).couldMove();
    for (const p of have) { const o = document.createElement("option"); o.value = p.id; o.textContent = p.name || "Default"; sel.append(o); }
    $("#who-from-row").hidden = !have.length;
    sel.addEventListener("change", () => { const p = have.find((x) => x.id === sel.value); if (p) $("#who-name").value = p.name || ""; });
    /* Numbers once set for this browser serve every child's place. */
    for (const el of document.querySelectorAll("[data-numbers]")) el.hidden = !!(here && here.numbers);
    $("#who-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const note = $("#who-make-note"), go = $("#who-make-go"), name = $("#who-name").value.trim(), six = $("#who-six"), again = $("#who-six-again");
      if (!name) { note.textContent = "Type a name the child will know."; $("#who-name").focus(); return; }
      const skip = here.numbers || (!six.value && !again.value && here.ways.passkey);
      const bad = skip ? "" : badNumbers(six.value, again.value);
      if (bad) { note.textContent = bad; six.focus(); return; }
      go.disabled = true;
      try {
        if (!skip) await keepNumbers(six.value);
        six.value = again.value = "";
        const id = await (await children()).addChild({ name, from: sel.value || null });
        await openChild(id);
      } catch (e) { note.textContent = failText(e); }
      go.disabled = false;
    });
  }
  paint();
  kept().catch(() => {});
}

/* The adult's things that were put aside and never put back. */
async function kept() {
  const m = await import("../room-recover.js" + _v), things = await m.strayThings(), how = things && await m.whose(things);
  if (!things || how === "other") return;
  const go = $("#who-kept-go"), note = $("#who-kept-note");
  go.firstElementChild.textContent = how === "open" ? "Put them back" : "Sign in";
  note.textContent = how === "open" || !things.handle ? m.KEPT : `${m.KEPT} Sign in as ${things.handle} to open them.`;
  go.addEventListener("click", async () => {
    if (how !== "open") { location.assign("/you/account/?from=/who/"); return; }
    go.disabled = true;
    try { await m.putBack(); location.assign("/menu/you/"); }
    catch (e) { note.textContent = e.message; go.disabled = false; }
  });
  /* One way to sign in is enough. */
  if (how !== "open") $("#who-first").hidden = true;
  $("#who-kept").hidden = false;
}

export function mountWho() {
  wireOpens();
  const r = readRoom();
  /* room-watch.js is finishing a move, and opens this page again. */
  if (r && r.to) {
    say("One moment…");
    setTimeout(() => say("This is taking longer than it should. Nothing is lost. Reload the page to go on."), 6000);
    return undefined;
  }
  return inChildRoom() ? childRoom() : ownRoom();
}
