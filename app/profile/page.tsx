/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Profile page where a logged-in MaxGear user can view and edit
 * their account details. On load it fetches the user's profile from
 * /api/profile. It displays the email, role, and join date as read-only
 * information and the full name as an editable field. When the form is
 * submitted it sends the new name to the API with a PUT request and shows a
 * success or error message based on the response.
 */
"use client";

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
      const res = await fetch("/api/profile");
      const body = await res.json();

      if (res.ok) {
        setProfile(body.profile);
        setFullName(body.profile.full_name ?? "");
      } else {
        setError(body.error ?? "Could not load your profile.");
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  // Send the new name to the API
  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName }),
    });
    const body = await res.json();
    setSaving(false);

    if (res.ok) {
      setProfile(body.profile);
      setMessage("Profile updated.");
    } else {
      setError(body.error ?? "Could not update your profile.");
    }
  }

  if (loading) return <p className="mt-16 text-center">Loading...</p>;

  return (
    <main className="mx-auto mt-16 w-full max-w-md px-4">
      <h1 className="mb-6 text-2xl font-bold">My Profile</h1>

      {profile && (
        <>
          <dl className="mb-6 space-y-1 text-sm">
            <div>
              <dt className="inline font-semibold">Email: </dt>
              <dd className="inline">{profile.email}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Role: </dt>
              <dd className="inline capitalize">{profile.role}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Member since: </dt>
              <dd className="inline">
                {new Date(profile.created_at).toLocaleDateString()}
              </dd>
            </div>
          </dl>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            <label htmlFor="fullName" className="text-sm font-semibold">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded border p-2"
            />
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-black p-2 text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </>
      )}

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {message && <p className="mt-4 text-sm text-green-700">{message}</p>}
    </main>
  );
}
