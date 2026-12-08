import fs from "node:fs";
import path from "node:path";

/* Server-only helpers. Import these from Server Components and Route Handlers only. */

const PUBLIC_DIR = path.join(process.cwd(), "public");

/** True when a path like "/resume.pdf" exists inside /public. */
export function publicFileExists(publicPath) {
  if (typeof publicPath !== "string" || !publicPath.startsWith("/")) return false;
  const clean = decodeURIComponent(publicPath.split(/[?#]/)[0]);
  const absolute = path.join(PUBLIC_DIR, clean);
  if (!absolute.startsWith(PUBLIC_DIR)) return false;
  try {
    return fs.statSync(absolute).isFile();
  } catch {
    return false;
  }
}

/** Contact delivery settings from environment variables (never sent to the browser). */
export function getContactConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const to = process.env.CONTACT_TO_EMAIL?.trim() ?? "";
  const from = process.env.CONTACT_FROM_EMAIL?.trim() ?? "";
  return { configured: Boolean(apiKey && to && from), apiKey, to, from };
}

export function isContactConfigured() {
  return getContactConfig().configured;
}
