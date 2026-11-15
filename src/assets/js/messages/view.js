/* What You, then Messages, and the desk draw alike (release 46). A
   message holds a person's own words, so everything is textContent. */

/* A box of a thread: a label, then the words, line breaks kept. */
export function entryBox(label, text, reply) {
  const box = document.createElement("div");
  box.className = "msg-box" + (reply ? " msg-box--reply" : "");
  const l = document.createElement("p");
  l.className = "msg-box__label";
  l.textContent = label;
  const t = document.createElement("p");
  t.className = "msg-box__text";
  t.textContent = text;
  box.append(l, t);
  return box;
}

/* The message as sent: each field under its label. */
export function fieldsBox(pairs) {
  const box = document.createElement("div");
  box.className = "msg-box";
  for (const [label, value] of pairs) {
    const l = document.createElement("p");
    l.className = "msg-box__label";
    l.textContent = label;
    const v = document.createElement("p");
    v.className = "msg-box__text";
    v.textContent = value;
    box.append(l, v);
  }
  return box;
}
