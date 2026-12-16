"use client";

import { sendContactEmail } from "@/app/actions/contact";
import { contactReasons } from "@/content/contact";
import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

declare global {
  // Set by the Google tag in the root layout; missing when a blocker stops it.
  var gtag: ((...args: unknown[]) => void) | undefined;
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);

    // The action can throw (network drop, server crash) — without a catch the
    // form would stay stuck on "Sending…" forever.
    try {
      const result = await sendContactEmail(formData);

      if (result.status === "success") {
        setStatus("success");
        // GA4's recommended event for a contact; marking it a key event in
        // Analytics turns it into a conversion.
        window.gtag?.("event", "generate_lead", { lead_type: formData.get("reason") });
        (e.target as HTMLFormElement).reset();
      } else {
        setErrorMsg(result.message);
        setStatus("error");
      }
    } catch {
      setErrorMsg("Your message didn't send. Check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Bait for bots; the action drops any message that fills it. */}
      <div hidden>
        <input name="topic" tabIndex={-1} autoComplete="off" aria-label="Leave this empty" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="name" className="t-mono-label block text-text-muted">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={100}
            autoComplete="name"
            placeholder="Your name"
            className="w-full border-[3px] border-border bg-surface-1 px-4 py-3 text-base text-text placeholder:text-text-muted transition-colors focus:border-accent lg:text-sm"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="t-mono-label block text-text-muted">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full border-[3px] border-border bg-surface-1 px-4 py-3 text-base text-text placeholder:text-text-muted transition-colors focus:border-accent lg:text-sm"
          />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="t-mono-label mb-2 text-text-muted">What's this about?</legend>
        <div className="flex flex-wrap gap-x-6">
          {Object.entries(contactReasons).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-[44px] cursor-pointer items-center gap-2 text-base text-text lg:text-sm"
            >
              <input
                type="radio"
                name="reason"
                value={value}
                required
                className="h-4 w-4 accent-accent"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <label htmlFor="message" className="t-mono-label block text-text-muted">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={5000}
          rows={6}
          placeholder="What's on your mind?"
          className="w-full resize-none border-[3px] border-border bg-surface-1 px-4 py-3 text-base text-text placeholder:text-text-muted transition-colors focus:border-accent lg:text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "loading" || status === "success"}
          className="btn-hard is-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === "loading" ? "Sending…" : status === "success" ? "Sent" : "Send message"}
        </button>

        {status === "success" && (
          <output className="font-mono text-xs text-text-muted">
            Message received. I'll get back to you soon.
          </output>
        )}
        {status === "error" && (
          <p role="alert" className="font-mono text-xs text-accent">
            {errorMsg}
          </p>
        )}
      </div>
    </form>
  );
}
