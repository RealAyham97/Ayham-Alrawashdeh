"use server";

import { contactReasons } from "@/content/contact";
import { Resend } from "resend";

export type ContactResult = { status: "success" } | { status: "error"; message: string };

const UNAVAILABLE: ContactResult = {
  status: "error",
  message: "Your message couldn't be sent. Try again later, or reach me on LinkedIn.",
};

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** A trimmed text field. Anything else a caller might post, like a file, is "". */
function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function sendContactEmail(formData: FormData): Promise<ContactResult> {
  // Hidden from people (see ContactForm), so only bots fill it in. Report
  // success so they don't adapt.
  if (formData.get("topic")) return { status: "success" };

  const name = text(formData, "name");
  const email = text(formData, "email");
  const message = text(formData, "message");
  const reasonKey = text(formData, "reason");

  if (!name || !email || !message) {
    return { status: "error", message: "Add your name, email, and message, then send again." };
  }

  // hasOwn, not `in`: "toString" and friends must not pass as a reason.
  if (!Object.hasOwn(contactReasons, reasonKey)) {
    return { status: "error", message: "Choose what your message is about, then send again." };
  }
  const reason = contactReasons[reasonKey as keyof typeof contactReasons];

  // Checked before the pattern below, which is slow on very long input.
  if (name.length > 100 || email.length > 254 || message.length > 5000) {
    return { status: "error", message: "That's too long. Shorten your message, then send again." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { status: "error", message: "Enter an email address like name@example.com." };
  }

  // Recipient and API key live in env vars so nothing sensitive is committed.
  // The Resend client is created here, not at module level: constructing it
  // without a key throws, which would crash the action before it could
  // respond and leave the form stuck in its loading state.
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_EMAIL is not set");
    return UNAVAILABLE;
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: "Portfolio Contact <contact@aihamalrawashdeh.com>",
      to,
      replyTo: email,
      subject: `[${reason}] New message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nAbout: ${reason}\n\nMessage:\n${message}`,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
        <p><strong>About:</strong> ${reason}</p>
        <hr />
        <p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>
      `,
    });

    if (error) {
      console.error("[contact] Resend error:", error);
      return UNAVAILABLE;
    }

    return { status: "success" };
  } catch (err) {
    console.error("[contact] Resend error:", err instanceof Error ? err.message : String(err));
    return UNAVAILABLE;
  }
}
