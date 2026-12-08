"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import MagneticButton from "@/components/animations/MagneticButton";
import { CONTACT_LIMITS, HONEYPOT_FIELD, createContactSchema } from "@/lib/validations";

const DEFAULTS = { name: "", email: "", projectType: "", message: "" };

/** Milliseconds since `start` (read at submit time, never during render). */
function elapsedSince(start) {
  return Date.now() - start;
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      <CircleAlert aria-hidden="true" className="h-4 w-4 flex-none" strokeWidth={1.75} />
      {message}
    </p>
  );
}

/**
 * Contact form with client + server validation (shared zod schema), honest
 * states (sending / delivered / not configured / failed) and invisible spam
 * protection. Nothing is reported as sent unless the server confirms it.
 */
export default function ContactForm({ id, form, email, configured, showSetupHint }) {
  const schema = useMemo(() => createContactSchema(form.validation, form.fields.projectType.options), [form]);
  const startedAtRef = useRef(0);
  const honeypotRef = useRef(null);
  const successRef = useRef(null);
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: DEFAULTS });
  const message = useWatch({ control, name: "message" }) ?? "";

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (status.state === "success") successRef.current?.focus();
  }, [status.state]);

  const submitForm = async (values) => {
    setStatus({ state: "submitting", message: "" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          [HONEYPOT_FIELD]: honeypotRef.current?.value ?? "",
          elapsedMs: elapsedSince(startedAtRef.current),
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.ok) {
        reset(DEFAULTS);
        setStatus({ state: "success", message: "" });
        return;
      }
      if (response.status === 400 && data.fieldErrors) {
        Object.entries(data.fieldErrors).forEach(([field, fieldMessage]) =>
          setError(field, { type: "server", message: fieldMessage }, { shouldFocus: true }),
        );
        setStatus({ state: "idle", message: "" });
        return;
      }
      const errorMessage =
        response.status === 429
          ? form.errors.rateLimited
          : response.status === 503
            ? form.errors.notConfigured
            : form.errors.generic;
      setStatus({ state: "error", message: errorMessage });
    } catch {
      setStatus({
        state: "error",
        message: typeof navigator !== "undefined" && navigator.onLine === false ? form.errors.network : form.errors.generic,
      });
    }
  };

  const fieldProps = (name) => ({
    id: `contact-${name}`,
    className: "field-control",
    "aria-invalid": errors[name] ? "true" : "false",
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    "aria-required": "true",
    ...register(name),
  });

  if (status.state === "success") {
    return (
      <div id={id} className="surface flex min-h-112 flex-col items-start justify-center gap-5 p-6 sm:p-10" role="status">
        <CircleCheck aria-hidden="true" className="h-10 w-10 text-success" strokeWidth={1.5} />
        <h3 ref={successRef} tabIndex={-1} className="font-display text-3xl font-medium tracking-tight">
          {form.success.title}
        </h3>
        <p className="max-w-md text-fg-2">{form.success.body}</p>
        <button type="button" className="btn btn-ghost btn-compact" onClick={() => setStatus({ state: "idle", message: "" })}>
          <span className="btn-label">{form.success.reset}</span>
          <span className="btn-icon" aria-hidden="true">
            <ArrowUpRight strokeWidth={1.75} />
          </span>
        </button>
      </div>
    );
  }

  const busy = isSubmitting || status.state === "submitting";

  return (
    <div id={id} className="surface p-6 sm:p-10" tabIndex={-1}>
      <h3 className="font-display text-2xl font-medium tracking-tight">{form.heading}</h3>

      <form className="mt-8 grid gap-6" onSubmit={(event) => handleSubmit(submitForm)(event)} noValidate>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="contact-name" className="field-label">
              {form.fields.name.label}
            </label>
            <input type="text" autoComplete="name" placeholder={form.fields.name.placeholder} {...fieldProps("name")} />
            <FieldError id="contact-name-error" message={errors.name?.message} />
          </div>
          <div className="field">
            <label htmlFor="contact-email" className="field-label">
              {form.fields.email.label}
            </label>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={form.fields.email.placeholder}
              {...fieldProps("email")}
            />
            <FieldError id="contact-email-error" message={errors.email?.message} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="contact-projectType" className="field-label">
            {form.fields.projectType.label}
          </label>
          <select {...fieldProps("projectType")}>
            <option value="" disabled>
              {form.fields.projectType.placeholder}
            </option>
            {form.fields.projectType.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <FieldError id="contact-projectType-error" message={errors.projectType?.message} />
        </div>

        <div className="field">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="contact-message" className="field-label">
              {form.fields.message.label}
            </label>
            <span className="font-mono text-xs text-fg-3" aria-hidden="true">
              {message.length}/{CONTACT_LIMITS.messageMax}
            </span>
          </div>
          <textarea rows={6} placeholder={form.fields.message.placeholder} {...fieldProps("message")} />
          <FieldError id="contact-message-error" message={errors.message?.message} />
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
          <input ref={honeypotRef} id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {!configured ? (
          <div className="flex gap-3 rounded-2xl border border-line-2 bg-white/3 p-4 text-sm text-fg-2" role="note">
            <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-accent-3" strokeWidth={1.75} />
            <div className="space-y-1.5">
              <p>
                {form.errors.notConfigured}{" "}
                {email ? (
                  <a href={`mailto:${email}`} className="link-underline text-fg">
                    {email}
                  </a>
                ) : null}
              </p>
              {showSetupHint ? (
                <p className="font-mono text-xs text-fg-3">
                  Dev note: set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL (see .env.example) to enable
                  delivery.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div aria-live="polite" className="empty:hidden">
          {status.state === "error" ? (
            <p className="field-error rounded-2xl border border-danger/30 bg-danger/5 p-4">
              <CircleAlert aria-hidden="true" className="h-4 w-4 flex-none" strokeWidth={1.75} />
              {status.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="text-sm text-fg-3">{form.privacyNote}</p>
          <MagneticButton>
            <button type="submit" className="btn btn-primary" disabled={!configured || busy} aria-disabled={!configured || busy}>
              <span className="btn-label" data-magnetic-label>
                {busy ? form.sending : form.submit}
              </span>
              <span className="btn-icon" aria-hidden="true">
                {busy ? <LoaderCircle className="animate-spin" strokeWidth={1.75} /> : <ArrowUpRight strokeWidth={1.75} />}
              </span>
            </button>
          </MagneticButton>
        </div>
      </form>
    </div>
  );
}
