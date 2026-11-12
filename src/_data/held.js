/* Work that is written but held back for its own release (TODO.md,
   section 00). Flip a switch here to release one.
   - similar: Similar books and Recommended for you (release 14). The
     data is worked out but not shown.
   - passages: book passages as very long quotes (release 15). They wait
     in src/data/held/passages.json; releasing them means moving them back
     into src/data/quotes.json and quote-sources.json.
   - handGuide: the animated hand guide (release 17). Without it the
     practice page has no #tt-hands box, so nothing shows or keeps room. */
export default { similar: false, passages: false, handGuide: false };
