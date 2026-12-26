/* A seat's keys in a round played together, as the browser keeps them and
   the room reads them (plans/games-together.md, T1). Pure, and the same
   module on both sides, as messages.js is.

   A log is a list of [t, ch]: `t` whole ms from the round's start on the
   room's clock, never going back, and `ch` one character as it was typed,
   its case kept, with "\b" for Backspace and "\n" for Enter.

   As text, each key is the ms since the key before it in base 36, a
   point, and the character: "1c.a2f.b" is "a" at 48 ms and "b" at 123.
   About four bytes a key.

     const log = keyLog();  log.key(t, ch);  log.text()
     readLog(text)  ->  [[t, ch], ...], or null when it is not a log */
export const MAX_LOG_BYTES = 64 * 1024;
export const MAX_LOG_KEYS = 20_000;

export function keyLog() {
  let out = "", last = 0, n = 0;
  return {
    /* A key at `t`; one that would go back in time is set at the last. */
    key(t, ch) {
      const c = Array.from(String(ch))[0];
      if (c === undefined || n >= MAX_LOG_KEYS) return false;
      const at = Math.max(last, Math.round(Number(t) || 0));
      out += (at - last).toString(36) + "." + c;
      last = at; n++;
      return true;
    },
    text: () => out,
    get size() { return n; },
  };
}

export function readLog(text, most = MAX_LOG_KEYS) {
  if (typeof text !== "string" || text.length > MAX_LOG_BYTES) return null;
  const keys = [];
  let i = 0, t = 0;
  while (i < text.length) {
    const dot = text.indexOf(".", i);
    /* At most seven digits: a gap of 25 days is no gap in a round. */
    if (dot < 0 || dot === i || dot - i > 7) return null;
    const gap = text.slice(i, dot);
    if (!/^[0-9a-z]+$/.test(gap)) return null;
    const code = text.codePointAt(dot + 1);
    if (code === undefined) return null;
    const ch = String.fromCodePoint(code);
    t += parseInt(gap, 36);
    keys.push([t, ch]);
    if (keys.length > most) return null;
    i = dot + 1 + ch.length;
  }
  return keys;
}
