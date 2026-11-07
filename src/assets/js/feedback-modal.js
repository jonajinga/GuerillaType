/* The practice page's "Send feedback". Since 31 October 2026 there is
   one page for everything a visitor sends (src/contact.njk; plans/app.md,
   decisions 28 to 31), so this opens it at "Give feedback on a test",
   with the test described: the practice page names the test in its tab
   title ("Timed test, 30 seconds"), and the results card, when it shows,
   adds the speed and accuracy. The page is passed too, so the owner can
   open the same test.

   The name window.openFeedbackModal is kept: the practice toolbar and
   the results card call it, and both are rebuilt with the new look
   (building steps 4 and 5). */

function describeTest() {
  /* The test's own heading first: the home page keeps the site's title. */
  const heading = document.getElementById("tt-heading");
  const name = (heading && heading.textContent.trim()) || String(document.title || "").split(/\s[·|–-]\s/)[0].trim();
  const parts = name && !/^GuerillaType$/i.test(name) ? [name] : [];
  const results = document.getElementById("tt-results");
  if (results && !results.hidden) {
    const text = (results.textContent || "").replace(/\s+/g, " ");
    const wpm = text.match(/(\d[\d,.]*)\s*(wpm|cpm|wps|cps|wph)\b/i);
    const acc = text.match(/(\d+(?:\.\d+)?)%\s*accuracy/i) || text.match(/(\d+(?:\.\d+)?)\s*%/);
    if (wpm) parts.push(`${wpm[1]} ${wpm[2].toLowerCase()}`);
    if (acc) parts.push(`${acc[1]}% accuracy`);
  }
  return parts.join(", ");
}

window.openFeedbackModal = function () {
  const q = new URLSearchParams({ about: "test" });
  const test = describeTest();
  if (test) q.set("test", test);
  q.set("page", location.pathname + location.search);
  location.href = "/contact/?" + q.toString();
};
