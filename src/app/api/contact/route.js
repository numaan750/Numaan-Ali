import { NextResponse } from "next/server";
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
  const subject = `${form.emailSubject} — ${projectType} — ${name}`;
  const text = [`Name: ${name}`, `Email: ${email}`, `Project type: ${projectType}`, "", message].join("\n");
  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.6;color:#0d111a">
      <p><strong>Name:</strong> ${escapeHtml(name)}<br/>
      <strong>Email:</strong> ${escapeHtml(email)}<br/>
      <strong>Project type:</strong> ${escapeHtml(projectType)}</p>
      <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
    </div>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: config.from, to: [config.to], reply_to: email, subject, text, html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[contact] Resend rejected the message:", response.status, detail.slice(0, 300));
      return reply({ error: "delivery_failed" }, 502);
    }
  } catch (error) {
    console.error("[contact] Delivery failed:", error);
    return reply({ error: "delivery_failed" }, 502);
  }

  return reply({ ok: true });
}
