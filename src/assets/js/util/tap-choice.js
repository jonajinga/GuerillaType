/* The keyboard a person taps on this device, as it was chosen: "on", the site's
   everywhere; "off", the device's own; "auto", not chosen. A profile made before
   December 2026 holds true, or a false nobody chose (keyboards/touch-choice.js). */
export const tapChoice = (v) => (v === true || v === "on" ? "on" : v === "off" ? "off" : "auto");
