/* Words that make a fact go stale: a record someone may break, a count
   or a state of things that changes, a date that moves. The short facts
   and the long facts (scripts/check-long-facts.mjs) share this list. */
export const STALE = /\b(currently|nowadays|presently|at present|as of|so far|to date|this year|last year|next year|recent(ly)?|latest|newest|the (largest|biggest|tallest|longest|highest|deepest|fastest|oldest|smallest)|world record|record[- ]holder|holds the record|is the most populous|population|president|prime minister|king of|queen of)\b/i;
