import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { portfolio } from "@/data/portfolio";
import { HONEYPOT_FIELD, MIN_FILL_TIME_MS, createContactSchema } from "@/lib/validations";
import { getContactConfig } from "@/lib/server-utils";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 20_000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
/* Best-effort limiter (per server instance). Use a shared store such as
   Upstash/Redis if you need strict limits across serverless instances. */
const attempts = new Map();

function isRateLimited(key) {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) attempts.clear();
  return recent.length > RATE_MAX;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function reply(body, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const { host } = new URL(origin);
    const allowed = [request.headers.get("x-forwarded-host"), request.headers.get("host")].filter(Boolean);
    return allowed.includes(host);
  } catch {
    return false;
  }
}

export async function POST(request) {
  if (!isSameOrigin(request)) return reply({ error: "forbidden" }, 403);

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return reply({ error: "payload_too_large" }, 413);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "anonymous";
  if (isRateLimited(ip)) return reply({ error: "rate_limited" }, 429);

  let body;
  try {
    body = await request.json();
  } catch {
    return reply({ error: "invalid_json" }, 400);
  }
  if (!body || typeof body !== "object") return reply({ error: "invalid_body" }, 400);

  /* Spam protection: honeypot must be empty and the form can't be filled instantly. */
  const honeypot = body[HONEYPOT_FIELD];
  const elapsed = Number(body.elapsedMs);
  if ((typeof honeypot === "string" && honeypot.trim() !== "") || !Number.isFinite(elapsed) || elapsed < MIN_FILL_TIME_MS) {
    return reply({ error: "rejected" }, 422);
  }

  const { form } = portfolio.contact;
  const parsed = createContactSchema(form.validation, form.fields.projectType.options).safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return reply({ error: "validation", fieldErrors }, 400);
  }

  const config = getContactConfig();
  if (!config.configured) return reply({ error: "not_configured" }, 503);

  const { name, email, projectType, message } = parsed.data;
  const subject = `${form.emailSubject} - ${projectType}`;
  const receivedAt = new Date().toISOString();
  const text = [
    `NEW WEBSITE ENQUIRY`,
    `${portfolio.site.brandName} portfolio contact form`,
    "",
    "CONTACT DETAILS",
    `Name: ${name}`,
    `Email: ${email}`,
    `Project type: ${projectType}`,
    `Received: ${receivedAt}`,
    "",
    "MESSAGE",
    message,
    "",
    "Reply directly to this email to respond to the sender.",
  ].join("\n");
  const html = `
    <div style="margin:0;background:#f3f4f6;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#172033;line-height:1.6">
      <div style="max-width:640px;margin:0 auto;overflow:hidden;border:1px solid #e5e7eb;border-radius:16px;background:#ffffff">
        <div style="padding:28px 32px;background:#111827;color:#ffffff">
          <p style="margin:0 0 8px;color:#a5b4fc;font-size:12px;font-weight:700;letter-spacing:1.5px">NEW WEBSITE ENQUIRY</p>
          <h1 style="margin:0;font-size:24px;line-height:1.3">${escapeHtml(portfolio.site.brandName)} portfolio</h1>
          <p style="margin:8px 0 0;color:#d1d5db">A visitor submitted the contact form on your website.</p>
        </div>
        <div style="padding:28px 32px">
          <h2 style="margin:0 0 16px;font-size:16px">Contact details</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr><td style="padding:8px 12px 8px 0;color:#6b7280">Name</td><td style="padding:8px 0;font-weight:600">${escapeHtml(name)}</td></tr>
            <tr><td style="padding:8px 12px 8px 0;color:#6b7280">Email</td><td style="padding:8px 0"><a href="mailto:${escapeHtml(email)}" style="color:#4338ca">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding:8px 12px 8px 0;color:#6b7280">Project type</td><td style="padding:8px 0">${escapeHtml(projectType)}</td></tr>
            <tr><td style="padding:8px 12px 8px 0;color:#6b7280">Received (UTC)</td><td style="padding:8px 0">${receivedAt}</td></tr>
          </table>
          <h2 style="margin:28px 0 12px;font-size:16px">Message</h2>
          <div style="padding:16px;border:1px solid #e5e7eb;border-radius:10px;background:#f9fafb;white-space:pre-wrap;font-size:14px">${escapeHtml(message)}</div>
          <p style="margin:24px 0 0;color:#4b5563;font-size:13px">You can reply directly to this email to respond to the sender.</p>
        </div>
        <div style="padding:16px 32px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:12px">Automatically sent from the ${escapeHtml(portfolio.site.brandName)} portfolio contact form.</div>
      </div>
    </div>`;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: config.email, pass: config.appPassword.replace(/\s+/g, "") },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    });
    await transporter.sendMail({
      from: { name: `${portfolio.site.brandName} Portfolio`, address: config.email },
      to: config.email,
      replyTo: email,
      subject,
      text,
      html,
    });
  } catch (error) {
    console.error("[contact] Delivery failed:", error);
    return reply({ error: "delivery_failed" }, 502);
  }

  return reply({ ok: true });
}
