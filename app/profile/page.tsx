
/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Profile page where a logged-in MaxGear user can view and edit
 * their account details. On load it fetches the user's profile from
 * /api/profile. It displays the email, role, and join date as read-only
 * information and the full name as an editable field. When the form is
 * submitted it sends the new name to the API with a PUT request and shows a
 * success or error message based on the response.
 *
 * The page also provides account shortcuts for the wishlist and shopping cart.
 * Administrator accounts receive an additional shortcut to Product Management.
 * The layout uses the shared Stadium Night colour tokens.
 */

"use client";

import Link from "next/link";
import { useEffect, useState, type SyntheticEvent } from "react";

type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: "user" | "admin";
  created_at: string;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load the profile once when the page opens
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/profile");
        const body = await res.json();

        if (res.ok) {
          setProfile(body.profile);
          setFullName(body.profile.full_name ?? "");
        } else {
          setError(body.error ?? "Could not load your profile.");
        }
      } catch {
        setError("Something went wrong while loading your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  // Send the new name to the API
  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName }),
      });

      const body = await res.json();

      if (res.ok) {
        setProfile(body.profile);
        setFullName(body.profile.full_name ?? "");
        setMessage("Your profile has been updated successfully.");
      } else {
        setError(body.error ?? "Could not update your profile.");
      }
    } catch {
      setError("Something went wrong while updating your profile.");
    } finally {
      setSaving(false);
    }
  }

  // Show a loading message while retrieving the profile
  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-line bg-surface p-10 text-center">
          <p className="font-medium text-ink">Loading your account...</p>
          <p className="mt-2 text-sm text-muted">
            Please wait while we retrieve your profile.
          </p>
        </div>
      </main>
    );
  }

  // Display an error if the profile could not be retrieved
  if (!profile) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6">
        <div
          role="alert"
          className="rounded-xl border border-foul/40 bg-foul/10 p-6"
        >
          <h1 className="text-xl font-bold text-ink">
            Unable to load your account
          </h1>
          <p className="mt-2 text-sm text-foul">
            {error || "Could not load your profile."}
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-md bg-blaze-dark px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-blaze"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  const displayName = fullName.trim() || "MaxGear Member";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const memberSince = new Date(profile.created_at).toLocaleDateString(
    "en-CA",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );

  const isAdmin = profile.role === "admin";

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      {/* Page heading */}
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-blaze-dark">
          MaxGear Account
        </p>

        <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
          My Account
        </h1>

        <p className="mt-2 text-sm text-muted">
          Manage your personal information and access your MaxGear services.
        </p>
      </div>

      {/* Welcome section */}
      <section className="mb-8 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="h-2 bg-blaze-dark" />

        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          {/* Profile avatar */}
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-pitch-light text-3xl font-bold text-white">
            {avatarLetter}
          </div>

          {/* Account information */}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold uppercase tracking-wider text-muted">
              Welcome back
            </p>

            <h2 className="mt-1 break-words text-2xl font-bold text-ink">
              {displayName}
            </h2>

            <p className="mt-1 break-all text-sm text-muted">
              {profile.email}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-blaze-dark/10 px-3 py-1 text-xs font-semibold capitalize text-blaze-dark">
                {isAdmin ? "Administrator" : "Customer account"}
              </span>

              <span className="rounded-full bg-turf/10 px-3 py-1 text-xs font-semibold text-turf">
                Active account
              </span>
            </div>
          </div>

          {/* Membership date */}
          <div className="border-t border-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Member since
            </p>
            <p className="mt-1 font-semibold text-ink">
              {memberSince}
            </p>
          </div>
        </div>
      </section>

      {/* Account shortcuts */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-bold text-ink">
          Quick Access
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Customer-only wishlist and shopping cart shortcuts */}
          {!isAdmin && (
            <>
              {/* Wishlist shortcut */}
              <Link
                href="/wishlist"
                className="group rounded-xl border border-line bg-surface p-6 transition hover:border-blaze hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blaze-dark/10 text-2xl text-blaze-dark">
                    ♡
                  </div>

                  <span className="text-xl text-muted transition group-hover:translate-x-1 group-hover:text-blaze-dark">
                    →
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-ink">
                  My Wishlist
                </h3>

                <p className="mt-1 text-sm text-muted">
                  View the products you have saved for later.
                </p>
              </Link>

              {/* Shopping cart shortcut */}
              <Link
                href="/cart"
                className="group rounded-xl border border-line bg-surface p-6 transition hover:border-blaze hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blaze-dark/10 text-2xl text-blaze-dark">
                    🛒
                  </div>

                  <span className="text-xl text-muted transition group-hover:translate-x-1 group-hover:text-blaze-dark">
                    →
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-ink">
                  Shopping Cart
                </h3>

                <p className="mt-1 text-sm text-muted">
                  Review the products you are planning to purchase.
                </p>
              </Link>
            </>
          )}

          {/* Admin-only product management shortcut */}
          {isAdmin && (
            <Link
              href="/admin"
              className="group rounded-xl border border-line bg-surface p-6 transition hover:border-blaze hover:shadow-md sm:col-span-2"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blaze-dark/10 text-2xl text-blaze-dark">
                  ⚙
                </div>

                <span className="text-xl text-muted transition group-hover:translate-x-1 group-hover:text-blaze-dark">
                  →
                </span>
              </div>

              <h3 className="mt-4 font-bold text-ink">
                Product Management
              </h3>

              <p className="mt-1 text-sm text-muted">
                Manage products, update prices, and maintain store inventory.
              </p>

              <span className="mt-4 inline-block text-sm font-semibold text-blaze-dark">
                Open Admin Dashboard →
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* Personal information */}
      <section className="rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-ink">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-muted">
            Update your profile details below.
          </p>
        </div>

        {/* Read-only account information */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-chalk p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Email Address
            </p>

            <p className="mt-2 break-all font-medium text-ink">
              {profile.email}
            </p>
          </div>

          <div className="rounded-lg bg-chalk p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Account Role
            </p>

            <p className="mt-2 font-medium capitalize text-ink">
              {profile.role}
            </p>
          </div>
        </div>

        {/* Editable profile information */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-semibold text-ink"
            >
              Full Name
            </label>

            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={100}
              className="w-full rounded-lg border border-line bg-chalk px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-blaze"
              placeholder="Enter your full name"
            />

            <p className="mt-2 text-xs text-muted">
              This name will be displayed on your account.
            </p>
          </div>

          {/* Success message */}
          {message && (
            <div
              role="status"
              className="rounded-lg border border-turf/40 bg-turf/10 p-4 text-sm font-medium text-turf"
            >
              {message}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-foul/40 bg-foul/10 p-4 text-sm font-medium text-foul"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blaze-dark px-6 py-3 text-sm font-semibold text-on-accent transition hover:bg-blaze disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            <span className="text-xs text-muted">
              Your account information is securely saved.
            </span>
          </div>
        </form>
      </section>

      {/* Account footer */}
      <div className="mt-6 text-center">
        <p className="text-xs text-muted">
          Thank you for being part of MaxGear.
        </p>
      </div>
    </main>
  );
}
