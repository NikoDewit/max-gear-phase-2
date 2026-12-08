/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The navigation bar shown at the top of every MaxGear page. It takes no props. The sport links come
 * from the database with getCatalogOptions, inside Suspense, so the rest of the header shows straight away.
 *
 * It shows the logo, a search box, and links to the shop, wishlist, cart and account pages, with a row of
 * sport links underneath for every sport that has products. The search box is a plain HTML form that sends
 * the user to /shop?q=their-search, so it works without any JavaScript. It outputs a dark header that wraps
 * neatly onto extra lines on small phone screens.
 */
import { Suspense } from "react";
import Link from "next/link";
import { getCatalogOptions } from "@/lib/catalog-server";

// links on the right side of the header
const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Cart" },
  { href: "/profile", label: "Account" },
];

export default function SiteHeader() {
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

        <nav className="ml-auto flex gap-4 text-sm font-semibold">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-blaze">
              {link.label}
            </Link>
          ))}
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