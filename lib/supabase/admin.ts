/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Creates a Supabase client with full administrative access for
 * trusted server-side code. It takes no direct inputs and reads the project
 * URL and secret service key from environment variables. It builds a client
 * that bypasses Row Level Security, with no session saved. It returns the
 * client for tasks that regular users are not allowed to do, such as
 * promoting a user to admin. It must never be imported into browser code.
 */
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
