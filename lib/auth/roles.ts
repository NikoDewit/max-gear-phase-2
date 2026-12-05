/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Shared helpers that API routes use to check who is making a
 * request. It takes no direct inputs and reads the session cookies of the
 * incoming request through the server Supabase client. It confirms the user's
 * identity with Supabase Auth and looks up their role in the profiles table.
 * It outputs either the verified user, their role, and a Supabase client, or a
 * ready-made 401 (not logged in) or 403 (not an admin) response. Group members call
 * requireUser() or requireAdmin() at the top of each protected route.
 */
import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type Role = "user" | "admin";

// What the helpers return when the check passes or fails
type AuthSuccess = {
  ok: true;
  supabase: SupabaseClient;
  user: User;
  role: Role;
};
type AuthFailure = { ok: false; response: NextResponse };

// Requires a logged-in user
export async function requireUser(): Promise<AuthSuccess | AuthFailure> {
  const supabase = await createClient();

  // getUser() verifies the session with Supabase
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      ),
    };
  }

  // Look up the user's access level
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role: Role = profile?.role === "admin" ? "admin" : "user";
  return { ok: true, supabase, user, role };
}

// Requires an admin
export async function requireAdmin(): Promise<AuthSuccess | AuthFailure> {
  const auth = await requireUser();
  if (!auth.ok) return auth;

  if (auth.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      ),
    };
  }
  return auth;
}
