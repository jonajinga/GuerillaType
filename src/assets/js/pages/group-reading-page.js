/* The Reading together page, /groups/reading/ (release 66;
   plans/boards.md, "Release 66, group reading schedules").

   Builds with accounts only (src/groups-reading.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /groups/readings, then this browser's place in each
   book its groups are reading goes to the account service
   (social/reading-send.js), and the page is drawn from the answer, asked
   again when something was sent. One group of rows for each group you
   are in, under its name: the book, Type chapter N for the week's
   chapter, and each member's place, "Chapter N of M" and a bar (66.4 A),
   you first, then the line on the week (social/reading.js). For the
   group's maker, Read a book together while no book is open, which
   opens the sheet, and Stop reading while one is. The books the group
   finished together are its marks, latest first. In no group, the one
   row to Groups. An account service from before release 66 answers
   404: the page says reading together is not ready, and shows nothing
   else. Every row is built with DOM calls. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { discNode } from "../social/person.js";
import { setInGroup } from "../social/in-group.js";
import { fillBookPick, libraryTitles, LIST_FAILED } from "../social/together.js";
import { rememberReadings, sendReadingProgress } from "../social/reading-send.js";
import { setCount } from "../util/count.js";
import { barShare, chapterHref, dayText, markText, memberText, scheduleAt, scheduleText, startChoices } from "../social/reading.js";
import { dataUrl } from "../engine/data-url.js";

let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

const span = (cls, text) => {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
};
/* A member's place: "Chapter 3/12" drawn, "Chapter 3 of 12" said. */
const memberValue = (m, chapters) => {
  const v = span("glist__value", "");
  const short = memberText(m, chapters, true), words = memberText(m, chapters);
  if (short === words) v.textContent = words; else setCount(v, short, words);
  return v;
};
/* A book's title, in italics as the titles of works are. */
const titleNode = (text) => {
  const i = document.createElement("i");
  i.textContent = text;
  return i;
};

