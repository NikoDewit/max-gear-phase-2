/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Shared Zod validation schemas for MaxGear user input. It takes
 * raw values from forms or API request bodies, such as a name, email, and
 * password. It checks each value against rules for length and format. It
 * outputs either the cleaned, validated data or a list of readable error
 * messages. The same schemas can be used in the browser and in API routes so
 * the rules stay consistent.
 */
import { z } from "zod";

// Rules for creating a new account
export const signUpSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

// Rules for logging in (only checks the fields are filled in, not password strength)
export const loginSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

// Rules for updating a profile (users may change their name only, never their role)
export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your name.").max(100),
});
