/* A line of running text in a game, typed as a test is (the owner, December
   25, 2026): Star by Star, World by World, Coming to Light, and Fireworks.

   A wrong key is typed, and the typing goes on; Backspace goes back; and a
   letter too many or too few spoils only its own word, since the line is read
   by the test's own class (engine/word-line.js). The person's own settings
   hold, by the names and meanings they have in Settings (`howNow`, below):
   Stop on error, Backspace, Lock words typed right, Delete on error, and
   Strict matching. With the cursor held at each letter, or the wrong key
   erased, or strict matching, keys are read one place at a time, as in the
   engine (engine/typing-engine.js, lineUp).

   runningLine(text, how, same) -> a line:
     cursor, done         where it stands; is it typed to its end
     key(ch)              { res, at, kind, moved } or { res: "ignore" }
                          res   "ok" or "bad"
                          at    the place the key was compared with
                          kind  engine/word-line.js, or "key" and "space"
                          re    keys judged wrong before that were right
                                after all, once the space came
     back(whole)          Backspace, or a word of it: did anything change?
     clean(i)             is the word that ends before place i right?
     wordAt(i)            which word place i is in, a space the one before it
     look(i)              how place i is shown: "", "done", "wrong"; the
                          cursor's own, "wrong" while it waits at a wrong
                          key or letters too many are held there
     credit()             the letters of whole right words, with their
                          spaces, and the right start of the word in hand

   how: { stop: "off" | "word" | "letter", back: "off" | "on" | "max",
          lock, erase: "off" | "letter" | ..., strict, whole }
   `whole`: the line does not end while a mistake stands in it.

   Pure: no page. */
import { WordLine } from "../engine/word-line.js";
import { typesLetter } from "./letters.js";

/* The cursor waits at a wrong key and never goes back: how these games were
   typed before, and how a game among several people still is. */
export const HELD = Object.freeze({ stop: "letter", back: "max" });
/* A day's round, the same for everyone: a word waits until it is right, so a
   line ends when it is right, whatever the person's own settings are. */
export const DAY = Object.freeze({ stop: "word", whole: true });
/* The settings as a round's log carries them to the account service, and read
   back: nothing but the choices there are. */
export function howFrom(raw) {
  const h = raw && typeof raw === "object" ? raw : {}, one = (v, list) => (list.includes(v) ? v : "off");
  return { stop: one(h.stop, ["word", "letter"]), back: one(h.back, ["on", "max"]), lock: h.lock === true, erase: one(h.erase, ["letter", "letterBefore", "letterHard", "word", "wordHard"]), strict: h.strict === true };
}

/* The person's settings, from the profile's test (profiles.js, testConfig). */
export const howOf = (c = {}) => ({ stop: c.stopOnError || "off", back: c.confidenceMode || "off", lock: !!c.lockCorrectWords, erase: c.deleteOnError || "off", strict: !!c.strictMatching });

export function runningLine(text, how = {}, same = typesLetter) {
  const arr = [...text], n = arr.length, { stop = "off", back = "off", lock = false, erase = "off", strict = false, whole = false } = how;
  const wl = stop !== "letter" && erase === "off" && !strict ? new WordLine(arr, same) : null;
  /* One place at a time: what stands at each place, right or wrong. */
  const typed = [];
  let at0 = 0;
  /* Wrong keys that left nothing standing: the cursor waited, or the key was
     erased. Backspace takes those out first, and no right letter. */
  let owed = 0, stuck = false;
  const cursor = () => (wl ? wl.cursor : at0);
  const held = () => (wl ? wl.held() : []);
  const start = (i) => { while (i > 0 && arr[i - 1] !== " ") i--; return i; };
  const clean = (i) => {
    if (wl) return wl.clean(i);
    for (let k = i - 1; k >= 0 && arr[k] !== " "; k--) if (!typed[k] || !typed[k].ok) return false;
    return true;
  };
  const spelled = () => { const c = cursor(); return (c >= n || arr[c] === " ") && clean(c); };
  const isDone = () => cursor() >= n && !(whole && !clean(n));

  /* Delete on error: the wrong key goes, and what the setting takes with it. */
  function eraseAt(at) {
    const byWord = erase === "word" || erase === "wordHard", hard = erase === "letterHard" || erase === "wordHard";
    let to = at;
    if (byWord) to = start(at);
    else if ((erase === "letterBefore" || hard) && at > 0 && arr[at - 1] !== " ") to = at - 1;
    if (hard && at > 0 && arr[at - 1] === " " && back === "off" && !(lock && clean(at - 1))) to = at - 1;
    typed.length = Math.min(typed.length, to); at0 = to;
  }
  function plain(ch) {
    const at = at0, ok = same(ch, arr[at]);
    if (ok || stop !== "letter") { typed[at] = { ch, ok }; at0++; }
    owed = ok || (stop !== "letter" && erase === "off") ? 0 : owed + 1; stuck = !ok && stop === "letter" && erase === "off";
    if (!ok && erase !== "off") eraseAt(at);
    return { res: ok ? "ok" : "bad", at, kind: ok && arr[at] === " " ? "space" : "key", re: 0 };
  }

  return {
    text, arr,
    get cursor() { return cursor(); },
    get done() { return isDone(); },
    clean,
    key(ch) {
      const c = cursor();
      if (c >= n) return { res: "ignore" };
      /* A hand that has typed a full stop goes on to the space. */
      if (ch === " " && c === 0 && arr[0] !== " " && !held().length) return { res: "ignore" };
      /* Stop on error, Each word: the space that would leave a word with a
         mistake in it does nothing. */
      if (stop === "word" && ch === " " && c > start(c) && !spelled()) return { res: "ignore" };
      if (!wl) return plain(ch);
      const right = wl.right, r = wl.key(ch);
      return { res: r.ok ? "ok" : "bad", at: r.at, kind: r.kind, re: wl.right - right - (r.ok ? 1 : 0) };
    },
    back(wide = false) {
      const c = cursor(), extra = held().length > 0;
      if (owed) { stuck = false; owed = wide ? 0 : owed - 1; if (!wide || back === "max") return true; }
      if (back === "max" || (c === 0 && !extra)) return false;
      if (!extra && arr[c - 1] === " " && (back === "on" || (lock && clean(c - 1)))) return false;
      if (wl) { wl.back(wide); return true; }
      if (!wide) at0--;
      else { while (at0 > 0 && arr[at0 - 1] === " ") at0--; at0 = start(at0); }
      typed.length = Math.min(typed.length, at0);
      return true;
    },
    wordAt(i) { let k = 0; for (let j = 0; j < i; j++) if (arr[j] === " ") k++; return k; },
    look(i) {
      const c = cursor();
      if (i === c) return held().length || stuck ? "wrong" : "";
      if (i > c) return "";
      const x = wl ? wl.typed[i] : typed[i];
      return x && x.ok ? "done" : "wrong";
    },
    credit() {
      const c = cursor();
      let sum = 0, from = 0;
      for (let i = 0; i <= c; i++) {
        if (i < c && arr[i] !== " ") continue;
        if (i < c) { if (clean(i)) sum += i - from + (this.look(i) === "done" ? 1 : 0); from = i + 1; continue; }
        if (isDone()) { if (clean(i)) sum += i - from; } else for (let k = from; k < c && this.look(k) === "done"; k++) sum++;
      }
      return sum;
    },
  };
}
