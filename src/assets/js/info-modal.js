/* Info modal: the help behind "How it works" in the More menu of the
   typing test, on the home page and the practice page.
   window.openInfoModal('practice') */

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
  practice: {
    title: "How the test works",
    body: `
      <ul class="info-modal__list">
        <li><strong>Start typing</strong> and the clock starts with your first key. The first test is 30 seconds; after that, the page opens on the test you chose last.</li>
        <li><strong>The bar above the text</strong> chooses the test: time, words, quote, zen or adaptive, then its length (or a number of your own), punctuation and numbers, and the word list. Your choice goes into the address, so you can bookmark it or send it to someone.</li>
        <li><strong>Its buttons</strong> restart the test and open More: pause, end the test, auto-advance, tape, search, typing settings, this help, and a note to me.</li>
        <li><strong>While you type</strong>, the bar steps aside and only the time or the words left show above the text; move the mouse to bring the bar back. Speed and accuracy can show too, if you turn them on in <a href="/settings/">Settings</a>. Correct letters change color and mistakes are underlined.</li>
        <li><strong>When a test ends</strong>, the results card takes the text's place: your speed, accuracy and time, a chart of the run, and the next thing (<strong>Next test</strong>, or <strong>Next quote</strong>, <strong>Drill again</strong> and the like, on Enter), <strong>Repeat</strong>, <strong>Practice my mistakes</strong> and <strong>Share</strong>. <strong>Details</strong> below holds the rest. Turn on <strong>Auto-advance</strong> in More and the card is skipped: the next test loads in its place, with one line about the run you just finished.</li>
        <li>Every test you finish is saved to your profile in this browser, and your <a href="/stats/">stats page</a> shows how you are doing. Lessons, drills and the library are in the navigation at the top of the page.</li>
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
  practice: {
    title: "How the test works",
    body: `
      <ul class="info-modal__list">
        <li><strong>Tap the text</strong> to bring up your keyboard; the clock starts with your first key. The first test is 30 seconds; after that, the page opens on the test you chose last.</li>
        <li><strong>The button that names the test</strong>, such as "Time · 30 s", opens the choices: time, words, quote, zen or adaptive, the length or a number of your own, punctuation and numbers, and the word list. On a phone it is at the top of the screen, beside the mark; on a tablet, above the text.</li>
        <li><strong>The buttons beside it</strong> restart the test and open More, which holds the rest: pausing and ending the test, search, typing settings, this help and a note to me among them.</li>
        <li><strong>While you type</strong>, only the time or the words left show above the text, with a button to end the test. Speed and accuracy can show too, if you turn them on in <a href="/settings/">Settings</a>.</li>
        <li><strong>When a test ends</strong>, the results card takes the text's place, with what to do next. Your <a href="/stats/">stats page</a> shows how you are doing.</li>
      </ul>
      <p class="info-modal__shortcut-row">
        Tap the text to start · tap <strong>Restart</strong> (the circular arrow) to try again · Practice, Learn, Library and You are along the bottom of the screen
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
  const t = TOPICS[topic] || TOPICS.practice;
  const el = build();
  el.querySelector("#info-modal-title").textContent = t.title;
  el.querySelector("#info-modal-body").innerHTML = t.body;
  if (!el.open) el.showModal();
};
