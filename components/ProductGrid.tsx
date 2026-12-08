/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * Lays out a list of products in a responsive grid and handles the in-between states.
 * It takes the products array, a loading flag, an error message, and how many placeholder cards to show while loading.
 *
 * While loading it shows grey pulsing placeholder cards, on an error it shows the message in red,
 * and with no results it shows a friendly "no products" note. Otherwise it outputs one ProductCard per product,
 * two per row on phones and up to four per row on wide screens.
 */
import ProductCard from "@/components/ProductCard";
import type { ProductSummary } from "@/lib/catalog";

type ProductGridProps = {
  products: ProductSummary[];
  loading: boolean;
  error?: string;
  skeletonCount?: number;
};

// shared grid classes: 2 columns on phones, 3 on tablets, 4 on desktops
const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";

export default function ProductGrid({
  products,
  loading,
  error = "",
  skeletonCount = 8,
}: ProductGridProps) {
  // Loading: grey placeholder cards
  if (loading) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <div
            key={i}
            className="animate-pulse overflow-hidden rounded-lg border border-line bg-surface"
          >
            <div className="aspect-square bg-line" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-1/3 rounded bg-line" />
              <div className="h-4 w-3/4 rounded bg-line" />
              <div className="h-5 w-1/4 rounded bg-line" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <p className="rounded-lg border border-foul/30 bg-surface p-4 text-foul">
        {error}
      </p>
    );
  }

  // No results
  if (products.length === 0) {
    return (
      <p className="rounded-lg border border-line bg-surface p-6 text-center text-muted">
        No products match your search. Try removing a filter.
      </p>
    );
  }

  // Results
  return (
    <div className={GRID}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
