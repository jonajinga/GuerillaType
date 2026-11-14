/* A person, as the site draws one (plans/quiet.md, P4): until pictures
   exist (release 38) a disc holds the first letter of the handle. The
   disc takes one of three tones from the handle, so a list of people is
   not a column of one grey; the tone is the handle's own and is the same
   wherever that person shows. A handle is generated, never typed, so
   its first letter is a letter of a word from the site's own lists. */

const tone = (handle) => {
  let h = 0;
  for (const c of String(handle || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3;
};

/* Write a handle's letter and tone into a disc already in the page. */
export function fillDisc(el, handle) {
  if (!el) return;
  el.textContent = ((String(handle || "").match(/[A-Za-z0-9]/) || [""])[0]).toUpperCase();
  el.dataset.tone = String(tone(handle));
}

/* A new disc. It says nothing to a screen reader: the handle beside it does. */
export function discNode(handle, extra = "") {
  const s = document.createElement("span");
  s.className = "disc" + (extra ? " " + extra : "");
  s.setAttribute("aria-hidden", "true");
  fillDisc(s, handle);
  return s;
}
