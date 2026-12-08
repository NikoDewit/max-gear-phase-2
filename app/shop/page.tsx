/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The main shop page at /shop, where customers browse every product. It takes its filters from the
 * URL query string, for example /shop?q=skates or /shop?category=Footwear.
 *
 * It loads the sport and category lists for the filter dropdowns from the database inside Suspense, and the page itself
 * only adds a heading; all searching, filtering, sorting and paging is done by the ProductBrowser component.
 * It is wrapped in Suspense because ProductBrowser reads the URL in the browser, and it shows placeholder
 * cards until that is ready.
 */
import { Suspense } from "react";
import type { Metadata } from "next";
import ProductBrowser from "@/components/ProductBrowser";
import ProductGrid from "@/components/ProductGrid";
import { getCatalogOptions } from "@/lib/catalog-server";

export const metadata: Metadata = {
  title: "Shop | MaxGear",
};

export default function ShopPage() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      {/* Heading */}
      <h1 className="mb-4 text-2xl font-bold sm:text-3xl">Shop all gear</h1>

      {/* Browser (filters + grid + pages) */}
      <Suspense fallback={<ProductGrid products={[]} loading />}>
        <ShopBrowser />
      </Suspense>
    </main>
  );
}

// Loads the lists for the filter dropdowns, then shows the browser
async function ShopBrowser() {
  const { sports, categories } = await getCatalogOptions();
  return <ProductBrowser sports={sports} categories={categories} />;
}