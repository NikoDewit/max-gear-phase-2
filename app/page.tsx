
/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The MaxGear home page, the first page visitors see. It takes no inputs. The sport and category
 * links come from the database with getCatalogOptions, inside Suspense, so the banner shows straight away.
 *
 * The banner has two even columns on wider screens: the welcome text and "Shop all gear" button on the left,
 * and a grid of category buttons on the right that open the shop already filtered, for example
 * /shop?category=Footwear. Under it is a tile for every sport, and at the bottom the NewArrivals component
 * loads the four newest products from the API.
 */
import { Suspense } from "react";
import Link from "next/link";
import NewArrivals from "@/components/NewArrivals";
import { getCatalogOptions } from "@/lib/catalog-server";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      {/* Welcome banner: two columns on wider screens, stacked on phones */}
      <section className="mb-10 grid gap-8 rounded-xl bg-pitch p-6 text-white sm:p-10 md:grid-cols-2 md:items-center">
        {/* Left: welcome text and shop button */}
        <div>
          <h1 className="mb-4 text-3xl font-extrabold sm:text-5xl">
            Play harder with MaxGear
          </h1>

          <p className="mb-6 max-w-xl text-white/80">
            Skates, cleats, jerseys and equipment for the sports you love.
          </p>

          <Link
            href="/shop"
            className="mx-auto block w-fit rounded bg-blaze-dark px-6 py-3 font-semibold text-on-accent hover:brightness-110"
          >
            Shop all gear
          </Link>
        </div>

        {/* Right: shop by category (from the database) */}
        <Suspense fallback={null}>
          <CategoryLinks />
        </Suspense>
      </section>

      {/* Shop by sport (from the database) */}
      <Suspense fallback={null}>
        <SportTiles />
      </Suspense>

      {/* New arrivals */}
      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-bold sm:text-2xl">New arrivals</h2>

          <Link
            href="/shop"
            className="text-sm text-blaze-dark hover:underline"
          >
            See all
          </Link>
        </div>

        <NewArrivals />
      </section>
    </main>
  );
}

// Shop by category: an even grid of buttons, styled for the navy banner
async function CategoryLinks() {
  const { categories } = await getCatalogOptions();

  // nothing to show until there are products
  if (categories.length === 0) return null;

  return (
    <div>
      <h2 className="mb-3 text-center text-lg font-bold">
        Shop by category
      </h2>

      <div className="grid grid-cols-2 gap-3">
        {categories.map((category) => (
          <Link
            key={category}
            href={`/shop?category=${encodeURIComponent(category)}`}
            className="rounded-lg border border-white/30 px-4 py-3 text-center font-semibold hover:bg-pitch-light"
          >
            {category}
          </Link>
        ))}
      </div>
    </div>
  );
}

// Shop by sport: a tile for every sport that has products
async function SportTiles() {
  const { sports } = await getCatalogOptions();

  // nothing to show until there are products
  if (sports.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-bold sm:text-2xl">
        Shop by sport
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {sports.map((sport) => (
          <Link
            key={sport.slug}
            href={`/sports/${sport.slug}`}
            className="group relative flex h-40 items-end overflow-hidden rounded-lg border border-line bg-surface transition hover:border-blaze-dark sm:h-48"
          >
            {/* Sport image */}
            {sport.imageUrl && (
              <div
                role="img"
                aria-label={`${sport.name} equipment`}
                className="absolute inset-0 bg-cover bg-center transition duration-300 group-hover:scale-105"
                style={{
                  backgroundImage: `url("${sport.imageUrl}")`,
                }}
              />
            )}

            {/* Dark overlay for readable sport name */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

            {/* Sport name */}
            <span className="relative z-10 w-full px-2 py-3 text-center font-bold text-white transition group-hover:text-blaze">
              {sport.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
