/* Work that is written but held back for its own release (TODO.md,
   section 00). Flip a switch here to release one.
   - similar: Similar books and Recommended for you, released in
     release 14 (13 November 2026).
   - passages: book passages as very long quotes, released in release 15
     (13 November 2026); they are in src/data/quotes.json again.
   - teasing: teasing remarks after a run, released in release 16 ( engine/teasing.js
     has TEASING_RELEASED too).
   - modifiers: the thirty modifiers of 9 November 2026 (release 16),
     which wait in HELD_MODIFIERS (src/assets/js/engine/modifiers.js);
     this switch picks the guide's and privacy page's words for them.
   - rtl: Arabic, Hebrew, Persian and Urdu, typed right to left, and their
     layouts (release 29). Their lists are marked hidden in
     src/_data/languages.js and the layouts wait in HELD_LAYOUTS
     (src/assets/js/engine/layout-registry.js); this switch picks the
     guide's words.
   - handGuide: the animated hand guide, released in release 17 (13
     November 2026). Without it the
     practice page has no #tt-hands box, so nothing shows or keeps room. */
export default { similar: true, passages: true, teasing: true, modifiers: true, rtl: false, handGuide: true };

