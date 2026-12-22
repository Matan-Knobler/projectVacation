import { z } from "zod";

// The rules for everything a visitor can send, in one place.
// The maximum lengths match the database columns (see logic/MysqlTableLogic.ts):
// without them a long value reaches MySQL, fails there and comes back as a 500.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Text that must not be empty. Numbers, lists and objects are rejected.
const text = (label: string, max: number) =>
  z
    .string({ error: (issue) => (issue.input === undefined ? `${label} is required` : `${label} must be text`) })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} can be up to ${max} characters`);

// The Hebrew name and description may be left empty
const optionalText = (label: string, max: number) =>
  z
    .string(`${label} must be text`)
    .trim()
    .max(max, `${label} can be up to ${max} characters`)
    .optional()
    .transform((value) => value || null);

const email = z
  .string({ error: "Email is required" })
  .max(255, "Email can be up to 255 characters")
  .regex(EMAIL_PATTERN, "Invalid email address")
  // Dana@site.dev and dana@site.dev are the same person. Some databases (TiDB)
  // treat them as different texts, so emails are always kept in lowercase.
  .toLowerCase();

export const registerSchema = z.object({
  firstName: text("First name", 45),
  lastName: text("Last name", 45),
  email,
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    // bcrypt only reads the first 72 bytes and silently ignores the rest.
    // It counts bytes, not letters: a Hebrew letter is 2 bytes.
    .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long"),
});

// Login doesn't repeat the registration rules, so a wrong password always gets
// the same answer. It only makes sure both values are text.
export const loginSchema = z.object({
  email: z.string({ error: "Email and password are required" }).min(1, "Email and password are required").toLowerCase(),
  password: z.string({ error: "Email and password are required" }).min(1, "Email and password are required"),
});

const date = (label: string) =>
  z.iso.date({ error: (issue) => (issue.input ? `${label} is not a valid date` : `${label} is required`) });

// The form is sent as multipart (because of the image), so every value arrives as text.
export const vacationSchema = z
  .object({
    destination: text("Destination", 45),
    description: text("Description", 1000),
    destinationHe: optionalText("Hebrew destination", 45),
    descriptionHe: optionalText("Hebrew description", 1000),
    startDate: date("Start date"),
    endDate: date("End date"),
    price: z.coerce
      .number({ error: "Price must be a number" })
      .int("Price must be a whole number")
      .min(1, "Price must be between 1 and 10000")
      .max(10000, "Price must be between 1 and 10000"),
  })
  // "YYYY-MM-DD" dates compare correctly as plain text
  .refine((v) => v.endDate >= v.startDate, "End date must be after start date");

const today = () => new Date().toISOString().slice(0, 10);

// Only for a new vacation: an old one can still be edited after it started.
export const newVacationSchema = vacationSchema.refine(
  (v) => v.startDate >= today(),
  "Start date can't be in the past"
);
