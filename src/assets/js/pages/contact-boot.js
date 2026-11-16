/* The contact page's form (src/contact.njk): one form for everything a
   visitor might send. The CSS shows only the chosen choice's fields; this
   script does what CSS cannot:

   - the fields in view are required, and the hidden ones are disabled,
     so they are neither checked nor sent;
   - the subject line names the choice, so the owner can filter mail;
   - the choice lives in the address (?about=type&kind=quote), so a link
     can open the form at the right place, and the old contribute forms'
     addresses redirect here (src/_redirects);
   - the page and the browser are offered for a problem report, and the
     test for test feedback (the practice page passes it as ?test=);
   - choosing a type with a click, a tap, Enter or Space moves the
     cursor to that type's first field, and brings the fields into view
     on a small screen (the owner's request of 1 November 2026). The
     arrow keys only move between the types, as a radio group should,
     so a keyboard user can look through them without being carried off;
   - a question shows the three parts of the guide most like it;
   - a problem, an idea, test feedback, something to type or a game shows
     up to five published posts like it (release 50; plans/boards.md,
     50.1 to 50.3 A), matched here against the build's copy of the board,
     so nothing typed leaves the browser before Send (50.2 A). Each opens
     its post, which keeps the draft in this tab until the person comes
     back; in the build with accounts, signed in, each post still open to
     votes has Vote;
   - the form is sent in place and the answer appears on this page.

   Release 46 (plans/board.md and plans/boards.md, "Release 46"): the
   message goes to the account service (messages/api.js), which keeps
   it for its sender and the owner. The page then says Sent, gives the
   reference, and offers Open the message and, signed out, Copy private
   link (46.1); this browser keeps the message's key. When the service
   cannot be reached, is not there yet or fails, the message goes to the
   old form service instead, as before, until the owner retires it. The
   spam challenge is Cloudflare Turnstile, loaded once a topic is
   chosen, and only when the build has its site key (46.7). */

import * as msgs from "../messages/api.js";
import { TOPICS } from "../messages/fields.js";
import { STATUSES, VOTES_CLOSED, similarPosts } from "../board/fields.js";
import { signedInAccount } from "../sync/keep-marks.js";

