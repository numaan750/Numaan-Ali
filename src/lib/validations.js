import { z } from "zod";

export const CONTACT_LIMITS = {
  name: 80,
  email: 254,
  messageMin: 20,
  messageMax: 4000,
};

/** Minimum time (ms) a human needs to fill the form; faster submissions are treated as bots. */
export const MIN_FILL_TIME_MS = 2500;

/** Name of the hidden honeypot field. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = "company_website";

/**
 * Contact form schema shared by the client form and the API route so both
 * validate identically. Messages and project types come from
 * portfolio.contact.form (passed in, so the client bundle stays small).
 */
export function createContactSchema(messages, projectTypes) {
  return z.object({
    name: z.string().trim().min(1, messages.nameRequired).max(CONTACT_LIMITS.name, messages.nameTooLong),
    email: z
      .string()
      .trim()
      .max(CONTACT_LIMITS.email, messages.emailInvalid)
      .pipe(z.email(messages.emailInvalid)),
    projectType: z
      .string()
      .trim()
      .refine((value) => projectTypes.includes(value), messages.projectTypeRequired),
    message: z
      .string()
      .trim()
      .min(CONTACT_LIMITS.messageMin, messages.messageTooShort)
      .max(CONTACT_LIMITS.messageMax, messages.messageTooLong),
  });
}
