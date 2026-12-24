/* A picture book on the page of a story (plans/families.md, F4;
   src/picture-story.njk): who types, whose turn it is, a book begun
   before, and the finished one on paper. pages/story-boot.js loads it for
   a story told by the verse.

   One person types the whole book, or several take turns. A turn changes
   at any word, from the button that says who types; nobody is asked to
   change, and nothing says who typed more. The book is the computer's and
   no profile's (story/book.js), and no speed is kept of it. */

import { cleanName, deleteBook, goesOn, isWhole, keepBook, KEPT_DAYS, KEY_BOOKS, listed, NAME_MAX, namesIn, newBook, readBook, typed } from "../story/book.js";
import { linesOf, stateAt, wordsOf } from "../story/shape.js";
import { inChildRoom } from "../room.js";
import { confirmModal } from "../util/modal.js";
import { fmtDate } from "../util/format.js";
import { getActive } from "../profiles.js";
import { toast } from "../util/dom.js";

const $ = (id) => document.getElementById(id);

/* What keeps a finished book, said alike on its first page and its last. */
const STAYS = "It stays in this browser until somebody deletes it, with the names in it. It never leaves this computer.";

/* The names already in the book, to press, and a field for another. */
function askWho(host, names, now) {
  const row = document.createElement("div");
  row.className = "story-book__names";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Who types");
  const field = document.createElement("input");
  field.type = "text";
  field.maxLength = NAME_MAX;
  field.autocomplete = "off";
  field.placeholder = names.length ? "Someone else's name" : "Your name, for the book";
  field.setAttribute("aria-label", field.placeholder);
  let who = names.includes(now) ? now : "";
  const paint = () => { for (const b of row.children) b.setAttribute("aria-pressed", String(!field.value.trim() && b.textContent === who)); };
  for (const n of names) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = n;
    b.addEventListener("click", () => { who = n; field.value = ""; paint(); });
    row.append(b);
  }
  row.hidden = !names.length;
  field.addEventListener("input", paint);
  paint();
  host.replaceChildren(row, field);
  return () => cleanName(field.value) || who;
}

export function openBook({ root, data, onTurn }) {
  const { story } = data, id = story.id;
  const ends = story.pages.reduce((a, p) => [...a, (a[a.length - 1] || 0) + p.lines.reduce((n, l) => n + wordsOf(l).length, 0)], []);
  const total = ends[ends.length - 1];
  let book = null, who = "", from = 0, ask = null, askNext = null, warned = false;

  /* A child's place begins with the child's own name. */
  const mine = () => (inChildRoom() ? cleanName((getActive() || {}).name) : "");
  const finished = () => isWhole(book);
  /* A book from an earlier page did not say how many words it has. */
  const read = () => { const b = readBook(id); if (b && b.of !== total) { b.of = total; keepBook(id, b); return readBook(id); } return b; };
  const names = () => { const all = book ? namesIn(book) : [], me = mine(); return me && !all.includes(me) ? [me, ...all] : all; };
  const lastWho = () => (book && book.by.length ? book.by[book.by.length - 1].who : "");
  const keep = () => { if (!keepBook(id, book) && !warned) { warned = true; toast("This browser has no room to keep the book. It is here until you leave the page."); } };

  function paintStart() {
    book = read();
    const begun = !!book && book.done > 0, done = finished(), made = begun ? listed(namesIn(book)) : "";
    const verses = begun ? ends.filter((e) => e <= book.done).length : 0;
    $("book-start").hidden = false;
    $("book-far").hidden = !begun;
    $("book-far").textContent = done ? `The book is done.${made ? ` Made by ${made}.` : ""}` : `${verses} of ${ends.length} verses are done${made ? `, by ${made}` : ""}.`;
    $("book-first").hidden = done;
    if (!done) ask = askWho($("book-first"), names(), mine() || lastWho());
    $("story-go").textContent = done ? "See the book" : begun ? "Go on" : "Start";
    $("book-kept").hidden = !begun;
    const day = begun && goesOn(book);
    if (begun) $("book-until").textContent = day ? `It is kept in this browser, for anyone who uses it, until ${fmtDate(day.toISOString())}. Each word typed gives it ${KEPT_DAYS} more days. A finished book stays until somebody deletes it.` : STAYS;
  }
  const paintTurn = () => { $("book-turn").textContent = who ? `${who} types` : "Who types?"; };

  $("book-turn").addEventListener("click", () => {
    askNext = askWho($("book-next"), who && !names().includes(who) ? [...names(), who] : names(), who);
    $("book-sheet").showModal();
  });
  for (const b of $("book-sheet").querySelectorAll("[data-closes]")) b.addEventListener("click", () => $("book-sheet").close());
  $("book-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const next = askNext();
    if (next !== who) { who = next; from = book.done; paintTurn(); onTurn(from); }
    $("book-sheet").close();
  });
  $("book-sheet").addEventListener("close", () => onTurn(null));
  const askDelete = async () => {
    if (!await confirmModal({ title: "Delete this book?", message: "Its verses go back to the beginning, and the names in it are deleted, for everyone who uses this browser.", confirmLabel: "Delete the book", danger: true, typed: "delete" })) return;
    deleteBook(id);
    paintStart();
    root.dispatchEvent(new CustomEvent("book:gone"));
  };
  for (const b of [$("book-delete"), $("book-delete-end")]) b.addEventListener("click", askDelete);
  $("book-print").addEventListener("click", async () => { (await import("../story/print.js")).printBook(data, book).catch(() => toast("The book did not open for printing. Try again.")); });
  /* The same book typed in another tab: this one's start says so. */
  addEventListener("storage", (e) => { if (e.key === KEY_BOOKS && root.dataset.state === "start") paintStart(); });

  root.dataset.grain = "verse";
  root.style.setProperty("--longest", Math.max(...linesOf(story).map((l) => [...l].length)) + 1);
  paintStart();

  return {
    get finished() { return finished(); },
    get at() { return book ? Math.min(book.done, total) : 0; },
    place: (done) => `Verse ${Math.min(ends.length, ends.filter((e) => e <= done).length + 1)} of ${ends.length}`,
    set: () => stateAt(story, book ? book.done : 0).set,
    /* The first turn, or the next one of a book taken up again. */
    begin() {
      who = ask ? ask() : "";
      book = readBook(id) || newBook(total);
      from = book.done;
      paintTurn();
      $("book-turn").hidden = false;
      return from;
    },
    word(done) { book = typed(book, { from, done, who }); keep(); },
    /* The last page: who made it, and the way to paper. */
    end() {
      $("book-turn").hidden = true;
      $("story-end-title").textContent = "The book is done";
      const made = listed(namesIn(book));
      $("story-end-line").textContent = made ? `Made by ${made}` : "";
      $("story-end-line").hidden = !made;
      $("book-print").hidden = $("book-fold").hidden = $("book-delete-end").hidden = $("book-stays").hidden = false;
      $("book-stays").textContent = STAYS;
      $("story-again").hidden = true;
      /* A book has no figures, and one black button: Print. */
      $("story-figs").hidden = $("story-form").hidden = true;
      $("story-on").classList.remove("btn--primary");
    },
  };
}
