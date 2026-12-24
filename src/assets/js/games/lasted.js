/* How long an endless round lasted, from whole seconds: "8:52", or
   "1:04:09" past an hour. `spoken` is for a screen reader. */
const two = (n) => String(n).padStart(2, "0");
export function lastedText(secs) {
  const s = Math.max(0, Math.floor(Number(secs) || 0)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}
export function lastedSpoken(secs) {
  const s = Math.max(0, Math.floor(Number(secs) || 0));
  return [[Math.floor(s / 3600), "hour"], [Math.floor((s % 3600) / 60), "minute"], [s % 60, "second"]].filter(([n]) => n).map(([n, w]) => `${n} ${w}${n === 1 ? "" : "s"}`).join(" ") || "0 seconds";
}
