/* How music is written, for the units of Music that show a staff (plans/music.md): the staff, its clef, and its notes,
   drawn with the colors of a room (music-room.mjs). A tone's place is worked out from its letter alone, and each note
   says in the markup which tone it stands for, so that the gate can hold the picture to the pitch that is heard. The
   stems follow the rule of the book: up below the middle line, down above it, and on it with the note that follows. */
import { TUNE } from "./music-room.mjs";

export const STEP = (n) => "CDEFGAB".indexOf(n[0]) + 7 * n[1] - 30;            // 0 on the bottom line, which is E
/* Which way the stem of the tune's note `i` goes. */
export const upAt = (i) => { for (let j = i; j < 32; j++) { const s = STEP(TUNE[j][0]); if (s !== 4) return s < 4; } return true; };

export function written({ r1, v, p, l, o, g }) {
  const NAMES = ["D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5"];
  /* One staff: its bottom line at y, and `h` for half a space. */
  const LINES = (y, h, w, x0 = 372, x1 = 888) => l("ink", w, [0, 2, 4, 6, 8].map((i) => `M${x0} ${y - i * h}H${x1}`).join(""));
  /* The clef, whose curl goes around the line of G. Its own shape, by strokes, in half spaces of 22. */
  const CLEF = (x, y, h) => g(`translate(${x} ${r1(y - 2 * h)}) scale(${r1((h / 22) * 1000) / 1000})`, `${l("ink", 9, "M8 17C-19 18-22-29 5-33C43-37 50 36 6 41C-42 45-61-9-34-50C-13-80 21-100 19-133C17-156 0-154-5-132C-11-102 3-22 13 52C18 86-6 98-20 82")}${o("ink", -14, 78, 12)}`);
  /* What stands for a tone says so: the tone, its height, the bottom line, and half a space, for the gate. */
  const TONE = (n, y0, h, s) => `<g data-tone="${n} ${r1(y0 - STEP(n) * h)} ${y0} ${h}">${s}</g>`;
  /* A note at x, for a tone, on a staff. */
  const HEAD = (x, y, h, c, open) => { const a = h * 1.17, b = h * 0.86; return open ? `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a - h * 0.13)}" ry="${r1(b - h * 0.13)}" transform="rotate(-20 ${r1(x)} ${r1(y)})" fill="none" stroke="${v(c)}" stroke-width="${r1(h * 0.27)}"/>` : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" transform="rotate(-20 ${r1(x)} ${r1(y)})" fill="${v(c)}"/>`; };
  const STEM = (x, y, h, up, c = "ink", w = h * 0.24, len = 7) => l(c, r1(w), up ? `M${r1(x + h * 1.12)} ${r1(y - h * 0.3)}V${r1(y - len * h)}` : `M${r1(x - h * 1.12)} ${r1(y + h * 0.3)}V${r1(y + len * h)}`);
  const HOOK = (x, y, h, c = "ink") => { const X = x + h * 1.12, Y = y - 7 * h; return p(c, `M${r1(X)} ${r1(Y)}C${r1(X + h * 0.1)} ${r1(Y + h * 1.7)} ${r1(X + h * 1.9)} ${r1(Y + h * 1.9)} ${r1(X + h * 1.35)} ${r1(Y + h * 4.3)}C${r1(X + h * 1.35)} ${r1(Y + h * 2.7)} ${r1(X + h * 0.5)} ${r1(Y + h * 2.2)} ${r1(X - h * 0.05)} ${r1(Y + h * 1.9)}Z`); };
  const NOTE = (x, n, y0, h, up, c = "ink", kind = "quarter") => { const y = y0 - STEP(n) * h; return TONE(n, y0, h, `${STEM(x, y, h, up, "ink")}${kind === "eighth" ? HOOK(x, y, h) : ""}${HEAD(x, y, h, c, kind === "half")}`); };
  return { NAMES, LINES, CLEF, TONE, HEAD, STEM, HOOK, NOTE };
}
