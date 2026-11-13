/* Teasing remarks on the results card (Settings > After a run >
   Teasing remarks; the owner's decision of 9 November 2026). Off by
   default, and only for those who turn it on.

   The owner's exception to the voice (plans/copy.md, "Teasing
   remarks"): these lines may joke, where the rest of the site does not.
   They still keep the rest of the rules: American spelling, no dashes,
   no exclamation marks, no swearing. They tease the run (its speed, its
   accuracy, how it went), never the person: nothing about anyone's
   body, identity, intelligence or any group, and nothing cruel.
   check-settings-parity holds every line to that list of rules it can
   see, and check-voice leaves this one file out on purpose.

   Written for this site; no line is taken from another typing test. */

/* Released in release 16 (13 November 2026). Setting this false holds it
   back again: Settings offers no switch, the results card shows none,
   and Settings' tables leave it out. */
export const TEASING_RELEASED = true;

export const TEASING = {
  /* A new personal best. */
  best: [
    "A new best. Your keyboard would like a word with you about the pace.",
    "A personal best. Try not to mention it more than twice an hour.",
    "New best. The old one has been told, and it is taking it well.",
    "A best. Somewhere a spacebar is asking for a day off.",
    "New personal best. Do not let it go to your fingers.",
    "That was a best. Act surprised, at least for the record.",
    "A new best. The timer checked twice, and it still holds.",
    "New best. Your past self is filing a complaint.",
    "A best, fair and square. Now do it again, once more, and then once more.",
    "New best. The bar has been raised, and you raised it, so that is on you.",
    "A best. Frame it, or at least do not close the tab too fast.",
    "New best. Your keys will be talking about this for days.",
  ],
  /* Fast, and mostly right. */
  fast: [
    "Fast. Did the keys get a say in this?",
    "Quick work. The text barely had time to say hello.",
    "That pace should come with a seat belt.",
    "Speedy. The cursor is asking for a short rest.",
    "Fast enough that the timer looked twice.",
    "You typed that like the words owed you money.",
    "Brisk. The letters lined up because they had no choice.",
    "The words went by so fast they left a draft.",
    "Fast. Somewhere a typewriter is feeling very old.",
    "That run had places to be.",
    "Quick. Even the spaces did not get a word in.",
    "Fast and tidy. Showing off a little, are we.",
  ],
  /* Very few mistakes. */
  clean: [
    "Hardly a slip. The backspace key felt left out.",
    "Clean run. The red ink stayed in the drawer.",
    "Near spotless. The mistakes did not get an invitation.",
    "Accurate enough to make a ruler jealous.",
    "Tidy. Each key went where it was told.",
    "Very clean. Your proofreader is out of work today.",
    "So few mistakes that counting them was quick.",
    "A neat run. The errors waited outside and gave up.",
    "Clean. The letters will remember you fondly.",
    "Barely a wrong key. The backspace key is bored stiff.",
    "Precise. Each word arrived in one piece.",
    "Neat work. Someone has been practicing.",
  ],
  /* Many mistakes. */
  sloppy: [
    "Bold choices on some of those letters.",
    "The words were more of a suggestion this time.",
    "That run took a creative view of spelling.",
    "The backspace key would like overtime pay.",
    "Plenty of letters, not all of them invited.",
    "Some of those words have never looked like that before.",
    "Speed was there. The letters were looking for it.",
    "A lively run. The red marks had a busy day.",
    "The text and your fingers had a small disagreement.",
    "Close enough for a postcard, not for the record.",
    "That was typing with a lot of personality.",
    "Accuracy took the scenic route on that one.",
  ],
  /* Slow. */
  slow: [
    "Unhurried. The words had time to settle in.",
    "A gentle pace. The cursor enjoyed the view.",
    "Slow and steady. The steady part was good.",
    "You gave every letter the time it deserved, and a little more.",
    "Leisurely. The timer brought a book.",
    "No rush at all. The words were grateful.",
    "A calm run. The keyboard barely broke a sweat.",
    "Taking it easy. Speed will catch up, it always does.",
    "Careful pace. The letters felt very looked after.",
    "A stroll, not a sprint. Strolls count too.",
    "Plenty of thinking time between keys on that one.",
    "Slow today. The keyboard wants to know if it said something.",
  ],
  /* In between. */
  middle: [
    "Solid. Not a headline, not a footnote.",
    "A good honest run. The numbers have no complaints.",
    "Respectable. The keyboard nods politely.",
    "Middle of the road, and the road was fine.",
    "Steady work. Another one would not hurt.",
    "A perfectly ordinary run, done well.",
    "Fine. The kind of run a best is built from.",
    "Not bad at all. The keys are cautiously impressed.",
    "Sound run. Next time, a little faster, if you please.",
    "That run did its job and went home.",
    "Decent. The timer has seen worse, and better, today.",
    "A fair run. The letters say you were polite.",
  ],
  /* Failed under a rule the person chose. */
  failed: [
    "Failed, under rules you picked yourself. Bold.",
    "The rules won this round. They usually let you have the next one.",
    "Out. The minimum was not in a forgiving mood.",
    "That run tripped over the bar you set.",
    "Failed. The difficulty setting is grinning.",
    "Not this time. The rules are strict because you asked them to be.",
    "The run ended early. The bar will still be there next time.",
    "Failed, but with style, mostly.",
  ],
};

/* Which kind of remark a run gets: { wpm, accuracy, failed, newBest }. */
export function teasingKind(r) {
  const x = r || {};
  if (x.failed) return "failed";
  if (x.newBest) return "best";
  const wpm = Number(x.wpm) || 0, acc = Number(x.accuracy) || 0;
  if (acc < 88) return "sloppy";
  if (wpm >= 90) return "fast";
  if (acc >= 99) return "clean";
  if (wpm < 25) return "slow";
  return "middle";
}

/* One remark for a run, never the same as the last one shown. */
let last = "";
export function teasingLine(r, rng = Math.random) {
  const list = TEASING[teasingKind(r)] || TEASING.middle;
  let line = list[Math.floor(rng() * list.length)];
  if (line === last && list.length > 1) line = list[(list.indexOf(line) + 1) % list.length];
  last = line;
  return line;
}
