/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Creates the Supabase client used in API routes and server
 * components. It takes no direct inputs and reads the project URL and
 * publishable key from environment variables, plus the session cookies from
 * the incoming request. It builds a client that acts as the logged-in user,
 * so Row Level Security rules apply. It returns the client so server code can
 * identify the current user and query the database on their behalf.
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Read all cookies from the incoming request
        getAll() {
          return cookieStore.getAll();
        },
        // Save refreshed session cookies
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[],
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {}
        },
      },
    },
  );
}
