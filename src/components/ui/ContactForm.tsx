"use client";

import { useState } from "react";
import { quoteForm, site } from "@/data/site";
import { MagneticButton } from "./MagneticButton";

export function ContactForm({ compact }: { compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const subject = String(data.get("subject") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      setStatus("error");
      setError("Please fill in your name, email and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, subject, message }),
    });

    if (!res.ok) {
      setStatus("error");
      setError("Something went wrong. You can also email us directly.");
      return;
    }

    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Subject: ${subject}`,
      "",
      message,
    ].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject || "Bistar Water enquiry")}&body=${encodeURIComponent(body)}`;
    setStatus("success");
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {!compact ? (
        <div>
          <p className="eyebrow">{quoteForm.kicker}</p>
          <h2 className="mt-3 text-4xl md:text-5xl">{quoteForm.title}</h2>
          <p className="mt-4 max-w-xl text-ink-soft">{quoteForm.copy}</p>
        </div>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        <label>
          <span className="sr-only">Your Name</span>
          <input name="name" autoComplete="name" placeholder="Your Name" required />
        </label>
        <label>
          <span className="sr-only">Email Address</span>
          <input name="email" type="email" autoComplete="email" placeholder="Email Address" required />
        </label>
        <label>
          <span className="sr-only">Phone Number</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" />
        </label>
        <label>
          <span className="sr-only">Subject</span>
          <input name="subject" placeholder="Subject" />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Leave A Comment</span>
        <textarea name="message" placeholder="Leave A Comment" required />
      </label>
      {status === "error" ? <p className="text-sm text-bistar">{error}</p> : null}
      {status === "success" ? (
        <p className="text-sm text-rewake">Thank you. Your enquiry is ready to send.</p>
      ) : null}
      <MagneticButton type="submit" variant="pink">
        Submit Now
      </MagneticButton>
    </form>
  );
}
