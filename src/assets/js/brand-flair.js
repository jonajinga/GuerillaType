/* Brand-flair tooltips. Footer-only now: the gorilla mark in the
   footer gets a random greeting on hover, mixed with primate jokes
   for a touch of personality. The header mark + wordmark are left
   bare since their tooltips were redundant with the brand text right
   next to them. The footer wordmark is also bare to keep that
   wordmark unambiguous. */

const TIPPY_CDN = "/assets/vendor/tippy-6.3.7/tippy.js";

const GREETINGS = [
  "Hi",
  "Hello",
  "Hey",
  "Greetings",
  "Howdy",
  "Hiya",
  "What's up",
  "Yo",
  "Morning",
  "Afternoon",
  "Evening",
  "How's it going",
  "How are you",
  "Alright",
  "Good to see you",
  "Long time no see",
  "What's happening",
  "What's new",
  "Sup",
  "Whazzup",
  "How's things",
  "How've you been",
  "Look who it is",
  "Top of the morning",
  "G'day",
  "Cheers",
  "Welcome",
  "Good day",
  "Stay safe",
  "Peace",
  "Ahoy",
  "What's the word",
  "What's the good word",
  "How's tricks",
  "Howdy-do",
  "Morning folks",
  "Right on",
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/* Set up when the page is idle, or the moment someone points at,
   focuses or touches the gorilla, whichever comes first: loading the
   tooltip library as every page opened cost phones time for a
   greeting few people see (31 October 2026). */
let started = false;
async function init(trigger) {
  if (started) return;
  started = true;
  // Footer mark only. The header mark + wordmark and the footer
  // wordmark are intentionally NOT decorated; their text labels are
  // already self-evident.
  /* A page can refuse third-party scripts outright with
     `noThirdPartyScripts: true` in its front matter, which base.njk
     turns into data-no-third-party on <body>. /r/ does: its URL
     fragment holds what somebody typed, anything that executes in that
     document can read it, and a greeting on the footer gorilla is not
     worth an exception to that. */
  try { if (document.body && document.body.dataset.noThirdParty) return; } catch {}
  const marks = Array.from(document.querySelectorAll("[data-brand-emoji]"))
    .filter((el) => !!el.closest(".site-footer"));
  if (!marks.length) return;
  let tippy;
  try {
    const mod = await import(/* @vite-ignore */ TIPPY_CDN);
    tippy = mod.default || mod.tippy || mod;
  } catch (err) {
    console.warn("[brand-flair] Tippy load failed; skipping flair.", err);
    return;
  }
  // Mobile: place tooltip above the icon (footer mark sits at the
   // left edge of a phone column, so a right-placed tooltip overflows
   // and gets clipped). Tighter maxWidth + viewport-overflow padding
   // ensures the bubble always wraps inside the visible width. Touch:
   // true so a regular tap pops the greeting (the previous "hold 400ms"
   // setting felt broken to users who just tapped the icon).
  const isMobile =
    typeof window.matchMedia === "function" &&
    (window.matchMedia("(max-width: 640px)").matches ||
     window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  marks.forEach((mark) => {
    tippy(mark, {
      allowHTML: true,
      arrow: true,
      theme: "guerilla",
      delay: [60, 60],
      duration: [150, 130],
      placement: isMobile ? "top" : "right",
      offset: [0, 10],
      interactive: false,
      appendTo: () => document.body,
      trigger: "mouseenter focus",
      maxWidth: isMobile ? Math.min(220, Math.floor(window.innerWidth - 24)) : 320,
      touch: true,
      hideOnClick: true,
      popperOptions: {
        modifiers: [
          { name: "preventOverflow", options: { padding: 12, boundary: "clippingParents" } },
          { name: "flip", options: { padding: 12 } },
        ],
      },
      content: pick(GREETINGS),
      onShow(instance) {
        instance.setContent(pick(GREETINGS));
      },
    });
  });
  // Built after the pointer arrived, so its mouseenter was missed.
  if (trigger && trigger._tippy) {
    try { if (trigger.matches(":hover") || trigger.contains(document.activeElement)) trigger._tippy.show(); } catch {}
  }
}

{
  const marks = Array.from(document.querySelectorAll("[data-brand-emoji]")).filter((el) => !!el.closest(".site-footer"));
  for (const mark of marks) {
    const go = () => init(mark);
    mark.addEventListener("pointerenter", go, { once: true, passive: true });
    mark.addEventListener("focusin", go, { once: true });
    mark.addEventListener("touchstart", go, { once: true, passive: true });
  }
  if (marks.length) {
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => init(null), { timeout: 5000 }) : setTimeout(() => init(null), 2000));
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
  }
}
