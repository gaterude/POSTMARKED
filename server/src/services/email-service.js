import { Resend } from "resend";
import { env } from "../config/env.js";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

async function deliver({ to, subject, html, localPreview }) {
  if (!resend || !env.EMAIL_FROM) {
    if (env.NODE_ENV === "production") {
      throw new Error("Email delivery is not configured.");
    }
    console.info(`[POSTMARKED local email preview] To: ${to}\nSubject: ${subject}\n${localPreview}`);
    return { delivered: false, previewOnly: true };
  }

  const result = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject,
    html
  });

  if (result.error) {
    console.error("Email provider rejected message:", result.error.name ?? "provider_error");
    throw new Error("Email could not be sent.");
  }
  return { delivered: true };
}

export async function sendDeliveryEmail({ to, recipientName, senderName, title, link }) {
  const greeting = recipientName ? `Hello ${escapeHtml(recipientName)},` : "Hello,";
  return deliver({
    to,
    subject: `${senderName} sent you a postcard`,
    html: `<div style="font-family:Georgia,serif;max-width:560px;margin:40px auto;color:#292820"><p>${greeting}</p><h1 style="font-weight:normal">A little something has arrived.</h1><p>${escapeHtml(senderName)} has sent you a postcard: <strong>${escapeHtml(title)}</strong>.</p><p style="margin:32px 0"><a href="${link}" style="background:#a34b43;color:#fffdf8;padding:13px 20px;text-decoration:none">Open your postcard</a></p><p style="font-size:12px;color:#766f62">This private link expires automatically. If you were not expecting this, you can ignore this email.</p></div>`,
    localPreview: `Open link: ${link}`
  });
}

export async function sendVerificationEmail({ to, displayName, link }) {
  return deliver({
    to,
    subject: "Verify your POSTMARKED email",
    html: `<div style="font-family:Georgia,serif;max-width:560px;margin:40px auto;color:#292820"><p>Hello ${escapeHtml(displayName)},</p><h1 style="font-weight:normal">One small confirmation.</h1><p>Verify your email address to use your POSTMARKED mailbox.</p><p><a href="${link}">Verify email address</a></p></div>`,
    localPreview: `Verification link: ${link}`
  });
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
