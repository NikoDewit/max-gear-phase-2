/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Log-in page for existing MaxGear users. It takes an email and
 * password entered into a form. When submitted, it sends them to Supabase Auth
 * to verify the credentials and start a session stored in cookies. It outputs
 * an error message if the details are wrong, or redirects the user to the
 * home page after a successful log-in. The page refreshes afterward so the
 * rest of the app picks up the new session. The layout uses the shared
 * Stadium Night colour tokens from globals.css.
 */
"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation/auth";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  // Form field and status state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Ask Supabase Auth to verify the credentials and start a session
  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    // Check the fields with the shared schema before contacting Supabase
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setLoading(true);

    // Use the validated values so any trimming or cleanup applies
    const { error } = await supabase.auth.signInWithPassword(result.data);
    setLoading(false);

    if (error) {
      setError("Invalid email or password.");
    } else {
      // Go back to the page the user originally wanted, if it's a safe on-site path
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      router.push(safeNext);
      router.refresh();
    }
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12 sm:py-16">
      {/* Heading */}
      <div className="mb-6 text-center">
        <h1 className="mt-2 text-3xl font-bold text-ink">Log in</h1>
      </div>

      {/* Log-in card */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="h-2 bg-blaze-dark" />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5 p-6 sm:p-8"
        >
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
              autoComplete="current-password"
              placeholder="Your password"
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

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blaze-dark px-6 py-3 text-sm font-semibold text-on-accent transition hover:bg-blaze disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>
      </section>

      <p className="mt-6 text-center text-sm text-muted">
        New to MaxGear?{" "}
        <Link
          href="/signup"
          className="font-semibold text-blaze-dark hover:underline"
        >
          Create an account
        </Link>
      </p>
    </main>
  );
}
