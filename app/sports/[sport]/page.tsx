/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * One page per sport, for example /sports/hockey. It takes the sport slug from the URL and an
 * optional ?category= value from the query string.
 *
 * It looks the slug up among the sports that have products in the database and shows the 404 page if
 * there is no match. It then loads only the categories that sport has products in and shows them as buttons
 * (All, Apparel, Footwear...) that act as that sport's category pages, followed by a ProductBrowser locked
 * to the sport so only its products are listed. All of that waits on the URL and the database, so it sits
 * inside Suspense and shows placeholder cards until it's ready.
 */
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductBrowser from "@/components/ProductBrowser";
import ProductGrid from "@/components/ProductGrid";
import { findSportBySlug, getCatalogOptions } from "@/lib/catalog-server";

export default function SportPage({
  params,
  searchParams,
}: PageProps<"/sports/[sport]">) {
  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<ProductGrid products={[]} loading />}>
        <SportContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// Everything that needs the URL or the database
async function SportContent({
  params,
  searchParams,
}: PageProps<"/sports/[sport]">) {
  // Read the URL
  const { sport: slug } = await params;
  const { category } = await searchParams;

  // no products use this sport, so show the 404 page
  const sport = await findSportBySlug(slug);
  if (!sport) notFound();

  // Categories this sport actually has
  const { sports, categories } = await getCatalogOptions(sport.name);

  // "All" plus every category; the active one is highlighted
  const tabs = [{ label: "All", href: `/sports/${sport.slug}`, value: "" }].concat(
    categories.map((c) => ({
      label: c,
      href: `/sports/${sport.slug}?category=${encodeURIComponent(c)}`,
      value: c,
    })),
  );
  const active = typeof category === "string" ? category : "";

  return (
    <>
      {/* Heading */}
      <h1 className="mb-4 text-2xl font-bold sm:text-3xl">{sport.name} gear</h1>

      <nav aria-label="Categories" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`rounded-full border px-4 py-2 text-sm ${
              tab.value.toLowerCase() === active.toLowerCase()
                ? "border-pitch bg-pitch text-white"
                : "border-line bg-surface hover:border-pitch"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {/* Products for this sport */}
      <ProductBrowser
        sports={sports}
        categories={categories}
        lockedSport={sport.name}
      />
    </>
  );
}