/* The supporters wall: people who gave money and asked to be named.

   Curated by hand, exactly like thanks_notes.js. A name goes here only
   when the person typed it into the "Name for the supporters wall" box
   on the payment page, or said so in the note that came with a tip.
   Nobody is listed because they paid; they are listed because they
   asked to be.

   Schema: { id, name, date, note }
     - name  the public name, exactly as they wrote it (trimmed)
     - date  ISO YYYY-MM-DD of the gift
     - note  optional, short, only if they wrote one for publishing

   Amounts are never listed. Empty until the first gift. */

export default [
  // {
  //   id: "s-2026-11-02-jamie",
  //   name: "Jamie",
  //   date: "2026-11-02",
  //   note: "For the morning warm-up.",
  // },
];
