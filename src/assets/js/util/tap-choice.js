/* The keyboard a person taps on this device, as it was chosen: "on", the site's
   everywhere; "off", the device's own; "auto", not chosen. A profile made before
   December 2026 holds true, or a false nobody chose (keyboards/touch-choice.js). */
export const tapChoice = (v) => (v === true || v === "on" ? "on" : v === "off" ? "off" : "auto");
/* The first paint of the test reads the choice from its own small record
   (tt:first-test, tk: 1, 0, or not there, when the device decides). Written with
   the choice, wherever it is made, so that no page is a visit behind. */
export function rememberTap(choice) {
  try {
    const had = localStorage.getItem("tt:first-test"), rec = (had && JSON.parse(had)) || {};
    if (choice === "on") { rec.tk = 1; rec.k = 0; } else if (choice === "off") rec.tk = 0; else delete rec.tk;
    if (had || choice !== "auto") localStorage.setItem("tt:first-test", JSON.stringify(rec));
  } catch { /* no storage */ }
}
