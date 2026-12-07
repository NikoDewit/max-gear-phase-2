
/*
 * Name: Daniel Carpintero
 * Date: 2026-12-07
 * Description: This file creates the MaxGear administrator product dashboard.
 * It accepts product information from the protected admin products API.
 * It processes the returned data using React state and effects to display
 * products, prices, categories, and stock quantities for each available size.
 * It outputs a responsive dashboard with loading, error, and empty states,
 * allowing administrators to review the current product catalogue.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

// Product information returned by the admin products API
type ProductSize = {
  id: number;
  size: string;
  stock: number;
};

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  brand: string | null;
  sport: string | null;
  category: string | null;
  image_url: string | null;
  release_date: string | null;
  created_at: string;
  product_sizes: ProductSize[];
};

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve products and stock from the protected API
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/products");
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Could not load products.");
      }

      setProducts(body.products);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load products when the dashboard first opens
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Calculate the total stock across all sizes of a product
  function getTotalStock(sizes: ProductSize[]) {
    return sizes.reduce((total, item) => total + item.stock, 0);
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* Dashboard heading and account actions */}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            MaxGear Administration
          </p>
          <h1 className="mt-1 text-3xl font-bold text-zinc-900">
            Product Management
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            View products and manage your store inventory.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="rounded border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <LogoutButton />
        </div>
      </header>

      {/* Product catalogue and inventory */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-900">
            Products
          </h2>

          <span className="text-sm text-zinc-500">
            {products.length} products
          </span>
        </div>

        {/* Loading state */}
        {loading && (
          <p className="rounded-lg border border-zinc-200 p-8 text-center text-zinc-600">
            Loading products...
          </p>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadProducts}
              className="mt-3 rounded bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-lg border border-zinc-200 p-10 text-center">
            <h3 className="font-semibold text-zinc-900">
              No products found
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Your product catalogue is currently empty.
            </p>
          </div>
        )}

        {/* Product list */}
        {!loading && !error && products.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-zinc-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] divide-y divide-zinc-200 text-left">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Product
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Brand / Category
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Price
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Stock by Size
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Total Stock
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-200 bg-white">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-zinc-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-zinc-900">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          ID: {product.id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-zinc-600">
                        <p>{product.brand ?? "No brand"}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {product.category ?? "No category"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-zinc-900">
                        ${Number(product.price).toFixed(2)}
                      </td>

                      <td className="px-5 py-4 text-sm text-zinc-600">
                        {product.product_sizes.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {product.product_sizes.map((item) => (
                              <span
                                key={item.id}
                                className="rounded bg-zinc-100 px-2 py-1 text-xs"
                              >
                                {item.size}: {item.stock}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-zinc-400">
                            No sizes
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-zinc-900">
                        {getTotalStock(product.product_sizes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
