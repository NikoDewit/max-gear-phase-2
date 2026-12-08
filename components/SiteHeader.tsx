
/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The navigation bar shown at the top of every MaxGear page. It takes no props. The sport links come
 * from the database with getCatalogOptions, inside Suspense, so the rest of the header shows straight away.
 *
 * It shows the logo, a search box, and links to the shop, wishlist, cart and account pages, and an
 * Admin link for administrator accounts. Logged-in users also see a log-out button.
 * The search box is a plain HTML form that sends the user to /shop?q=their-search, so it works without
 * any JavaScript. It outputs a dark header that wraps neatly onto extra lines on small phone screens.
 */

import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCatalogOptions } from "@/lib/catalog-server";
import LogoutButton from "@/components/LogoutButton";

// links on the right side of the header
const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Cart" },
  { href: "/profile", label: "Account" },
];

export default async function SiteHeader() {
  // Wait until request time before accessing authentication data
  await connection();

  // Check whether the current user is logged in
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;

  // Check the user's role if they are logged in
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    isAdmin = profile?.role === "admin";
  }

  return (
    <header className="bg-pitch text-white">
      {/* Top row: logo, search, links */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 p-4">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          Max<span className="text-blaze">Gear</span>
        </Link>

        {/* search form: submitting goes to /shop?q=... */}
        <form
          action="/shop"
          role="search"
          className="order-last w-full sm:order-none sm:ml-6 sm:w-auto sm:flex-1"
        >
          <input
            type="search"
            name="q"
            placeholder="Search gear..."
            aria-label="Search products"
            className="w-full rounded bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-blaze"
          />
        </form>

        <nav className="ml-auto flex flex-wrap items-center gap-4 text-sm font-semibold">
          {NAV_LINKS
            .filter(
              (link) =>
                !isAdmin ||
                (link.href !== "/wishlist" && link.href !== "/cart"),
            )
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-blaze"
              >
                {link.label}
              </Link>
            ))}

          {/* Only show the Admin link to administrator accounts */}
          {isAdmin && (
            <Link href="/admin" className="hover:text-blaze">
              Admin
            </Link>
          )}

          {/* Only show the logout button when someone is logged in */}
          {user && <LogoutButton />}
        </nav>
      </div>

      {/* Bottom row: sport links */}
      <nav className="bg-pitch-light">
        <ul className="mx-auto flex min-h-9 max-w-6xl gap-5 overflow-x-auto px-4 py-2 text-sm">
          <Suspense fallback={null}>
            <SportLinks />
          </Suspense>
        </ul>
      </nav>
    </header>
  );
}

// Sport links: reads the database, so it streams in after the rest of the header
async function SportLinks() {
  const { sports } = await getCatalogOptions();

  return (
    <>
      {sports.map((sport) => (
        <li key={sport.slug} className="shrink-0">
          <Link href={`/sports/${sport.slug}`} className="hover:text-blaze">
            {sport.name}
          </Link>
        </li>
      ))}
    </>
  );
}
