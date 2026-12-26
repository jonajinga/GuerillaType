/* Echo (plans/young-children.md): pressing keys in an order, one finger after
   another. Each frog has a key and a note. The place plays a tune, the child
   plays it back, and a lily opens. No clock: the tune waits, and comes again
   by itself. A wrong key only brings the tune back, a little slower. */

/* The four keys with a frog, and each frog's note. */
const NOTES = { KeyD: 0, KeyF: 2, KeyJ: 3, KeyK: 5 };
const TUNES = [["KeyF", "KeyJ"], ["KeyJ", "KeyF", "KeyJ"], ["KeyD", "KeyF", "KeyJ", "KeyK"], ["KeyF", "KeyD", "KeyK", "KeyJ"], ["KeyD", "KeyK", "KeyF", "KeyJ"]];
const QUICK = 650, SLOW = 850, IDLE = 8000;
/* The light sets off this long before a frog sings, so that it is there. */
const LEAD = 300;

const CSS = `.fkl-echo .fkl-frog.is-on .fkp-on{opacity:1}
.fkl-echo .fkp-b.is-open .fkl-bud{display:none}
@media (prefers-reduced-motion:no-preference){.fkl-echo .fkl-frog .fkp-on{transition-duration:var(--t-fast)}}`;

export function start(ctx) {
  const svg = ctx.scene.querySelector("svg"), find = (s) => ctx.scene.querySelector(s);
  const frogOf = (code) => find(`.fkl-frog[data-code="${code}"]`);
  const style = document.createElement("style");
  style.textContent = CSS;
  ctx.stage.append(style);

  let tune = 0, at = 0, pace = QUICK, phase = "listen", light = null;
  let timers = [];
  const quiet = new Map();
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  const sit = (el) => { light = el.querySelector(".fkl-perch"); ctx.flyTo(light); };
  /* The light is fixed to the window, so it follows when the window changes. */
  const follow = () => { if (light) ctx.flyTo(light); };
  addEventListener("resize", follow);
  addEventListener("scroll", follow, { passive: true });

  /* A frog sings: its brass shows, it hops (not with motion off), and its note sounds. */
  function sing(code, long = 420) {
    const frog = frogOf(code), body = frog.querySelector(".fkp-frog");
    clearTimeout(quiet.get(code));
    frog.classList.add("is-on");
    if (!ctx.still()) body.classList.add("is-glad");
    ctx.note(NOTES[code]);
    quiet.set(code, long ? setTimeout(() => { frog.classList.remove("is-on"); body.classList.remove("is-glad"); }, long) : 0);
  }

  /* The tune's keys, for a screen reader. */
  function tell() {
    const [a, b, c, d] = TUNES[tune].map((code) => ctx.big(ctx.keys[code]));
    ctx.ask("");
    ctx.ask(d ? `${a}, ${b}, ${c}, ${d}.` : c ? `${a}, ${b}, ${c}.` : `${a}, ${b}.`);
  }

  /* The place plays the tune. */
  function play(wait = 0) {
    clear();
    phase = "listen";
    at = 0;
    tell();
    TUNES[tune].forEach((code, i) => {
      later(() => sit(frogOf(code)), wait + i * pace);
      later(() => sing(code), wait + LEAD + i * pace);
    });
    later(turn, wait + LEAD + TUNES[tune].length * pace);
  }
  /* The child plays it back. */
  function turn() {
    phase = "play";
    at = 0;
    sit(frogOf(TUNES[tune][0]));
    later(play, IDLE);
  }

  function press(ch) {
    /* While the place is playing or resting, nothing is judged. */
    if (phase !== "play") return;
    clear();
    const code = TUNES[tune][at];
    if (ch.toLowerCase() !== ctx.keys[code].toLowerCase()) {
      phase = "listen";
      pace = SLOW;
      later(play, 900);
      return;
    }
    sing(code);
    at++;
    if (at < TUNES[tune].length) {
      const next = TUNES[tune][at];
      later(() => sit(frogOf(next)), 250);
      later(play, IDLE);
      return;
    }
    phase = "rest";
    later(open, 600);
    later(() => {
      tune++;
      pace = QUICK;
      if (tune < TUNES.length) play(); else end();
    }, 2100);
  }

  function open() {
    const lily = find(`.fkl-lily[data-at="${tune}"]`);
    lily.querySelector(".fkp-b").classList.add("is-open");
    svg.style.setProperty("--lit", (tune + 1) / TUNES.length);
    sit(lily);
  }

  /* All four sing together twice, and stay lit: the place is finished. */
  function end() {
    phase = "done";
    light = null;
    ctx.flyHide();
    ctx.ask("");
    svg.classList.add("is-done");
    const together = (long) => Object.keys(NOTES).forEach((code) => sing(code, long));
    together(500);
    later(() => together(0), 1200);
    later(() => ctx.done(), 2400);
  }

  ctx.say("Listen. Then play it back.");
  play(2200);

  return {
    key(ch, event) { if (!event || !event.repeat) press(ch); },
    hear() { if (phase === "play" || phase === "listen") play(); },
    stop() {
      clear();
      quiet.forEach(clearTimeout);
      phase = "done";
      light = null;
      removeEventListener("resize", follow);
      removeEventListener("scroll", follow);
      style.remove();
      ctx.flyHide();
      ctx.ask("");
    },
  };
}
