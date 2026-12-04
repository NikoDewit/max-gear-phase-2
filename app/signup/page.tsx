/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Sign-up page for new MaxGear customers. It takes a full name,
 * email, and password entered into a form. When submitted, it validates the
 * password length and sends the details to Supabase Auth, which creates the
 * account and a matching profile row. It outputs either an error message,
 * a "check your email" notice if confirmation is enabled, or a redirect to the
 * home page once the user is signed in. New users always receive the
 * regular "user" access level.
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
    <main className="mx-auto mt-16 w-full max-w-md px-4">
      <h1 className="mb-6 text-2xl font-bold">Create your account</h1>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          className="rounded border p-2"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded border p-2"
        />
        <input
          type="password"
          placeholder="Password (8+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="rounded border p-2"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-black p-2 text-white disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
