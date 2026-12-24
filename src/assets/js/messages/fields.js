/* What a message may hold (release 46, plans/board.md): for each topic
   of the contact form (src/contact.njk), the fields it sends, each with
   the label the form shows and the most characters it takes.

   Shared, unchanged, by the account service (workers/api, which keeps
   only these fields, as strings, cut to these lengths) and by the pages
   that show a message (You, then Messages, and the desk), which label
   each field with the words the sender saw. The order is the form's, and
   a message's title is its first field that is not empty. A field's
   name never changes once released: a message stores the names. */

const T = (label, max) => ({ label, max });

/* The kinds of thing to type (Suggest something to type, its "What
   kind?"), as the form names them. */
export const TYPE_KINDS = Object.freeze({
  quote: "A quote", poem: "A poem", idiom: "An idiom", parable: "A parable or fable",
  story: "A short story", speech: "A speech", play: "A play or a scene", book: "A book", drill: "A drill",
});

export const TOPICS = Object.freeze({
  problem: {
    name: "Problem", title: "Your problem report",
    fields: {
      what_happened: T("What happened?", 4000), what_expected: T("What did you expect?", 2000),
      page: T("Which page?", 400), browser: T("Browser and device", 300),
      security: T("This is about security or privacy", 3), permission_board: T("You may publish this on the board", 3),
    },
  },
  idea: {
    name: "Idea", title: "Your idea",
    fields: { idea: T("Your idea", 4000), why_it_helps: T("How would it help you?", 2000), permission_board: T("You may publish this on the board", 3) },
  },
  test: {
    name: "Test feedback", title: "Your feedback on a test",
    fields: { feedback: T("Your feedback", 4000), test: T("The test", 400), permission_board: T("You may publish this on the board", 3) },
  },
  type: {
    name: "Something to type", title: "Your suggestion",
    fields: {
      quote_text: T("The quote", 1000), poem_title: T("Title", 200), idiom_text: T("The idiom", 200),
      parable_title: T("Title", 160), story_title: T("Title", 200), speech_title: T("The speech", 200),
      play_title: T("The play, and the scene if it is one", 200), book_title: T("Title", 200), drill_title: T("A name for the drill", 120),
      kind: T("What kind?", 20),
      quote_author: T("Who said or wrote it", 120), quote_source: T("Where it is from", 160), quote_year: T("Year", 4), quote_source_url: T("A link to the source", 400),
      poem_author: T("Poet", 160), poem_year: T("Year", 4), poem_text: T("The poem", 8000),
      idiom_meaning: T("What it means", 400), idiom_origin: T("Where it comes from", 600), idiom_example: T("An example sentence", 240),
      parable_text: T("The full text", 3000), parable_moral: T("Its moral", 240),
      story_author: T("Author", 160), story_year: T("Year first published", 4), story_url: T("A link to the text", 400),
      speech_speaker: T("Who gave it", 160), speech_year: T("Year given", 4), speech_url: T("A link to the text", 400),
      play_author: T("Author", 160), play_year: T("Year first published", 4), play_url: T("A link to the text", 400),
      book_author: T("Author", 160), book_year: T("Year published", 4), book_url: T("Its Project Gutenberg page", 400),
      drill_words: T("Its words or sequences", 4000), why_it_matters: T("What it trains", 500),
      source_url: T("A link to the source", 400), why_it_belongs: T("Why it belongs here", 600),
      public_domain: T("It is in the public domain", 3), permission_board: T("You may publish this on the board", 3),
    },
  },
  game: {
    name: "Game idea", title: "Your game idea",
    fields: {
      game_name: T("A name for the game", 80), how_it_plays: T("How does it play?", 2000),
      why_fun: T("Why would it be fun?", 800), typing_habit: T("What typing habit would it build?", 600),
      permission_board: T("You may publish this on the board", 3),
    },
  },
  review: {
    name: "Review", title: "Your review",
    fields: {
      what_you_love: T("What you like", 600), what_to_improve: T("What I should improve", 600),
      display_name: T("The name to show", 80), permission_publish: T("You may publish this review on the reviews page, with the name above.", 3),
    },
  },
  thanks: {
    name: "Thanks", title: "Your note",
    fields: {
      message: T("Your note", 400), display_name: T("The name to show", 80),
      permission_publish: T("You may publish this note on the thanks wall, with the name above.", 3),
    },
  },
  question: { name: "Question", title: "Your question", fields: { question: T("Your question", 4000) } },
  other: { name: "Message", title: "Your message", fields: { message: T("Your message", 4000) } },
});

/* Fields that are a choice or a box, never a title. */
const NOT_TITLES = new Set(["kind", "public_domain", "permission_publish", "display_name", "permission_board", "security"]);
/* The boxes: "yes" when ticked, and left out otherwise. The board's two
   (release 47): "You may publish this on the board" on the five topics
   that can become a post, and "This is about security or privacy" on a
   problem, which is then never published (plans/boards.md, 47.4 A). */
const BOXES = ["public_domain", "permission_publish", "permission_board", "security"];

/* What a published review or note shows: its words, and the name. */
export const PUBLISHABLE = Object.freeze({ review: "what_you_love", thanks: "message" });

/* A message's fields as sent, kept to the topic's own and cut to their
   lengths; null when the topic is unknown or no field holds words. */
export function cleanFields(topic, raw) {
  const t = Object.prototype.hasOwnProperty.call(TOPICS, topic) ? TOPICS[topic] : null;
  if (!t || !raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  for (const [name, spec] of Object.entries(t.fields)) {
    const v = raw[name];
    if (typeof v !== "string") continue;
    const s = v.replace(/\r\n?/g, "\n").trim().slice(0, spec.max);
    if (s) out[name] = s;
  }
  if (out.kind && !Object.prototype.hasOwnProperty.call(TYPE_KINDS, out.kind)) delete out.kind;
  for (const box of BOXES) if (box in out && out[box] !== "yes") delete out[box];
  return Object.keys(out).some((k) => !NOT_TITLES.has(k)) ? out : null;
}

/* A message's title: its first field with words, on one line, short. */
export function titleOf(topic, fields) {
  const t = TOPICS[topic];
  if (!t || !fields) return "";
  for (const name of Object.keys(t.fields)) {
    if (NOT_TITLES.has(name) || !fields[name]) continue;
    const line = String(fields[name]).split("\n")[0].trim();
    return line.length > 80 ? line.slice(0, 79).trimEnd() + "…" : line;
  }
  return "";
}

/* The fields to show, in the form's order: [label, value]. */
export function shownFields(topic, fields) {
  const t = TOPICS[topic];
  if (!t || !fields) return [];
  const out = [];
  for (const [name, spec] of Object.entries(t.fields)) {
    if (!fields[name]) continue;
    if (name === "kind") out.push([spec.label, TYPE_KINDS[fields[name]] || fields[name]]);
    else if (BOXES.includes(name)) out.push([spec.label + ".", "Yes"]);
    else out.push([spec.label, fields[name]]);
  }
  return out;
}

/* The words the sender sees for a status (plans/boards.md, 46.4). */
export const SENDER_STATUS = Object.freeze({ open: "Sent", answered: "Answered", closed: "Closed" });
/* The words the desk uses. */
export const DESK_STATUS = Object.freeze({ open: "Open", answered: "Answered", closed: "Closed" });

/* How many entries a thread holds: the first message and five more
   between the sender and the owner (plans/boards.md, 46.2). */
export const THREAD_CAP = 6;
/* The most characters an answer in a thread takes. */
export const POST_MAX = 4000;
