"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { sendFeedback, web3formsAccessKey } from "@/lib/web3forms";

type Field = "name" | "email" | "message";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "success" | "error";

const EMPTY: Values = { name: "", email: "", message: "" };
const MAX_MESSAGE = 1000;
const COOLDOWN_SECONDS = 5;

function validate(values: Values): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length < 2 || name.length > 80) {
    errors.name = "Name must be 2 to 80 characters.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (message.length < 10 || message.length > MAX_MESSAGE) {
    errors.message = `Message must be 10 to ${MAX_MESSAGE} characters.`;
  }
  return errors;
}

const inputClass = (invalid: boolean) =>
  `mt-2 block w-full rounded-control border bg-surface-muted px-3.5 py-3 text-sm text-ink-950 shadow-sm transition placeholder:text-ink-500/70 focus:bg-surface focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
    invalid
      ? "border-danger-500/70 focus:ring-danger-100"
      : "border-line-strong focus:border-brand-500 focus:ring-brand-100"
  }`;

export default function FeedbackForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [botcheck, setBotcheck] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const configured = Boolean(web3formsAccessKey);
  const isSubmitting = status === "submitting";

  function handleChange(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleBlur(field: Field) {
    setErrors((prev) => ({ ...prev, [field]: validate(values)[field] }));
  }

  function reset() {
    setValues(EMPTY);
    setErrors({});
    setStatus("idle");
    setServerError("");
    setBotcheck(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || cooldown > 0 || !configured) return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Honeypot: bots tick the hidden checkbox. Pretend success, send nothing.
    if (botcheck) {
      setStatus("success");
      setCooldown(COOLDOWN_SECONDS);
      return;
    }

    setStatus("submitting");
    setServerError("");
    try {
      await sendFeedback({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setStatus("success");
      setCooldown(COOLDOWN_SECONDS);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-card border border-line bg-surface p-8 text-center shadow-card sm:p-10"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold text-ink-950">Thank you for your feedback</h2>
        <p className="mt-2 text-sm text-ink-600">Your message has been sent successfully.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/tasks"
            className="inline-flex items-center justify-center gap-2 rounded-control bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:from-brand-700 hover:to-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-100"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15.5 10H4.5M9 4.5 3.5 10 9 15.5" />
            </svg>
            Return to home
          </Link>
          <button
            type="button"
            onClick={reset}
            disabled={cooldown > 0}
            className="rounded-control border border-line-strong px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send another{cooldown > 0 ? ` (${cooldown}s)` : ""}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-card border border-line bg-surface p-6 shadow-card sm:p-8"
    >
      {!configured && (
        <p role="alert" className="rounded-control bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Feedback is not configured yet.
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="rounded-control bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {serverError}
        </p>
      )}

      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        checked={botcheck}
        onChange={(event) => setBotcheck(event.target.checked)}
      />

      <fieldset disabled={!configured || isSubmitting} className="space-y-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-ink-700">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            onChange={(event) => handleChange("name", event.target.value)}
            onBlur={() => handleBlur("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={inputClass(Boolean(errors.name))}
          />
          {errors.name && (
            <p id="name-error" role="alert" className="mt-1 text-sm text-danger-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-ink-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(event) => handleChange("email", event.target.value)}
            onBlur={() => handleBlur("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={inputClass(Boolean(errors.email))}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-1 text-sm text-danger-600">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-ink-700">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            placeholder="Share your thoughts, ideas, or anything we can improve..."
            value={values.message}
            onChange={(event) => handleChange("message", event.target.value)}
            onBlur={() => handleBlur("message")}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "message-error" : undefined}
            className={inputClass(Boolean(errors.message))}
          />
          <div className="mt-1 flex items-start justify-between gap-3">
            {errors.message ? (
              <p id="message-error" role="alert" className="text-sm text-danger-600">
                {errors.message}
              </p>
            ) : (
              <span />
            )}
            <span
              className={`text-xs ${
                values.message.length > MAX_MESSAGE ? "text-danger-600" : "text-ink-500"
              }`}
            >
              {values.message.length}/{MAX_MESSAGE}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-control bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-brand-700 hover:to-violet-600 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting && (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              aria-hidden="true"
            />
          )}
          {isSubmitting ? "Sending..." : status === "error" ? "Try again" : "Send feedback"}
        </button>
      </fieldset>
    </form>
  );
}
