// Page titles and descriptions for search results, the browser tab and link
// previews (the owner's decisions of December 3, 2026).
//
// The layout adds " | GuerillaType" after a title, so the part written here is
// 45 characters or fewer, and the whole title 60 or fewer. A description is one
// sentence of 70 to 155 characters (the lower bound since the search audit of
// December 16, 2026). Nothing is ever cut: each rule offers a
// longest form first and shorter ones after it, and the first that fits wins.
// When even the last does not fit, a line in src/_data/pageMeta.json gives
// that page its own words, and the check-page-meta gate says which pages need one.
//
// The head's title follows the same rule (release 277): a short work's name is
// in curly quotation marks there too, and a title tag cannot set italics, so
// books and plays stay bare.
//
// Titles of short works (stories, speeches, poems, parables) go in quotation
// marks in a description, with the comma inside the closing mark and none after
// a question or exclamation mark; books and plays are named bare. These change
// only the head of the page: its heading still reads from `title`.

export const TITLE_MAX = 45;
export const DESCRIPTION_MAX = 155;

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

const fit = (forms, max) => forms.find((f) => f && f.length <= max) ?? forms[forms.length - 1];

const surname = (author) => {
  const parts = String(author || "").trim().replace(" Jr.", "").split(/\s+/);
  return parts[parts.length - 1] || String(author || "");
};

// “Title,” rest — American quotation marks around a short work's title.
export function quoted(title, rest) {
  const t = String(title);
  if (t.startsWith("“") && t.endsWith("”")) {
    // A title that is itself a quotation: single marks inside double ones.
    const inner = t.slice(1, -1);
    if (rest.startsWith(",")) return /[?!]$/.test(inner) ? `“‘${inner}’”${rest.slice(1)}` : `“‘${inner},’”${rest.slice(1)}`;
    return `“‘${inner}’”${rest}`;
  }
  if (rest.startsWith(",") && /[?!]$/.test(t)) return `“${t}”${rest.slice(1)}`;
  if (rest.startsWith(",")) return `“${t},”${rest.slice(1)}`;
  return `“${t}”${rest}`;
}

// A short work's name as a title shows it: in curly quotation marks, with
// single marks inside when the name is itself a quotation. No comma follows
// here; a title tag has no sentence to close.
const qt = (title) => {
  const t = String(title);
  return t.startsWith("“") && t.endsWith("”") ? `“‘${t.slice(1, -1)}’”` : `“${t}”`;
};

const capitalize = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

// The year a speech is named by: its month as well, when the same speaker gave
// two speeches of the same title in one year (two State of the Union addresses
// in 1790).
function speechWhen(speech, speeches) {
  const twins = (speeches || []).filter((s) => s.title === speech.title && String(s.year) === String(speech.year)).length > 1;
  const month = MONTHS.find((m) => String(speech.slug || "").includes(m));
  return twins && month ? `${capitalize(month)} ${speech.year}` : `${speech.year}`;
}

// kind: book, story, speech, play, poem, parable, idiom.
// all: the list the kind's names must stay distinct from (books, for a story;
// speeches, for a speech).
export function pageMeta(kind, item, all) {
  const t = item.title, a = item.author;
  switch (kind) {
    case "book":
      return {
        title: fit([`${t} by ${a}`, `${t} by ${surname(a)}`, t], TITLE_MAX),
        description: fit([
          `Type ${t} by ${a}, a public-domain book, a paragraph at a time, with your place kept.`,
          `Type ${t} by ${a}, a paragraph at a time, with your place kept.`,
          `Type ${t}, a paragraph at a time, with your place kept.`,
        ], DESCRIPTION_MAX),
      };
    case "story": {
      // A story that shares its title with a library book says what it is,
      // so the two pages never share a title.
      const twin = (all || []).some((b) => b.title === t);
      return {
        title: fit(twin ? [quoted(t, `, a short story by ${surname(a)}`), quoted(t, ", a short story")] : [`${qt(t)} by ${a}`, `${qt(t)} by ${surname(a)}`, qt(t)], TITLE_MAX),
        description: fit([
          "Type " + quoted(t, `, a public-domain short story by ${a}, a page at a time, with your place kept.`),
          "Type " + quoted(t, `, a short story by ${a}, with your place kept.`),
          "Type " + quoted(t, ", a short story, with your place kept."),
        ], DESCRIPTION_MAX),
      };
    }
    case "speech": {
      const when = speechWhen(item, all);
      return {
        title: fit([`${qt(t)} (${when}) by ${a}`, `${qt(t)} (${when}) by ${surname(a)}`, `${qt(t)} (${when})`, qt(t)], TITLE_MAX),
        description: fit([
          "Type " + quoted(t, `, given by ${a} in ${when}, a page at a time, with your place kept.`),
          "Type " + quoted(t, `, given by ${a} in ${when}, with your place kept.`),
          "Type " + quoted(t, `, given in ${when}, with your place kept.`),
        ], DESCRIPTION_MAX),
      };
    }
    case "play":
      return {
        title: fit([`${t} by ${a}`, `${t} by ${surname(a)}`, t], TITLE_MAX),
        description: fit([
          `Type ${t} by ${a}, a public-domain play, a page at a time, with your place kept.`,
          `Type ${t} by ${a}, a page at a time, with your place kept.`,
          `Type ${t}, a page at a time, with your place kept.`,
        ], DESCRIPTION_MAX),
      };
    case "poem":
      return {
        title: fit([`${qt(t)} by ${a}`, `${qt(t)} by ${surname(a)}`, qt(t)], TITLE_MAX),
        description: fit([`Read the poem “${t}” by ${a}, then type it on GuerillaType, the free typing site.`, `Read and type the poem “${t}” by ${a}.`, `Read and type the poem “${t}” on GuerillaType.`], DESCRIPTION_MAX),
      };
    case "parable":
      return {
        title: fit([`${qt(t)}: a parable to type`, quoted(t, ", a parable"), qt(t)], TITLE_MAX),
        description: fit([
          item.source ? "Read the parable " + quoted(t, `, from ${item.source}, then type it on GuerillaType, the free typing site.`) : "",
          `Read the parable “${t}”, then type it on GuerillaType, the free typing site.`,
          `Read and type the parable “${t}” on GuerillaType.`,
        ], DESCRIPTION_MAX),
      };
    case "idiom": {
      const phrase = item.text, meaning = String(item.meaning || "").replace(/\.$/, "");
      const P = capitalize(phrase);
      return {
        title: fit([`${P}: meaning and typing practice`, `${P}: meaning`, P], TITLE_MAX),
        description: fit([`“${P}” means ${meaning}; type the phrase on GuerillaType, the free typing site, to practice it.`, `“${P}” means ${meaning}; type the phrase to practice it.`, `“${P}” means ${meaning}.`, `What “${phrase}” means, and the phrase to type.`], DESCRIPTION_MAX),
      };
    }
    default:
      throw new Error(`pageMeta: no rule for "${kind}"`);
  }
}
