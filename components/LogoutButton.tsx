/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: A reusable log-out button for the MaxGear navigation bar. It
 * takes no inputs and uses the browser Supabase client. When clicked, it asks
 * Supabase Auth to end the current session and clear the session cookies. It
 * then redirects the user to the log-in page and refreshes the app so
 * protected content disappears.
 */
"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  // End the session, then send the user to the log-in page
  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button onClick={handleLogout} className="rounded border px-3 py-1">
      Log out
    </button>
  );
}
