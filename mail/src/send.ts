import type { RenderedMail } from "./emails";

export interface SendResult {
  to: string;
  sink: boolean;
}

export async function sendMail(env: Env, mail: RenderedMail, customerEmail: string): Promise<SendResult> {
  const sink = env.MAIL_SINK?.trim() || "";
  const to = sink || customerEmail;
  const subject = sink ? `[Essai] ${mail.subject}` : mail.subject;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${env.FROM_NAME} <${env.FROM_EMAIL}>`,
      to: [to],
      reply_to: env.FROM_EMAIL,
      subject,
      html: mail.html,
      text: mail.text,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`resend ${response.status}: ${body.slice(0, 240)}`);
  }
  return { to, sink: Boolean(sink) };
}
