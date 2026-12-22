/* The endless runs as modes of the typing test (release 182; art/
   more-modes/plan.md, decisions 1, 3 and 14): each run opens on the
   practice page at /practice/?mode=<id>, its variants are choices, not
   modes of their own, and the address names only the choices that
   differ from the mode's start.

     /practice/?mode=pi                 Pi, shown, stop on error
     /practice/?mode=pi&memory=1        Pi from memory
     /practice/?mode=alphabet&back=1    The alphabet backward
     /practice/?mode=count&rule=death   Count up, sudden death
     /practice/?mode=periodic           The periodic table (mode=elements
                                        is the Element symbols quiz)

   The sequences, their boards and their bests keep the ids they have
   (sequences.js: pi-memory, alphabet-back, elements), so no best and no
   board changes. Pure: no page in it, so the gate reads it too. */

/* As sequences.js ruleOf has it; this module imports nothing, so the
   practice page can know these modes without loading the runs. */
const ruleOf = (v) => (v === "death" || v === "sd" || v === "1" ? "death" : "stop");

/* Each mode: the sequence it types, and its variant, if it has one:
   `memory` (from memory: nothing ahead shows) or `back` (backward). */
const M = (mode, seq, variant = null) => Object.freeze({ mode, seq, variant });
export const SEQ_MODES = Object.freeze([
  M("pi", "pi", { memory: "pi-memory" }),
  M("e", "e", { memory: "e-memory" }),
  M("phi", "phi", { memory: "phi-memory" }),
  M("sqrt2", "sqrt2", { memory: "sqrt2-memory" }),
  M("count", "count"),
  M("primes", "primes", { memory: "primes-memory" }),
  M("powers", "powers"),
  M("fibonacci", "fibonacci"),
  M("roman", "roman"),
  M("binary", "binary"),
  M("hex", "hex"),
  M("alphabet", "alphabet", { back: "alphabet-back" }),
  M("phonetic", "phonetic", { back: "phonetic-back" }),
  M("rows", "rows"),
  M("pangram", "pangram"),
  M("periodic", "elements"),
  M("countries", "countries"),
]);
const BY_MODE = new Map(SEQ_MODES.map((m) => [m.mode, m]));
const BY_SEQ = new Map();
for (const m of SEQ_MODES) {
  BY_SEQ.set(m.seq, { mode: m.mode, memory: false, back: false });
  if (m.variant && m.variant.memory) BY_SEQ.set(m.variant.memory, { mode: m.mode, memory: true, back: false });
  if (m.variant && m.variant.back) BY_SEQ.set(m.variant.back, { mode: m.mode, memory: false, back: true });
}

export const SEQ_MODE_IDS = Object.freeze(SEQ_MODES.map((m) => m.mode));
export const isSeqMode = (mode) => typeof mode === "string" && BY_MODE.has(mode);
export const seqModeOf = (mode) => BY_MODE.get(mode) || null;
/* The mode's variant: "memory", "back" or "". */
export const variantOf = (mode) => { const m = BY_MODE.get(mode); return m && m.variant ? Object.keys(m.variant)[0] : ""; };

/* The sequence a mode and its choices type, or null. */
export function seqOfMode(mode, { memory = false, back = false } = {}) {
  const m = BY_MODE.get(mode);
  if (!m) return null;
  if (memory && m.variant && m.variant.memory) return m.variant.memory;
  if (back && m.variant && m.variant.back) return m.variant.back;
  return m.seq;
}
/* The mode and choices of a sequence's id, or null. */
export const modeOfSeq = (seq) => BY_SEQ.get(seq) || null;

/* The choices an address names: its sequence and its rule. */
export function choicesFromParams(params) {
  const mode = params.get("mode");
  const on = (k) => params.get(k) === "1";
  const seq = seqOfMode(mode, { memory: on("memory"), back: on("back") });
  return seq ? { mode, seq, rule: ruleOf(params.get("rule")) } : null;
}

/* The practice page's address for a sequence and a rule, with only the
   choices that differ from the mode's start. */
export function seqAddress(seq, rule = "stop") {
  const m = modeOfSeq(seq);
  if (!m) return "/practice/";
  const q = new URLSearchParams();
  q.set("mode", m.mode);
  if (m.memory) q.set("memory", "1");
  if (m.back) q.set("back", "1");
  if (ruleOf(rule) === "death") q.set("rule", "death");
  return `/practice/?${q}`;
}

/* The sequence a mode types first, whose name is the mode's: "Pi",
   "The alphabet". */
export const baseSeqOf = (mode) => { const m = BY_MODE.get(mode); return m ? m.seq : ""; };
/* What its choice is called, for the bar and the phone's pill. */
export function variantWords(mode) {
  const v = variantOf(mode);
  if (v === "memory") return { label: "Shown or from memory", off: "Shown", on: "From memory", short: "Memory" };
  if (v === "back") return { label: "Direction", off: "Forward", on: "Backward", short: "Backward" };
  return null;
}
/* "Pi · Shown", "Pi · Memory", "Count up", from the mode's name. */
export function pillText(seq, name) {
  const m = modeOfSeq(seq);
  if (!m) return "";
  const w = variantWords(m.mode);
  if (!w) return name;
  return `${name} · ${m.memory || m.back ? w.short : w.off}`;
}

export default { SEQ_MODES, SEQ_MODE_IDS, isSeqMode, seqOfMode, modeOfSeq, seqAddress, choicesFromParams };
