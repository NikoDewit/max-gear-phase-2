/*
 * Name: Niko Dewit
 * Date: 2026-12-04
 * Description: Runs on every page request to refresh the user's Supabase
 * session and enforce page access rules. It takes the incoming request and
 * reads its cookies. It verifies the user with Supabase Auth, then checks the
 * requested path: some pages need a login, admin pages need the admin role,
 * and logged-in users are kept away from the log-in and sign-up pages. It
 * outputs either the normal response with refreshed cookies or a redirect to
 * the log-in page or home page.
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages that require any logged-in user
const LOGIN_REQUIRED = ["/profile", "/cart", "/wishlist"];
// Pages that require the admin role
const ADMIN_ONLY = ["/admin"];
// Pages logged-in users don't need to see
const GUEST_ONLY = ["/login", "/signup"];

// True if the path is the prefix itself or sits underneath it (e.g. /admin/products)
function matches(path: string, prefixes: string[]) {
  return prefixes.some((p) => path === p || path.startsWith(p + "/"));
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        // Save refreshed session cookies on both the request and the response
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[],
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Verify the user with Supabase
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Redirect while keeping any refreshed session cookies
  function redirectTo(pathname: string, next?: string) {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = next ? `?next=${encodeURIComponent(next)}` : "";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }

  // Logged-out visitors can't open protected pages
  if (!user && (matches(path, LOGIN_REQUIRED) || matches(path, ADMIN_ONLY))) {
    return redirectTo("/login", path);
  }

  // Logged-in users don't need the log-in or sign-up pages
  if (user && matches(path, GUEST_ONLY)) {
    return redirectTo("/");
  }

  // Only admins can open admin pages
  if (user && matches(path, ADMIN_ONLY)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return redirectTo("/");
    }
  }

  return response;
}
