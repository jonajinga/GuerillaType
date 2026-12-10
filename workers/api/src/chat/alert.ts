import { escapeHtml, sendMail } from "../auth/email.js";
import { nowIso } from "../crypto.js";
import { pushNotice, pushReady } from "../push/send.js";
import { ensurePushTable } from "../push/store.js";
import type { Env } from "../env.js";

/* The founder's alerts for a chat (plans/live-help.md, L2, "Alerts").

   A new conversation, and a visitor's message while no desk is open to
   see it, reach the founder's phone through the notifications the site
   already has: the desk's own kind, "desk", in the owner's own group
   (src/assets/js/social/push-rules.js), marked as a chat, which says
   only "A new conversation" or "A new message in a conversation", never
   the words, and opens the desk's Chat.

   When no device of the founder's has notifications on, a new
   conversation (only) sends the one-mail alert the messages use, within
   the same daily allowance (ALERT_DAILY_LIMIT), naming no words.

   Never an error to the visitor. */

const DEFAULT_ALERT_DAILY_LIMIT = 10;

async function devices(env: Env, owner: string): Promise<number> {
  if (!pushReady(env)) return 0;
  await ensurePushTable(env);
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM push_devices WHERE user_id = ?`).bind(owner).first<{ n: number }>();
  return r?.n ?? 0;
}

export async function alertChat(env: Env, conv: string, isNew: boolean): Promise<void> {
  const owner = env.OWNER_ACCOUNT || "";
  if (!owner) return;
  try {
    await pushNotice(env, { id: conv, user_id: owner, from_id: owner, kind: "desk", data: { chat: isNew ? "new" : "msg" }, ref: conv, now: true });
    if (!isNew || !env.OWNER_ALERT_TO || !env.RESEND_API_KEY) return;
    if ((await devices(env, owner)) > 0) return;
    const configured = Number(env.ALERT_DAILY_LIMIT);
    const cap = Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_ALERT_DAILY_LIMIT;
    const room = await env.DB.prepare(
      `INSERT INTO alert_budget (day, sent) VALUES (?, 1)
       ON CONFLICT (day) DO UPDATE SET sent = sent + 1 WHERE sent < ?
       RETURNING sent`,
    ).bind(nowIso().slice(0, 10), cap).first<{ sent: number }>();
    if (!room) return;
    const link = `${env.APP_ORIGIN}/desk/#chat`;
    await sendMail(env, {
      to: env.OWNER_ALERT_TO,
      subject: "GuerillaType: a new conversation",
      text: `A visitor started a conversation.\n\nOpen the desk: ${link}\n`,
      html: `<p>A visitor started a conversation.</p><p><a href="${escapeHtml(link)}">Open the desk</a></p>`,
    });
  } catch (e) {
    console.error("[guerillatype-api] chat: the founder's alert failed", e);
  }
}
