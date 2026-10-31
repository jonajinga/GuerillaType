/* Info modal: the help behind "How does this work?" on the home page
   and the practice page. window.openInfoModal('home' | 'practice') */

/* Touch-device detection. Mobile users can't press Tab / Esc / Shift,
   so the keyboard-shortcut row is meaningless. Swap it for tap-based
   guidance. Same predicate as the rest of the site -- coarse pointer
   OR <=767px viewport. */
function isTouchDevice() {
  if (typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(max-width: 767px)").matches ||
         window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

const TOPICS_DESKTOP = {
  home: {
    title: "How to start typing",
    body: `
      <ul class="info-modal__list">
        <li>The card on the right is a <strong>15-second sprint</strong>: words scroll past a cursor that stays still. Click it and start typing; the clock starts with your first key.</li>
        <li>Your time left, speed and accuracy sit at the top of the card. When the time is up, the card shows your numbers and offers what to do next: another sprint, a longer one, one without a clock, a 30-second test, or today's quote.</li>
        <li>The two buttons beside the card open the same sprint on the practice page, or today's quote.</li>
        <li>For everything else, the four buttons at the top of the page open lists of places: Practice for games and your own texts, Learn for lessons, drills and challenges, Library for books, quotes, poems and word lists, and You for your stats and settings.</li>
        <li>Every test you finish is saved to your profile in this browser, and your <a href="/stats/">stats page</a> shows how you are doing.</li>
      </ul>
      <p class="info-modal__shortcut-row">
        <kbd>Tab</kbd> then <kbd>Enter</kbd> restarts ·
        <kbd>Esc</kbd> ends the test ·
        <kbd>Ctrl</kbd>+<kbd>K</kbd> searches ·
        <kbd>Shift</kbd>+<kbd>?</kbd> lists every shortcut
      </p>`,
  },
  practice: {
    title: "The practice page",
    body: `
      <ul class="info-modal__list">
        <li><strong>Choose what to type</strong> from Practice, Learn and Library at the top of the page. The kind of test and its length are in the bar above the text.</li>
        <li><strong>The bar</strong> under the header shows your speed, your accuracy, and the time left or how far you have come. Its buttons restart, pause and end the test, open this help, and send me a note.</li>
        <li><strong>Pause</strong> stops the clock only when you press it. Clicking away from the text pauses nothing; your next key brings you back.</li>
        <li><strong>As you type</strong>, correct letters change color and mistakes are underlined. Typing sounds can be turned on in <a href="/settings/">Settings</a>.</li>
        <li><strong>When a test ends</strong>, the results card shows your speed, accuracy and time, a chart of the run, and what to do next: <strong>Next test</strong> (or Enter), <strong>Repeat</strong>, <strong>Practice my mistakes</strong> and <strong>Share</strong>. <strong>Details</strong> below holds the rest: the keys that slowed you down, each word's speed, tags and a replay. Turn on <strong>Auto</strong> in the bar and the card is skipped: the next test, lesson or page loads in its place, with one line about the run you just finished.</li>
      </ul>
      <p class="info-modal__shortcut-row">
        <kbd>Tab</kbd> then <kbd>Enter</kbd> restarts ·
        <kbd>Esc</kbd> ends the test ·
        <kbd>Ctrl</kbd>+<kbd>K</kbd> searches ·
        <kbd>Shift</kbd>+<kbd>?</kbd> lists every shortcut
      </p>`,
  },
};

const TOPICS_MOBILE = {
  home: {
    title: "How to start typing",
    body: `
      <ul class="info-modal__list">
        <li>The card on this page is a <strong>15-second sprint</strong>. Tap it and your keyboard comes up; the clock starts with your first key, and the words scroll past a cursor that stays still.</li>
        <li>Your time left, speed and accuracy sit at the top of the card. When the time is up, the card shows your numbers and what to do next.</li>
        <li>The two buttons above the card open the same sprint on the practice page, or today's quote.</li>
        <li>For everything else, use Practice, Learn, Library and You. On a phone held upright they are along the bottom of the screen, with Menu beside them for everything in one list; on a wider screen they are at the top.</li>
        <li>Your <a href="/stats/">stats page</a> shows how you are doing.</li>
      </ul>
      <p class="info-modal__shortcut-row">
        Tap the text to start · tap <strong>Restart</strong> to try again
      </p>`,
  },
  practice: {
    title: "The practice page",
    body: `
      <ul class="info-modal__list">
        <li><strong>Choose what to type</strong> from Practice, Learn and Library. On a phone turned sideways they are in Menu, at the top right.</li>
        <li><strong>The bar</strong> under the header shows your speed, your accuracy, and the time left or how far you have come, with buttons to restart, pause and end the test. On a phone the help and the note form are left out of it so that it fits on one line; you can write to me from Contact, at the foot of every page.</li>
        <li><strong>Tap the text</strong> to bring up your keyboard. Correct letters change color and mistakes are underlined. Typing sounds can be turned on in <a href="/settings/">Settings</a>.</li>
        <li><strong>Pause</strong> stops the clock only when you tap it. Tapping away from the text pauses nothing; your next tap brings you back.</li>
        <li><strong>When a test ends</strong>, a card shows your speed, accuracy and weak keys, and what to do next. Auto-advance can be turned on for each kind of practice in <a href="/settings/">Settings</a>; on a phone the card still shows, so that you can tap to go on, unless you tell Settings that this device has a keyboard.</li>
      </ul>
      <p class="info-modal__shortcut-row">
        Tap the text to start · tap <strong>Restart</strong> (the circular arrow) to try again · choose another kind of practice from Practice, Learn or Library
      </p>`,
  },
};

const TOPICS = isTouchDevice() ? TOPICS_MOBILE : TOPICS_DESKTOP;

function build() {
  let el = document.getElementById("info-modal");
  if (el) return el;
  el = document.createElement("dialog");
  el.id = "info-modal";
  el.className = "info-modal";
  el.setAttribute("aria-labelledby", "info-modal-title");
  el.innerHTML = `
    <div class="info-modal__head">
      <h2 class="info-modal__title" id="info-modal-title">Information</h2>
      <button type="button" class="info-modal__close" aria-label="Close">×</button>
    </div>
    <div class="info-modal__body" id="info-modal-body"></div>
  `;
  document.body.appendChild(el);
  el.querySelector(".info-modal__close").addEventListener("click", () => el.close());
  el.addEventListener("click", (e) => { if (e.target === el) el.close(); });
  return el;
}

window.openInfoModal = function (topic) {
  const t = TOPICS[topic] || TOPICS.home;
  const el = build();
  el.querySelector("#info-modal-title").textContent = t.title;
  el.querySelector("#info-modal-body").innerHTML = t.body;
  if (!el.open) el.showModal();
};