const form = document.getElementById("contact-form");
if (form) {
  const ENDPOINT = form.getAttribute("action");
  const status = document.getElementById("contact-status");
  const subjectEl = form.querySelector("[data-subject]");
  const kindField = form.querySelector("[data-kind-field]");
  const kindSelect = form.querySelector("#c-kind");
  const SUBJECTS = {
    problem: "Problem report", idea: "Idea", test: "Test feedback", game: "Game idea",
    review: "Review", thanks: "Thank-you note", question: "Question", other: "Message",
  };
  const KIND_NAMES = { quote: "quote", poem: "poem", idiom: "idiom", parable: "parable", story: "short story", speech: "speech", play: "play", book: "book", drill: "drill" };
  const params = new URLSearchParams(location.search);

  /* ---- The spam challenge (46.7) ----
     Cloudflare Turnstile, drawn only for someone it is unsure of
     ("interaction-only"). Loaded once a topic is chosen, so a visitor who
     only looks never loads it, and only when the build has a site key. */
  const SITE_KEY = form.dataset.turnstile || "";
  let tsToken = "", tsWidget = null, tsLoading = null;
  function loadChallenge() {
    if (!SITE_KEY) return Promise.resolve();
    if (tsLoading) return tsLoading;
    tsLoading = new Promise((resolve) => {
      window.gtTurnstileReady = () => {
        try {
          tsWidget = window.turnstile.render("#contact-challenge", {
            sitekey: SITE_KEY,
            appearance: "interaction-only",
            callback: (t) => { tsToken = t; },
            "expired-callback": () => { tsToken = ""; },
            "error-callback": () => { tsToken = ""; },
          });
        } catch {}
        resolve();
      };
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=gtTurnstileReady";
      s.async = true;
      s.onerror = () => resolve();
      document.head.append(s);
    });
    return tsLoading;
  }
  /* The token, waiting up to ten seconds for the check to finish. */
  async function challengeToken() {
    if (!SITE_KEY) return "";
    await loadChallenge();
    for (let i = 0; i < 40 && !tsToken; i++) await new Promise((r) => setTimeout(r, 250));
    return tsToken;
  }
  function resetChallenge() {
    tsToken = "";
    try { if (tsWidget != null) window.turnstile.reset(tsWidget); } catch {}
  }

  const choice = () => (form.querySelector('input[name="about"]:checked') || {}).value || "";

  /* Which elements are in view for the current choice and kind. */
  function visible(el) {
    const group = el.closest("[data-for]");
    if (group && group.dataset.for !== choice()) return false;
    const kind = el.closest("[data-kind]");
    if (kind && kind.dataset.kind !== kindSelect.value) return false;
    const check = el.closest("[data-kind-check]");
    if (check && !check.dataset.kindCheck.split(" ").includes(kindSelect.value)) return false;
    return true;
  }

  function sync() {
    const c = choice();
    form.classList.toggle("contact--chosen", !!c);
    for (const el of form.querySelectorAll("[data-for] input, [data-for] textarea, [data-for] select")) {
      const on = !!c && visible(el);
      el.disabled = !on;
      if (el.hasAttribute("data-required")) el.required = on;
    }
    const kind = c === "type" ? KIND_NAMES[kindSelect.value] : "";
    subjectEl.value = "[GuerillaType] " + (c === "type" ? `Suggestion: ${kind}` : SUBJECTS[c] || "Message");
    kindField.value = c === "type" ? kind : c;
    const q = new URLSearchParams(location.search);
    if (c) q.set("about", c); else q.delete("about");
    if (c === "type") q.set("kind", kindSelect.value); else q.delete("kind");
    const next = q.toString();
    history.replaceState(null, "", location.pathname + (next ? "?" + next : ""));
    if (c) loadChallenge();
  }

  /* ---- The choice from the address, and what can be filled in ---- */
  const about = params.get("about");
  if (about) {
    const radio = form.querySelector(`input[name="about"][value="${CSS.escape(about)}"]`);
    if (radio) radio.checked = true;
  }
  /* The topics sit under two titles that open in place (src/contact.njk);
     the group of the choice made is open. */
  const openGroupOf = (el) => { const d = el && el.closest("details"); if (d) d.open = true; };
  openGroupOf(form.querySelector('input[name="about"]:checked'));
  if (params.get("kind") && KIND_NAMES[params.get("kind")]) kindSelect.value = params.get("kind");

  const fill = (name, value) => { const el = form.querySelector(`[data-fill="${name}"]`); if (el && value && !el.value) el.value = value; };
  let from = params.get("page") || "";
  if (!from && document.referrer) {
    try { const r = new URL(document.referrer); if (r.origin === location.origin && r.pathname !== location.pathname) from = r.pathname + r.search; } catch {}
  }
  fill("page", from);
  fill("browser", [navigator.userAgentData && navigator.userAgentData.platform, navigator.userAgent].filter(Boolean).join(" · ").slice(0, 300));
  fill("test", (params.get("test") || "").slice(0, 400));

  form.addEventListener("change", (e) => {
    if (e.target.name === "about" || e.target === kindSelect) sync();
  });
  sync();

  /* The first field of the chosen type, for the cursor. */
  const firstField = () => {
    const c = choice();
    if (!c) return null;
    const group = form.querySelector(`[data-for="${CSS.escape(c)}"]`);
    return group && [...group.querySelectorAll("input, textarea, select")].find((el) => !el.disabled && el.type !== "hidden" && el.offsetParent !== null);
  };
  const reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* Move the cursor to the chosen type's first field. The fields are
     scrolled up only when their top is not already in the upper half of
     the window, so on a large screen the types stay where they were. */
  function goToFields() {
    const first = firstField();
    if (!first) return;
    first.focus({ preventScroll: true });
    const group = first.closest("[data-for]");
    const header = document.querySelector(".site-header");
    const top = group.getBoundingClientRect().top;
    const floor = header ? header.getBoundingClientRect().bottom : 0;
    if (top < floor || top > floor + (window.innerHeight - floor) / 2) {
      group.scrollIntoView({ block: "start", behavior: reduceMotion() ? "auto" : "smooth" });
    }
  }

  /* A click or a tap on a type goes to its fields, and so do Enter and
     Space; the arrow keys do not. A pointer and an arrow key both reach
     the radio as a click, so the pointer is noted first. The two keys
     are handled here: Enter would otherwise send the form, and Space on
     the type already chosen sends no click at all. */
  const choices = form.querySelector(".contact__choices");
  let go = false;
  choices.addEventListener("pointerdown", () => { go = true; });
  choices.addEventListener("keydown", (e) => {
    const radio = e.target.closest('input[name="about"]');
    go = false;
    if (!radio || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if (!radio.checked) { radio.checked = true; sync(); }
    goToFields();
  });
  choices.addEventListener("click", (e) => {
    if (!e.target.closest('input[name="about"]')) return;
    const wanted = go;
    go = false;
    if (!wanted) return;
    sync();
    goToFields();
  });

  // Arriving with a choice in the address: start at its first field.
  if (about && choice()) {
    const first = firstField();
    if (first && !first.value) first.focus({ preventScroll: true });
  }

  /* ---- A question: the parts of the guide most like it ---- */
  const faq = (() => { try { return JSON.parse(document.getElementById("c-faq-index").textContent); } catch { return []; } })();
  const faqBox = document.getElementById("c-faq");
  const faqList = document.getElementById("c-faq-list");
  const STOP = new Set("a an and are as at be by can do does for from how i if in is it my no not of on or the this to what when where which who why will with you your".split(" "));
  const words = (s) => String(s || "").toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => w.length > 2 && !STOP.has(w)) || [];
  let faqTimer = null;
  document.getElementById("c-question").addEventListener("input", (e) => {
    clearTimeout(faqTimer);
    faqTimer = setTimeout(() => {
      const asked = new Set(words(e.target.value));
      const best = faq.map((f) => ({ f, score: words(f.q).filter((w) => asked.has(w) || [...asked].some((a) => a.length > 4 && w.startsWith(a.slice(0, 5)))).length }))
        .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
      faqList.textContent = "";
      for (const { f } of best) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `/guide/#${f.anchor}`;
        a.textContent = f.q;
        li.append(a);
        faqList.append(li);
      }
      faqBox.hidden = best.length === 0;
    }, 250);
  });

  /* ---- An idea or a problem: published posts like it (release 50) ---- */
  const boardIndex = (() => { try { return JSON.parse(document.getElementById("c-board-index").textContent) || []; } catch { return []; } })();
  /* The fields whose words are matched: each topic's main ones. */
  const SIMILAR_FIELDS = {
    problem: ["what_happened"], idea: ["idea"], test: ["feedback"], game: ["game_name", "how_it_plays"],
    type: ["quote_text", "poem_title", "idiom_text", "parable_title", "story_title", "speech_title", "play_title", "book_title", "drill_title"],
  };
  const canVote = form.hasAttribute("data-board-vote") && !!signedInAccount();
  const DRAFT_KEY = "gt-contact-draft";
  let similarTimer = null;

  function drawSimilar(c) {
    const group = form.querySelector(`[data-for="${CSS.escape(c)}"]`);
    const box = group && group.querySelector("[data-similar]");
    if (!box) return;
    const text = SIMILAR_FIELDS[c].map((n) => { const el = group.querySelector(`[name="${n}"]`); return el && !el.disabled ? el.value : ""; }).join(" ");
    const found = similarPosts(text, boardIndex);
    const list = box.querySelector("[data-similar-list]");
    list.textContent = "";
    box.querySelector("[data-similar-state]").textContent = "";
    for (const p of found) {
      const li = document.createElement("li");
      li.className = "contact__similar-row";
      const a = document.createElement("a");
      a.className = "contact__similar-link";
      a.href = `/board/${p.n}/`;
      a.dataset.similarPost = String(p.n);
      const t = document.createElement("span");
      t.textContent = p.title;
      const s = document.createElement("span");
      s.className = "contact__similar-sub";
      s.textContent = STATUSES[p.status] || "";
      a.append(t, s);
      li.append(a);
      /* One Vote each (50.1 A), since a vote follows the post. */
      if (canVote && !VOTES_CLOSED.includes(p.status)) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn contact__similar-vote";
        b.dataset.vote = String(p.n);
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", `Vote for ${p.title}`);
        b.textContent = "Vote";
        li.append(b);
      }
      list.append(li);
    }
    box.hidden = found.length === 0;
  }

  form.addEventListener("input", (e) => {
    const c = choice();
    if (!c || !SIMILAR_FIELDS[c] || !SIMILAR_FIELDS[c].includes(e.target.name)) return;
    clearTimeout(similarTimer);
    similarTimer = setTimeout(() => drawSimilar(c), 250);
  });

  form.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-vote]");
    if (b) {
      const state = b.closest("[data-similar]").querySelector("[data-similar-state]");
      const on = b.getAttribute("aria-pressed") !== "true";
      b.disabled = true;
      try {
        await msgs.boardVote(b.dataset.vote, on);
        b.setAttribute("aria-pressed", String(on));
        b.textContent = on ? "Voted" : "Vote";
        state.textContent = on ? "Voted, and following." : "Your vote is taken back.";
      } catch (err) {
        state.textContent = err instanceof msgs.MessageError && !err.unreachable ? err.message : "The vote did not reach the board. Check your connection and try again.";
      } finally { b.disabled = false; }
      return;
    }
    /* Opening a post keeps the draft in this tab, for the way back. */
    if (e.target.closest("[data-similar-post]")) {
      const c = choice();
      const draft = { about: c, kind: kindSelect.value, fields: fieldsOf(c) };
      try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch {}
    }
  });

  /* Back from a post: the draft as it was, once. */
  (() => {
    let draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null"); sessionStorage.removeItem(DRAFT_KEY); } catch {}
    if (!draft || !SIMILAR_FIELDS[draft.about] || !draft.fields || typeof draft.fields !== "object") return;
    const radio = form.querySelector(`input[name="about"][value="${CSS.escape(draft.about)}"]`);
    if (!radio) return;
    radio.checked = true;
    if (KIND_NAMES[draft.kind]) kindSelect.value = draft.kind;
    openGroupOf(radio);
    sync();
    const group = form.querySelector(`[data-for="${CSS.escape(draft.about)}"]`);
    for (const [name, value] of Object.entries(draft.fields)) {
      const el = group.querySelector(`[name="${CSS.escape(name)}"]:not([type="checkbox"]):not([type="radio"])`);
      if (el && !el.disabled && typeof value === "string" && !el.value) el.value = value;
    }
    drawSimilar(draft.about);
  })();

  /* ---- Sending, in place ---- */
  const say = (text, kind) => {
    status.textContent = text;
    status.dataset.kind = kind || "";
    status.focus({ preventScroll: false });
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!choice()) { say("Choose what you would like to do first.", "bad"); const r = form.querySelector('input[name="about"]'); openGroupOf(r); r.focus(); return; }
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (form.querySelector('[name="botcheck"]').checked) return;   // a bot filled the hidden box
    const send = form.querySelector(".contact__send");
    send.disabled = true;
    say("Sending…");
    const c = choice();
    const published = c === "review" || c === "thanks" ? " If you allowed it, it will appear on the site once I have read it." : "";
    try {
      let out;
      try {
        out = await msgs.send(c, fieldsOf(c), await challengeToken());
      } catch (err) {
        if (!(err instanceof msgs.MessageError) || !err.unreachable) throw err;
        /* The account service cannot take it yet: the old form service. */
        await sendByFormService();
        form.reset();
        for (const r of form.querySelectorAll('input[name="about"]')) r.checked = r.value === c;
        sync();
        say("Sent. Thank you." + published, "good");
        return;
      }
      if (out.key) msgs.keep(out);
      showSent(out, published);
    } catch (err) {
      say(err instanceof msgs.MessageError && !err.unreachable ? err.message : "It did not send. Check your connection and press Send again.", "bad");
    } finally {
      send.disabled = false;
      resetChallenge();
    }
  });

  /* The chosen topic's fields as typed: the ones in view (the rest are
     disabled, so FormData leaves them out), by the names fields.js lists. */
  function fieldsOf(c) {
    const data = new FormData(form);
    const out = {};
    for (const name of Object.keys((TOPICS[c] || { fields: {} }).fields)) {
      const v = data.get(name);
      if (typeof v === "string" && v.trim()) out[name] = v;
    }
    return out;
  }

  async function sendByFormService() {
    const res = await fetch(ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || out.success === false) throw new Error(out.message || `HTTP ${res.status}`);
  }

  /* Sent (46.1 A): the reference, where the reply will be, Open the
     message, and, while it lives only in this browser, its private link. */
  function showSent(out, published) {
    const title = document.getElementById("contact-title");
    const panel = document.getElementById("contact-sent");
    const note = document.getElementById("contact-sent-note");
    const copy = document.getElementById("contact-sent-copy");
    const copied = document.getElementById("contact-sent-status");
    form.reset();
    form.hidden = true;
    title.textContent = "Sent";
    document.getElementById("contact-sent-ref").textContent =
      `Your message is ${out.ref}. My reply will appear beside it, under You, then Messages.${published}`;
    document.getElementById("contact-sent-open").href = `/you/messages/#${encodeURIComponent(out.id)}`;
    note.hidden = copy.hidden = !out.key;
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(msgs.privateLink(out));
        copied.textContent = "Copied.";
      } catch {
        copied.textContent = "It could not be copied. Open the message and copy its link there.";
      }
    };
    panel.hidden = false;
    title.focus({ preventScroll: false });
  }
}
