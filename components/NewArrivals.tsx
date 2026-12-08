/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The "New arrivals" strip on the home page. It takes no props and runs in the browser.
 *
 * When the home page opens it calls /api/products?sort=newest&limit=4 with async/await to get the four newest
 * products, showing placeholder cards while it waits. If the request fails it keeps an error message in state
 * instead of crashing the page. It outputs the products using the shared ProductGrid component.
 */
"use client";

import { useEffect, useState } from "react";
import ProductGrid from "@/components/ProductGrid";
import type { ProductSummary } from "@/lib/catalog";

export default function NewArrivals() {
  // State
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the four newest products once
  useEffect(() => {
    async function loadNewest() {
      try {
        const res = await fetch("/api/products?sort=newest&limit=4");
        const json = await res.json();
        if (res.ok) setProducts(json.products);
        else setError(json.error ?? "Could not load new arrivals.");
      } catch {
        setError("Could not load new arrivals.");
      } finally {
        setLoading(false);
      }
    }
    loadNewest();
  }, []);

  // Output
  return (
    <ProductGrid
      products={products}
      loading={loading}
      error={error}
      skeletonCount={4}
    />
  );
}