export function mountGroupReading() {
  const list = $("#reading-list");
  const none = $("#reading-none");
  const status = $("#reading-status");
  const sheet = $("#reading-set");
  const bookPick = $("#reading-book");
  const startsPick = $("#reading-starts");
  const lastOut = $("#reading-last");
  const startBtn = $("#reading-start");
  const note = $("#reading-set-note");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const NOTE = note ? note.textContent : "";
  let titles = new Map();
  let sheetFor = null;
  let chapters = 0;

  function drawGroup({ group, reading, marks }) {
    const sec = document.createElement("section");
    sec.className = "glist__group";
    sec.id = `reading-${group.id}`;
    sec.dataset.group = group.id;
    const h = document.createElement("h2");
    h.className = "glist__title";
    h.id = `reading-${group.id}-h`;
    h.textContent = group.name;
    sec.setAttribute("aria-labelledby", h.id);
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    const add = (node) => { const li = document.createElement("li"); li.append(node); ul.append(li); return node; };

    if (reading) {
      const book = document.createElement("div");
      book.className = "glist__row";
      book.dataset.readingBook = reading.book;
      const l = span("glist__label", "");
      l.append(titleNode(titles.get(reading.book) || reading.book));
      book.append(l);
      add(book);
      if (reading.open > 0) {
        const a = document.createElement("a");
        a.className = "glist__row";
        a.dataset.readingAction = "type";
        a.href = chapterHref(reading.book, reading.open);
        a.append(span("glist__label", `Type chapter ${reading.open}`));
        add(a);
      }
      for (const m of reading.members || []) {
        const li = document.createElement("li");
        li.className = "glist__row person reading-member";
        li.dataset.handle = m.handle;
        const bar = document.createElement("span");
        bar.className = "reading-bar";
        bar.setAttribute("aria-hidden", "true");
        const fill = document.createElement("span");
        fill.className = "reading-bar__fill";
        fill.style.width = `${Math.round(barShare(m, reading.chapters) * 100)}%`;
        bar.append(fill);
        li.append(discNode(m.handle, "", m.pic), span("glist__label", m.me ? `${m.handle} (you)` : m.handle), memberValue(m, reading.chapters), bar);
        ul.append(li);
      }
      if (group.mine) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "glist__row";
        b.dataset.readingAction = "stop";
        b.append(span("glist__label", "Stop reading"));
        b.addEventListener("click", () => stop(group, b, reading));
        add(b);
      }
    } else if (group.mine) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row";
      b.dataset.readingAction = "set";
      b.setAttribute("aria-haspopup", "dialog");
      b.append(span("glist__label", "Read a book together"));
      b.addEventListener("click", () => openSheet(group));
      add(b);
    }
    for (const k of marks || []) {
      const row = document.createElement("div");
      row.className = "glist__row";
      row.dataset.readingMark = k.book;
      const l = span("glist__label", "");
      l.append(titleNode(titles.get(k.book) || k.book));
      row.append(l, span("glist__value", markText(k.at)));
      add(row);
    }
    sec.append(h);
    if (ul.children.length) sec.append(ul);
    const lines = reading
      ? [scheduleText(reading), "Only members see this. When everyone finishes, the camp earns a mark."]
      : group.mine ? [] : ["No book yet. The person who made the camp chooses one."];
    if (lines.length) {
      const p = document.createElement("p");
      p.className = "glist__footnote";
      p.textContent = lines.join(" ");
      sec.append(p);
    }
    return sec;
  }

  /* The sheet: the book, when it starts, and the Monday the last
     chapter opens, from the book's own chapters. */
  async function chaptersOf(book) {
    try {
      const r = await fetch(dataUrl(`/data/books/${encodeURIComponent(book)}/index.json`));
      const j = r.ok ? await r.json() : null;
      return j && Array.isArray(j.chapters) ? j.chapters.length : 0;
    } catch {
      return 0;
    }
  }
  function sayNote(msg) { if (note) note.textContent = msg || NOTE; }
  function showLast() {
    lastOut.textContent = chapters > 0 && startsPick.value ? dayText(scheduleAt(startsPick.value, chapters).last) : "";
  }
  async function pickBook() {
    const book = bookPick.value;
    chapters = 0;
    startBtn.disabled = true;
    showLast();
    if (!book) return;
    const n = await chaptersOf(book);
    if (bookPick.value !== book) return;
    chapters = n;
    showLast();
    startBtn.disabled = !n;
    sayNote(n ? "" : "That book did not load. Check your connection, then try again.");
  }
  async function openSheet(group) {
    if (!sheet || !bookPick || !startsPick) return;
    sheetFor = group;
    sayNote("");
    startsPick.replaceChildren(...startChoices().map((c) => new Option(c.label, c.value)));
    const n = await fillBookPick(bookPick);
    if (!n) {
      startBtn.disabled = true;
      sayNote(LIST_FAILED);
    }
    sheet.showModal();
    if (n) pickBook();
  }
  if (bookPick) bookPick.addEventListener("change", pickBook);
  if (startsPick) startsPick.addEventListener("change", showLast);
  if (startBtn) {
    startBtn.addEventListener("click", async () => {
      const group = sheetFor;
      if (!group || !bookPick.value || !(chapters > 0)) return;
      startBtn.disabled = true;
      const m = await loadApi();
      try {
        await m.startReading(group.id, bookPick.value, chapters, startsPick.value);
        sheet.close();
        await paint(true);
        say(`${group.name} is reading ${titles.get(bookPick.value) || "the book"}.`);
      } catch (e) {
        startBtn.disabled = false;
        sayNote(m.readingErrorText(e));
      }
    });
  }

  /* Everyone's place in the book goes (workers/api, social/group-
     readings.ts, stop): asked first, with a typed word. */
  async function stop(group, b, reading) {
    const n = (reading.members || []).length;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Stop reading ${titles.get(reading.book) || "the book"}?`,
      message: `${group.name} stops reading it, and ${n > 1 ? `the places of all ${n} members` : "your place"} in this reading ${n > 1 ? "are" : "is"} deleted for good. What each person typed stays in their own profile, and the camp's marks stay.`,
      confirmLabel: "Stop reading",
      danger: true,
      typed: "stop",
    });
    if (!ok) return;
    b.disabled = true;
    const m = await loadApi();
    try {
      await m.stopReading(group.id);
      await paint();
      say(`${group.name} stopped reading.`);
    } catch (e) {
      b.disabled = false;
      say(m.readingErrorText(e));
    }
  }

  let seq = 0;
  /* With `fresh`, this browser's places are sent before the page is
     drawn again, so what was just typed shows. */
  async function paint(fresh = false) {
    const s = getAccount();
    if (!s) return;
    const mine = ++seq;
    const m = await loadApi();
    try {
      titles = await libraryTitles();
      let data = await m.getReadings();
      rememberReadings(data && data.readings);
      if (fresh && (await sendReadingProgress()) > 0) data = await m.getReadings();
      if (mine !== seq) return;
      const readings = Array.isArray(data && data.readings) ? data.readings : [];
      rememberReadings(readings);
      setInGroup(s.user && s.user.id, readings.length);
      list.replaceChildren(...readings.map(drawGroup));
      none.hidden = readings.length > 0;
    } catch (e) {
      if (mine !== seq) return;
      if (m.notReady(e)) { list.replaceChildren(); none.hidden = true; }
      say(m.readingErrorText(e));
    }
    list.setAttribute("aria-busy", "false");
  }

  onAccountChange(() => { say(""); paint(true); });
  bootAccount().then(() => paint(true));
}

export default { mountGroupReading };
