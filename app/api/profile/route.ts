/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: REST API route for the logged-in user's own profile. GET takes
 * no body and returns the user's id, email, name, role, and join date. PUT
 * takes a JSON body with a new full name, validates it with Zod, and saves it.
 * Both methods first confirm the user is logged in using requireUser(), and
 * only ever touch the row belonging to that user. Responses are JSON, with
 * 401 for logged-out users, 400 for invalid input, and 500 for database errors.
 */
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/roles";
import { profileUpdateSchema } from "@/lib/validation/auth";

// Columns returned to the client
const PROFILE_COLUMNS = "id, email, full_name, role, created_at";

// GET /api/profile: return the current user's profile
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", auth.user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }
  return NextResponse.json({ profile: data });
}

// PUT /api/profile: update the current user's name
export async function PUT(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  // Read the JSON body, reject bad requests
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  // Validate the input on the server
  const result = profileUpdateSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // Save the new name (the id comes from the verified session, not from the request)
  const { data, error } = await auth.supabase
    .from("profiles")
    .update({ full_name: result.data.fullName })
    .eq("id", auth.user.id)
    .select(PROFILE_COLUMNS)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not update profile." },
      { status: 500 },
    );
  }
  return NextResponse.json({ profile: data });
}
