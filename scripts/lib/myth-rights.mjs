/* The words that say why a myth's picture is free to use, as the picture
   viewer's i box and the credits page show them (release 293). Built from
   the rights basis kept with each picture, as scripts/lib/cover-rights.mjs
   does for the covers: plain words, no file or repository named, and
   nothing said that the basis does not say. */

const VERB = { painting: "painted", print: "made", drawing: "drawn" };

/* One note of the basis, in plain words. */
function note(n) {
  let m;
  if ((m = /^(.+) died in (\d{4})$/.exec(n))) return `${m[1]} died in ${m[2]}`;
  if ((m = /^Rubens died in (\d{4}) and van Thulden in (\d{4})$/.exec(n))) return `Rubens died in ${m[1]} and van Thulden in ${m[2]}`;
  if ((m = /^Commons gives (\d{4}) to (\d{4})$/.exec(n))) return `its date is given as ${m[1]} to ${m[2]}`;
  if ((m = /^Commons dates it between (\d{4}) and (\d{4})$/.exec(n))) return `its date is given as between ${m[1]} and ${m[2]}`;
  if ((m = /^Commons dates it (before \d{4}|\d{4} to \d{4})$/.exec(n))) return `its date is given as ${m[1]}`;
  if ((m = /^Commons dates this printing (\d{4})$/.exec(n))) return `this printing is dated ${m[1]}`;
  if (n === "the photograph is public domain") return "the photograph of it is in the public domain too";
  if ((m = /^from (.+)$/.exec(n))) return `it comes from ${m[1]}`;
  if ((m = /^the play was printed in (\d{4})$/.exec(n))) return `the play was printed in ${m[1]}`;
  return "";
}

/* `kind` is "painting" or "print"; `basis` is the record's rights basis. */
export function mythRights(kind, basis) {
  const b = String(basis || "");
  const cc0 = /^Commons states: CC0\./.test(b);
  const rest = b.replace(/^Commons states: (?:CC0|Public domain)\.\s*/, "");
  const verb = VERB[kind] || "made";
  let when = "", notes = [];
  let m;
  if ((m = /^Made in the (\d+(?:st|nd|rd|th) century BC)/.exec(rest))) when = `${verb} in the ${m[1]}`;
  else if ((m = /^Made in (\d{4})/.exec(rest))) when = `${verb} in ${m[1]}`;
  else if (/^Undated/.test(rest)) when = "its date is not recorded";
  else throw new Error(`myth-rights: cannot read the basis "${b}"`);
  const paren = /\(([^)]*)\)/.exec(rest);
  if (paren) {
    for (const n of paren[1].split(";").map((s) => s.trim())) {
      if (/^about \d{4}$/.test(n)) { when = when.replace(/ in (\d{4})$/, " about $1"); continue; }
      if (/^Luyken died|^Commons gives no date$/.test(n) && /Undated/.test(rest)) {
        if (/died in/.test(n)) notes.push(note(n));
        continue;
      }
      if (/^the Commons page names no author or date$/.test(n)) continue;
      const t = note(n);
      if (!t) throw new Error(`myth-rights: cannot read the note "${n}" in "${b}"`);
      notes.push(t);
    }
  }
  const lead = "In the public domain in the United States";
  return `${lead}: ${[when, ...notes].join("; ")}.${cc0 ? " It is also marked CC0, with no rights reserved." : ""}`;
}

/* The year as the credit line shows it: "about 1590", "1st century BC",
   or nothing for a work with no date. */
export function mythYear(year, basis) {
  if (year == null) return "";
  const b = String(basis || "");
  const c = /Made in the (\d+(?:st|nd|rd|th) century BC)/.exec(b);
  if (c) return c[1];
  if (/\(about \d{4}\)/.test(b) || /; about \d{4}\)/.test(b)) return `about ${year}`;
  return String(year);
}
