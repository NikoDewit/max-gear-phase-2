/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Creates the Supabase client used inside React components that
 * run in the browser. It takes no direct inputs and reads the project URL and
 * publishable key from environment variables. It builds a browser client that
 * stores the user's session in cookies. It returns the client so components
 * can sign users up, log them in, and log them out. This client follows Row
 * Level Security, so it can only access data the logged-in user is allowed to see.
 */
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
