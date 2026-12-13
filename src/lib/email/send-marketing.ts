// Marketing emails (newsletter welcome, cart reminder) via Resend. Server-only.
// Never throws: a missing key or a Resend error is logged and reported back.
import { Resend } from "resend";
import { SUPPORT_EMAIL } from "../business";
import { cleanEnv } from "../env";

const FALLBACK_FROM = "CU29 <onboarding@resend.dev>";

function sender(): string {
  const from = cleanEnv(process.env.RESEND_FROM_EMAIL);
  if (!from) return FALLBACK_FROM;
  return from.includes("<") ? from : `CU29 <${from}>`;
}

export async function sendMarketingEmail(msg: {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Page where the recipient opts out; also sent as the List-Unsubscribe header. */
  unsubscribeUrl: string;
}): Promise<"sent" | "skipped" | "failed"> {
  const key = cleanEnv(process.env.RESEND_API_KEY);
  if (!key || key.startsWith("PASTE_")) {
    console.warn("[marketing-email] RESEND_API_KEY not set — skipped");
    return "skipped";
  }
  try {
    const { error } = await new Resend(key).emails.send({
      from: sender(),
      to: msg.to,
      replyTo: SUPPORT_EMAIL,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      headers: { "List-Unsubscribe": `<${msg.unsubscribeUrl}>` },
    });
    if (error) {
      console.error("[marketing-email] rejected:", error.message ?? error);
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[marketing-email] failed:", err instanceof Error ? err.message : err);
    return "failed";
  }
}
