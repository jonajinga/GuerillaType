/* The modifiers picker (plans/quiet.md, S6): one picker, printed by one
   template (partials/mods-picker.njk) in the Modifiers dialog beside a
   test and in Settings, under Typing test, and worked by this one
   script in both.

   What it shows: a search field; the modifiers that are on, as quiet
   rows, each a button that turns it off (Turn off); six groups that open in place, each a list of
   names with a switch; a modifier's one line when its name is pressed,
   or when a keyboard reaches its row; and the choices a modifier takes,
   under it while it is on. At rest every group is closed, so the picker
   is six rows; one group is open at a time.

   What it does not do: save. A switch or a choice that changes fires
   its own change event, and the page that mounted the picker saves it
   (pages/practice-mods.js beside a test, pages/settings-mods.js in
   Settings), then the picker reads the switches again. So the picker
   holds no state of its own beyond what is open.

   mountModsPicker(root, { idle })
     idle(id)   why a modifier that is on does nothing in the test on
                the page ("A quote keeps its own words."), or "". Left
                out in Settings, where there is no test.
   Returns { refresh(), say(text), reset() }:
     refresh()  read the switches again: the rows of those on, the counts, the
                choices that show, the line that names what is on;
     say(text)  put a sentence in that line, for a screen reader and
                for the eye (a clash that turned another modifier off);
                the page calls it on every switch, with "" for no news;
     reset()    as the picker is when first opened: no search, and the
                groups closed. */

