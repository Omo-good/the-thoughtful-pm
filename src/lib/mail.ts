import "server-only";
import nodemailer from "nodemailer";

/**
 * Sends the enquiry alert through an SMTP mailbox the owner controls
 * (a Hostinger mailbox or a Gmail account with an app password).
 * Configured with environment variables only; nothing here reaches the browser.
 */
export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.ALERT_TO);
}

export async function sendAlert(options: { subject: string; text: string; replyTo: string }): Promise<void> {
  const port = Number(process.env.SMTP_PORT ?? 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    socketTimeout: 10_000,
  });

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
    to: process.env.ALERT_TO,
    replyTo: options.replyTo,
    subject: options.subject,
    text: options.text,
  });
}
