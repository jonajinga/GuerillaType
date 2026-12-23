/* A person's phone and computer, joined (plans/keyboards-free.md, release 9; the
   room is workers/api/src/pad/). Both sign in to the same account and open the
   room; the room only introduces them, and then they speak straight to each
   other (WebRTC, with no server of anybody's asked: they find each other on the
   network they share). Where the network refuses that, the room passes the
   messages on.

   joinPad(side, { hear(message), state(word) }, make) -> { say(message), close(), direct() }
     state: "waiting" for the other, "joined", "over" when the room ended it,
            "lost" when it could not be reached
     make   opens the socket; the gate hands in its own.
   cleanMessage(m) keeps what is on the lists and nothing else. */
import { JOBS } from "./jobs.js";

export const TURNS = ["volume", "bg", "text"], STAY_MS = 30 * 60000;
const unit = (v) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(1, Math.round(v * 100) / 100)) : null);
export function cleanMessage(m) {
  if (!m || typeof m !== "object") return null;
  if (m.t === "do" && typeof m.job === "string" && Object.hasOwn(JOBS, m.job)) return { t: "do", job: m.job };
  if (m.t === "turn" && TURNS.includes(m.what) && unit(m.v) !== null) return { t: "turn", what: m.what, v: unit(m.v) };
  if (m.t === "now") { const out = { t: "now" }; for (const w of TURNS) if (unit(m[w]) !== null) out[w] = unit(m[w]); if (typeof m.said === "string") out.said = m.said.slice(0, 120); return out; }
  return null;
}
const base = () => { const m = document.querySelector('meta[name="gt-api"]'); return ((m && m.getAttribute("content")) || "").replace(/\/$/, "").replace(/^http/, "ws"); };
const socket = (side) => new WebSocket(`${base()}/me/pad?as=${side}`);
export function joinPad(side, { hear, state }, make = socket) {
  let pc = null, line = null, over = false, told = ""; const ws = make(side), tell = (s) => { if (s !== told) { told = s; state(s); } };
  const take = (raw) => { let m = null; try { m = cleanMessage(JSON.parse(raw)); } catch { /* not ours */ } if (m) hear(m); };
  const pass = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  const drop = () => { if (line) line.close(); if (pc) pc.close(); line = pc = null; };
  const wire = (c) => { line = c; c.onmessage = (e) => take(e.data); c.onclose = () => { if (line === c) line = null; }; };
  /* The computer offers and the phone answers. */
  const meet = async () => {
    drop(); if (typeof RTCPeerConnection !== "function") return;
    pc = new RTCPeerConnection({ iceServers: [] }); const mine = pc;
    pc.onicecandidate = (e) => { if (e.candidate && mine === pc) pass({ t: "rtc", ice: e.candidate.toJSON() }); };
    pc.ondatachannel = (e) => wire(e.channel);
    if (side === "desk") { wire(pc.createDataChannel("pad")); await pc.setLocalDescription(); pass({ t: "rtc", sdp: pc.localDescription.toJSON() }); }
  };
  const rtc = async (m) => {
    if (!pc) return;
    if (m.sdp && (m.sdp.type === "offer" || m.sdp.type === "answer")) { await pc.setRemoteDescription(m.sdp); if (m.sdp.type === "offer") { await pc.setLocalDescription(); pass({ t: "rtc", sdp: pc.localDescription.toJSON() }); } }
    else if (m.ice) await pc.addIceCandidate(m.ice);
  };
  let turn = Promise.resolve(); const then = (f) => { turn = turn.then(f).catch(() => { /* the room carries it instead */ }); };
  ws.addEventListener("message", (e) => {
    let m = null; try { m = JSON.parse(e.data); } catch { return; }
    if (m.t === "room") { if (m.there) { then(meet); tell("joined"); } else { then(drop); tell("waiting"); } } else if (m.t === "rtc") then(() => rtc(m)); else take(e.data);
  });
  ws.addEventListener("close", (e) => { if (over) return; over = true; drop(); tell(e.code >= 4000 ? "over" : "lost"); });
  const end = setTimeout(() => close(), STAY_MS);
  function close() { if (over) return; over = true; clearTimeout(end); drop(); try { ws.close(1000); } catch { /* gone */ } tell("over"); }
  return { say(m) { const c = cleanMessage(m); if (!c) return; if (line && line.readyState === "open") line.send(JSON.stringify(c)); else pass(c); }, close, direct: () => !!line && line.readyState === "open" };
}
