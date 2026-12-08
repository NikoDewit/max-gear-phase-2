/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Sign-up page for new MaxGear customers. It takes a full name,
 * email, and password entered into a form. When submitted, it validates the
 * password length and sends the details to Supabase Auth, which creates the
 * account and a matching profile row. It outputs either an error message,
 * a "check your email" notice if confirmation is enabled, or a redirect to the
 * home page once the user is signed in. New users always receive the
 * regular "user" access level. The layout uses the shared Stadium Night
 * colour tokens from globals.css.
 */
"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { signUpSchema } from "@/lib/validation/auth";

export default function SignUpPage() {
  const router = useRouter();
  const supabase = createClient();

  // Form field and status state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Validate the form, then ask Supabase Auth to create the account
  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    const result = signUpSchema.safeParse({ fullName, email, password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);

    if (error) {
      setError(error.message);
    } else if (data.session) {
      // Signed in immediately (email confirmation is off)
      router.push("/");
      router.refresh();
    } else {
      // Email confirmation is on, so the user must confirm first
      setMessage(
        "Account created! Check your email to confirm it, then log in.",
      );
    }
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12 sm:py-16">
      {/* Heading */}
      <div className="mb-6 text-center">
        <h1 className="mt-2 text-3xl font-bold text-ink">
          Create your account
        </h1>
      </div>

      {/* Sign-up card */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="h-2 bg-blaze-dark" />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5 p-6 sm:p-8"
        >
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-semibold text-ink"
            >
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full rounded-lg border border-line bg-chalk px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-blaze"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-ink"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-line bg-chalk px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-blaze"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-ink"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-line bg-chalk px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-blaze"
            />
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-foul/40 bg-foul/10 p-3 text-sm font-medium text-foul"
            >
              {error}
            </div>
          )}

          {/* Success message */}
          {message && (
            <div
              role="status"
              className="rounded-lg border border-turf/40 bg-turf/10 p-3 text-sm font-medium text-turf"
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blaze-dark px-6 py-3 text-sm font-semibold text-on-accent transition hover:bg-blaze disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>
      </section>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-blaze-dark hover:underline"
        >
          Log in
        </Link>
      </p>
    </main>
  );
}
