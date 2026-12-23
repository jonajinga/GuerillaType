/* Opens every shelf in the Shop's part that shows, and waits until all of
   it is there. The Shop draws its shelves one after another, each in a task
   of its own, so on a busy machine a shelf can come after the others were
   opened. Pressing what is there once left that shelf closed, and a check
   then read fewer cards without saying so (December 23, 2026: 14 cards of
   25 with the browser slowed eight times).

   Give it the page once the part's tab has been pressed. It answers
   { ok, shelves, cards, closed, short, blank }. `ok` is true when no shelf
   is closed, each holds as many cards as its title counts, every drawing is
   made (unless { art: false }), and ten looks in a row found the same. The
   looks are the page's own timers, so a slowed page is given longer. */
export async function openShelves(p, { art = true, timeout = 90000 } = {}) {
  return p.evaluate(({ art, timeout }) => new Promise((done) => {
    const until = performance.now() + timeout;
    let same = 0, last = "";
    const look = () => {
      const pnl = document.querySelector("[data-depot-panel]:not([hidden])");
      const now = { ok: false, shelves: 0, cards: 0, closed: 0, short: [], blank: 0 };
      if (pnl) {
        for (const b of pnl.querySelectorAll('[data-shelf-all][aria-expanded="false"]')) { now.closed++; b.click(); }
        const secs = [...pnl.querySelectorAll(".depot-sec")];
        now.shelves = secs.length;
        now.cards = pnl.querySelectorAll(".depot-item").length;
        for (const s of secs) { const c = s.querySelector(".depot-sec__count"); if (c && s.querySelectorAll(".depot-item").length !== Number(c.textContent.replace(/,/g, ""))) now.short.push(s.id); }
        if (art) now.blank = [...pnl.querySelectorAll("[data-art], .depot-item__art")].filter((a) => !a.querySelector("svg, img")).length;
      }
      const key = `${now.shelves}/${now.cards}`;
      same = now.shelves && !now.closed && !now.short.length && !now.blank && key === last ? same + 1 : 0;
      last = key;
      if (same >= 10 || performance.now() > until) { now.ok = same >= 10; done(now); return; }
      setTimeout(look, 100);
    };
    look();
  }), { art, timeout });
}
