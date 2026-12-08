
/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * Shows one product as a clickable card in the product grid.
 * It takes a single product prop with the name, brand, price, sport, category and image URL.
 *
 * It formats the price as dollars and falls back to a grey "No image" box when the product has no picture.
 * It outputs a card that links to that product's details page at /products/[id], which Caelan built.
 */
import Link from "next/link";
import type { ProductSummary } from "@/lib/catalog";

type ProductCardProps = {
  product: ProductSummary;
};

export default function ProductCard({ product }: ProductCardProps) {
  // Add a version parameter to request the latest image instead of a cached copy
  const imageUrl = product.image_url
    ? `${product.image_url}${product.image_url.includes("?") ? "&" : "?"}v=2`
    : null;

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition hover:shadow-md"
    >
      {/* Image */}
      <div className="aspect-square bg-chalk">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="h-full w-full object-contain transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            No image
          </div>
        )}
      </div>

      {/* Text */}
      <div className="flex flex-1 flex-col gap-1 p-3">
        {product.brand && (
          <p className="text-xs uppercase tracking-wide text-muted">
            {product.brand}
          </p>
        )}

        <h3 className="font-semibold leading-snug group-hover:text-blaze-dark">
          {product.name}
        </h3>

        {(product.sport || product.category) && (
          <p className="text-xs text-muted">
            {[product.sport, product.category].filter(Boolean).join(" · ")}
          </p>
        )}

        <p className="mt-auto pt-2 text-lg font-bold">
          ${product.price.toFixed(2)}
        </p>
      </div>
    </Link>
  );
}
