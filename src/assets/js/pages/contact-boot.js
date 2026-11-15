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
   - the form is sent in place and the answer appears on this page. */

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
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === false) throw new Error(out.message || `HTTP ${res.status}`);
      const c = choice();
      form.reset();
      for (const r of form.querySelectorAll('input[name="about"]')) r.checked = r.value === c;
      sync();
      say(c === "review" || c === "thanks"
        ? "Sent. Thank you. If you allowed it, it will appear on the site once I have read it."
        : "Sent. Thank you. If you left an email, I will reply there.", "good");
    } catch {
      say("It did not send. Check your connection and press Send again.", "bad");
    } finally {
      send.disabled = false;
    }
  });
}
