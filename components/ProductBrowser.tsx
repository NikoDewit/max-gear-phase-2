/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The "brain" of the browsing pages; it joins the filter bar, the product grid and the page buttons together.
 * It takes the sport and category lists for the dropdowns and an optional lockedSport prop, which sport pages use
 * to always filter by one sport. The filters themselves come from the URL query string (for example ?q=skates&page=2).
 *
 * Every time the URL changes it fetches /api/products with async/await, shows loading placeholders until
 * that URL's results arrive, and cancels the old request if the user changes a filter before it finishes.
 * Picking a filter or page updates the URL, so results can be bookmarked, shared and reached with the Back button.
 * It outputs the filter bar, a result count, the product grid and the pagination bar.
 */
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ProductFilters, { type FilterValues } from "@/components/ProductFilters";
import ProductGrid from "@/components/ProductGrid";
import Pagination from "@/components/Pagination";
import type {
  ProductListResponse,
  ProductSummary,
  Sport,
} from "@/lib/catalog";

type ProductBrowserProps = {
  sports: Sport[];
  categories: string[];
  lockedSport?: string;
};

// everything one fetch gives us, plus which URL it was for
type BrowseResult = {
  key: string;
  products: ProductSummary[];
  total: number;
  totalPages: number;
  error: string;
};

// starting value before anything has loaded
const EMPTY_RESULT: BrowseResult = {
  key: "",
  products: [],
  total: 0,
  totalPages: 1,
  error: "",
};

export default function ProductBrowser({
  sports,
  categories,
  lockedSport,
}: ProductBrowserProps) {
  // URL helpers from Next.js
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // the whole query string as text, e.g. "q=skates&page=2"
  const queryString = searchParams.toString();
  const page = Number(searchParams.get("page")) || 1;

  // State for the results
  // "key" remembers which URL these results belong to
  const [result, setResult] = useState<BrowseResult>(EMPTY_RESULT);

  // this URL's results haven't arrived yet, so we are still loading
  const requestKey = `${queryString}|${lockedSport ?? ""}`;
  const loading = result.key !== requestKey;

  // Fetch products whenever the URL changes
  useEffect(() => {
    // lets us cancel this request if the filters change before it finishes
    const controller = new AbortController();
    const key = `${queryString}|${lockedSport ?? ""}`;

    async function loadProducts() {
      // copy the URL's filters, and force the sport on sport pages
      const params = new URLSearchParams(queryString);
      if (lockedSport) params.set("sport", lockedSport);

      try {
        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        const json = await res.json();

        if (!res.ok) {
          setResult({
            ...EMPTY_RESULT,
            key,
            error: json.error ?? "Could not load products.",
          });
          return;
        }

        const data = json as ProductListResponse;
        setResult({
          key,
          products: data.products,
          total: data.total,
          totalPages: data.totalPages,
          error: "",
        });
      } catch {
        // a cancelled request is expected, not an error to show
        if (controller.signal.aborted) return;
        setResult({
          ...EMPTY_RESULT,
          key,
          error: "Could not load products. Please try again.",
        });
      }
    }

    loadProducts();

    // cleanup: runs when the URL changes again or the page closes
    return () => controller.abort();
  }, [queryString, lockedSport]);

  // Update the URL (which triggers a new fetch)
  function updateUrl(changes: Partial<Record<string, string>>) {
    const params = new URLSearchParams(queryString);

    // set filled-in values, remove empty ones to keep the URL tidy
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }

    // a new filter means starting again from page 1
    if (!("page" in changes)) params.delete("page");

    const next = params.toString();
    router.push(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  // called by the filter bar
  function handleApply(values: FilterValues) {
    updateUrl({ ...values, sort: values.sort === "newest" ? "" : values.sort });
  }

  // called by the "Clear filters" button
  function handleClear() {
    router.push(pathname, { scroll: false });
  }

  // called by the page buttons; also scrolls back to the top
  function handlePageChange(newPage: number) {
    updateUrl({ page: newPage > 1 ? String(newPage) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // current filter values, read from the URL
  const current: FilterValues = {
    q: searchParams.get("q") ?? "",
    sport: searchParams.get("sport") ?? "",
    category: searchParams.get("category") ?? "",
    brand: searchParams.get("brand") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    sort: searchParams.get("sort") ?? "newest",
  };

  // Page layout
  return (
    <div>
      {/* key={queryString} resets the form if the URL changes from elsewhere */}
      <ProductFilters
        key={queryString}
        initial={current}
        sports={sports}
        categories={categories}
        hideSport={Boolean(lockedSport)}
        onApply={handleApply}
        onClear={handleClear}
      />

      {/* result count */}
      {!loading && !result.error && (
        <p className="mb-3 text-sm text-muted">
          {result.total} {result.total === 1 ? "product" : "products"} found
        </p>
      )}

      <ProductGrid
        products={result.products}
        loading={loading}
        error={result.error}
      />

      <Pagination
        page={page}
        totalPages={result.totalPages}
        onChange={handlePageChange}
      />
    </div>
  );
}