export function mountModsPicker(root, { idle = null } = {}) {
  if (!root || root.dataset.modsReady === "true") return { refresh() {}, say() {}, reset() {} };
  root.dataset.modsReady = "true";   // modifiers.css closes the groups from here on
  const search = root.querySelector("[data-mods-search]");
  const onBox = root.querySelector("[data-mods-on]");
  const onRows = root.querySelector("[data-mods-on-rows]");
  const now = root.querySelector("[data-mods-now]");
  const empty = root.querySelector("[data-mods-empty]");
  const groups = [...root.querySelectorAll("[data-mods-group]")];
  const rows = [...root.querySelectorAll("[data-mod-row]")];
  const boxOf = (row) => row.querySelector('input[type="checkbox"]');
  const nameOf = (row) => (row.querySelector(".mods__name") || {}).textContent || "";
  let said = "";

  /* ---- groups: one open at a time ---- */
  function openGroup(group, on) {
    for (const g of groups) {
      const open = g === group ? on : false;
      const btn = g.querySelector(".mods__toggle");
      if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
      /* The look follows data-open (modifiers.css), not the hidden
         attribute: Settings counts a changed setting only where no
         ancestor is hidden, and a closed group still holds its own. */
      g.toggleAttribute("data-open", open);
    }
  }
  for (const g of groups) {
    const btn = g.querySelector(".mods__toggle");
    if (!btn) continue;
    btn.addEventListener("click", () => {
      openGroup(g, btn.getAttribute("aria-expanded") !== "true");
    });
  }

  /* ---- a modifier's one line: on a press of its name, and while a
     keyboard is in its row ---- */
  function showLine(row, on) {
    const line = row.querySelector(".mods__desc");
    const btn = row.querySelector(".mods__name");
    if (line) line.hidden = !on;
    if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
  }
  for (const row of rows) {
    const btn = row.querySelector(".mods__name");
    if (btn) btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-expanded") !== "true";
      row.toggleAttribute("data-pinned", on);
      showLine(row, on);
    });
    row.addEventListener("focusin", (e) => {
      let byKeyboard = false;
      try { byKeyboard = e.target.matches(":focus-visible"); } catch {}
      if (byKeyboard) showLine(row, true);
    });
    row.addEventListener("focusout", (e) => {
      if (row.contains(e.relatedTarget) || row.hasAttribute("data-pinned")) return;
      showLine(row, false);
    });
  }

  /* ---- search: by name, and by the words of the one line ---- */
  function filter() {
    const q = (search ? search.value : "").trim().toLowerCase();
    root.toggleAttribute("data-searching", !!q);
    let any = false;
    for (const g of groups) {
      let hit = false;
      for (const row of g.querySelectorAll("[data-mod-row]")) {
        const match = !q || (row.dataset.find || "").includes(q);
        row.toggleAttribute("data-miss", !match);
        if (match) hit = true;
      }
      g.toggleAttribute("data-miss", !!q && !hit);
      if (hit) any = true;
    }
    paintOptions();
    if (empty) empty.hidden = !q || any;
  }
  if (search) {
    search.addEventListener("input", filter);
    /* Escape clears a search before it closes a dialog. */
    search.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !search.value) return;
      e.preventDefault();
      e.stopPropagation();
      search.value = "";
      filter();
    });
  }

  /* ---- what follows the switches ---- */
  function paintOptions() {
    for (const row of rows) {
      const on = !!(boxOf(row) && boxOf(row).checked);
      const shown = on && !row.hasAttribute("data-miss");
      for (const opt of root.querySelectorAll(`[data-opts-for="${row.dataset.modRow}"]`)) opt.hidden = !shown;
    }
  }
  function paint() {
    const on = rows.filter((row) => boxOf(row) && boxOf(row).checked);
    /* The rows of those on: one for each, a button that turns it off. */
    if (onRows) {
      const want = on.map((row) => row.dataset.modRow).join(" ");
      if (onRows.dataset.on !== want) {
        const had = document.activeElement && onRows.contains(document.activeElement);
        const at = had ? [...onRows.querySelectorAll("button")].indexOf(document.activeElement) : -1;
        onRows.dataset.on = want;
        onRows.textContent = "";
        for (const row of on) {
          const li = document.createElement("li");
          const b = document.createElement("button");
          b.type = "button";
          b.className = "glist__row mods__on-row";
          b.dataset.modOff = row.dataset.modRow;
          b.setAttribute("aria-label", `Turn off ${nameOf(row)}`);
          const t = document.createElement("span");
          t.className = "glist__label";
          t.textContent = nameOf(row);
          const v = document.createElement("span");
          v.className = "glist__value";
          v.setAttribute("aria-hidden", "true");
          v.textContent = "Turn off";
          b.append(t, v);
          li.append(b);
          onRows.append(li);
        }
        if (onBox) onBox.hidden = !on.length;
        /* A row pressed is gone: focus goes to the one now in its place,
           the one before it, or the search. */
        if (had) {
          const left = [...onRows.querySelectorAll("button")];
          const next = left[Math.min(Math.max(at, 0), left.length - 1)] || search;
          if (next) next.focus({ preventScroll: true });
        }
      }
    }
    /* Each group's count: "1 of 28" with some on, "28" with none; a screen reader hears "modifiers" after it. */
    for (const g of groups) {
      const all = [...g.querySelectorAll("[data-mod-row]")];
      const n = all.filter((row) => boxOf(row) && boxOf(row).checked).length;
      const count = g.querySelector("[data-mods-count]");
      const text = n ? `${n} of ${all.length}` : String(all.length);
      if (count && count.textContent !== text) count.textContent = text;
    }
    /* A modifier that is on and does nothing in this test says why. */
    for (const row of rows) {
      const el = row.querySelector(".mods-row__idle");
      if (!el) continue;
      const why = idle && boxOf(row) && boxOf(row).checked ? idle(row.dataset.modRow) : "";
      if (el.textContent !== why) el.textContent = why;
      el.hidden = !why;
    }
    paintOptions();
    /* The line that names what is on. With rows to show them, the
       eye needs it only when none is on, or when it has news. */
    if (now) {
      const names = on.map((row) => nameOf(row).toLowerCase());
      const summary = names.length ? `On: ${names.join(", ")}.` : "No modifiers are on.";
      const text = said ? `${said} ${summary}` : summary;
      if (now.textContent !== text) now.textContent = text;
      now.classList.toggle("visually-hidden", !!names.length && !said);
    }
  }
  if (onRows) onRows.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mod-off]");
    if (!b) return;
    const row = rows.find((r) => r.dataset.modRow === b.dataset.modOff);
    const box = row && boxOf(row);
    if (!box || !box.checked) return;
    box.checked = false;
    box.dispatchEvent(new Event("change", { bubbles: true }));
  });
  /* After the page that mounted the picker has saved the change. */
  root.addEventListener("change", () => { setTimeout(paint, 0); });

  paint();
  return {
    refresh: paint,
    say(text) { said = String(text || ""); paint(); },
    reset() {
      said = "";
      if (search) search.value = "";
      for (const row of rows) { row.removeAttribute("data-pinned"); showLine(row, false); }
      openGroup(null, false);
      filter();
      paint();
    },
  };
}
