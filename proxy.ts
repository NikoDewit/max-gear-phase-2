/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Entry point that runs before every matching page request. It
 * takes the incoming request and passes it to updateSession, which refreshes
 * the Supabase session and applies the page access rules. It outputs whatever
 * response updateSession returns, either the requested page or a redirect.
 * The matcher skips static files and images so they load quickly.
 */
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Run on everything except static files and images
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
